
<?php
// =====================================================
// VNPAY IPN - IHUB
// Nhận thông báo kết quả thanh toán từ VNPay
// =====================================================

require_once __DIR__ . "/../../../config/database.php";
require_once __DIR__ . "/../../../config/vnpay.php";

header("Content-Type: application/json; charset=UTF-8");

// =====================================================
// 1. HÀM TRẢ KẾT QUẢ CHO VNPAY
// =====================================================

function traKetQua($rspCode, $message)
{
    echo json_encode([
        "RspCode" => $rspCode,
        "Message" => $message
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =====================================================
// 2. LẤY DỮ LIỆU VNPAY GỬI VỀ
// =====================================================

$inputData = [];

foreach ($_GET as $key => $value) {
    if (strpos($key, "vnp_") === 0) {
        $inputData[$key] = $value;
    }
}

// Kiểm tra chữ ký có tồn tại không
if (
    empty($inputData["vnp_SecureHash"]) ||
    empty($inputData["vnp_TxnRef"]) ||
    empty($inputData["vnp_Amount"])
) {
    traKetQua("99", "Thieu du lieu thanh toan");
}

// Lấy chữ ký VNPay gửi về
$secureHash = $inputData["vnp_SecureHash"];

// Loại bỏ các trường chữ ký khỏi dữ liệu cần kiểm tra
unset($inputData["vnp_SecureHash"]);
unset($inputData["vnp_SecureHashType"]);

// =====================================================
// 3. KIỂM TRA CHỮ KÝ HMAC-SHA512
// =====================================================

ksort($inputData);

$hashData = "";

foreach ($inputData as $key => $value) {
    if ($hashData !== "") {
        $hashData .= "&";
    }

    $hashData .= urlencode($key) . "=" . urlencode($value);
}

$checkSum = hash_hmac(
    "sha512",
    $hashData,
    VNPAY_HASH_SECRET
);

// Chữ ký không hợp lệ
if (!hash_equals($checkSum, $secureHash)) {
    traKetQua("97", "Invalid Checksum");
}

// =====================================================
// 4. KIỂM TRA MÃ ĐƠN HÀNG
// =====================================================

$orderId = $inputData["vnp_TxnRef"];

if (!ctype_digit((string) $orderId)) {
    traKetQua("01", "Order not found");
}

try {

    // Bắt đầu transaction
    $conn->beginTransaction();

    // Khóa bản ghi để tránh hai IPN xử lý cùng lúc
    $stmt = $conn->prepare("
        SELECT
            ma_don_hang,
            thanh_tien,
            phuong_thuc_thanh_toan,
            trang_thai_thanh_toan
        FROM don_hang
        WHERE ma_don_hang = :ma_don_hang
        FOR UPDATE
    ");

    $stmt->execute([
        ":ma_don_hang" => $orderId
    ]);

    $order = $stmt->fetch();

    // Không tìm thấy đơn hàng
    if (!$order) {
        $conn->rollBack();
        traKetQua("01", "Order not found");
    }

    // Kiểm tra phương thức thanh toán
    if ($order["phuong_thuc_thanh_toan"] !== "vnpay") {
        $conn->rollBack();
        traKetQua("01", "Invalid payment method");
    }

    // =================================================
    // 5. KIỂM TRA SỐ TIỀN
    // =================================================

    $vnpAmount = (int) $inputData["vnp_Amount"];

    $orderAmount = (int) round(
        (float) $order["thanh_tien"] * 100
    );

    if ($vnpAmount !== $orderAmount) {
        $conn->rollBack();
        traKetQua("04", "Invalid amount");
    }

    // =================================================
    // 6. KIỂM TRA ĐƠN ĐÃ THANH TOÁN CHƯA
    // =================================================

    if ($order["trang_thai_thanh_toan"] === "da_thanh_toan") {
        $conn->rollBack();
        traKetQua("02", "Order already confirmed");
    }

    // =================================================
    // 7. KIỂM TRA KẾT QUẢ GIAO DỊCH
    // =================================================

    $responseCode = $inputData["vnp_ResponseCode"] ?? "";
    $transactionStatus = $inputData["vnp_TransactionStatus"] ?? "";

    // Chỉ xác nhận thanh toán khi cả hai mã đều bằng 00
    if (
        $responseCode !== "00" ||
        $transactionStatus !== "00"
    ) {
        $conn->commit();

        traKetQua("00", "Giao dich khong thanh cong");
    }

    // =================================================
    // 8. CẬP NHẬT TRẠNG THÁI THANH TOÁN
    // =================================================

    $transactionNo = $inputData["vnp_TransactionNo"] ?? null;

    $stmt = $conn->prepare("
        UPDATE don_hang
        SET
            trang_thai_thanh_toan = 'da_thanh_toan',
            ma_giao_dich_vnpay = :ma_giao_dich,
            ma_phan_hoi_vnpay = :ma_phan_hoi,
            thoi_gian_thanh_toan = NOW()
        WHERE ma_don_hang = :ma_don_hang
    ");

    $stmt->execute([
        ":ma_giao_dich" => $transactionNo,
        ":ma_phan_hoi" => $responseCode,
        ":ma_don_hang" => $orderId
    ]);

    // Hoàn tất transaction
    $conn->commit();

    traKetQua("00", "Confirm Success");

} catch (PDOException $e) {

    // Có lỗi thì hoàn tác dữ liệu
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("VNPay IPN Database Error: " . $e->getMessage());

    traKetQua("99", "Unknown error");
}
