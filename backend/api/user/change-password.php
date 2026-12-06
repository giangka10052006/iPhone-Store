
<?php
// =====================================================
// API ĐỔI MẬT KHẨU TÀI KHOẢN
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

// Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ]);
    exit;
}

// Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để đổi mật khẩu."
    ]);
    exit;
}

// Kết nối database
require_once __DIR__ . "/../../config/database.php";

// Nhận dữ liệu JSON
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Dữ liệu gửi lên không hợp lệ."
    ]);
    exit;
}

// Lấy dữ liệu
$currentPassword = $data["currentPassword"] ?? "";
$newPassword = $data["newPassword"] ?? "";
$confirmPassword = $data["confirmPassword"] ?? "";

// Kiểm tra dữ liệu đầu vào
if (
    !is_string($currentPassword) ||
    !is_string($newPassword) ||
    !is_string($confirmPassword) ||
    $currentPassword === "" ||
    $newPassword === "" ||
    $confirmPassword === ""
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ thông tin mật khẩu."
    ]);
    exit;
}

// Kiểm tra độ dài mật khẩu mới
if (strlen($newPassword) < 8 || strlen($newPassword) > 72) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mật khẩu mới phải có từ 8 đến 72 byte."
    ]);
    exit;
}

// Kiểm tra xác nhận mật khẩu
if ($newPassword !== $confirmPassword) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mật khẩu xác nhận không khớp."
    ]);
    exit;
}

// Không cho phép sử dụng lại mật khẩu hiện tại
if ($currentPassword === $newPassword) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mật khẩu mới phải khác mật khẩu hiện tại."
    ]);
    exit;
}

try {
    // Lấy mật khẩu hiện tại từ database
    $sql = "
        SELECT mat_khau
        FROM nguoi_dung
        WHERE id = :user_id
        LIMIT 1
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        "user_id" => $_SESSION["user_id"]
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Kiểm tra tài khoản
    if (!$user) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy tài khoản."
        ]);
        exit;
    }

    // Xác minh mật khẩu hiện tại
    if (!password_verify($currentPassword, $user["mat_khau"])) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Mật khẩu hiện tại không chính xác."
        ]);
        exit;
    }

    // Mã hóa mật khẩu mới
    $hashedPassword = password_hash(
        $newPassword,
        PASSWORD_DEFAULT
    );

    if ($hashedPassword === false) {
        throw new RuntimeException("Không thể mã hóa mật khẩu.");
    }

    // Cập nhật mật khẩu trong database
    $updateSql = "
        UPDATE nguoi_dung
        SET mat_khau = :mat_khau
        WHERE id = :user_id
    ";

    $updateStmt = $conn->prepare($updateSql);

    $updateStmt->execute([
        "mat_khau" => $hashedPassword,
        "user_id" => $_SESSION["user_id"]
    ]);

    // Thông báo thành công
    echo json_encode([
        "success" => true,
        "message" => "Đổi mật khẩu thành công!"
    ]);

} catch (Throwable $e) {
    error_log("Change password error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."
    ]);
}
