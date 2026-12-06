<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

$input = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {
    $input = $_POST;
}

$ids = [];
if (!empty($input["ids"]) && is_array($input["ids"])) {
    foreach ($input["ids"] as $val) {
        $n = (int)$val;
        if ($n > 0) {
            $ids[] = $n;
        }
    }
} elseif (!empty($input["id"])) {
    $n = (int)$input["id"];
    if ($n > 0) {
        $ids[] = $n;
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

try {
    $placeholders = implode(",", array_fill(0, count($ids), "?"));
    $params = array_merge($ids, ["customer"]);

    $stmt = $conn->prepare("
        DELETE FROM nguoi_dung
        WHERE id IN ($placeholders) AND vai_tro = ?
    ");
    $stmt->execute($params);

    echo json_encode([
        "success" => true,
        "deleted" => $stmt->rowCount(),
        "message" => "Đã xóa khách hàng thành công."
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Lỗi xóa khách hàng! Khách hàng có thể đang có dữ liệu liên quan."
    ], JSON_UNESCAPED_UNICODE);
}