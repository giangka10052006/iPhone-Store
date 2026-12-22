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

    // =====================================================
    // 2. KHỞI TẠO THỜI GIAN VÀ CHẾ ĐỘ THỐNG KÊ
    // =====================================================

    $today = new DateTimeImmutable("today");

    $year = (int) $today->format("Y");
    $month = (int) $today->format("m");

    // Mặc định thống kê theo tháng
    $period = $_GET["period"] ?? "month";

    if (!in_array($period, ["week", "month"], true)) {
        $period = "month";
    }

    // =====================================================
    // 3. THÔNG TIN ADMIN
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
        throw new Exception(
            "Không tìm thấy thông tin quản trị viên."
        );
    }

    // =====================================================
    // 4. THỐNG KÊ TỔNG QUAN
    // =====================================================

    // Doanh thu tháng hiện tại
    // Chỉ tính đơn hàng đã thanh toán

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

    $stmt = $conn->query("
        SELECT COUNT(*)
        FROM don_hang
        WHERE trang_thai = 'cho_xac_nhan'
    ");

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
    // 5. THỐNG KÊ TỒN KHO
    // =====================================================

    // Đếm số phiên bản đang kinh doanh có tồn kho <= 5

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
    // 6. ĐƠN HÀNG GẦN ĐÂY TRONG THÁNG
    // =====================================================

    $startMonth = $today
        ->modify("first day of this month")
        ->format("Y-m-d 00:00:00");

    $endMonth = $today
        ->modify("first day of next month")
        ->format("Y-m-d 00:00:00");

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

    $stmt->execute([
        ":start_date" => $startMonth,
        ":end_date" => $endMonth
    ]);

    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================================
    // 7. DANH SÁCH SẢN PHẨM SẮP HẾT HÀNG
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

        ORDER BY
            ct.so_luong_ton_kho ASC

        LIMIT 10
    ");

    $lowStock = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // =====================================================
    // 8. DOANH THU THEO 12 THÁNG TRONG NĂM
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
    // 9. XÁC ĐỊNH KHOẢNG THỜI GIAN THỐNG KÊ
    // =====================================================

    if ($period === "week") {

        // Bắt đầu từ thứ 2 của tuần hiện tại

        $startDate = $today->modify("monday this week");

        // Kết thúc trước 00:00 thứ 2 tuần tiếp theo

        $endDate = $startDate->modify("+7 days");

    } else {

        // Bắt đầu từ ngày đầu tháng hiện tại

        $startDate = $today->modify("first day of this month");

        // Kết thúc trước ngày đầu tháng tiếp theo

        $endDate = $startDate->modify("+1 month");
    }

    $startDateString = $startDate->format("Y-m-d");
    $endDateString = $endDate->format("Y-m-d");

    // =====================================================
    // 10. TỔNG DOANH THU THEO TUẦN / THÁNG
    // =====================================================

    // Chỉ tính đơn hàng đã thanh toán thành công
    // Khoảng thời gian lấy theo chế độ đang chọn

    $stmt = $conn->prepare("
        SELECT COALESCE(SUM(thanh_tien), 0)

        FROM don_hang

        WHERE trang_thai_thanh_toan = 'da_thanh_toan'
          AND ngay_dat >= :start_date
          AND ngay_dat < :end_date
    ");

    $stmt->execute([
        ":start_date" => $startDateString . " 00:00:00",
        ":end_date" => $endDateString . " 00:00:00"
    ]);

    $periodRevenue = (float) $stmt->fetchColumn();

    // =====================================================
    // 11. TRUY VẤN SỐ ĐƠN HÀNG THEO TỪNG NGÀY
    // =====================================================

    $stmt = $conn->prepare("
        SELECT
            DATE(ngay_dat) AS ngay,
            COUNT(*) AS so_don

        FROM don_hang

        WHERE ngay_dat >= :start_date
          AND ngay_dat < :end_date

        GROUP BY DATE(ngay_dat)

        ORDER BY ngay ASC
    ");

    $stmt->execute([
        ":start_date" => $startDateString . " 00:00:00",
        ":end_date" => $endDateString . " 00:00:00"
    ]);

    $ordersByDate = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

    // =====================================================
    // 12. BỔ SUNG NGÀY KHÔNG CÓ ĐƠN HÀNG
    // =====================================================

    $orderStatistics = [];

    $numberOfDays = $period === "week"
        ? 7
        : (int) $today->format("t");

    for ($i = 0; $i < $numberOfDays; $i++) {

        $date = $startDate->modify("+{$i} days");

        $dateString = $date->format("Y-m-d");

        $orderStatistics[] = [
            "ngay" => $dateString,
            "so_don" => (int) ($ordersByDate[$dateString] ?? 0)
        ];
    }

    // =====================================================
    // 13. TRẢ KẾT QUẢ
    // =====================================================

    echo json_encode([

        "success" => true,

        "message" => "Lấy dữ liệu Dashboard thành công.",

        "data" => [

            // Thông tin quản trị viên

            "admin" => [
                "name" => $admin["ho_ten"],
                "email" => $admin["email"]
            ],

            // Thống kê tổng quan

            "statistics" => [
                "monthly_revenue" => $monthlyRevenue,
                "total_orders" => $totalOrders,
                "pending_orders" => $pendingOrders,
                "total_products" => $totalProducts,
                "total_customers" => $totalCustomers,
                "new_customers" => $newCustomers,
                "low_stock_count" => $lowStockCount
            ],

            // Đơn hàng gần đây

            "recent_orders" => $recentOrders,

            // Sản phẩm sắp hết hàng

            "low_stock" => $lowStock,

            // Doanh thu theo 12 tháng trong năm

            "monthly_revenue" => $monthlyRevenueData,

            // Số lượng đơn hàng theo tuần / tháng

            "order_statistics" => $orderStatistics,

            // Tổng doanh thu theo tuần / tháng đang chọn

            "period_revenue" => $periodRevenue,

            // Chế độ thống kê đang chọn

            "order_period" => $period,

            // Khoảng thời gian thống kê

            "order_start_date" => $startDateString,
            "order_end_date" => $endDateString,

            // Năm hiện tại

            "year" => $year
        ]

    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    error_log(
        "Dashboard database error: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Lỗi truy vấn dữ liệu Dashboard."
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {

    error_log(
        "Dashboard error: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
