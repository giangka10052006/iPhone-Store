
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!"
    ]);
    exit;
}

// 2. Nhận dữ liệu từ frontend
$data = json_decode(file_get_contents("php://input"), true);

$maChiTiet = trim($data["ma_chi_tiet"] ?? "");
$soLuong = (int)($data["so_luong"] ?? 1);
$userId = (int)$_SESSION["user_id"];

if ($maChiTiet === "" || $soLuong < 1) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Dữ liệu sản phẩm không hợp lệ!"
    ]);
    exit;
}

try {
    // 3. Kiểm tra phiên bản sản phẩm và tồn kho
    $stmt = $conn->prepare("
        SELECT ct.ma_chi_tiet, ct.don_gia, ct.so_luong_ton_kho,
               sp.ten_san_pham, sp.trang_thai_kinh_doanh
        FROM chi_tiet_san_pham ct
        JOIN san_pham sp ON ct.ma_san_pham = sp.ma_san_pham
        WHERE ct.ma_chi_tiet = ?
    ");
    $stmt->execute([$maChiTiet]);
    $product = $stmt->fetch();

    if (!$product || !$product["trang_thai_kinh_doanh"]) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Sản phẩm không tồn tại hoặc đã ngừng kinh doanh!"
        ]);
        exit;
    }

    if ($product["so_luong_ton_kho"] < $soLuong) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Số lượng sản phẩm trong kho không đủ!"
        ]);
        exit;
    }

    // 4. Tạo hoặc lấy giỏ hàng của người dùng
    $conn->beginTransaction();

    $stmt = $conn->prepare("
        SELECT ma_gio_hang
        FROM gio_hang
        WHERE ma_khach_hang = ?
        FOR UPDATE
    ");
    $stmt->execute([$userId]);
    $cart = $stmt->fetch();

    if (!$cart) {
        $stmt = $conn->prepare("
            INSERT INTO gio_hang (ma_khach_hang, tong_tien)
            VALUES (?, 0)
        ");
        $stmt->execute([$userId]);
        $cartId = (int)$conn->lastInsertId();
    } else {
        $cartId = (int)$cart["ma_gio_hang"];
    }

    // 5. Kiểm tra sản phẩm đã có trong giỏ chưa
    $stmt = $conn->prepare("
        SELECT so_luong
        FROM chi_tiet_gio_hang
        WHERE ma_gio_hang = ? AND ma_chi_tiet = ?
        FOR UPDATE
    ");
    $stmt->execute([$cartId, $maChiTiet]);
    $existing = $stmt->fetch();

    $newQuantity = $soLuong;

    if ($existing) {
        $newQuantity += (int)$existing["so_luong"];
    }

    if ($newQuantity > (int)$product["so_luong_ton_kho"]) {
        $conn->rollBack();
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Tổng số lượng sản phẩm trong giỏ vượt quá tồn kho!"
        ]);
        exit;
    }

    // 6. Thêm mới hoặc cập nhật số lượng
    if ($existing) {
        $stmt = $conn->prepare("
            UPDATE chi_tiet_gio_hang
            SET so_luong = ?, thanh_tien = ? * ?
            WHERE ma_gio_hang = ? AND ma_chi_tiet = ?
        ");
        $stmt->execute([
            $newQuantity,
            $product["don_gia"],
            $newQuantity,
            $cartId,
            $maChiTiet
        ]);
    } else {
        $stmt = $conn->prepare("
            INSERT INTO chi_tiet_gio_hang
            (ma_gio_hang, ma_chi_tiet, so_luong, thanh_tien)
            VALUES (?, ?, ?, ?)
        ");
        $stmt->execute([
            $cartId,
            $maChiTiet,
            $newQuantity,
            $product["don_gia"] * $newQuantity
        ]);
    }

    // 7. Cập nhật tổng tiền giỏ hàng
    $stmt = $conn->prepare("
        UPDATE gio_hang
        SET tong_tien = (
            SELECT COALESCE(SUM(thanh_tien), 0)
            FROM chi_tiet_gio_hang
            WHERE ma_gio_hang = ?
        )
        WHERE ma_gio_hang = ?
    ");
    $stmt->execute([$cartId, $cartId]);

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Đã thêm sản phẩm vào giỏ hàng!",
        "cart_id" => $cartId
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Có lỗi xảy ra khi cập nhật giỏ hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
