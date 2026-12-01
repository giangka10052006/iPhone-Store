
<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

function response($success, $message)
{
    echo json_encode([
        "success" => $success,
        "message" => $message
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Phương thức không hợp lệ!");
}

// Nhận dữ liệu
$email = trim($_POST["email"] ?? "");
$otp = trim($_POST["otp"] ?? "");

// Kiểm tra đầu vào
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Email không hợp lệ!");
}

if (!preg_match('/^\d{6}$/', $otp)) {
    response(false, "Mã OTP phải gồm đúng 6 chữ số!");
}

try {
    // Lấy OTP mới nhất chưa sử dụng
    $stmt = $conn->prepare(
        "SELECT * FROM password_reset_otps
         WHERE email = ? AND is_used = 0
         ORDER BY id DESC LIMIT 1"
    );

    $stmt->execute([$email]);
    $otpData = $stmt->fetch();

    if (!$otpData) {
        response(false, "Không tìm thấy mã OTP. Vui lòng yêu cầu gửi mã mới!");
    }

    // Kiểm tra hết hạn
    if (strtotime($otpData["expires_at"]) < time()) {
        response(false, "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới!");
    }

    // Kiểm tra số lần nhập sai
    if ((int)$otpData["attempts"] >= 5) {
        response(false, "Bạn đã nhập sai quá 5 lần. Vui lòng yêu cầu mã mới!");
    }

    // Kiểm tra mã OTP
    if (!password_verify($otp, $otpData["otp_hash"])) {

        $stmt = $conn->prepare(
            "UPDATE password_reset_otps
             SET attempts = attempts + 1
             WHERE id = ?"
        );

        $stmt->execute([$otpData["id"]]);

        response(false, "Mã OTP không chính xác!");
    }

    // Xác thực thành công
    // Xác thực thành công: lưu thời điểm xác thực
    $stmt = $conn->prepare(
        "UPDATE password_reset_otps
        SET verified_at = NOW()
        WHERE id = ?"
    );

    $stmt->execute([$otpData["id"]]);

    response(true, "Xác thực OTP thành công!");

} catch (PDOException $e) {
    error_log("Verify OTP error: " . $e->getMessage());
    response(false, "Đã xảy ra lỗi hệ thống!");
}
