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

try {
	$db = isset($conn) ? $conn : (isset($pdo) ? $pdo : null);
	if (!$db instanceof PDO) {
		throw new RuntimeException("Không khởi tạo được kết nối PDO.");
	}

	$check = $db->prepare("SELECT id FROM danh_muc WHERE LOWER(ten_danh_muc) = LOWER(:name) LIMIT 1");
	$check->execute([":name" => $name]);
	if ($check->fetch()) {
		http_response_code(409);
		echo json_encode(["success" => false, "message" => "Tên danh mục đã tồn tại."], JSON_UNESCAPED_UNICODE);
		exit;
	}

	$slug = preg_replace("/[^A-Za-z0-9]/", "", iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $name) ?: "DM");
	$slug = strtoupper(substr($slug ?: "DM", 0, 8));
	$code = "CAT-" . $slug . "-" . random_int(100, 999);

	$descFinal = $description !== "" ? $description : "Danh mục " . $name;
	$imageFinal = $image !== "" ? $image : "assets/images/products/SP001.jpg";

	$stmt = $db->prepare("
		INSERT INTO danh_muc (ma_danh_muc, ten_danh_muc, mo_ta, hinh_anh, trang_thai)
		VALUES (:code, :name, :mo_ta, :hinh_anh, :trang_thai)
	");
	$stmt->execute([
		":code" => $code,
		":name" => $name,
		":mo_ta" => $descFinal,
		":hinh_anh" => $imageFinal,
		":trang_thai" => $status,
	]);

	$id = (int)$db->lastInsertId();

	http_response_code(201);
	echo json_encode([
		"success" => true,
		"message" => "Đã thêm danh mục thành công!",
		"item" => [
			"id" => (string)$id,
			"db_id" => $id,
			"code" => $code,
			"name" => $name,
			"description" => $descFinal,
			"image" => $imageFinal,
			"status" => $status === 1 ? "active" : "inactive",
			"product_count" => 0,
		],
	], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
	error_log("[create-category.php] " . $e->getMessage());
	http_response_code(500);
	echo json_encode(["success" => false, "message" => "Lỗi thêm danh mục!"], JSON_UNESCAPED_UNICODE);
}