(function () {
	"use strict";

	// =====================================================
	// 1. CẤU HÌNH API
	// =====================================================

	const API_URL = "/iPhone-Store/backend/api/dashboard/get-dashboard.php";

	// Mặc định hiển thị theo tháng
	let currentChartPeriod = "month";

	// Ngăn kết quả API cũ ghi đè dữ liệu mới
	let requestNumber = 0;

	// =====================================================
	// 2. CÁC HÀM TIỆN ÍCH
	// =====================================================

	const $ = (id) => document.getElementById(id);

	function formatCurrency(value) {
		return new Intl.NumberFormat("vi-VN", {
			style: "currency",
			currency: "VND",
			maximumFractionDigits: 0,
		}).format(Number(value) || 0);
	}

	function formatNumber(value) {
		return new Intl.NumberFormat("vi-VN").format(Number(value) || 0);
	}

	function escapeHTML(value) {
		return String(value ?? "").replace(/[&<>"']/g, function (char) {
			return {
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#039;",
			}[char];
		});
	}

	function showMessage(element, message, colspan = 1) {
		if (!element) return;

		element.innerHTML = `
            <tr>
                <td colspan="${colspan}" class="text-center">
                    ${escapeHTML(message)}
                </td>
            </tr>
        `;
	}

	// Chuyển Date thành YYYY-MM-DD
	function formatDateKey(date) {
		const year = date.getFullYear();

		const month = String(date.getMonth() + 1).padStart(2, "0");

		const day = String(date.getDate()).padStart(2, "0");

		return `${year}-${month}-${day}`;
	}

	// =====================================================
	// 3. CẬP NHẬT NÚT TUẦN / THÁNG
	// =====================================================

	function updatePeriodButtons() {
		const btnWeek = $("btnWeek");
		const btnMonth = $("btnMonth");

		if (btnWeek) {
			btnWeek.classList.toggle("active", currentChartPeriod === "week");
		}

		if (btnMonth) {
			btnMonth.classList.toggle("active", currentChartPeriod === "month");
		}
	}

	// =====================================================
	// 4. TẢI DỮ LIỆU DASHBOARD
	// =====================================================

	async function fetchDashboard() {
		const thisRequest = ++requestNumber;

		try {
			updatePeriodButtons();

			const url = `${API_URL}?period=${currentChartPeriod}`;

			console.log("Dashboard API URL:", url);

			const response = await fetch(url, {
				method: "GET",
				credentials: "same-origin",
				headers: {
					Accept: "application/json",
				},
				cache: "no-store",
			});

			console.log("HTTP Status:", response.status);

			if (!response.ok) {
				throw new Error("Lỗi kết nối API. Mã HTTP: " + response.status);
			}

			const responseText = await response.text();

			let result;

			try {
				result = JSON.parse(responseText);
			} catch (error) {
				console.error("API trả về dữ liệu không hợp lệ:", responseText);
				throw new Error("Dữ liệu API không phải JSON hợp lệ.");
			}

			// Bỏ qua kết quả của request cũ
			if (thisRequest !== requestNumber) {
				return;
			}

			console.log("API Response:", result);

			if (!result.success) {
				throw new Error(result.message || "Không thể tải Dashboard.");
			}

			const data = result.data || {};

			console.log("Dashboard Data:", data);

			renderDashboard(data);

			const lastUpdated = $("lastUpdated");

			if (lastUpdated) {
				lastUpdated.textContent =
					"Cập nhật lúc " + new Date().toLocaleTimeString("vi-VN");
			}
		} catch (error) {
			// Chỉ hiển thị lỗi của request mới nhất
			if (thisRequest !== requestNumber) {
				return;
			}

			console.error("Dashboard error:", error);

			showError(error.message);
		}
	}

	// =====================================================
	// 5. HIỂN THỊ THỐNG KÊ TỔNG QUAN
	// =====================================================

	function renderStatistics(stats = {}) {
		if ($("statRevenue")) {
			$("statRevenue").textContent = formatCurrency(stats.monthly_revenue);
		}

		if ($("statOrders")) {
			$("statOrders").textContent = formatNumber(stats.total_orders);
		}

		if ($("statProducts")) {
			$("statProducts").textContent = formatNumber(stats.total_products);
		}

		if ($("statCustomers")) {
			$("statCustomers").textContent = formatNumber(stats.total_customers);
		}

		if ($("revenueDescription")) {
			$("revenueDescription").textContent = "Doanh thu trong tháng hiện tại";
		}

		if ($("pendingOrders")) {
			$("pendingOrders").textContent =
				formatNumber(stats.pending_orders) + " đơn chờ xác nhận";
		}

		if ($("lowStockCount")) {
			$("lowStockCount").textContent =
				formatNumber(stats.low_stock_count) + " phiên bản sắp hết hàng";
		}

		if ($("newCustomers")) {
			$("newCustomers").textContent =
				formatNumber(stats.new_customers) + " khách hàng mới trong tháng";
		}
	}

	// =====================================================
	// 6. HIỂN THỊ THÔNG TIN QUẢN TRỊ VIÊN
	// =====================================================

	function renderAdmin(admin = {}) {
		if (admin.name && $("adminName")) {
			$("adminName").textContent = admin.name;
		}

		if (admin.email && $("adminEmail")) {
			$("adminEmail").textContent = admin.email;
		}

		if (admin.name && $("adminAvatar")) {
			const initials = admin.name
				.trim()
				.split(/\s+/)
				.slice(-2)
				.map((word) => word.charAt(0))
				.join("")
				.toUpperCase();

			$("adminAvatar").textContent = initials || "AD";
		}
	}

	// =====================================================
	// 7. HIỂN THỊ ĐƠN HÀNG GẦN ĐÂY
	// =====================================================

	function getOrderStatus(status) {
		const statuses = {
			cho_xac_nhan: {
				className: "pending",
				text: "Chờ xác nhận",
			},

			da_xac_nhan: {
				className: "confirmed",
				text: "Đã xác nhận",
			},

			dang_giao: {
				className: "shipping",
				text: "Đang giao",
			},

			da_giao: {
				className: "done",
				text: "Đã giao",
			},

			hoan_thanh: {
				className: "done",
				text: "Hoàn thành",
			},

			da_huy: {
				className: "cancelled",
				text: "Đã hủy",
			},
		};

		return (
			statuses[status] || {
				className: "pending",
				text: status || "Chưa xác định",
			}
		);
	}

	function renderRecentOrders(orders = []) {
		const tbody = $("recentOrdersBody");

		if (!tbody) return;

		if (!orders.length) {
			showMessage(tbody, "Chưa có đơn hàng nào.", 5);
			return;
		}

		tbody.innerHTML = orders
			.map((order) => {
				const status = getOrderStatus(order.trang_thai);

				return `
                <tr>
                    <td>
                        <strong>
                            #DH${escapeHTML(order.ma_don_hang)}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(order.ten_nguoi_nhan)}
                    </td>

                    <td>
                        ${escapeHTML(order.san_pham || "Chưa có thông tin")}
                    </td>

                    <td>
                        <strong>
                            ${formatCurrency(order.thanh_tien)}
                        </strong>
                    </td>

                    <td>
                        <span class="status-badge status-${escapeHTML(
													status.className,
												)}">
                            ${escapeHTML(status.text)}
                        </span>
                    </td>
                </tr>
            `;
			})
			.join("");
	}

	// =====================================================
	// 8. HIỂN THỊ CẢNH BÁO TỒN KHO
	// =====================================================

	function renderLowStock(items = []) {
		const list = $("lowStockList");

		if (!list) return;

		if (!items.length) {
			list.innerHTML = `
                <li class="low-stock-item">
                    <span>
                        Không có phiên bản sắp hết hàng
                    </span>
                </li>
            `;

			return;
		}

		list.innerHTML = items
			.map((item) => {
				return `
                <li class="low-stock-item">

                    <span>
                        ${escapeHTML(item.ten_san_pham)}
                        - ${escapeHTML(item.mau_sac)}
                        ${escapeHTML(item.dung_luong)}
                    </span>

                    <span class="stock-count">
                        Còn ${formatNumber(item.so_luong_ton_kho)}
                    </span>

                </li>
            `;
			})
			.join("");
	}

	// =====================================================
	// 9. TẠO DANH SÁCH NGÀY THEO TUẦN
	// =====================================================

	function getWeekDates() {
		const today = new Date();

		const monday = new Date(
			today.getFullYear(),
			today.getMonth(),
			today.getDate(),
		);

		const day = monday.getDay();

		// Chủ nhật = 0, thứ 2 = 1
		const distance = day === 0 ? 6 : day - 1;

		monday.setDate(monday.getDate() - distance);

		const dates = [];

		const labels = [
			"Thứ 2",
			"Thứ 3",
			"Thứ 4",
			"Thứ 5",
			"Thứ 6",
			"Thứ 7",
			"Chủ nhật",
		];

		for (let i = 0; i < 7; i++) {
			const date = new Date(monday);

			date.setDate(monday.getDate() + i);

			dates.push({
				ngay: formatDateKey(date),
				nhan: labels[i],
			});
		}

		return dates;
	}

	// =====================================================
	// 10. TẠO DANH SÁCH NGÀY THEO THÁNG
	// =====================================================

	function getMonthDates() {
		const today = new Date();

		const year = today.getFullYear();
		const month = today.getMonth();

		const daysInMonth = new Date(year, month + 1, 0).getDate();

		const dates = [];

		for (let i = 1; i <= daysInMonth; i++) {
			const date = new Date(year, month, i);

			dates.push({
				ngay: formatDateKey(date),
				nhan: String(i),
			});
		}

		return dates;
	}

	// =====================================================
	// 11. BIỂU ĐỒ SỐ LƯỢNG ĐƠN HÀNG THEO TUẦN / THÁNG
	// =====================================================

	function renderOrderChart(orderStatistics = [], period = "month") {
		// Biểu đồ sử dụng chính phần tử revenueChart trên HTML
		const container = $("revenueChart");

		if (!container) {
			console.error("Không tìm thấy phần tử revenueChart.");
			return;
		}

		// Lấy danh sách ngày theo chế độ
		const dates = period === "week" ? getWeekDates() : getMonthDates();

		// Ghép dữ liệu API vào từng ngày
		const chartData = dates.map((date) => {
			const found = orderStatistics.find((item) => item.ngay === date.ngay);

			return {
				ngay: date.ngay,
				nhan: date.nhan,
				so_don: Number(found?.so_don || 0),
			};
		});

		// Tìm số đơn hàng lớn nhất
		const maxOrders = Math.max(...chartData.map((item) => item.so_don), 1);

		// Tạo biểu đồ
		container.innerHTML = `
            <div
                class="revenue-chart"
                style="grid-template-columns: repeat(${chartData.length}, minmax(48px, 1fr));"
            >

                ${chartData
									.map((item) => {
										const height =
											item.so_don > 0
												? Math.max((item.so_don / maxOrders) * 100, 3)
												: 0;

										return `
                        <div class="revenue-chart-column">

                            <div
                                class="revenue-chart-value"
                                title="${item.so_don} đơn hàng"
                            >
                                ${formatNumber(item.so_don)} đơn
                            </div>

                            <div class="revenue-chart-bar-wrapper">

                                <div
                                    class="revenue-chart-bar"
                                    style="height: ${height}%"
                                    title="${escapeHTML(item.nhan)}: ${item.so_don} đơn hàng"
                                ></div>

                            </div>

                            <span class="revenue-chart-label">
                                ${escapeHTML(item.nhan)}
                            </span>

                        </div>
                    `;
									})
									.join("")}

            </div>
        `;

		// Cập nhật mô tả biểu đồ
		if ($("orderChartDescription")) {
			$("orderChartDescription").textContent =
				period === "week"
					? "Số lượng đơn hàng từ thứ 2 đến Chủ nhật"
					: "Số lượng đơn hàng trong tháng hiện tại";
		}

		// Cập nhật tiêu đề năm nếu có
		if ($("chartYear")) {
			$("chartYear").textContent = "Năm " + new Date().getFullYear();
		}

		console.log("Biểu đồ đơn hàng:", period, chartData);
	}

	// =====================================================
	// 12. RENDER TOÀN BỘ DASHBOARD
	// =====================================================

	function renderDashboard(data = {}) {
		renderAdmin(data.admin || {});

		renderStatistics(data.statistics || {});

		renderRecentOrders(data.recent_orders || []);

		renderLowStock(data.low_stock || []);

		// Biểu đồ đơn hàng theo tuần / tháng
		renderOrderChart(data.order_statistics || [], currentChartPeriod);

		updatePeriodButtons();
	}

	// =====================================================
	// 13. CHUYỂN ĐỔI TUẦN / THÁNG
	// =====================================================

	function changeChartPeriod(period) {
		if (period !== "week" && period !== "month") {
			return;
		}

		// Không gọi API nếu đang chọn chế độ hiện tại
		if (currentChartPeriod === period) {
			return;
		}

		currentChartPeriod = period;

		// Cập nhật nút active ngay lập tức
		updatePeriodButtons();

		// Gọi lại API để lấy dữ liệu mới
		fetchDashboard();
	}

	// =====================================================
	// 14. HIỂN THỊ LỖI
	// =====================================================

	function showError(message) {
		if ($("recentOrdersBody")) {
			showMessage(
				$("recentOrdersBody"),
				message || "Không thể tải đơn hàng.",
				5,
			);
		}

		if ($("lowStockList")) {
			$("lowStockList").innerHTML = `
                <li class="low-stock-item">
                    <span>
                        Không thể tải dữ liệu tồn kho
                    </span>
                </li>
            `;
		}

		if ($("revenueChart")) {
			$("revenueChart").innerHTML = `
                <p class="dashboard-loading">
                    Không thể tải biểu đồ đơn hàng.
                </p>
            `;
		}
	}

	// =====================================================
	// 15. KHỞI TẠO DASHBOARD
	// =====================================================

	document.addEventListener("DOMContentLoaded", function () {
		// Mặc định chọn tháng
		currentChartPeriod = "month";

		// Cập nhật trạng thái nút
		updatePeriodButtons();

		// Tải dữ liệu Dashboard lần đầu
		fetchDashboard();

		// Nút làm mới
		const btnRefresh = $("btnRefreshOrders");

		if (btnRefresh) {
			btnRefresh.addEventListener("click", async function () {
				btnRefresh.disabled = true;

				try {
					await fetchDashboard();
				} finally {
					btnRefresh.disabled = false;
				}
			});
		}

		// Nút theo tuần
		const btnWeek = $("btnWeek");

		if (btnWeek) {
			btnWeek.addEventListener("click", function () {
				changeChartPeriod("week");
			});
		}

		// Nút theo tháng
		const btnMonth = $("btnMonth");

		if (btnMonth) {
			btnMonth.addEventListener("click", function () {
				changeChartPeriod("month");
			});
		}
	});
})();
