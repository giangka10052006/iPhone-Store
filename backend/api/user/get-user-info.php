
<?php
// =====================================================
// API LẤY THÔNG TIN TÀI KHOẢN ĐANG ĐĂNG NHẬP
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để tiếp tục!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // 2. Lấy thông tin người dùng
    $sql = "SELECT
                ho_ten,
                email,
                so_dien_thoai,
                dia_chi
            FROM nguoi_dung
            WHERE id = :user_id
            LIMIT 1";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":user_id" => $_SESSION["user_id"]
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // 3. Kiểm tra tài khoản
    if (!$user) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy thông tin tài khoản!"
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // 4. Trả về dữ liệu
    echo json_encode([
        "success" => true,
        "message" => "Lấy thông tin tài khoản thành công!",
        "user" => $user
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi khi lấy thông tin tài khoản!"
    ], JSON_UNESCAPED_UNICODE);
}
