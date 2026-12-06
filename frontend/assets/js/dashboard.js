(function () {
	"use strict";

	// API Dashboard
	const API_URL = "../../../backend/api/dashboard/get-dashboard.php";

	// =====================================================
	// 1. CÁC HÀM TIỆN ÍCH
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

	// =====================================================
	// 2. TẢI DỮ LIỆU TỪ BACKEND
	// =====================================================

	async function fetchDashboard() {
		try {
			const response = await fetch(API_URL, {
				method: "GET",
				credentials: "same-origin",
				headers: {
					Accept: "application/json",
				},
				cache: "no-store",
			});

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(result.message || "Không thể tải dữ liệu Dashboard.");
			}

			renderDashboard(result.data || {});

			const lastUpdated = $("lastUpdated");

			if (lastUpdated) {
				lastUpdated.textContent =
					"Cập nhật lúc " + new Date().toLocaleTimeString("vi-VN");
			}
		} catch (error) {
			console.error("Dashboard error:", error);

			showError(error.message);
		}
	}

	// =====================================================
	// 3. HIỂN THỊ THỐNG KÊ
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
	// 4. HIỂN THỊ THÔNG TIN QUẢN TRỊ VIÊN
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
	// 5. HIỂN THỊ ĐƠN HÀNG GẦN ĐÂY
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
                        <strong>#DH${escapeHTML(order.ma_don_hang)}</strong>
                    </td>

                    <td>
                        ${escapeHTML(order.ten_nguoi_nhan)}
                    </td>

                    <td>
                        ${escapeHTML(order.san_pham || "Chưa có thông tin")}
                    </td>

                    <td>
                        <strong>${formatCurrency(order.thanh_tien)}</strong>
                    </td>

                    <td>
                        <span class="status-badge status-${escapeHTML(status.className)}">
                            ${escapeHTML(status.text)}
                        </span>
                    </td>
                </tr>
            `;
			})
			.join("");
	}

	// =====================================================
	// 6. HIỂN THỊ CẢNH BÁO TỒN KHO
	// =====================================================

	function renderLowStock(items = []) {
		const list = $("lowStockList");

		if (!list) return;

		if (!items.length) {
			list.innerHTML = `
                <li class="low-stock-item">
                    <span>Không có phiên bản sắp hết hàng</span>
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
	// 7. BIỂU ĐỒ DOANH THU THEO THÁNG
	// =====================================================

	function renderRevenueChart(revenue = [], year = new Date().getFullYear()) {
		const container = $("revenueChart");

		if (!container) return;

		if ($("chartYear")) {
			$("chartYear").textContent = "Năm " + year;
		}

		const months = [
			"Tháng 1",
			"Tháng 2",
			"Tháng 3",
			"Tháng 4",
			"Tháng 5",
			"Tháng 6",
			"Tháng 7",
			"Tháng 8",
			"Tháng 9",
			"Tháng 10",
			"Tháng 11",
			"Tháng 12",
		];

		const values = Array.from({ length: 12 }, (_, index) => {
			const found = revenue.find((item) => Number(item.thang) === index + 1);

			return Number(found?.doanh_thu || 0);
		});

		const maxValue = Math.max(...values, 1);

		container.innerHTML = `
            <div class="revenue-chart">
                ${months
									.map((month, index) => {
										const height =
											values[index] > 0
												? Math.max((values[index] / maxValue) * 100, 3)
												: 0;

										return `
                        <div class="revenue-chart-column">
                            <div class="revenue-chart-value">
                                ${
																	values[index] > 0
																		? formatCurrency(values[index])
																		: ""
																}
                            </div>

                            <div class="revenue-chart-bar-wrapper">
                                <div
                                    class="revenue-chart-bar"
                                    style="height: ${height}%"
                                    title="${month}: ${formatCurrency(values[index])}">
                                </div>
                            </div>

                            <span class="revenue-chart-label">
                                T${index + 1}
                            </span>
                        </div>
                    `;
									})
									.join("")}
            </div>
        `;
	}

	// =====================================================
	// 8. RENDER TOÀN BỘ DASHBOARD
	// =====================================================

	function renderDashboard(data) {
		renderAdmin(data.admin || {});
		renderStatistics(data.statistics || {});
		renderRecentOrders(data.recent_orders || []);
		renderLowStock(data.low_stock || []);

		renderRevenueChart(
			data.monthly_revenue || [],
			data.year || new Date().getFullYear(),
		);
	}

	// =====================================================
	// 9. HIỂN THỊ LỖI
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
                    <span>Không thể tải dữ liệu tồn kho</span>
                </li>
            `;
		}

		if ($("revenueChart")) {
			$("revenueChart").innerHTML = `
                <p class="dashboard-loading">
                    Không thể tải biểu đồ doanh thu.
                </p>
            `;
		}
	}

	// =====================================================
	// 10. KHỞI TẠO
	// =====================================================

	document.addEventListener("DOMContentLoaded", function () {
		fetchDashboard();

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
	});
})();
