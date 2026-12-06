
<?php
// =====================================================
// API LẤY LỊCH SỬ ĐƠN HÀNG CỦA TÀI KHOẢN ĐANG ĐĂNG NHẬP
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Chỉ chấp nhận GET
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để xem lịch sử đơn hàng!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$userId = (int) $_SESSION["user_id"];

try {
    // 3. Lấy danh sách đơn hàng của người dùng
    $sql = "
        SELECT
            dh.ma_don_hang,
            dh.ma_code_giam_gia,
            dh.ten_nguoi_nhan,
            dh.so_dien_thoai,
            dh.dia_chi_giao_hang,
            dh.phuong_thuc_thanh_toan,
            dh.tong_tien,
            dh.giam_gia,
            dh.thanh_tien,
            dh.trang_thai,
            dh.trang_thai_thanh_toan,
            dh.thoi_gian_thanh_toan,
            dh.ngay_dat,

            COUNT(ct.ma_chi_tiet_don_hang) AS so_loai_san_pham,
            COALESCE(SUM(ct.so_luong), 0) AS tong_so_luong

        FROM don_hang dh

        LEFT JOIN chi_tiet_don_hang ct
            ON dh.ma_don_hang = ct.ma_don_hang

        WHERE dh.ma_khach_hang = :user_id

        GROUP BY dh.ma_don_hang

        ORDER BY dh.ngay_dat DESC, dh.ma_don_hang DESC
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":user_id" => $userId
    ]);

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "message" => "Lấy lịch sử đơn hàng thành công!",
        "total" => count($orders),
        "orders" => $orders
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log("Get order history error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể lấy lịch sử đơn hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
