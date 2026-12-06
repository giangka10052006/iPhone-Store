<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

$input = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {
    $input = $_POST;
}

$id = (int)($input["id"] ?? 0);
$hoTen = trim($input["ho_ten"] ?? $input["name"] ?? "");
$email = trim($input["email"] ?? "");
$soDienThoai = trim($input["so_dien_thoai"] ?? $input["phone"] ?? "");
$diaChi = trim($input["dia_chi"] ?? $input["address"] ?? "");

if ($id <= 0 || $hoTen === "" || $email === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Thiếu thông tin cập nhật hoặc ID khách hàng không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Email không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $checkCustomer = $conn->prepare("SELECT id FROM nguoi_dung WHERE id = :id AND vai_tro = 'customer' LIMIT 1");
    $checkCustomer->execute([":id" => $id]);
    if (!$checkCustomer->fetch()) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy khách hàng cần cập nhật."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $checkEmail = $conn->prepare("SELECT id FROM nguoi_dung WHERE email = :email AND id <> :id LIMIT 1");
    $checkEmail->execute([
        ":email" => $email,
        ":id" => $id
    ]);
    if ($checkEmail->fetch()) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Email này đang được sử dụng bởi tài khoản khác."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $stmt = $conn->prepare("
        UPDATE nguoi_dung
        SET ho_ten = :ho_ten,
            email = :email,
            so_dien_thoai = :so_dien_thoai,
            dia_chi = :dia_chi
        WHERE id = :id AND vai_tro = 'customer'
    ");
    $stmt->execute([
        ":ho_ten" => $hoTen,
        ":email" => $email,
        ":so_dien_thoai" => $soDienThoai !== "" ? $soDienThoai : null,
        ":dia_chi" => $diaChi !== "" ? $diaChi : null,
        ":id" => $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Cập nhật khách hàng thành công."
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Lỗi cập nhật khách hàng!"
    ], JSON_UNESCAPED_UNICODE);
}