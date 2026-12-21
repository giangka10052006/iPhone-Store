
<?php
// =====================================================
// API LẤY CHI TIẾT ĐƠN HÀNG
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
        "message" => "Vui lòng đăng nhập!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Kiểm tra mã đơn hàng
$orderId = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$orderId || $orderId <= 0) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mã đơn hàng không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$userId = (int) $_SESSION["user_id"];

try {
    // 4. Kiểm tra quyền quản trị viên
    $isAdmin = isset($_SESSION["user_role"])
        && $_SESSION["user_role"] === "admin";

    // 5. Lấy thông tin đơn hàng
    $sqlOrder = "
        SELECT
            ma_don_hang,
            ten_nguoi_nhan,
            so_dien_thoai,
            dia_chi_giao_hang,
            ghi_chu,
            phuong_thuc_thanh_toan,
            tong_tien,
            giam_gia,
            thanh_tien,
            ma_code_giam_gia,
            trang_thai,
            trang_thai_thanh_toan,
            thoi_gian_thanh_toan,
            ngay_dat
        FROM don_hang
        WHERE ma_don_hang = :order_id
    ";

    $params = [
        ":order_id" => $orderId
    ];

    // Khách hàng chỉ được xem đơn hàng của mình
    if (!$isAdmin) {
        $sqlOrder .= " AND ma_khach_hang = :user_id";
        $params[":user_id"] = $userId;
    }

    $sqlOrder .= " LIMIT 1";

    $stmtOrder = $conn->prepare($sqlOrder);
    $stmtOrder->execute($params);

    $order = $stmtOrder->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy đơn hàng!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 6. Lấy danh sách sản phẩm trong đơn hàng
    $sqlDetails = "
        SELECT
            ma_chi_tiet_don_hang,
            ma_chi_tiet,
            ten_san_pham,
            mau_sac,
            dung_luong,
            don_gia,
            so_luong,
            thanh_tien
        FROM chi_tiet_don_hang
        WHERE ma_don_hang = :order_id
        ORDER BY ma_chi_tiet_don_hang ASC
    ";

    $stmtDetails = $conn->prepare($sqlDetails);

    $stmtDetails->execute([
        ":order_id" => $orderId
    ]);

    $details = $stmtDetails->fetchAll(PDO::FETCH_ASSOC);

    // 7. Trả kết quả
    echo json_encode([
        "success" => true,
        "message" => "Lấy chi tiết đơn hàng thành công!",
        "order" => $order,
        "details" => $details
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log("Get order detail error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể lấy chi tiết đơn hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
