
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../config/vnpay.php";

// =====================================================
// 1. HÀM TẠO URL THANH TOÁN VNPAY
// =====================================================

function taoUrlThanhToanVNPay($orderId, $amount)
{
    if (
        VNPAY_TMN_CODE === "YOUR_TMN_CODE" ||
        VNPAY_HASH_SECRET === "YOUR_HASH_SECRET"
    ) {
        throw new Exception(
            "Chưa cấu hình mã TMN_CODE và HASH_SECRET của VNPay!"
        );
    }

    $inputData = [
        "vnp_Version" => "2.1.0",
        "vnp_Command" => "pay",
        "vnp_TmnCode" => VNPAY_TMN_CODE,
        "vnp_Amount" => $amount,
        "vnp_CurrCode" => "VND",
        "vnp_TxnRef" => (string) $orderId,
        "vnp_OrderInfo" => "Thanh toan don hang iHub " . $orderId,
        "vnp_OrderType" => "other",
        "vnp_Locale" => "vn",
        "vnp_ReturnUrl" => VNPAY_RETURN_URL,
        "vnp_IpAddr" => $_SERVER["REMOTE_ADDR"] ?? "127.0.0.1",
        "vnp_CreateDate" => date("YmdHis"),
        "vnp_ExpireDate" => date("YmdHis", strtotime("+15 minutes"))
    ];

    // =====================================================
    // TẠO CHUỖI DỮ LIỆU KÝ THEO CHUẨN VNPAY
    // =====================================================

    // Sắp xếp tham số theo alphabet
    ksort($inputData);

    // Khởi tạo chuỗi dữ liệu ký và query URL
    $hashData = "";
    $queryData = [];

    foreach ($inputData as $key => $value) {

        if ($hashData !== "") {
            $hashData .= "&";
        }

        // Mã hóa tên và giá trị tham số để tạo chữ ký
        $hashData .= urlencode($key) . "=" . urlencode($value);

        // Mã hóa tham số để tạo URL
        $queryData[] = urlencode($key) . "=" . urlencode($value);
    }

    // Tạo chữ ký HMAC-SHA512
    $secureHash = hash_hmac(
        "sha512",
        $hashData,
        VNPAY_HASH_SECRET
    );

    // Tạo URL thanh toán
    $paymentUrl = VNPAY_URL . "?" .
        implode("&", $queryData) .
        "&vnp_SecureHash=" . $secureHash;

    return $paymentUrl;
}

// =====================================================
// 2. KIỂM TRA ĐĂNG NHẬP
// =====================================================

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để đặt hàng!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$userId = (int) $_SESSION["user_id"];

// =====================================================
// 3. NHẬN VÀ KIỂM TRA DỮ LIỆU
// =====================================================

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Dữ liệu gửi lên không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$receiverName = trim($data["receiverName"] ?? "");
$receiverPhone = trim($data["receiverPhone"] ?? "");
$receiverAddress = trim($data["receiverAddress"] ?? "");
$orderNote = trim($data["orderNote"] ?? "");

$payment = $data["payment"] ?? "";

$discountCode = strtoupper(trim($data["ma_code"] ?? ""));
$buyNow = $data["buyNow"] ?? null;

