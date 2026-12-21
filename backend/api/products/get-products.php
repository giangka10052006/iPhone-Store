<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

try {
    $activeOnly = isset($_GET["active_only"]) && (string) $_GET["active_only"] === "1";
    $whereSql = $activeOnly ? "WHERE sp.trang_thai_kinh_doanh = 1" : "WHERE 1=1";

    // 1. Lấy danh sách sản phẩm kèm thông tin danh mục
    $sql = "
        SELECT
            sp.ma_san_pham,
            sp.ten_san_pham,
            sp.danh_muc_id,
            dm.ma_danh_muc,
            dm.ten_danh_muc,
            sp.hinh_anh,
            sp.gia_co_ban,
            sp.trang_thai_kinh_doanh,
            ct.ma_chi_tiet,
            ct.mau_sac,
            ct.dung_luong,
            ct.don_gia,
            ct.so_luong_ton_kho
        FROM san_pham sp
        LEFT JOIN danh_muc dm
            ON sp.danh_muc_id = dm.id
        LEFT JOIN chi_tiet_san_pham ct
            ON sp.ma_san_pham = ct.ma_san_pham
        {$whereSql}
        ORDER BY sp.ma_san_pham ASC, ct.ma_chi_tiet ASC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $rows = $stmt->fetchAll();

    // 2. Gom các phiên bản vào từng sản phẩm
    $products = [];

    foreach ($rows as $row) {
        $id = $row["ma_san_pham"];

        if (!isset($products[$id])) {
            $products[$id] = [
                "ma_san_pham" => $id,
                "ten_san_pham" => $row["ten_san_pham"],
                "danh_muc_id" => $row["danh_muc_id"] !== null ? (int) $row["danh_muc_id"] : null,
                "ma_danh_muc" => $row["ma_danh_muc"],
                "ten_danh_muc" => $row["ten_danh_muc"],
                "hinh_anh" => $row["hinh_anh"],
                "gia_co_ban" => (float) $row["gia_co_ban"],
                "trang_thai_kinh_doanh" => (int) $row["trang_thai_kinh_doanh"],
                "variants" => []
            ];
        }

        if ($row["ma_chi_tiet"] !== null) {
            $products[$id]["variants"][] = [
                "ma_chi_tiet" => $row["ma_chi_tiet"],
                "mau_sac" => $row["mau_sac"],
                "dung_luong" => $row["dung_luong"],
                "don_gia" => (float) $row["don_gia"],
                "so_luong_ton_kho" => (int) $row["so_luong_ton_kho"]
            ];
        }
    }

    // 3. Trả kết quả JSON
    echo json_encode([
        "success" => true,
        "total" => count($products),
        "items" => array_values($products)
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể tải danh sách sản phẩm."
    ], JSON_UNESCAPED_UNICODE);
}