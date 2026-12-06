<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

$input = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {
    $input = $_POST;
}

$hoTen = trim($input["ho_ten"] ?? $input["name"] ?? "");
$email = trim($input["email"] ?? "");
$soDienThoai = trim($input["so_dien_thoai"] ?? $input["phone"] ?? "");
$diaChi = trim($input["dia_chi"] ?? $input["address"] ?? "");
$matKhauRaw = (string)($input["mat_khau"] ?? "123456");

if ($hoTen === "" || $email === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ Họ và tên và Email."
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
    $check = $conn->prepare("SELECT id FROM nguoi_dung WHERE email = :email LIMIT 1");
    $check->execute([":email" => $email]);
    if ($check->fetch()) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Email đã tồn tại trong hệ thống."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $passwordHash = password_hash($matKhauRaw !== "" ? $matKhauRaw : "123456", PASSWORD_BCRYPT);

    $stmt = $conn->prepare("
        INSERT INTO nguoi_dung (ho_ten, email, mat_khau, so_dien_thoai, dia_chi, vai_tro)
        VALUES (:ho_ten, :email, :mat_khau, :so_dien_thoai, :dia_chi, 'customer')
    ");
    $stmt->execute([
        ":ho_ten" => $hoTen,
        ":email" => $email,
        ":mat_khau" => $passwordHash,
        ":so_dien_thoai" => $soDienThoai !== "" ? $soDienThoai : null,
        ":dia_chi" => $diaChi !== "" ? $diaChi : null
    ]);

    echo json_encode([
        "success" => true,
        "id" => (int)$conn->lastInsertId(),
        "message" => "Thêm khách hàng thành công."
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Lỗi thêm khách hàng!"
    ], JSON_UNESCAPED_UNICODE);
}