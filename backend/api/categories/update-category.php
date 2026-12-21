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

	$exists = $db->prepare("SELECT id FROM danh_muc WHERE id = :id LIMIT 1");
	$exists->execute([":id" => $id]);
	if (!$exists->fetch()) {
		http_response_code(404);
		echo json_encode(["success" => false, "message" => "Không tìm thấy danh mục."], JSON_UNESCAPED_UNICODE);
		exit;
	}

	if (!empty($input["toggle_only"])) {
		$statusRaw = $input["trang_thai"] ?? $input["status"] ?? 1;
		$status = ($statusRaw === "active" || $statusRaw === 1 || $statusRaw === "1" || $statusRaw === true) ? 1 : 0;

		$stmt = $db->prepare("UPDATE danh_muc SET trang_thai = :status WHERE id = :id");
		$stmt->execute([":status" => $status, ":id" => $id]);

		echo json_encode([
			"success" => true,
			"message" => "Đã cập nhật trạng thái danh mục!",
			"status" => $status === 1 ? "active" : "inactive",
		], JSON_UNESCAPED_UNICODE);
		exit;
	}

	$name = trim((string)($input["name"] ?? $input["ten_danh_muc"] ?? ""));
	$description = trim((string)($input["description"] ?? $input["mo_ta"] ?? ""));
	$image = trim((string)($input["image"] ?? $input["hinh_anh"] ?? "assets/images/products/SP001.jpg"));
	$statusRaw = $input["status"] ?? $input["trang_thai"] ?? "active";
	$status = ($statusRaw === "active" || $statusRaw === 1 || $statusRaw === "1" || $statusRaw === true) ? 1 : 0;

	if ($name === "") {
		http_response_code(400);
		echo json_encode(["success" => false, "message" => "Vui lòng nhập tên danh mục."], JSON_UNESCAPED_UNICODE);
		exit;
	}

	$check = $db->prepare("SELECT id FROM danh_muc WHERE LOWER(ten_danh_muc) = LOWER(:name) AND id <> :id LIMIT 1");
	$check->execute([":name" => $name, ":id" => $id]);
	if ($check->fetch()) {
		http_response_code(409);
		echo json_encode(["success" => false, "message" => "Tên danh mục đã tồn tại."], JSON_UNESCAPED_UNICODE);
		exit;
	}

	$stmt = $db->prepare("
		UPDATE danh_muc
		SET
			ten_danh_muc = :name,
			mo_ta = :mo_ta,
			hinh_anh = :hinh_anh,
			trang_thai = :trang_thai
		WHERE id = :id
	");
	$stmt->execute([
		":name" => $name,
		":mo_ta" => $description !== "" ? $description : "Danh mục " . $name,
		":hinh_anh" => $image !== "" ? $image : "assets/images/products/SP001.jpg",
		":trang_thai" => $status,
		":id" => $id,
	]);

	echo json_encode([
		"success" => true,
		"message" => "Đã cập nhật danh mục thành công!",
	], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
	error_log("[update-category.php] " . $e->getMessage());
	http_response_code(500);
	echo json_encode(["success" => false, "message" => "Lỗi cập nhật danh mục!"], JSON_UNESCAPED_UNICODE);
}