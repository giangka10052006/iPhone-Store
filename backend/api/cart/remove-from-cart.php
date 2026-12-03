
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để xóa sản phẩm!"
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

// 3. Nhận dữ liệu
$data = json_decode(file_get_contents("php://input"), true);

$maChiTiet = trim($data["ma_chi_tiet"] ?? "");
$userId = (int) $_SESSION["user_id"];

if ($maChiTiet === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Mã sản phẩm không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $conn->beginTransaction();

    // 4. Lấy giỏ hàng của người dùng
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

        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy giỏ hàng!"
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $cartId = (int) $cart["ma_gio_hang"];

    // 5. Kiểm tra sản phẩm có trong giỏ hàng không
    $stmt = $conn->prepare("
        SELECT ma_chi_tiet
        FROM chi_tiet_gio_hang
        WHERE ma_gio_hang = ? AND ma_chi_tiet = ?
        FOR UPDATE
    ");
    $stmt->execute([$cartId, $maChiTiet]);

    if (!$stmt->fetch()) {
        $conn->rollBack();

        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Sản phẩm không tồn tại trong giỏ hàng!"
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 6. Xóa sản phẩm khỏi giỏ hàng
    $stmt = $conn->prepare("
        DELETE FROM chi_tiet_gio_hang
        WHERE ma_gio_hang = ? AND ma_chi_tiet = ?
    ");
    $stmt->execute([$cartId, $maChiTiet]);

    // 7. Tính lại tổng tiền
    $stmt = $conn->prepare("
        UPDATE gio_hang
        SET tong_tien = (
            SELECT COALESCE(SUM(thanh_tien), 0)
            FROM chi_tiet_gio_hang
            WHERE ma_gio_hang = ?
        )
        WHERE ma_gio_hang = ?
    ");
    $stmt->execute([$cartId, $cartId]);

    // 8. Lấy tổng tiền mới
    $stmt = $conn->prepare("
        SELECT tong_tien
        FROM gio_hang
        WHERE ma_gio_hang = ?
    ");
    $stmt->execute([$cartId]);

    $total = $stmt->fetch();

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Đã xóa sản phẩm khỏi giỏ hàng!",
        "tong_tien" => (float) $total["tong_tien"]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Lỗi remove-from-cart.php: " . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Có lỗi xảy ra khi xóa sản phẩm!"
    ], JSON_UNESCAPED_UNICODE);
}
