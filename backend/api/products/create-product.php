<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Phương thức không được hỗ trợ."], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true) ?? [];

$maSanPham = trim($data["ma_san_pham"] ?? "");
$maChiTiet = trim($data["ma_chi_tiet"] ?? "");
$name      = trim($data["name"] ?? "");
$image     = trim($data["image"] ?? "");
$color     = trim($data["color"] ?? "");
$storage   = trim($data["storage"] ?? "");
$price     = isset($data["price"]) ? (float) $data["price"] : -1;
$stock     = isset($data["stock"]) ? (int) $data["stock"] : -1;
$status    = isset($data["status"]) ? ((int) $data["status"] ? 1 : 0) : 1;

$danhMucId = null;
if (isset($data["danh_muc_id"]) && is_numeric($data["danh_muc_id"]) && (int) $data["danh_muc_id"] > 0) {
    $danhMucId = (int) $data["danh_muc_id"];
}

if ($maSanPham === "" || $name === "" || $color === "" || $storage === "" || $price < 0 || $stock < 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Vui lòng nhập đầy đủ thông tin bắt buộc."], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($maChiTiet === "") {
    $maChiTiet = "CT" . strtoupper(substr(uniqid(), -6));
}

try {
    $checkSp = $conn->prepare("SELECT COUNT(*) FROM san_pham WHERE ma_san_pham = :id");
    $checkSp->execute([":id" => $maSanPham]);
    if ((int) $checkSp->fetchColumn() > 0) {
        http_response_code(409);
        echo json_encode(["success" => false, "message" => "Mã sản phẩm đã tồn tại."], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($danhMucId !== null) {
        $checkDm = $conn->prepare("SELECT id FROM danh_muc WHERE id = :dm_id LIMIT 1");
        $checkDm->execute([":dm_id" => $danhMucId]);
        if (!$checkDm->fetchColumn()) {
            $danhMucId = null;
        }
    }

    if ($danhMucId === null && !empty($data["category"])) {
        $checkDmName = $conn->prepare("
            SELECT id FROM danh_muc
            WHERE LOWER(TRIM(ten_danh_muc)) = LOWER(TRIM(:ten))
            LIMIT 1
        ");
        $checkDmName->execute([":ten" => (string) $data["category"]]);
        $foundId = $checkDmName->fetchColumn();
        if ($foundId) {
            $danhMucId = (int) $foundId;
        }
    }

    $checkCt = $conn->prepare("SELECT COUNT(*) FROM chi_tiet_san_pham WHERE ma_chi_tiet = :ct_id");
    $checkCt->execute([":ct_id" => $maChiTiet]);
    if ((int) $checkCt->fetchColumn() > 0) {
        $maChiTiet = "CT" . strtoupper(substr(uniqid(), -6));
    }

    $conn->beginTransaction();

    $stmtSp = $conn->prepare("
        INSERT INTO san_pham (ma_san_pham, ten_san_pham, danh_muc_id, hinh_anh, gia_co_ban, trang_thai_kinh_doanh)
        VALUES (:id, :name, :danh_muc_id, :image, :price, :status)
    ");
    $stmtSp->execute([
        ":id"          => $maSanPham,
        ":name"        => $name,
        ":danh_muc_id" => $danhMucId,
        ":image"       => $image !== "" ? $image : null,
        ":price"       => $price,
        ":status"      => $status
    ]);

    $stmtCt = $conn->prepare("
        INSERT INTO chi_tiet_san_pham (ma_chi_tiet, ma_san_pham, mau_sac, dung_luong, don_gia, so_luong_ton_kho)
        VALUES (:ct_id, :sp_id, :color, :storage, :price, :stock)
    ");
    $stmtCt->execute([
        ":ct_id"   => $maChiTiet,
        ":sp_id"   => $maSanPham,
        ":color"   => $color,
        ":storage" => $storage,
        ":price"   => $price,
        ":stock"   => $stock
    ]);

    $conn->commit();

    echo json_encode([
        "success"     => true,
        "message"     => "Thêm sản phẩm thành công.",
        "ma_san_pham" => $maSanPham,
        "ma_chi_tiet" => $maChiTiet,
        "danh_muc_id" => $danhMucId
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    if ($e->getCode() === "23000") {
        http_response_code(409);
        echo json_encode(["success" => false, "message" => "Trùng dữ liệu sản phẩm hoặc phiên bản (màu/dung lượng)."], JSON_UNESCAPED_UNICODE);
        exit;
    }
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Lỗi lưu sản phẩm vào cơ sở dữ liệu."], JSON_UNESCAPED_UNICODE);
}