
<?php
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

// Kết nối database
require_once __DIR__ . "/../config/database.php";

// Nhận dữ liệu
$email = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";

// Kiểm tra dữ liệu
if ($email === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập email và mật khẩu."
    ]);
    exit;
}

try {
    // Tìm tài khoản theo email
    $sql = "SELECT id, ho_ten, email, mat_khau, vai_tro
            FROM nguoi_dung
            WHERE email = :email
            LIMIT 1";

    $stmt = $conn->prepare($sql);
    $stmt->execute(["email" => $email]);

    $user = $stmt->fetch();

    // Kiểm tra tài khoản và mật khẩu
    if (!$user || !password_verify($password, $user["mat_khau"])) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Email hoặc mật khẩu không chính xác."
        ]);
        exit;
    }

    // Tạo session mới sau khi đăng nhập thành công
    session_regenerate_id(true);

    $_SESSION["user_id"] = $user["id"];
    $_SESSION["user_name"] = $user["ho_ten"];
    $_SESSION["user_email"] = $user["email"];
    $_SESSION["user_role"] = $user["vai_tro"];

    // Trả dữ liệu về frontend
    echo json_encode([
        "success" => true,
        "message" => "Đăng nhập thành công!",
        "user" => [
            "id" => $user["id"],
            "full_name" => $user["ho_ten"],
            "email" => $user["email"],
            "role" => $user["vai_tro"]
        ]
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."
    ]);
}
