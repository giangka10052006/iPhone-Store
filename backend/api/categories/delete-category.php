<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
	http_response_code(405);
	echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."], JSON_UNESCAPED_UNICODE);
	exit;
}

$input = json_decode(file_get_contents("php://input"), true);
if (!is_array($input)) {
	$input = $_POST;
}

$id = (int)($input["id"] ?? $input["db_id"] ?? 0);
if ($id <= 0) {
	http_response_code(400);
	echo json_encode(["success" => false, "message" => "ID danh mục không hợp lệ."], JSON_UNESCAPED_UNICODE);
	exit;
}

try {
	$db = isset($conn) ? $conn : (isset($pdo) ? $pdo : null);
	if (!$db instanceof PDO) {
		throw new RuntimeException("Không khởi tạo được kết nối PDO.");
	}

	$cntStmt = $db->prepare("SELECT COUNT(*) FROM san_pham WHERE danh_muc_id = :id");
	$cntStmt->execute([":id" => $id]);
	$used = (int)$cntStmt->fetchColumn();
	if ($used > 0) {
		http_response_code(409);
		echo json_encode([
			"success" => false,
			"message" => "Danh mục đang có {$used} sản phẩm, không thể xóa.",
		], JSON_UNESCAPED_UNICODE);
		exit;
	}

	$stmt = $db->prepare("DELETE FROM danh_muc WHERE id = :id");
	$stmt->execute([":id" => $id]);

	if ($stmt->rowCount() === 0) {
		http_response_code(404);
		echo json_encode(["success" => false, "message" => "Không tìm thấy danh mục để xóa."], JSON_UNESCAPED_UNICODE);
		exit;
	}

	echo json_encode([
		"success" => true,
		"message" => "Đã xóa danh mục thành công!",
	], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
	if (($e->errorInfo[1] ?? 0) === 1451) {
		http_response_code(409);
		echo json_encode(["success" => false, "message" => "Danh mục đang được tham chiếu bởi sản phẩm, không thể xóa."], JSON_UNESCAPED_UNICODE);
		exit;
	}
	error_log("[delete-category.php] " . $e->getMessage());
	http_response_code(500);
	echo json_encode(["success" => false, "message" => "Lỗi xóa danh mục!"], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
	error_log("[delete-category.php] " . $e->getMessage());
	http_response_code(500);
	echo json_encode(["success" => false, "message" => "Lỗi xóa danh mục!"], JSON_UNESCAPED_UNICODE);
}