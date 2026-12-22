
<?php
// =====================================================
// API LẤY DANH SÁCH KHUYẾN MÃI - ADMIN
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../../config/database.php";

// 1. Kiểm tra quyền quản trị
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

try {
    // 2. Lấy danh sách khuyến mãi
    $sql = "
        SELECT
            id,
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

            -- Tổng số lượng mã giảm giá được phát hành
            so_luong,

            -- Tổng số lượt mã giảm giá đã sử dụng
            da_su_dung,

            -- Số lượng mã giảm giá còn lại
            CASE
                WHEN so_luong IS NULL THEN NULL
                ELSE GREATEST(so_luong - da_su_dung, 0)
            END AS so_luong_con_lai,

            trang_thai,
            ngay_tao

        FROM ma_giam_gia
        ORDER BY ngay_tao DESC, id DESC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $discounts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Trả kết quả về frontend
    echo json_encode([
        "success" => true,
        "message" => "Lấy danh sách khuyến mãi thành công.",
        "total" => count($discounts),
        "discounts" => $discounts
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    // 4. Xử lý lỗi truy vấn database
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể lấy danh sách khuyến mãi."
    ], JSON_UNESCAPED_UNICODE);
}
