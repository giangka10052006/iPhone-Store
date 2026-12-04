<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true) ?? [];
$maSanPham = trim($data["ma_san_pham"] ?? "");

if ($maSanPham === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Thiếu mã sản phẩm cần xóa."], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $conn->beginTransaction();

    $stmtCt = $conn->prepare("DELETE FROM chi_tiet_san_pham WHERE ma_san_pham = :id");
    $stmtCt->execute([":id" => $maSanPham]);

    $stmtSp = $conn->prepare("DELETE FROM san_pham WHERE ma_san_pham = :id");
    $stmtSp->execute([":id" => $maSanPham]);

    if ($stmtSp->rowCount() === 0) {
        $conn->rollBack();
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "Không tìm thấy sản phẩm."], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $conn->commit();
    echo json_encode(["success" => true, "message" => "Đã xóa sản phẩm."], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    if ($e->getCode() === "23000") {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Sản phẩm đang có trong giỏ hàng hoặc đơn hàng, hãy chuyển sang 'Ngừng kinh doanh' thay vì xóa."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Lỗi khi xóa sản phẩm."], JSON_UNESCAPED_UNICODE);
}