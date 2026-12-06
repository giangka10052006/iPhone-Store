
<?php
// =====================================================
// API XÓA KHUYẾN MÃI - ADMIN
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../../config/database.php";

// 1. Kiểm tra quyền admin
if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền thực hiện chức năng này."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Nhận dữ liệu
$data = json_decode(file_get_contents("php://input"), true);

$id = filter_var(
    $data["id"] ?? null,
    FILTER_VALIDATE_INT
);

if (!$id) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "ID khuyến mãi không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 4. Xử lý xóa
try {
    $conn->beginTransaction();

    // Khóa bản ghi khuyến mãi
    $check = $conn->prepare("
        SELECT id
        FROM ma_giam_gia
        WHERE id = ?
        FOR UPDATE
    ");

    $check->execute([$id]);

    if (!$check->fetch()) {
        $conn->rollBack();

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy khuyến mãi."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Kiểm tra đã được sử dụng trong đơn hàng chưa
    $orderCheck = $conn->prepare("
        SELECT COUNT(*)
        FROM don_hang
        WHERE ma_giam_gia_id = ?
    ");

    $orderCheck->execute([$id]);

    $orderCount = (int)$orderCheck->fetchColumn();

    if ($orderCount > 0) {
        // Đã có đơn hàng sử dụng: chỉ tạm dừng
        $update = $conn->prepare("
            UPDATE ma_giam_gia
            SET trang_thai = 0
            WHERE id = ?
        ");

        $update->execute([$id]);

        $conn->commit();

        echo json_encode([
            "success" => true,
            "action" => "deactivated",
            "message" => "Mã khuyến mãi đã được sử dụng trong đơn hàng nên hệ thống chỉ tạm dừng, không xóa dữ liệu."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Chưa được sử dụng: xóa bản ghi
    $delete = $conn->prepare("
        DELETE FROM ma_giam_gia
        WHERE id = ?
    ");

    $delete->execute([$id]);

    $conn->commit();

    echo json_encode([
        "success" => true,
        "action" => "deleted",
        "message" => "Xóa khuyến mãi thành công."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể xóa khuyến mãi."
    ], JSON_UNESCAPED_UNICODE);
}
