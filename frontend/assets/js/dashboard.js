(function () {
	"use strict";

	// =====================================================
	// 1. CẤU HÌNH
	// =====================================================

	const API_URL = "/iPhone-Store/backend/api/dashboard/get-dashboard.php";

	let currentChartPeriod = "month";
	let requestNumber = 0;

	const $ = (id) => document.getElementById(id);

	// =====================================================
	// 2. CÁC HÀM TIỆN ÍCH
	// =====================================================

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

			if (!response.ok) {
				throw new Error("Lỗi kết nối API. Mã HTTP: " + response.status);
			}

			const responseText = await response.text();

			let result;

			try {
				result = JSON.parse(responseText);
			} catch (error) {
				console.error("API Response:", responseText);
				throw new Error("Dữ liệu API không phải JSON hợp lệ.");
			}

			// Bỏ qua request cũ nếu người dùng chuyển kỳ thống kê
			if (thisRequest !== requestNumber) {
				return;
			}

			if (!result.success) {
				throw new Error(result.message || "Không thể tải Dashboard.");
			}

			const data = result.data || {};

			console.log("Dashboard Data:", data);

			console.log("Doanh thu kỳ hiện tại:", data.period_revenue);

			renderDashboard(data);

			if ($("lastUpdated")) {
				$("lastUpdated").textContent =
					"Cập nhật lúc " + new Date().toLocaleTimeString("vi-VN");
			}
		} catch (error) {
			if (thisRequest !== requestNumber) {
				return;
			}

			console.error("Dashboard error:", error);
			showError(error.message);
		}
	}

	// =====================================================
	// 5. HIỂN THỊ THỐNG KÊ
	// =====================================================

	function renderStatistics(stats = {}, periodRevenue = 0, period = "month") {
		const periodText = period === "week" ? "tuần" : "tháng";

		// Tiêu đề doanh thu
		const revenueTitle = $("revenueTitle");

		if (revenueTitle) {
			revenueTitle.textContent = `Doanh thu ${periodText} này`;
		}

		// Giá trị doanh thu theo tuần hoặc tháng
		const statRevenue = $("statRevenue");

		if (statRevenue) {
			statRevenue.textContent = formatCurrency(periodRevenue);
		}

		// Tổng đơn hàng
		if ($("statOrders")) {
			$("statOrders").textContent = formatNumber(stats.total_orders);
		}

		// Tổng sản phẩm
		if ($("statProducts")) {
			$("statProducts").textContent = formatNumber(stats.total_products);
		}

		// Tổng khách hàng
		if ($("statCustomers")) {
			$("statCustomers").textContent = formatNumber(stats.total_customers);
		}

		// Mô tả doanh thu
		const revenueDescription = $("revenueDescription");

		if (revenueDescription) {
			revenueDescription.textContent = `Tổng doanh thu trong ${periodText} hiện tại`;
		}

		// Đơn hàng chờ xác nhận
		if ($("pendingOrders")) {
			$("pendingOrders").textContent =
				formatNumber(stats.pending_orders) + " đơn chờ xác nhận";
		}

		// Sản phẩm sắp hết hàng
		if ($("lowStockCount")) {
			$("lowStockCount").textContent =
				formatNumber(stats.low_stock_count) + " phiên bản sắp hết hàng";
		}

		// Khách hàng mới
		if ($("newCustomers")) {
			$("newCustomers").textContent =
				formatNumber(stats.new_customers) + " khách hàng mới trong tháng";
		}
	}

	// =====================================================
	// 6. THÔNG TIN QUẢN TRỊ VIÊN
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
	// 7. ĐƠN HÀNG GẦN ĐÂY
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
	// 8. CẢNH BÁO TỒN KHO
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
			.map(
				(item) => `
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
        `,
			)
			.join("");
	}

	// =====================================================
	// 9. DANH SÁCH NGÀY TRONG TUẦN
	// =====================================================

	function getWeekDates() {
		const today = new Date();

		const monday = new Date(
			today.getFullYear(),
			today.getMonth(),
			today.getDate(),
		);

		const day = monday.getDay();
		const distance = day === 0 ? 6 : day - 1;

		monday.setDate(monday.getDate() - distance);

		const labels = [
			"Thứ 2",
			"Thứ 3",
			"Thứ 4",
			"Thứ 5",
			"Thứ 6",
			"Thứ 7",
			"Chủ nhật",
		];

		const dates = [];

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
	// 10. DANH SÁCH NGÀY TRONG THÁNG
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
	// 11. BIỂU ĐỒ ĐƠN HÀNG
	// =====================================================

	function renderOrderChart(orderStatistics = [], period = "month") {
		const container = $("revenueChart");

		if (!container) return;

		const dates = period === "week" ? getWeekDates() : getMonthDates();

		const chartData = dates.map((date) => {
			const found = orderStatistics.find((item) => item.ngay === date.ngay);

			return {
				ngay: date.ngay,
				nhan: date.nhan,
				so_don: Number(found?.so_don || 0),
			};
		});

		const maxOrders = Math.max(...chartData.map((item) => item.so_don), 1);

		container.innerHTML = `
            <div
                class="revenue-chart"
                style="grid-template-columns: repeat(
                    ${chartData.length},
                    minmax(48px, 1fr)
                );"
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
                                ${formatNumber(item.so_don)}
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

		if ($("orderChartDescription")) {
			$("orderChartDescription").textContent =
				period === "week"
					? "Số lượng đơn hàng từ thứ 2 đến Chủ nhật"
					: "Số lượng đơn hàng trong tháng hiện tại";
		}

		console.log("Order chart:", chartData);
	}

	// =====================================================
	// 12. HIỂN THỊ TOÀN BỘ DASHBOARD
	// =====================================================

	function renderDashboard(data = {}) {
		renderAdmin(data.admin || {});

		renderStatistics(
			data.statistics || {},
			data.period_revenue ?? 0,
			currentChartPeriod,
		);

		renderRecentOrders(data.recent_orders || []);

		renderLowStock(data.low_stock || []);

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

		if (currentChartPeriod === period) {
			return;
		}

		currentChartPeriod = period;

		updatePeriodButtons();

		fetchDashboard();
	}

	// =====================================================
	// 14. XỬ LÝ KHI CÓ LỖI
	// =====================================================

	function showError(message) {
		console.error("Dashboard error:", message);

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
                    <span>Không thể tải dữ liệu tồn kho</span>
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

		if ($("statRevenue")) {
			$("statRevenue").textContent = "--";
		}
	}

	// =====================================================
	// 15. KHỞI TẠO DASHBOARD
	// =====================================================

	document.addEventListener("DOMContentLoaded", function () {
		currentChartPeriod = "month";

		updatePeriodButtons();

		// Tải dữ liệu lần đầu
		fetchDashboard();

		// Nút làm mới
		const btnRefresh = $("btnRefreshOrders");

		if (btnRefresh) {
			btnRefresh.addEventListener("click", function () {
				fetchDashboard();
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
