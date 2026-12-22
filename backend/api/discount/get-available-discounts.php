<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Vui lòng đăng nhập để xem mã giảm giá!"], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$total = is_array($data) ? (float)($data["tong_tien"] ?? 0) : 0;
if ($total <= 0) {
    echo json_encode(["success" => true, "discounts" => []], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = $conn->prepare("
        SELECT ma_code, ten_khuyen_mai, loai_giam_gia, gia_tri_giam,
               don_hang_toi_thieu, giam_toi_da
        FROM ma_giam_gia
        WHERE trang_thai = 1
          AND pham_vi_ap_dung = 'all'
          AND don_hang_toi_thieu <= :tong_tien
          AND (ngay_bat_dau IS NULL OR ngay_bat_dau <= NOW())
          AND (ngay_ket_thuc IS NULL OR ngay_ket_thuc >= NOW())
          AND (so_luong IS NULL OR da_su_dung < so_luong)
        ORDER BY don_hang_toi_thieu DESC, ngay_ket_thuc ASC, ma_code ASC
    ");
    $stmt->execute([":tong_tien" => $total]);
    echo json_encode(["success" => true, "discounts" => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    error_log("Lỗi tải mã giảm giá phù hợp: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Không thể tải mã giảm giá."], JSON_UNESCAPED_UNICODE);
}
