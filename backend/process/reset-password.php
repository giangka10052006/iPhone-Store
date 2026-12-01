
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

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Phương thức không hợp lệ!");
}

$email = trim($_POST["email"] ?? "");
$newPassword = $_POST["new_password"] ?? "";

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Email không hợp lệ!");
}

if (strlen($newPassword) < 6) {
    response(false, "Mật khẩu phải có ít nhất 6 ký tự!");
}

try {
    $conn->beginTransaction();

    // Lấy OTP đã xác thực gần nhất
    $stmt = $conn->prepare(
        "SELECT * FROM password_reset_otps
         WHERE email = ?
         AND is_used = 0
         AND verified_at IS NOT NULL
         ORDER BY id DESC
         LIMIT 1
         FOR UPDATE"
    );

    $stmt->execute([$email]);
    $otpData = $stmt->fetch();

    if (!$otpData) {
        $conn->rollBack();
        response(false, "Bạn chưa xác thực OTP!");
    }

    // Kiểm tra thời hạn OTP
    if (
        strtotime($otpData["expires_at"]) < time() ||
        strtotime($otpData["verified_at"]) < time() - 300
    ) {
        $conn->rollBack();
        response(false, "Phiên xác thực đã hết hạn. Vui lòng yêu cầu mã mới!");
    }

    // Băm mật khẩu mới
    $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);

    // Cập nhật mật khẩu người dùng
    $stmt = $conn->prepare(
        "UPDATE nguoi_dung
         SET mat_khau = ?
         WHERE email = ?"
    );

    $stmt->execute([$passwordHash, $email]);

    if ($stmt->rowCount() === 0) {
        $check = $conn->prepare(
            "SELECT id FROM nguoi_dung WHERE email = ?"
        );
        $check->execute([$email]);

        if (!$check->fetch()) {
            $conn->rollBack();
            response(false, "Không tìm thấy tài khoản!");
        }
    }

    // Đánh dấu OTP đã sử dụng
    $stmt = $conn->prepare(
        "UPDATE password_reset_otps
         SET is_used = 1
         WHERE id = ?"
    );

    $stmt->execute([$otpData["id"]]);

    $conn->commit();

    response(true, "Đặt lại mật khẩu thành công!");

} catch (Throwable $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Reset password error: " . $e->getMessage());
    response(false, "Đã xảy ra lỗi hệ thống!");
}
