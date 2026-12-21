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

if ($maSanPham === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Thiếu mã sản phẩm cần cập nhật."], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $conn->beginTransaction();

    if (!empty($data["toggle_only"])) {
        $status = !empty($data["status"]) ? 1 : 0;
        $stmt = $conn->prepare("UPDATE san_pham SET trang_thai_kinh_doanh = :status WHERE ma_san_pham = :id");
        $stmt->execute([":status" => $status, ":id" => $maSanPham]);
    } else {
        $name    = trim($data["name"] ?? "");
        $image   = trim($data["image"] ?? "");
        $color   = trim($data["color"] ?? "");
        $storage = trim($data["storage"] ?? "");
        $price   = isset($data["price"]) ? (float) $data["price"] : -1;
        $stock   = isset($data["stock"]) ? (int) $data["stock"] : -1;
        $status  = isset($data["status"]) ? ((int) $data["status"] ? 1 : 0) : 1;

        $danhMucId = null;
        if (isset($data["danh_muc_id"]) && is_numeric($data["danh_muc_id"]) && (int) $data["danh_muc_id"] > 0) {
            $danhMucId = (int) $data["danh_muc_id"];
            $checkDm = $conn->prepare("SELECT id FROM danh_muc WHERE id = :dm_id LIMIT 1");
            $checkDm->execute([":dm_id" => $danhMucId]);
            if (!$checkDm->fetchColumn()) {
                $danhMucId = null;
            }
        } elseif (!empty($data["category"])) {
            $checkDmName = $conn->prepare("SELECT id FROM danh_muc WHERE ten_danh_muc = :ten LIMIT 1");
            $checkDmName->execute([":ten" => trim((string) $data["category"])]);
            $foundId = $checkDmName->fetchColumn();
            if ($foundId) {
                $danhMucId = (int) $foundId;
            }
        }

        if ($name === "" || $color === "" || $storage === "" || $price < 0 || $stock < 0) {
            $conn->rollBack();
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Dữ liệu cập nhật không hợp lệ."], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $stmtSp = $conn->prepare("
            UPDATE san_pham
            SET ten_san_pham = :name,
                danh_muc_id = :danh_muc_id,
                hinh_anh = :image,
                gia_co_ban = :price,
                trang_thai_kinh_doanh = :status
            WHERE ma_san_pham = :id
        ");
        $stmtSp->execute([
            ":name"        => $name,
            ":danh_muc_id" => $danhMucId,
            ":image"       => $image !== "" ? $image : null,
            ":price"       => $price,
            ":status"      => $status,
            ":id"          => $maSanPham
        ]);

        if ($maChiTiet !== "") {
            $stmtCt = $conn->prepare("
                UPDATE chi_tiet_san_pham
                SET mau_sac = :color,
                    dung_luong = :storage,
                    don_gia = :price,
                    so_luong_ton_kho = :stock
                WHERE ma_chi_tiet = :ct_id AND ma_san_pham = :sp_id
            ");
            $stmtCt->execute([
                ":color"   => $color,
                ":storage" => $storage,
                ":price"   => $price,
                ":stock"   => $stock,
                ":ct_id"   => $maChiTiet,
                ":sp_id"   => $maSanPham
            ]);
        }
    }

    $conn->commit();
    echo json_encode([
        "success"     => true,
        "message"     => "Cập nhật sản phẩm thành công.",
        "danh_muc_id" => $danhMucId ?? null
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    if ($e->getCode() === "23000") {
        http_response_code(409);
        echo json_encode(["success" => false, "message" => "Phiên bản (màu sắc/dung lượng) đã tồn tại ở sản phẩm này."], JSON_UNESCAPED_UNICODE);
        exit;
    }
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Lỗi cập nhật sản phẩm."], JSON_UNESCAPED_UNICODE);
}