<?php
header("Content-Type: application/json; charset=UTF-8");

// Chỉ chấp nhận phương thức POST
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
// Nhận dữ liệu từ form
$ho_ten = trim($_POST["full_name"] ?? "");
$email = trim($_POST["email"] ?? "");
$so_dien_thoai = trim($_POST["phone"] ?? "");
$mat_khau = $_POST["password"] ?? "";


// Kiểm tra dữ liệu
if ($ho_ten === "" || $email === "" ||
    $so_dien_thoai === "" || $mat_khau === "") {

    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ thông tin."
    ]);
    exit;
}

// Kiểm tra email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Email không hợp lệ."
    ]);
    exit;
}

// Kiểm tra số điện thoại
if (!preg_match('/^(0|\+84)[0-9]{9}$/', $so_dien_thoai)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Số điện thoại không hợp lệ."
    ]);
    exit;
}

// Kiểm tra mật khẩu
if (strlen($mat_khau) < 6) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Mật khẩu phải có ít nhất 6 ký tự."
    ]);
    exit;
}

try {
    // Kiểm tra email đã tồn tại chưa
    $sql = "SELECT id FROM nguoi_dung WHERE email = :email";
    $stmt = $conn->prepare($sql);
    $stmt->execute(["email" => $email]);

    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Email này đã được đăng ký."
        ]);
        exit;
    }

    // Mã hóa mật khẩu
    $mat_khau_ma_hoa = password_hash(
        $mat_khau,
        PASSWORD_DEFAULT
    );

    // Thêm người dùng vào database
    // vai_tro tự động nhận giá trị customer
    $sql = "INSERT INTO nguoi_dung
            (ho_ten, email, mat_khau, so_dien_thoai)
            VALUES
            (:ho_ten, :email, :mat_khau, :so_dien_thoai)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        "ho_ten" => $ho_ten,
        "email" => $email,
        "mat_khau" => $mat_khau_ma_hoa,
        "so_dien_thoai" => $so_dien_thoai
    ]);

    echo json_encode([
    "success" => true,
    "message" => "Đăng ký tài khoản thành công!",
    "id" => $conn->lastInsertId(),
    "email" => $email
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."
    ]);
}