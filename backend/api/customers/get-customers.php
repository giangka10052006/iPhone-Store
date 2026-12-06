
<?php
// =====================================================
// API LẤY DANH SÁCH KHÁCH HÀNG
// Dành cho trang quản trị iHub
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// =====================================================
// 1. KIỂM TRA QUYỀN ADMIN
// =====================================================

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền truy cập chức năng này!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =====================================================
// 2. LẤY DANH SÁCH KHÁCH HÀNG
// =====================================================

try {
    $sql = "
        SELECT
            id,
            ho_ten,
            email,
            so_dien_thoai,
            gioi_tinh,
            ngay_sinh,
            dia_chi,
            ngay_tao
        FROM nguoi_dung
        WHERE vai_tro = 'customer'
        ORDER BY id DESC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =================================================
    // 3. TRẢ KẾT QUẢ JSON
    // =================================================

    echo json_encode([
        "success" => true,
        "message" => "Lấy danh sách khách hàng thành công!",
        "items" => $customers,
        "total" => count($customers)
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi tải danh sách khách hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
