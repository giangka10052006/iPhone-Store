
<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Nạp thư viện PHPMailer
require_once __DIR__ . '/PHPMailer/src/Exception.php';
require_once __DIR__ . '/PHPMailer/src/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/src/SMTP.php';

// Hàm gửi email OTP
function sendOTPEmail($receiverEmail, $otp)
{
    // Đọc cấu hình Gmail
    $config = require __DIR__ . '/mail-config.php';

    $mail = new PHPMailer(true);

    try {
        // Cấu hình SMTP Gmail
        $mail->isSMTP();
        $mail->Host = 'smtp.gmail.com';
        $mail->SMTPAuth = true;
        $mail->Username = $config['email'];
        $mail->Password = $config['password'];
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = 587;

        // Cấu hình người gửi và người nhận
        $mail->CharSet = 'UTF-8';
        $mail->setFrom($config['email'], 'iPhone Store');
        $mail->addAddress($receiverEmail);

        // Nội dung email
        $mail->isHTML(true);
        $mail->Subject = 'Ma xac thuc dat lai mat khau - iPhone Store';

        $mail->Body = "
            <div style='font-family: Arial; padding: 20px;'>
                <h2>iPhone Store</h2>
                <p>Ma OTP de dat lai mat khau cua ban la:</p>
                <h1 style='color: #007bff; letter-spacing: 5px;'>$otp</h1>
                <p>Ma co hieu luc trong 5 phut.</p>
                <p>Neu ban khong yeu cau dat lai mat khau, hay bo qua email nay.</p>
            </div>
        ";

        $mail->AltBody = "Ma OTP cua ban la: $otp. Ma co hieu luc trong 5 phut.";

        $mail->send();

        return true;

    } catch (Exception $e) {
        error_log("Loi gui email: " . $mail->ErrorInfo);
        return false;
    }
}
