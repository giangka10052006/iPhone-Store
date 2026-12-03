
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để xóa giỏ hàng!"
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

$userId = (int) $_SESSION["user_id"];

try {
    $conn->beginTransaction();

    // 3. Lấy giỏ hàng của người dùng
    $stmt = $conn->prepare("
        SELECT ma_gio_hang
        FROM gio_hang
        WHERE ma_khach_hang = ?
        FOR UPDATE
    ");
    $stmt->execute([$userId]);

    $cart = $stmt->fetch();

    if (!$cart) {
        $conn->rollBack();

        echo json_encode([
            "success" => true,
            "message" => "Giỏ hàng hiện đang trống!"
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $cartId = (int) $cart["ma_gio_hang"];

    // 4. Xóa toàn bộ sản phẩm trong giỏ hàng
    $stmt = $conn->prepare("
        DELETE FROM chi_tiet_gio_hang
        WHERE ma_gio_hang = ?
    ");
    $stmt->execute([$cartId]);

    // 5. Đặt tổng tiền về 0
    $stmt = $conn->prepare("
        UPDATE gio_hang
        SET tong_tien = 0
        WHERE ma_gio_hang = ?
    ");
    $stmt->execute([$cartId]);

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Đã xóa toàn bộ sản phẩm khỏi giỏ hàng!",
        "tong_tien" => 0
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Lỗi clear-cart.php: " . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Có lỗi xảy ra khi xóa giỏ hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
