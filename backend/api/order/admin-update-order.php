<?php
// =====================================================
// API ADMIN CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Kiểm tra quyền admin
if (
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền thực hiện thao tác này."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 4. Nhận dữ liệu
$data = json_decode(file_get_contents("php://input"), true);

$orderId = $data["order_id"] ?? $_POST["order_id"] ?? null;
$newStatus = $data["trang_thai"] ?? $_POST["trang_thai"] ?? null;

// Kiểm tra mã đơn hàng
if (
    !$orderId ||
    !filter_var($orderId, FILTER_VALIDATE_INT) ||
    (int)$orderId <= 0
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mã đơn hàng không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$orderId = (int)$orderId;

// 5. Danh sách trạng thái hợp lệ
$allowedStatuses = [
    "da_xac_nhan",
    "dang_giao",
    "da_giao",
    "da_huy"
];

if (!in_array($newStatus, $allowedStatuses, true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Trạng thái đơn hàng không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $conn->beginTransaction();

    // 6. Lấy và khóa đơn hàng
    $stmt = $conn->prepare("
        SELECT
            ma_don_hang,
            trang_thai,
            trang_thai_thanh_toan,
            thoi_gian_thanh_toan
        FROM don_hang
        WHERE ma_don_hang = :order_id
        FOR UPDATE
    ");

    $stmt->execute([
        ":order_id" => $orderId
    ]);

    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        throw new Exception("Không tìm thấy đơn hàng.");
    }

    $currentStatus = $order["trang_thai"];

    // 7. Kiểm tra trạng thái chuyển tiếp
    $transitions = [
        "cho_xac_nhan" => [
            "da_xac_nhan",
            "da_huy"
        ],

        "da_xac_nhan" => [
            "dang_giao",
            "da_huy"
        ],

        "dang_giao" => [
            "da_giao"
        ]
    ];

    if (
        !isset($transitions[$currentStatus]) ||
        !in_array($newStatus, $transitions[$currentStatus], true)
    ) {
        throw new Exception(
            "Không thể chuyển từ trạng thái "
            . $currentStatus
            . " sang "
            . $newStatus . "."
        );
    }

    // 8. Nếu hủy đơn thì hoàn trả tồn kho
    if ($newStatus === "da_huy") {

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
                    "Không thể hoàn trả tồn kho sản phẩm "
                    . $item["ma_chi_tiet"]
                );
            }
        }
    }

    // 9. Cập nhật trạng thái đơn hàng và thanh toán
    if ($newStatus === "da_giao") {

        // Đơn hàng giao thành công:
        // Tự động chuyển trạng thái thanh toán.
        // Giữ nguyên thời gian nếu đã thanh toán trước đó.
        $updateStmt = $conn->prepare("
            UPDATE don_hang
            SET
                trang_thai = :status,
                trang_thai_thanh_toan = 'da_thanh_toan',
                thoi_gian_thanh_toan = COALESCE(
                    thoi_gian_thanh_toan,
                    NOW()
                )
            WHERE ma_don_hang = :order_id
        ");

    } else {

        // Các trạng thái khác chỉ cập nhật trạng thái đơn hàng.
        $updateStmt = $conn->prepare("
            UPDATE don_hang
            SET trang_thai = :status
            WHERE ma_don_hang = :order_id
        ");
    }

    $updateStmt->execute([
        ":status" => $newStatus,
        ":order_id" => $orderId
    ]);

    // 10. Lấy trạng thái sau khi cập nhật
    $resultStmt = $conn->prepare("
        SELECT
            trang_thai,
            trang_thai_thanh_toan,
            thoi_gian_thanh_toan
        FROM don_hang
        WHERE ma_don_hang = :order_id
    ");

    $resultStmt->execute([
        ":order_id" => $orderId
    ]);

    $updatedOrder = $resultStmt->fetch(PDO::FETCH_ASSOC);

    // 11. Hoàn tất giao dịch
    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Cập nhật trạng thái đơn hàng thành công.",
        "order_id" => $orderId,
        "trang_thai_cu" => $currentStatus,
        "trang_thai_moi" => $updatedOrder["trang_thai"],
        "trang_thai_thanh_toan" => $updatedOrder["trang_thai_thanh_toan"],
        "thoi_gian_thanh_toan" => $updatedOrder["thoi_gian_thanh_toan"]
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log(
        "Admin update order error: " . $e->getMessage()
    );

    http_response_code(
        strpos($e->getMessage(), "Không tìm thấy") !== false
        || strpos($e->getMessage(), "Không thể chuyển") !== false
        ? 400
        : 500
    );

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}