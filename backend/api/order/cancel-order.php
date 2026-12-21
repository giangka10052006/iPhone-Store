
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra phương thức HTTP
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ]);

    exit;
}

// 2. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để hủy đơn hàng."
    ]);

    exit;
}

$userId = $_SESSION["user_id"];

// 3. Nhận dữ liệu từ request
$data = json_decode(file_get_contents("php://input"), true);

$orderId = $data["order_id"] ?? $_POST["order_id"] ?? null;

if (!$orderId || !filter_var($orderId, FILTER_VALIDATE_INT)
    || (int)$orderId <= 0) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mã đơn hàng không hợp lệ."
    ]);

    exit;
}

try {
    // 4. Bắt đầu transaction
    $conn->beginTransaction();

    // 5. Lấy và khóa đơn hàng
    $stmt = $conn->prepare("
        SELECT ma_don_hang, ma_khach_hang, trang_thai
        FROM don_hang
        WHERE ma_don_hang = :order_id
          AND ma_khach_hang = :user_id
        FOR UPDATE
    ");

    $stmt->execute([
        ":order_id" => $orderId,
        ":user_id" => $userId
    ]);

    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    // Kiểm tra đơn hàng tồn tại
    if (!$order) {
        $conn->rollBack();

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy đơn hàng."
        ]);

        exit;
    }

    // 6. Chỉ cho phép hủy đơn đang chờ xác nhận
    if ($order["trang_thai"] !== "cho_xac_nhan") {
        $conn->rollBack();

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Chỉ có thể hủy đơn hàng đang chờ xác nhận."
        ]);

        exit;
    }

    // 7. Lấy danh sách sản phẩm trong đơn hàng
    $detailStmt = $conn->prepare("
        SELECT ma_chi_tiet, so_luong
        FROM chi_tiet_don_hang
        WHERE ma_don_hang = :order_id
    ");

    $detailStmt->execute([
        ":order_id" => $orderId
    ]);

    $details = $detailStmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($details)) {
        throw new Exception("Đơn hàng không có sản phẩm.");
    }

    // 8. Hoàn trả số lượng sản phẩm vào kho
    $stockStmt = $conn->prepare("
        UPDATE chi_tiet_san_pham
        SET so_luong_ton_kho = so_luong_ton_kho + :quantity
        WHERE ma_chi_tiet = :product_id
    ");

    foreach ($details as $item) {
        $stockStmt->execute([
            ":quantity" => $item["so_luong"],
            ":product_id" => $item["ma_chi_tiet"]
        ]);

        if ($stockStmt->rowCount() !== 1) {
            throw new Exception(
                "Không thể hoàn trả tồn kho cho sản phẩm "
                . $item["ma_chi_tiet"]
            );
        }
    }

    // 9. Cập nhật trạng thái đơn hàng
    $updateStmt = $conn->prepare("
        UPDATE don_hang
        SET trang_thai = 'da_huy'
        WHERE ma_don_hang = :order_id
          AND ma_khach_hang = :user_id
          AND trang_thai = 'cho_xac_nhan'
    ");

    $updateStmt->execute([
        ":order_id" => $orderId,
        ":user_id" => $userId
    ]);

    if ($updateStmt->rowCount() !== 1) {
        throw new Exception("Không thể cập nhật trạng thái đơn hàng.");
    }

    // 10. Hoàn tất transaction
    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Hủy đơn hàng thành công.",
        "order_id" => (int)$orderId,
        "trang_thai" => "da_huy"
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    // Nếu có lỗi thì hoàn tác toàn bộ thao tác
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Cancel order error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Đã xảy ra lỗi khi hủy đơn hàng."
    ], JSON_UNESCAPED_UNICODE);
}
