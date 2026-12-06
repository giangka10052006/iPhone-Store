
<?php
// =====================================================
// API CẬP NHẬT KHUYẾN MÃI - ADMIN
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../../config/database.php";

// 1. Kiểm tra quyền admin
if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền thực hiện chức năng này."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Lấy dữ liệu JSON
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Dữ liệu gửi lên không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 4. Nhận dữ liệu
$id = filter_var($data["id"] ?? null, FILTER_VALIDATE_INT);

$maCode = strtoupper(trim($data["ma_code"] ?? ""));
$tenKhuyenMai = trim($data["ten_khuyen_mai"] ?? "");
$phamVi = trim($data["pham_vi_ap_dung"] ?? "all");
$moTa = trim($data["mo_ta"] ?? "");

$loaiGiamGia = trim($data["loai_giam_gia"] ?? "");
$giaTriGiam = $data["gia_tri_giam"] ?? null;

$donHangToiThieu = $data["don_hang_toi_thieu"] ?? 0;
$giamToiDa = $data["giam_toi_da"] ?? null;

$ngayBatDau = $data["ngay_bat_dau"] ?? null;
$ngayKetThuc = $data["ngay_ket_thuc"] ?? null;

$soLuong = $data["so_luong"] ?? null;
$trangThai = isset($data["trang_thai"])
    ? (int)$data["trang_thai"]
    : 1;

// 5. Kiểm tra dữ liệu cơ bản
if (
    !$id ||
    $maCode === "" ||
    $tenKhuyenMai === "" ||
    !in_array($loaiGiamGia, ["percent", "fixed"], true) ||
    $phamVi !== "all"
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Thông tin khuyến mãi không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if (
    !is_numeric($giaTriGiam) ||
    (float)$giaTriGiam <= 0 ||
    !is_numeric($donHangToiThieu) ||
    (float)$donHangToiThieu < 0
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Giá trị giảm hoặc đơn hàng tối thiểu không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$giaTriGiam = (float)$giaTriGiam;
$donHangToiThieu = (float)$donHangToiThieu;

if ($loaiGiamGia === "percent" && $giaTriGiam > 100) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Phần trăm giảm giá không được vượt quá 100%."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 6. Kiểm tra mức giảm tối đa
if ($giamToiDa !== null && $giamToiDa !== "") {
    if (!is_numeric($giamToiDa) || (float)$giamToiDa <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Mức giảm tối đa không hợp lệ."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $giamToiDa = (float)$giamToiDa;
} else {
    $giamToiDa = null;
}

if ($loaiGiamGia === "fixed" && $giamToiDa !== null) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mức giảm tối đa chỉ áp dụng cho mã phần trăm."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 7. Kiểm tra số lượng
if ($soLuong !== null && $soLuong !== "") {
    if (
        !filter_var($soLuong, FILTER_VALIDATE_INT) ||
        (int)$soLuong <= 0
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Số lượng mã phải là số nguyên dương."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $soLuong = (int)$soLuong;
} else {
    $soLuong = null;
}

// Không cho giới hạn mới thấp hơn số lượt đã sử dụng
if ($soLuong !== null) {
    $checkUsed = $conn->prepare("
        SELECT da_su_dung
        FROM ma_giam_gia
        WHERE id = ?
    ");

    $checkUsed->execute([$id]);
    $used = $checkUsed->fetchColumn();

    if ($used === false) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Không tìm thấy khuyến mãi."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    if ($soLuong < (int)$used) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Số lượng mới không được nhỏ hơn số lượt đã sử dụng."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }
}

// 8. Kiểm tra trạng thái
if (!in_array($trangThai, [0, 1], true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Trạng thái không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 9. Kiểm tra thời gian
try {
    $start = $ngayBatDau
        ? new DateTime($ngayBatDau)
        : null;

    $end = $ngayKetThuc
        ? new DateTime($ngayKetThuc)
        : null;

    if (
        $start !== null &&
        $end !== null &&
        $end <= $start
    ) {
        throw new Exception("Ngày kết thúc phải sau ngày bắt đầu.");
    }
} catch (Exception $e) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Thời gian khuyến mãi không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 10. Cập nhật database
try {
    // Kiểm tra mã trùng với bản ghi khác
    $checkSql = "
        SELECT id
        FROM ma_giam_gia
        WHERE ma_code = ?
          AND id <> ?
        LIMIT 1
    ";

    $checkStmt = $conn->prepare($checkSql);
    $checkStmt->execute([$maCode, $id]);

    if ($checkStmt->fetch()) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "Mã khuyến mãi đã được sử dụng."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $sql = "
        UPDATE ma_giam_gia
        SET
            ma_code = :ma_code,
            ten_khuyen_mai = :ten_khuyen_mai,
            pham_vi_ap_dung = :pham_vi_ap_dung,
            mo_ta = :mo_ta,
            loai_giam_gia = :loai_giam_gia,
            gia_tri_giam = :gia_tri_giam,
            don_hang_toi_thieu = :don_hang_toi_thieu,
            giam_toi_da = :giam_toi_da,
            ngay_bat_dau = :ngay_bat_dau,
            ngay_ket_thuc = :ngay_ket_thuc,
            so_luong = :so_luong,
            trang_thai = :trang_thai
        WHERE id = :id
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ma_code" => $maCode,
        ":ten_khuyen_mai" => $tenKhuyenMai,
        ":pham_vi_ap_dung" => $phamVi,
        ":mo_ta" => $moTa !== "" ? $moTa : null,
        ":loai_giam_gia" => $loaiGiamGia,
        ":gia_tri_giam" => $giaTriGiam,
        ":don_hang_toi_thieu" => $donHangToiThieu,
        ":giam_toi_da" => $giamToiDa,
        ":ngay_bat_dau" => $start
            ? $start->format("Y-m-d H:i:s")
            : null,
        ":ngay_ket_thuc" => $end
            ? $end->format("Y-m-d H:i:s")
            : null,
        ":so_luong" => $soLuong,
        ":trang_thai" => $trangThai,
        ":id" => $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Cập nhật khuyến mãi thành công."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể cập nhật khuyến mãi."
    ], JSON_UNESCAPED_UNICODE);
}
