<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

try {
	$db = isset($conn) ? $conn : (isset($pdo) ? $pdo : null);
	if (!$db instanceof PDO) {
		throw new RuntimeException("Không khởi tạo được kết nối PDO.");
	}

	$stmt = $db->query("
		SELECT
			dm.id,
			dm.ma_danh_muc,
			dm.ten_danh_muc,
			dm.mo_ta,
			dm.hinh_anh,
			dm.trang_thai,
			COUNT(sp.ma_san_pham) AS so_san_pham
		FROM danh_muc dm
		LEFT JOIN san_pham sp ON sp.danh_muc_id = dm.id
		GROUP BY
			dm.id,
			dm.ma_danh_muc,
			dm.ten_danh_muc,
			dm.mo_ta,
			dm.hinh_anh,
			dm.trang_thai
		ORDER BY dm.id ASC
	");
	$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

	$items = array_map(static function (array $r): array {
		return [
			"id" => (string)$r["id"],
			"db_id" => (int)$r["id"],
			"code" => $r["ma_danh_muc"],
			"name" => $r["ten_danh_muc"],
			"description" => $r["mo_ta"] ?? "",
			"image" => $r["hinh_anh"] ?: "assets/images/products/SP001.jpg",
			"status" => (int)$r["trang_thai"] === 1 ? "active" : "inactive",
			"product_count" => (int)$r["so_san_pham"],
		];
	}, $rows);

	echo json_encode([
		"success" => true,
		"items" => $items,
		"total" => count($items),
	], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
	error_log("[get-categories.php] " . $e->getMessage());
	http_response_code(500);
	echo json_encode([
		"success" => false,
		"message" => "Lỗi tải danh sách danh mục!",
	], JSON_UNESCAPED_UNICODE);
}