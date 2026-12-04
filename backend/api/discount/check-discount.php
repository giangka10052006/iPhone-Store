
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để sử dụng mã giảm giá!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Nhận dữ liệu từ frontend
$data = json_decode(file_get_contents("php://input"), true);

$maCode = strtoupper(trim($data["ma_code"] ?? ""));
$tongTien = (float) ($data["tong_tien"] ?? 0);

// 3. Kiểm tra dữ liệu đầu vào
if ($maCode === "") {
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập mã giảm giá!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if ($tongTien <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Giá trị đơn hàng không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // 4. Tìm mã giảm giá
    $sql = "
        SELECT *
        FROM ma_giam_gia
        WHERE ma_code = :ma_code
        LIMIT 1
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute([
        ":ma_code" => $maCode
    ]);

    $discount = $stmt->fetch();

    if (!$discount) {
        echo json_encode([
            "success" => false,
            "message" => "Mã giảm giá không tồn tại!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 5. Kiểm tra trạng thái
    if ((int) $discount["trang_thai"] !== 1) {
        echo json_encode([
            "success" => false,
            "message" => "Mã giảm giá hiện không hoạt động!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 6. Kiểm tra thời gian áp dụng
    $now = new DateTime();

    if (
        !empty($discount["ngay_bat_dau"]) &&
        $now < new DateTime($discount["ngay_bat_dau"])
    ) {
        echo json_encode([
            "success" => false,
            "message" => "Mã giảm giá chưa đến thời gian áp dụng!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    if (
        !empty($discount["ngay_ket_thuc"]) &&
        $now > new DateTime($discount["ngay_ket_thuc"])
    ) {
        echo json_encode([
            "success" => false,
            "message" => "Mã giảm giá đã hết hạn!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 7. Kiểm tra số lượng mã còn lại
    if (
        $discount["so_luong"] !== null &&
        (int) $discount["da_su_dung"] >= (int) $discount["so_luong"]
    ) {
        echo json_encode([
            "success" => false,
            "message" => "Mã giảm giá đã hết lượt sử dụng!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 8. Kiểm tra giá trị đơn hàng tối thiểu
    if ($tongTien < (float) $discount["don_hang_toi_thieu"]) {
        echo json_encode([
            "success" => false,
            "message" => "Đơn hàng chưa đạt giá trị tối thiểu để sử dụng mã!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 9. Tính số tiền giảm
    $giamGia = 0;

    if ($discount["loai_giam_gia"] === "fixed") {
        // Giảm số tiền cố định
        $giamGia = (float) $discount["gia_tri_giam"];
    } elseif ($discount["loai_giam_gia"] === "percent") {
        // Giảm theo phần trăm
        $giamGia = $tongTien
            * (float) $discount["gia_tri_giam"] / 100;

        // Kiểm tra mức giảm tối đa
        if ($discount["giam_toi_da"] !== null) {
            $giamGia = min(
                $giamGia,
                (float) $discount["giam_toi_da"]
            );
        }
    }

    // Không giảm vượt quá tổng tiền đơn hàng
    $giamGia = min($giamGia, $tongTien);

    $thanhTien = $tongTien - $giamGia;

    // 10. Trả kết quả
    echo json_encode([
        "success" => true,
        "message" => "Áp dụng mã giảm giá thành công!",
        "discount" => [
            "id" => (int) $discount["id"],
            "ma_code" => $discount["ma_code"],
            "loai_giam_gia" => $discount["loai_giam_gia"],
            "gia_tri_giam" => (float) $discount["gia_tri_giam"],
            "so_tien_giam" => round($giamGia, 2),
            "tong_tien" => round($tongTien, 2),
            "thanh_tien" => round($thanhTien, 2)
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi hệ thống khi kiểm tra mã giảm giá!"
    ], JSON_UNESCAPED_UNICODE);
}
