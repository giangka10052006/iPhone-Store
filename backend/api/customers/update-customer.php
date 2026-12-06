
<?php
// =====================================================
// API CẬP NHẬT THÔNG TIN KHÁCH HÀNG - ADMIN
// =====================================================

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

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
        "message" => "Bạn không có quyền thực hiện chức năng này!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =====================================================
// 2. KIỂM TRA PHƯƠNG THỨC
// =====================================================

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =====================================================
// 3. ĐỌC DỮ LIỆU
// =====================================================

$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    $input = $_POST;
}

$id = (int)($input["id"] ?? 0);

$hoTen = trim($input["ho_ten"] ?? "");
$email = trim($input["email"] ?? "");
$soDienThoai = trim($input["so_dien_thoai"] ?? "");
$gioiTinh = trim($input["gioi_tinh"] ?? "");
$ngaySinh = trim($input["ngay_sinh"] ?? "");
$diaChi = trim($input["dia_chi"] ?? "");

// =====================================================
// 4. KIỂM TRA DỮ LIỆU
// =====================================================

if ($id <= 0 || $hoTen === "" || $email === "") {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ họ tên, email và ID khách hàng hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (mb_strlen($hoTen, "UTF-8") > 150) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Họ tên không được vượt quá 150 ký tự."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Địa chỉ email không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (mb_strlen($email, "UTF-8") > 255) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Email không được vượt quá 255 ký tự."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Kiểm tra số điện thoại
if (
    $soDienThoai !== "" &&
    !preg_match('/^(0[0-9]{9}|\+84[0-9]{9})$/', $soDienThoai)
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Số điện thoại không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Kiểm tra giới tính
$allowedGender = ["", "Nam", "Nữ", "Khác"];

if (!in_array($gioiTinh, $allowedGender, true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Giới tính không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Kiểm tra ngày sinh
if ($ngaySinh !== "") {
    $date = DateTime::createFromFormat("!Y-m-d", $ngaySinh);
    $dateErrors = DateTime::getLastErrors();

    $validDate = $date !== false &&
        $date->format("Y-m-d") === $ngaySinh &&
        ($dateErrors === false ||
            ($dateErrors["warning_count"] === 0 &&
             $dateErrors["error_count"] === 0));

    if (!$validDate || $ngaySinh > date("Y-m-d")) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Ngày sinh không hợp lệ."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }
}

// =====================================================
// 5. KIỂM TRA KHÁCH HÀNG VÀ EMAIL
// =====================================================

try {
    // Kiểm tra khách hàng tồn tại
    $checkCustomer = $conn->prepare("
        SELECT id
        FROM nguoi_dung
        WHERE id = :id
          AND vai_tro = 'customer'
        LIMIT 1
    ");

    $checkCustomer->execute([
        ":id" => $id
    ]);

    if (!$checkCustomer->fetch(PDO::FETCH_ASSOC)) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy khách hàng cần cập nhật."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Kiểm tra email có thuộc tài khoản khác không
    $checkEmail = $conn->prepare("
        SELECT id
        FROM nguoi_dung
        WHERE email = :email
          AND id <> :id
        LIMIT 1
    ");

    $checkEmail->execute([
        ":email" => $email,
        ":id" => $id
    ]);

    if ($checkEmail->fetch(PDO::FETCH_ASSOC)) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "Email này đang được sử dụng bởi tài khoản khác."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // =================================================
    // 6. CẬP NHẬT DATABASE
    // =================================================

    $sql = "
        UPDATE nguoi_dung
        SET
            ho_ten = :ho_ten,
            email = :email,
            so_dien_thoai = :so_dien_thoai,
            gioi_tinh = :gioi_tinh,
            ngay_sinh = :ngay_sinh,
            dia_chi = :dia_chi
        WHERE id = :id
          AND vai_tro = 'customer'
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ho_ten" => $hoTen,
        ":email" => $email,
        ":so_dien_thoai" => $soDienThoai !== ""
            ? $soDienThoai
            : null,
        ":gioi_tinh" => $gioiTinh !== ""
            ? $gioiTinh
            : null,
        ":ngay_sinh" => $ngaySinh !== ""
            ? $ngaySinh
            : null,
        ":dia_chi" => $diaChi !== ""
            ? $diaChi
            : null,
        ":id" => $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Cập nhật thông tin khách hàng thành công."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi cập nhật thông tin khách hàng."
    ], JSON_UNESCAPED_UNICODE);
}
