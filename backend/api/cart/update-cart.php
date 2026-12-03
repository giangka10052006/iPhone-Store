
<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập để cập nhật giỏ hàng!"
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// 2. Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ!"
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// 3. Nhận dữ liệu
$data = json_decode(file_get_contents("php://input"), true);

$maChiTiet = trim($data["ma_chi_tiet"] ?? "");
$soLuong = filter_var(
    $data["so_luong"] ?? null,
    FILTER_VALIDATE_INT
);

$userId = (int) $_SESSION["user_id"];

if ($maChiTiet === "" || $soLuong === false || $soLuong === null || $soLuong < 1) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Số lượng hoặc mã sản phẩm không hợp lệ!"
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $conn->beginTransaction();

    // 4. Lấy giỏ hàng của người dùng và khóa bản ghi
    $stmt = $conn->prepare("
        SELECT ma_gio_hang
        FROM gio_hang
        WHERE ma_khach_hang = ?
        FOR UPDATE
    ");
    $stmt->execute([$userId]);

    $cart = $stmt->fetch();

    if (!$cart) {
        $conn->rollBack();

        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy giỏ hàng!"
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $cartId = (int) $cart["ma_gio_hang"];

    // 5. Kiểm tra sản phẩm trong giỏ và khóa dữ liệu liên quan
    $stmt = $conn->prepare("
        SELECT
            ct.ma_chi_tiet,
            ct.don_gia,
            ct.so_luong_ton_kho,
            sp.trang_thai_kinh_doanh
        FROM chi_tiet_gio_hang gh
        JOIN chi_tiet_san_pham ct
            ON gh.ma_chi_tiet = ct.ma_chi_tiet
        JOIN san_pham sp
            ON ct.ma_san_pham = sp.ma_san_pham
        WHERE gh.ma_gio_hang = ?
          AND gh.ma_chi_tiet = ?
        FOR UPDATE
    ");
    $stmt->execute([$cartId, $maChiTiet]);

    $product = $stmt->fetch();

    if (!$product) {
        $conn->rollBack();

        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Sản phẩm không tồn tại trong giỏ hàng!"
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 6. Kiểm tra trạng thái kinh doanh
    if (!$product["trang_thai_kinh_doanh"]) {
        $conn->rollBack();

        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Sản phẩm đã ngừng kinh doanh!"
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 7. Kiểm tra tồn kho
    if ($soLuong > (int) $product["so_luong_ton_kho"]) {
        $conn->rollBack();

        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Số lượng vượt quá số lượng tồn kho!",
            "so_luong_ton_kho" => (int) $product["so_luong_ton_kho"]
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 8. Cập nhật số lượng và thành tiền
    $thanhTien = (float) $product["don_gia"] * $soLuong;

    $stmt = $conn->prepare("
        UPDATE chi_tiet_gio_hang
        SET so_luong = ?, thanh_tien = ?
        WHERE ma_gio_hang = ? AND ma_chi_tiet = ?
    ");
    $stmt->execute([
        $soLuong,
        $thanhTien,
        $cartId,
        $maChiTiet
    ]);

    // 9. Tính lại tổng tiền giỏ hàng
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

    // 10. Lấy tổng tiền mới
    $stmt = $conn->prepare("
        SELECT tong_tien
        FROM gio_hang
        WHERE ma_gio_hang = ?
    ");
    $stmt->execute([$cartId]);

    $total = $stmt->fetch();

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Cập nhật số lượng thành công!",
        "so_luong" => $soLuong,
        "thanh_tien" => $thanhTien,
        "tong_tien" => (float) $total["tong_tien"]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Lỗi update-cart.php: " . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Có lỗi xảy ra khi cập nhật giỏ hàng!"
    ], JSON_UNESCAPED_UNICODE);
}