if (
    $receiverName === "" ||
    $receiverPhone === "" ||
    $receiverAddress === ""
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ thông tin nhận hàng!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (!preg_match('/^[0-9+\s().-]{9,15}$/', $receiverPhone)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Số điện thoại không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Chỉ cho phép COD và VNPay
if (!in_array($payment, ["cod", "vnpay"], true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức thanh toán không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =====================================================
// 4. XỬ LÝ TẠO ĐƠN HÀNG
// =====================================================

try {
    $conn->beginTransaction();

    // -------------------------------------------------
    // 4.1. XÁC ĐỊNH SẢN PHẨM ĐẶT HÀNG
    // -------------------------------------------------

    $cartId = null;
    $items = [];

    if (is_array($buyNow)) {

        // MUA NGAY
        $variantId = trim(
            (string) ($buyNow["ma_chi_tiet"] ?? "")
        );

        $quantity = filter_var(
            $buyNow["so_luong"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (
            $variantId === "" ||
            $quantity === false ||
            $quantity <= 0
        ) {
            throw new Exception(
                "Thông tin sản phẩm mua ngay không hợp lệ!"
            );
        }

        $stmt = $conn->prepare("
            SELECT
                ct.ma_chi_tiet,
                ct.mau_sac,
                ct.dung_luong,
                ct.don_gia,
                ct.so_luong_ton_kho,
                sp.ten_san_pham,
                sp.trang_thai_kinh_doanh
            FROM chi_tiet_san_pham ct
            JOIN san_pham sp
                ON ct.ma_san_pham = sp.ma_san_pham
            WHERE ct.ma_chi_tiet = ?
            FOR UPDATE
        ");

        $stmt->execute([$variantId]);

        $item = $stmt->fetch();

        if (!$item) {
            throw new Exception("Sản phẩm không tồn tại!");
        }

        $item["so_luong"] = $quantity;

        $items = [$item];

    } else {

        // ĐẶT HÀNG TỪ GIỎ HÀNG
        $stmt = $conn->prepare("
            SELECT ma_gio_hang
            FROM gio_hang
            WHERE ma_khach_hang = ?
            FOR UPDATE
        ");

        $stmt->execute([$userId]);

        $cart = $stmt->fetch();

        if (!$cart) {
            throw new Exception("Giỏ hàng của bạn đang trống!");
        }

        $cartId = (int) $cart["ma_gio_hang"];

        $stmt = $conn->prepare("
            SELECT
                ctgh.ma_chi_tiet,
                ctgh.so_luong,
                ct.mau_sac,
                ct.dung_luong,
                ct.don_gia,
                ct.so_luong_ton_kho,
                sp.ten_san_pham,
                sp.trang_thai_kinh_doanh
            FROM chi_tiet_gio_hang ctgh
            JOIN chi_tiet_san_pham ct
                ON ctgh.ma_chi_tiet = ct.ma_chi_tiet
            JOIN san_pham sp
                ON ct.ma_san_pham = sp.ma_san_pham
            WHERE ctgh.ma_gio_hang = ?
            FOR UPDATE
        ");

        $stmt->execute([$cartId]);

        $items = $stmt->fetchAll();
    }

    if (count($items) === 0) {
        throw new Exception("Không có sản phẩm để đặt hàng!");
    }

    // -------------------------------------------------
    // 4.2. KIỂM TRA SẢN PHẨM VÀ TỒN KHO
    // -------------------------------------------------

    $totalPrice = 0;

    foreach ($items as $item) {
        $quantity = (int) $item["so_luong"];
        $stock = (int) $item["so_luong_ton_kho"];

        if ((int) $item["trang_thai_kinh_doanh"] !== 1) {
            throw new Exception(
                "Sản phẩm " . $item["ten_san_pham"] .
                " hiện không còn kinh doanh!"
            );
        }

        if ($quantity <= 0) {
            throw new Exception(
                "Số lượng sản phẩm không hợp lệ!"
            );
        }

        if ($quantity > $stock) {
            throw new Exception(
                "Sản phẩm " . $item["ten_san_pham"] .
                " không đủ số lượng tồn kho!"
            );
        }

        $totalPrice +=
            (float) $item["don_gia"] * $quantity;
    }

    $totalPrice = round($totalPrice, 2);

    // -------------------------------------------------
    // 4.3. KIỂM TRA VÀ TÍNH MÃ GIẢM GIÁ
    // -------------------------------------------------

    $discount = 0;
    $discountId = null;
    $savedDiscountCode = null;

    if ($discountCode !== "") {

        $stmt = $conn->prepare("
            SELECT *
            FROM ma_giam_gia
            WHERE ma_code = ?
            LIMIT 1
            FOR UPDATE
        ");

        $stmt->execute([$discountCode]);

        $discountData = $stmt->fetch();

        if (!$discountData) {
            throw new Exception(
                "Mã giảm giá không tồn tại!"
            );
        }

        if ((int) $discountData["trang_thai"] !== 1) {
            throw new Exception(
                "Mã giảm giá hiện không hoạt động!"
            );
        }

        if (
            !empty($discountData["ngay_bat_dau"]) &&
            strtotime($discountData["ngay_bat_dau"]) > time()
        ) {
            throw new Exception(
                "Mã giảm giá chưa đến thời gian áp dụng!"
            );
        }

        if (
            !empty($discountData["ngay_ket_thuc"]) &&
            strtotime($discountData["ngay_ket_thuc"]) < time()
        ) {
            throw new Exception(
                "Mã giảm giá đã hết hạn!"
            );
        }

        if (
            $discountData["so_luong"] !== null &&
            (int) $discountData["da_su_dung"] >=
            (int) $discountData["so_luong"]
        ) {
            throw new Exception(
                "Mã giảm giá đã hết lượt sử dụng!"
            );
        }

        if (
            $totalPrice <
            (float) $discountData["don_hang_toi_thieu"]
        ) {
            throw new Exception(
                "Đơn hàng chưa đạt giá trị tối thiểu để sử dụng mã!"
            );
        }

        if ($discountData["loai_giam_gia"] === "fixed") {

            $discount = (float) $discountData["gia_tri_giam"];

        } elseif ($discountData["loai_giam_gia"] === "percent") {

            $discount = $totalPrice *
                (float) $discountData["gia_tri_giam"] / 100;

            if ($discountData["giam_toi_da"] !== null) {
                $discount = min(
                    $discount,
                    (float) $discountData["giam_toi_da"]
                );
            }

        } else {
            throw new Exception(
                "Loại mã giảm giá không hợp lệ!"
            );
        }

        $discount = round(
            min($discount, $totalPrice),
            2
        );

        $discountId = (int) $discountData["id"];
        $savedDiscountCode = $discountData["ma_code"];
    }

    $finalPrice = round(
        $totalPrice - $discount,
        2
    );

    // -------------------------------------------------
    // 4.4. TẠO ĐƠN HÀNG
    // -------------------------------------------------

    $stmt = $conn->prepare("
        INSERT INTO don_hang (
            ma_khach_hang,
            ten_nguoi_nhan,
            so_dien_thoai,
            dia_chi_giao_hang,
            ghi_chu,
            phuong_thuc_thanh_toan,
            tong_tien,
            giam_gia,
            thanh_tien,
            ma_giam_gia_id,
            ma_code_giam_gia,
            trang_thai
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'cho_xac_nhan')
    ");

    $stmt->execute([
        $userId,
        $receiverName,
        $receiverPhone,
        $receiverAddress,
        $orderNote !== "" ? $orderNote : null,
        $payment,
        number_format($totalPrice, 2, ".", ""),
        number_format($discount, 2, ".", ""),
        number_format($finalPrice, 2, ".", ""),
        $discountId,
        $savedDiscountCode
    ]);

    $orderId = (int) $conn->lastInsertId();

    // -------------------------------------------------
    // 4.5. LƯU CHI TIẾT ĐƠN HÀNG VÀ TRỪ TỒN KHO
    // -------------------------------------------------

    $insertDetail = $conn->prepare("
        INSERT INTO chi_tiet_don_hang (
            ma_don_hang,
            ma_chi_tiet,
            ten_san_pham,
            mau_sac,
            dung_luong,
            don_gia,
            so_luong,
            thanh_tien
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $updateStock = $conn->prepare("
        UPDATE chi_tiet_san_pham
        SET so_luong_ton_kho = so_luong_ton_kho - ?
        WHERE ma_chi_tiet = ?
          AND so_luong_ton_kho >= ?
    ");

    foreach ($items as $item) {
        $quantity = (int) $item["so_luong"];
        $price = (float) $item["don_gia"];

        $itemTotal = round($price * $quantity, 2);

        $insertDetail->execute([
            $orderId,
            $item["ma_chi_tiet"],
            $item["ten_san_pham"],
            $item["mau_sac"],
            $item["dung_luong"],
            number_format($price, 2, ".", ""),
            $quantity,
            number_format($itemTotal, 2, ".", "")
        ]);

        $updateStock->execute([
            $quantity,
            $item["ma_chi_tiet"],
            $quantity
        ]);

        if ($updateStock->rowCount() !== 1) {
            throw new Exception(
                "Không thể cập nhật tồn kho sản phẩm " .
                $item["ten_san_pham"] . "!"
            );
        }
    }

    // -------------------------------------------------
    // 4.6. CẬP NHẬT LƯỢT SỬ DỤNG MÃ GIẢM GIÁ
    // -------------------------------------------------

    if ($discountId !== null) {

        $stmt = $conn->prepare("
            UPDATE ma_giam_gia
            SET da_su_dung = da_su_dung + 1
            WHERE id = ?
              AND (
                    so_luong IS NULL
                    OR da_su_dung < so_luong
              )
        ");

        $stmt->execute([$discountId]);

        if ($stmt->rowCount() !== 1) {
            throw new Exception(
                "Mã giảm giá vừa hết lượt sử dụng. Vui lòng thử mã khác!"
            );
        }
    }

    // -------------------------------------------------
    // 4.7. XÓA GIỎ HÀNG NẾU ĐẶT HÀNG TỪ GIỎ
    // -------------------------------------------------

    if (!is_array($buyNow)) {

        $stmt = $conn->prepare("
            DELETE FROM chi_tiet_gio_hang
            WHERE ma_gio_hang = ?
        ");

        $stmt->execute([$cartId]);

        $stmt = $conn->prepare("
            UPDATE gio_hang
            SET tong_tien = 0
            WHERE ma_gio_hang = ?
        ");

        $stmt->execute([$cartId]);
    }

    // -------------------------------------------------
    // 4.8. TẠO URL THANH TOÁN NẾU CHỌN VNPAY
    // -------------------------------------------------

    $paymentUrl = null;

    if ($payment === "vnpay") {

        // VNPay yêu cầu số tiền nhân 100
        $vnpayAmount = (int) round($finalPrice * 100);

        if ($vnpayAmount <= 0) {
            throw new Exception(
                "Số tiền thanh toán VNPay phải lớn hơn 0!"
            );
        }

        $paymentUrl = taoUrlThanhToanVNPay(
            $orderId,
            $vnpayAmount
        );
    }

    // -------------------------------------------------
    // 4.9. HOÀN TẤT GIAO DỊCH
    // -------------------------------------------------

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Tạo đơn hàng thành công!",
        "payment_url" => $paymentUrl,
        "order" => [
            "ma_don_hang" => $orderId,
            "tong_tien" => $totalPrice,
            "giam_gia" => $discount,
            "ma_code_giam_gia" => $savedDiscountCode,
            "thanh_tien" => $finalPrice,
            "trang_thai" => "cho_xac_nhan",
            "trang_thai_thanh_toan" => "chua_thanh_toan",
            "phuong_thuc_thanh_toan" => $payment
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log(
        "Lỗi database khi tạo đơn hàng: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Có lỗi cơ sở dữ liệu khi tạo đơn hàng!"
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
