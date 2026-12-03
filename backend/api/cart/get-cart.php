
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để xem giỏ hàng!"
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$userId = (int) $_SESSION["user_id"];

try {
    // 2. Lấy giỏ hàng của người dùng
    $stmt = $conn->prepare("
        SELECT ma_gio_hang
        FROM gio_hang
        WHERE ma_khach_hang = ?
    ");

    $stmt->execute([$userId]);
    $cart = $stmt->fetch();

    // 3. Nếu chưa có giỏ hàng
    if (!$cart) {
        echo json_encode([
            "success" => true,
            "items" => [],
            "total_items" => 0,
            "total_price" => 0
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $cartId = (int) $cart["ma_gio_hang"];

    // 4. Lấy danh sách sản phẩm trong giỏ
    $stmt = $conn->prepare("
        SELECT
            ctgh.ma_chi_tiet,
            sp.ma_san_pham,
            sp.ten_san_pham,
            sp.hinh_anh,
            ct.mau_sac,
            ct.dung_luong,
            ct.don_gia,
            ct.so_luong_ton_kho,
            ctgh.so_luong,
            ct.don_gia * ctgh.so_luong AS thanh_tien
        FROM chi_tiet_gio_hang ctgh
        JOIN chi_tiet_san_pham ct
            ON ctgh.ma_chi_tiet = ct.ma_chi_tiet
        JOIN san_pham sp
            ON ct.ma_san_pham = sp.ma_san_pham
        WHERE ctgh.ma_gio_hang = ?
        ORDER BY sp.ten_san_pham ASC
    ");

    $stmt->execute([$cartId]);
    $items = $stmt->fetchAll();

    // 5. Tính tổng số lượng và tổng tiền
    $totalItems = 0;
    $totalPrice = 0;

    foreach ($items as &$item) {
        $item["don_gia"] = (float) $item["don_gia"];
        $item["so_luong"] = (int) $item["so_luong"];
        $item["so_luong_ton_kho"] = (int) $item["so_luong_ton_kho"];
        $item["thanh_tien"] = (float) $item["thanh_tien"];

        $totalItems += $item["so_luong"];
        $totalPrice += $item["thanh_tien"];
    }

    unset($item);

    // 6. Trả dữ liệu về JavaScript
    echo json_encode([
        "success" => true,
        "items" => $items,
        "total_items" => $totalItems,
        "total_price" => $totalPrice
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể tải dữ liệu giỏ hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
