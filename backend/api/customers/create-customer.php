
<?php
// =====================================================
// API THÊM KHÁCH HÀNG - ADMIN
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
// 2. CHỈ CHO PHÉP POST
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

$hoTen = trim($input["ho_ten"] ?? "");
$email = trim($input["email"] ?? "");
$soDienThoai = trim($input["so_dien_thoai"] ?? "");
$gioiTinh = trim($input["gioi_tinh"] ?? "");
$ngaySinh = trim($input["ngay_sinh"] ?? "");
$diaChi = trim($input["dia_chi"] ?? "");

// =====================================================
// 4. KIỂM TRA DỮ LIỆU
// =====================================================

if ($hoTen === "" || $email === "") {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ họ tên và email."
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

// Kiểm tra số điện thoại nếu có nhập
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
// 5. THÊM KHÁCH HÀNG VÀO DATABASE
// =====================================================

try {
    // Kiểm tra email đã tồn tại
    $check = $conn->prepare("
        SELECT id
        FROM nguoi_dung
        WHERE email = :email
        LIMIT 1
    ");

    $check->execute([
        ":email" => $email
    ]);

    if ($check->fetch(PDO::FETCH_ASSOC)) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "Email đã tồn tại trong hệ thống."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Tạo mật khẩu ngẫu nhiên và lưu dưới dạng mã hóa.
    // Khách hàng có thể sử dụng chức năng quên mật khẩu
    // để thiết lập mật khẩu của riêng mình.
    $temporaryPassword = bin2hex(random_bytes(8));
    $passwordHash = password_hash(
        $temporaryPassword,
        PASSWORD_DEFAULT
    );

    $sql = "
        INSERT INTO nguoi_dung (
            ho_ten,
            email,
            mat_khau,
            so_dien_thoai,
            gioi_tinh,
            ngay_sinh,
            dia_chi,
            vai_tro
        )
        VALUES (
            :ho_ten,
            :email,
            :mat_khau,
            :so_dien_thoai,
            :gioi_tinh,
            :ngay_sinh,
            :dia_chi,
            'customer'
        )
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ho_ten" => $hoTen,
        ":email" => $email,
        ":mat_khau" => $passwordHash,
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
            : null
    ]);

    $newId = (int) $conn->lastInsertId();

    echo json_encode([
        "success" => true,
        "id" => $newId,
        "ma_khach_hang" => "KH" . str_pad($newId, 3, "0", STR_PAD_LEFT),
        "message" => "Thêm khách hàng thành công. Khách hàng có thể sử dụng chức năng quên mật khẩu để thiết lập mật khẩu đăng nhập."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi thêm khách hàng vào cơ sở dữ liệu."
    ], JSON_UNESCAPED_UNICODE);
}
