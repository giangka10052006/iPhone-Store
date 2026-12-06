
<?php
// =====================================================
// API DASHBOARD - IHUB ADMIN
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../config/database.php";

// =====================================================
// 1. KIỂM TRA QUYỀN ADMIN
// =====================================================

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền truy cập Dashboard."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $year = (int) date("Y");
    $month = (int) date("m");

    // =====================================================
    // 2. THÔNG TIN ADMIN
    // =====================================================

    $stmt = $conn->prepare("
        SELECT ho_ten, email
        FROM nguoi_dung
        WHERE id = :id
          AND vai_tro = 'admin'
        LIMIT 1
    ");

    $stmt->execute([
        ":id" => $_SESSION["user_id"]
    ]);

    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$admin) {
        throw new Exception("Không tìm thấy thông tin quản trị viên.");
    }

    // =====================================================
    // 3. THỐNG KÊ TỔNG QUAN
    // =====================================================

    // Doanh thu tháng hiện tại: chỉ tính đơn đã thanh toán
    $stmt = $conn->prepare("
        SELECT COALESCE(SUM(thanh_tien), 0)
        FROM don_hang
        WHERE trang_thai_thanh_toan = 'da_thanh_toan'
          AND YEAR(ngay_dat) = :year
          AND MONTH(ngay_dat) = :month
    ");

    $stmt->execute([
        ":year" => $year,
        ":month" => $month
    ]);

    $monthlyRevenue = (float) $stmt->fetchColumn();

    // Tổng số đơn hàng
    $stmt = $conn->query("
        SELECT COUNT(*)
        FROM don_hang
    ");

    $totalOrders = (int) $stmt->fetchColumn();

    // Đơn hàng chờ xác nhận
    $stmt = $conn->prepare("
        SELECT COUNT(*)
        FROM don_hang
        WHERE trang_thai = 'cho_xac_nhan'
    ");

    $stmt->execute();

    $pendingOrders = (int) $stmt->fetchColumn();

    // Tổng sản phẩm đang kinh doanh
    $stmt = $conn->query("
        SELECT COUNT(*)
        FROM san_pham
        WHERE trang_thai_kinh_doanh = 1
    ");

    $totalProducts = (int) $stmt->fetchColumn();

    // Tổng khách hàng
    $stmt = $conn->query("
        SELECT COUNT(*)
        FROM nguoi_dung
        WHERE vai_tro = 'customer'
    ");

    $totalCustomers = (int) $stmt->fetchColumn();

    // Khách hàng mới trong tháng hiện tại
    $stmt = $conn->prepare("
        SELECT COUNT(*)
        FROM nguoi_dung
        WHERE vai_tro = 'customer'
          AND YEAR(ngay_tao) = :year
          AND MONTH(ngay_tao) = :month
    ");

    $stmt->execute([
        ":year" => $year,
        ":month" => $month
    ]);

    $newCustomers = (int) $stmt->fetchColumn();

    // =====================================================
    // 4. THỐNG KÊ TỒN KHO
    // =====================================================

    // Đếm số phiên bản đang kinh doanh có tồn kho dưới hoặc bằng 5
    $stmt = $conn->query("
        SELECT COUNT(*)
        FROM chi_tiet_san_pham ct
        INNER JOIN san_pham sp
            ON sp.ma_san_pham = ct.ma_san_pham
        WHERE sp.trang_thai_kinh_doanh = 1
          AND ct.so_luong_ton_kho <= 5
    ");

    $lowStockCount = (int) $stmt->fetchColumn();

    // =====================================================
    // 5. ĐƠN HÀNG GẦN ĐÂY
    // =====================================================
    $stmt = $conn->prepare("
        SELECT
            dh.ma_don_hang,
            dh.ten_nguoi_nhan,
            dh.thanh_tien,
            dh.trang_thai,

            COALESCE(
                GROUP_CONCAT(
                    DISTINCT ctdh.ten_san_pham
                    ORDER BY ctdh.ten_san_pham
                    SEPARATOR ', '
                ),
                'Không có sản phẩm'
            ) AS san_pham

        FROM don_hang dh

        LEFT JOIN chi_tiet_don_hang ctdh
            ON ctdh.ma_don_hang = dh.ma_don_hang

        WHERE dh.ngay_dat >= :start_date
          AND dh.ngay_dat < :end_date

        GROUP BY
            dh.ma_don_hang,
            dh.ten_nguoi_nhan,
            dh.thanh_tien,
            dh.trang_thai,
            dh.ngay_dat

        ORDER BY
            dh.ngay_dat DESC,
            dh.ma_don_hang DESC

        LIMIT 10
    ");

    $startDate = date("Y-m-01 00:00:00");
    $endDate = date("Y-m-01 00:00:00", strtotime("first day of next month"));

    $stmt->execute([
        ":start_date" => $startDate,
        ":end_date" => $endDate
    ]);

    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================================
    // 6. DANH SÁCH SẢN PHẨM SẮP HẾT HÀNG
    // =====================================================

    $stmt = $conn->query("
        SELECT
            sp.ten_san_pham,
            ct.mau_sac,
            ct.dung_luong,
            ct.so_luong_ton_kho

        FROM chi_tiet_san_pham ct

        INNER JOIN san_pham sp
            ON sp.ma_san_pham = ct.ma_san_pham

        WHERE sp.trang_thai_kinh_doanh = 1
          AND ct.so_luong_ton_kho <= 5

        ORDER BY ct.so_luong_ton_kho ASC

        LIMIT 10
    ");

    $lowStock = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================================
    // 7. DOANH THU THEO THÁNG TRONG NĂM
    // =====================================================

    $stmt = $conn->prepare("
        SELECT
            MONTH(ngay_dat) AS thang,
            COALESCE(SUM(thanh_tien), 0) AS doanh_thu

        FROM don_hang

        WHERE trang_thai_thanh_toan = 'da_thanh_toan'
          AND YEAR(ngay_dat) = :year

        GROUP BY MONTH(ngay_dat)

        ORDER BY thang ASC
    ");

    $stmt->execute([
        ":year" => $year
    ]);

    $monthlyRevenueData = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================================
    // 8. TRẢ KẾT QUẢ
    // =====================================================

    echo json_encode([
        "success" => true,
        "message" => "Lấy dữ liệu Dashboard thành công.",

        "data" => [
            "admin" => [
                "name" => $admin["ho_ten"],
                "email" => $admin["email"]
            ],

            "statistics" => [
                "monthly_revenue" => $monthlyRevenue,
                "total_orders" => $totalOrders,
                "pending_orders" => $pendingOrders,
                "total_products" => $totalProducts,
                "total_customers" => $totalCustomers,
                "new_customers" => $newCustomers,
                "low_stock_count" => $lowStockCount
            ],

            "recent_orders" => $recentOrders,

            "low_stock" => $lowStock,

            "monthly_revenue" => $monthlyRevenueData,

            "year" => $year
        ]

    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    error_log("Dashboard database error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi truy vấn dữ liệu Dashboard."
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    error_log("Dashboard error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
