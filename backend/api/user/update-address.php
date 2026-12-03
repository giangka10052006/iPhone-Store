
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập!"
    ]);
    exit;
}

// 2. Kiểm tra phương thức POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ!"
    ]);
    exit;
}

// 3. Nhận dữ liệu
$data = json_decode(file_get_contents("php://input"), true);

$dia_chi = trim($data["dia_chi"] ?? "");

if ($dia_chi === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập địa chỉ nhận hàng!"
    ]);
    exit;
}

try {
    // 4. Cập nhật địa chỉ theo tài khoản đang đăng nhập
    $sql = "UPDATE nguoi_dung
            SET dia_chi = :dia_chi
            WHERE id = :user_id";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":dia_chi" => $dia_chi,
        ":user_id" => $_SESSION["user_id"]
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Cập nhật địa chỉ thành công!"
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Không thể cập nhật địa chỉ!"
    ]);
}
