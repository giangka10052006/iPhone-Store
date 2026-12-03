
<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

try {
    // 1. Lấy danh sách sản phẩm đang kinh doanh
    $sql = "
        SELECT
            sp.ma_san_pham,
            sp.ten_san_pham,
            sp.hinh_anh,
            sp.gia_co_ban,
            ct.ma_chi_tiet,
            ct.mau_sac,
            ct.dung_luong,
            ct.don_gia,
            ct.so_luong_ton_kho
        FROM san_pham sp
        LEFT JOIN chi_tiet_san_pham ct
            ON sp.ma_san_pham = ct.ma_san_pham
        WHERE sp.trang_thai_kinh_doanh = 1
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
                "hinh_anh" => $row["hinh_anh"],
                "gia_co_ban" => (float) $row["gia_co_ban"],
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
