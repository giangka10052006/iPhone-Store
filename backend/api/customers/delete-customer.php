
<?php
// =====================================================
// API XÓA KHÁCH HÀNG - ADMIN
// Bảo vệ khách hàng đã có lịch sử đơn hàng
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

$ids = [];

if (isset($input["ids"]) && is_array($input["ids"])) {
    foreach ($input["ids"] as $value) {
        $id = filter_var($value, FILTER_VALIDATE_INT);

        if ($id !== false && $id > 0) {
            $ids[] = $id;
        }
    }
} elseif (isset($input["id"])) {
    $id = filter_var($input["id"], FILTER_VALIDATE_INT);

    if ($id !== false && $id > 0) {
        $ids[] = $id;
    }
}

$ids = array_values(array_unique($ids));

if (empty($ids)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Không có khách hàng hợp lệ để xóa."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Giới hạn số lượng xử lý trong một lần
if (count($ids) > 100) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Chỉ được xử lý tối đa 100 khách hàng mỗi lần."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// =====================================================
// 4. KIỂM TRA VÀ XÓA KHÁCH HÀNG
// =====================================================

try {
    $conn->beginTransaction();

    $placeholders = implode(
        ",",
        array_fill(0, count($ids), "?")
    );

    // Chỉ lấy tài khoản khách hàng, khóa các bản ghi
    $stmt = $conn->prepare("
        SELECT id
        FROM nguoi_dung
        WHERE id IN ($placeholders)
          AND vai_tro = 'customer'
        FOR UPDATE
    ");

    $stmt->execute($ids);

    $validIds = array_map(
        "intval",
        $stmt->fetchAll(PDO::FETCH_COLUMN)
    );

    $validIdMap = array_flip($validIds);

    $notFoundIds = array_values(
        array_diff($ids, $validIds)
    );

    $deletedIds = [];
    $protectedIds = [];

    // Kiểm tra từng khách hàng
    foreach ($validIds as $customerId) {

        // Kiểm tra lịch sử đơn hàng
        $checkOrder = $conn->prepare("
            SELECT COUNT(*)
            FROM don_hang
            WHERE ma_khach_hang = ?
        ");

        $checkOrder->execute([$customerId]);

        $orderCount = (int) $checkOrder->fetchColumn();

        if ($orderCount > 0) {
            // Có đơn hàng: giữ lại khách hàng
            $protectedIds[] = $customerId;
            continue;
        }

        // Chưa có đơn hàng: cho phép xóa
        $delete = $conn->prepare("
            DELETE FROM nguoi_dung
            WHERE id = ?
              AND vai_tro = 'customer'
        ");

        $delete->execute([$customerId]);

        if ($delete->rowCount() > 0) {
            $deletedIds[] = $customerId;
        }
    }

    $conn->commit();

    // =================================================
    // 5. TRẢ KẾT QUẢ
    // =================================================

    $deletedCount = count($deletedIds);
    $protectedCount = count($protectedIds);
    $notFoundCount = count($notFoundIds);

    if ($deletedCount > 0 && $protectedCount === 0 && $notFoundCount === 0) {
        $message = "Đã xóa khách hàng thành công.";
    } elseif ($deletedCount > 0) {
        $message = "Đã xóa {$deletedCount} khách hàng. Có {$protectedCount} khách hàng được giữ lại vì đã có đơn hàng.";
    } elseif ($protectedCount > 0) {
        $message = "Không thể xóa khách hàng vì họ đã có lịch sử đơn hàng.";
    } else {
        $message = "Không tìm thấy khách hàng hợp lệ để xóa.";
    }

    echo json_encode([
        "success" => true,
        "message" => $message,
        "deleted" => $deletedCount,
        "protected" => $protectedCount,
        "not_found" => $notFoundCount,
        "deleted_ids" => $deletedIds,
        "protected_ids" => $protectedIds,
        "not_found_ids" => $notFoundIds
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể xóa khách hàng do dữ liệu đang được liên kết hoặc có lỗi cơ sở dữ liệu."
    ], JSON_UNESCAPED_UNICODE);
}
