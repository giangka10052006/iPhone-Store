
<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../mail/send-mail.php";

function response($success, $message)
{
    echo json_encode([
        "success" => $success,
        "message" => $message
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Phương thức không hợp lệ!");
}

$email = trim($_POST["email"] ?? "");

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Địa chỉ email không hợp lệ!");
}

try {
    // Kiểm tra email có tồn tại không
    $stmt = $conn->prepare(
        "SELECT id FROM nguoi_dung WHERE email = ? LIMIT 1"
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        response(false, "Email chưa được đăng ký tài khoản!");
    }

    // Giới hạn gửi lại OTP: 60 giây
    $stmt = $conn->prepare(
        "SELECT created_at FROM password_reset_otps
         WHERE email = ?
         ORDER BY id DESC LIMIT 1"
    );
    $stmt->execute([$email]);
    $latestOTP = $stmt->fetch();

    if ($latestOTP) {
        $lastSent = strtotime($latestOTP["created_at"]);

        if (time() - $lastSent < 60) {
            response(false, "Vui lòng đợi 60 giây trước khi gửi lại mã!");
        }
    }

    // Tạo OTP ngẫu nhiên gồm 6 chữ số
    $otp = (string) random_int(100000, 999999);

    // Băm OTP trước khi lưu database
    $otpHash = password_hash($otp, PASSWORD_DEFAULT);

    // Thời hạn OTP là 5 phút
    $expiresAt = date("Y-m-d H:i:s", time() + 300);

    // Lưu OTP vào database
    $stmt = $conn->prepare(
        "INSERT INTO password_reset_otps
        (email, otp_hash, expires_at, attempts, is_used)
        VALUES (?, ?, ?, 0, 0)"
    );

    $stmt->execute([
        $email,
        $otpHash,
        $expiresAt
    ]);

    // Gửi OTP qua Gmail
    if (sendOTPEmail($email, $otp)) {
        response(true, "Mã OTP đã được gửi đến email của bạn!");
    } else {
        // Đánh dấu mã vừa tạo là đã sử dụng nếu gửi thất bại
        $stmt = $conn->prepare(
            "UPDATE password_reset_otps
             SET is_used = 1
             WHERE email = ? AND otp_hash = ?"
        );
        $stmt->execute([$email, $otpHash]);

        response(false, "Không thể gửi email. Vui lòng thử lại!");
    }

} catch (PDOException $e) {
    error_log("Send OTP database error: " . $e->getMessage());
    response(false, "Đã xảy ra lỗi hệ thống!");
} catch (Throwable $e) {
    error_log("Send OTP error: " . $e->getMessage());
    response(false, "Đã xảy ra lỗi hệ thống!");
}
