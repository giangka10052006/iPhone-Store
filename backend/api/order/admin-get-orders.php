
<?php
// =====================================================
// API ADMIN LẤY DANH SÁCH ĐƠN HÀNG
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// 1. Chỉ chấp nhận GET
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Kiểm tra đăng nhập
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vui lòng đăng nhập."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Kiểm tra quyền admin
if (
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền truy cập."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    // 4. Nhận tham số tìm kiếm và lọc
    $keyword = trim($_GET["keyword"] ?? "");
    $status = trim($_GET["trang_thai"] ?? "");

    // 5. Xây dựng câu truy vấn
    $sql = "
        SELECT
            dh.ma_don_hang,
            dh.ma_khach_hang,
            dh.ten_nguoi_nhan,
            dh.so_dien_thoai,
            dh.dia_chi_giao_hang,
            dh.ghi_chu,
            dh.phuong_thuc_thanh_toan,
            dh.tong_tien,
            dh.giam_gia,
            dh.thanh_tien,
            dh.trang_thai,
            dh.trang_thai_thanh_toan,
            dh.thoi_gian_thanh_toan,
            dh.ngay_dat,

            COUNT(ct.ma_chi_tiet_don_hang) AS so_loai_san_pham,
            COALESCE(SUM(ct.so_luong), 0) AS tong_so_luong

        FROM don_hang dh

        LEFT JOIN chi_tiet_don_hang ct
            ON dh.ma_don_hang = ct.ma_don_hang

        WHERE 1 = 1
    ";

    $params = [];

    // 6. Tìm kiếm đơn hàng
    if ($keyword !== "") {
        $sql .= "
            AND (
                CAST(dh.ma_don_hang AS CHAR) LIKE :keyword
                OR dh.ten_nguoi_nhan LIKE :keyword
                OR dh.so_dien_thoai LIKE :keyword
            )
        ";

        $params[":keyword"] = "%" . $keyword . "%";
    }

    // 7. Lọc trạng thái
    $allowedStatuses = [
        "cho_xac_nhan",
        "da_xac_nhan",
        "dang_giao",
        "da_giao",
        "da_huy"
    ];

    if ($status !== "") {
        if (!in_array($status, $allowedStatuses, true)) {
            http_response_code(400);

            echo json_encode([
                "success" => false,
                "message" => "Trạng thái lọc không hợp lệ."
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }

        $sql .= " AND dh.trang_thai = :status";
        $params[":status"] = $status;
    }

    // 8. Gom nhóm và sắp xếp
    $sql .= "
        GROUP BY dh.ma_don_hang
        ORDER BY dh.ngay_dat DESC, dh.ma_don_hang DESC
    ";

    // 9. Thực thi truy vấn
    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 10. Trả kết quả
    echo json_encode([
        "success" => true,
        "message" => "Lấy danh sách đơn hàng thành công.",
        "total" => count($orders),
        "orders" => $orders
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    error_log("Admin get orders error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi khi lấy danh sách đơn hàng."
    ], JSON_UNESCAPED_UNICODE);
}
