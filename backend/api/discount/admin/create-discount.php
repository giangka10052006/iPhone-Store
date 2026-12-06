
<?php
// =====================================================
// API THÊM KHUYẾN MÃI - ADMIN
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

// 5. Kiểm tra dữ liệu
if (
    $maCode === "" ||
    $tenKhuyenMai === "" ||
    !in_array($loaiGiamGia, ["percent", "fixed"], true) ||
    !in_array($phamVi, ["all"], true)
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng nhập đầy đủ thông tin hợp lệ."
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

if (
    $loaiGiamGia === "percent" &&
    $giaTriGiam > 100
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Phần trăm giảm giá không được vượt quá 100%."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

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

if (
    $loaiGiamGia === "fixed" &&
    $giamToiDa !== null
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Mức giảm tối đa chỉ áp dụng cho mã giảm theo phần trăm."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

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

if (!in_array($trangThai, [0, 1], true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Trạng thái không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 6. Kiểm tra thời gian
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

// 7. Thêm vào database
try {
    // Kiểm tra mã trùng
    $checkSql = "
        SELECT id
        FROM ma_giam_gia
        WHERE ma_code = ?
        LIMIT 1
    ";

    $checkStmt = $conn->prepare($checkSql);
    $checkStmt->execute([$maCode]);

    if ($checkStmt->fetch()) {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "Mã khuyến mãi đã tồn tại."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $sql = "
        INSERT INTO ma_giam_gia (
            ma_code,
            ten_khuyen_mai,
            pham_vi_ap_dung,
            mo_ta,
            loai_giam_gia,
            gia_tri_giam,
            don_hang_toi_thieu,
            giam_toi_da,
            ngay_bat_dau,
            ngay_ket_thuc,
            so_luong,
            da_su_dung,
            trang_thai
        ) VALUES (
            :ma_code,
            :ten_khuyen_mai,
            :pham_vi_ap_dung,
            :mo_ta,
            :loai_giam_gia,
            :gia_tri_giam,
            :don_hang_toi_thieu,
            :giam_toi_da,
            :ngay_bat_dau,
            :ngay_ket_thuc,
            :so_luong,
            0,
            :trang_thai
        )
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
        ":trang_thai" => $trangThai
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Thêm khuyến mãi thành công.",
        "id" => $conn->lastInsertId()
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể thêm khuyến mãi vào database."
    ], JSON_UNESCAPED_UNICODE);
}
