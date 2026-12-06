
<?php
// =====================================================
// API CẬP NHẬT THÔNG TIN TÀI KHOẢN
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

// 2. Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Nhận dữ liệu JSON
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Dữ liệu gửi lên không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$fullName = trim($data["fullName"] ?? "");
$phone = trim($data["phone"] ?? "");
$address = trim($data["address"] ?? "");

// 4. Kiểm tra dữ liệu
if ($fullName === "") {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập họ và tên!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (mb_strlen($fullName) > 100 || mb_strlen($phone) > 25 || mb_strlen($address) > 255) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Thông tin nhập vào vượt quá độ dài cho phép!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if ($phone !== "" && !preg_match('/^[0-9+\s().-]{8,25}$/', $phone)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Số điện thoại không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // 5. Cập nhật database
    $sql = "UPDATE nguoi_dung
            SET ho_ten = :ho_ten,
                so_dien_thoai = :so_dien_thoai,
                dia_chi = :dia_chi
            WHERE id = :user_id";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ho_ten" => $fullName,
        ":so_dien_thoai" => $phone,
        ":dia_chi" => $address,
        ":user_id" => $_SESSION["user_id"]
    ]);

    // 6. Trả kết quả
    echo json_encode([
        "success" => true,
        "message" => "Cập nhật thông tin thành công!",
        "user" => [
            "ho_ten" => $fullName,
            "so_dien_thoai" => $phone,
            "dia_chi" => $address
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi khi cập nhật thông tin tài khoản!"
    ], JSON_UNESCAPED_UNICODE);
}
