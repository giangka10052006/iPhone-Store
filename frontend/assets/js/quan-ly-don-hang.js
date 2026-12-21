// =====================================================
// 1. CẤU HÌNH API
// =====================================================

// Đường dẫn API quản lý đơn hàng
const API_ORDER = "/iPhone-Store/backend/api/order/";

const API_GET_ORDERS = API_ORDER + "admin-get-orders.php";
const API_UPDATE_ORDER = API_ORDER + "admin-update-order.php";
const API_GET_DETAIL = API_ORDER + "get-order-detail.php";
const API_DASHBOARD = "/iPhone-Store/backend/api/dashboard/get-dashboard.php";

// =====================================================
// LẤY THÔNG TIN QUẢN TRỊ VIÊN
// =====================================================

// =====================================================
// LẤY THÔNG TIN QUẢN TRỊ VIÊN
// =====================================================

async function loadAdminInfo() {
	try {
		const response = await fetch(API_DASHBOARD, {
			method: "GET",
			credentials: "same-origin",
			headers: {
				Accept: "application/json",
			},
			cache: "no-store",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể lấy thông tin admin.");
		}

		const admin = result.data?.admin || {};

		// Hiển thị tên quản trị viên
		const adminName = document.getElementById("adminName");

		if (adminName) {
			adminName.textContent = admin.name || "Quản trị viên";
		}

		// Hiển thị email quản trị viên
		const adminEmail = document.getElementById("adminEmail");

		if (adminEmail) {
			adminEmail.textContent = admin.email || "Chưa có email";
		}

		// Hiển thị chữ viết tắt trên avatar
		const adminAvatar = document.getElementById("adminAvatar");

		if (adminAvatar && admin.name) {
			const initials = admin.name
				.trim()
				.split(/\s+/)
				.slice(-2)
				.map((word) => word.charAt(0))
				.join("")
				.toUpperCase();

			adminAvatar.textContent = initials || "AD";
		}
	} catch (error) {
		console.error("Lỗi lấy thông tin admin:", error);

		document.getElementById("adminName").textContent = "Quản trị viên";

		document.getElementById("adminEmail").textContent =
			"Không thể tải thông tin";
	}
}
// =====================================================
// 2. ÁNH XẠ CÁC PHẦN TỬ GIAO DIỆN
// =====================================================

const ordersTableBody = document.getElementById("ordersTableBody");

const searchOrder = document.getElementById("searchOrder");

const filterStatus = document.getElementById("filterStatus");

const orderMessage = document.getElementById("orderMessage");

// =====================================================
// 3. DỮ LIỆU ĐƠN HÀNG
// =====================================================

let allOrders = [];

// =====================================================
// 4. ĐỊNH DẠNG TIỀN
// =====================================================

function formatMoney(value) {
	return Number(value || 0).toLocaleString("vi-VN") + " đ";
}

// =====================================================
// 5. ĐỊNH DẠNG NGÀY
// =====================================================

function formatDate(value) {
	if (!value) return "--";

	const date = new Date(String(value).replace(" ", "T"));

	if (isNaN(date.getTime())) {
		return value;
	}

	return date.toLocaleString("vi-VN");
}

// =====================================================
// 6. CHUYỂN MÃ TRẠNG THÁI THÀNH TÊN
// =====================================================

function getStatusName(status) {
	const statuses = {
		cho_xac_nhan: "Chờ xác nhận",

		da_xac_nhan: "Đã xác nhận",

		dang_giao: "Đang giao",

		da_giao: "Đã giao",

		da_huy: "Đã hủy",
	};

	return statuses[status] || status || "Không xác định";
}

// =====================================================
// 7. TÊN PHƯƠNG THỨC THANH TOÁN
// =====================================================

function getPaymentName(method) {
	const methods = {
		cod: "Thanh toán COD",

		banking: "Chuyển khoản",
	};

	return methods[method] || method || "--";
}

// =====================================================
// 8. HIỂN THỊ TRẠNG THÁI
// =====================================================

function renderStatus(status) {
	return `
        <span class="status-badge status-${status}">
            ${getStatusName(status)}
        </span>
    `;
}

// =====================================================
// 9. LẤY DANH SÁCH ĐƠN HÀNG
// =====================================================

async function loadOrders() {
	ordersTableBody.innerHTML = `
        <tr>
            <td colspan="9" class="empty-message">
                Đang tải dữ liệu...
            </td>
        </tr>
    `;

	orderMessage.textContent = "Đang tải danh sách đơn hàng...";

	try {
		const keyword = searchOrder.value.trim();
		const status = filterStatus.value;

		const params = new URLSearchParams();

		if (keyword) {
			params.append("keyword", keyword);
		}

		if (status) {
			params.append("trang_thai", status);
		}

		// Gọi API lấy danh sách đơn hàng
		const response = await fetch(API_GET_ORDERS + "?" + params.toString(), {
			method: "GET",
			credentials: "same-origin",
			headers: {
				Accept: "application/json",
			},
		});

		// Đọc dữ liệu dạng text trước để kiểm tra lỗi
		const responseText = await response.text();

		console.log("API URL:", response.url);
		console.log("HTTP Status:", response.status);
		console.log("API Response:", responseText);

		// Chuyển dữ liệu JSON
		let result;

		try {
			result = JSON.parse(responseText);
		} catch (error) {
			throw new Error(
				"API không trả về JSON. Hãy kiểm tra đường dẫn API, đăng nhập admin hoặc lỗi PHP.",
			);
		}

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể tải danh sách đơn hàng.");
		}

		// API hiện tại trả danh sách trong thuộc tính orders
		// Hỗ trợ thêm data nếu sau này thay đổi cấu trúc API
		allOrders = Array.isArray(result.orders)
			? result.orders
			: Array.isArray(result.data)
				? result.data
				: [];

		// Hiển thị danh sách
		renderOrders(allOrders);

		// Cập nhật thống kê
		updateStatistics(allOrders);

		orderMessage.textContent = "Tìm thấy " + allOrders.length + " đơn hàng.";

		document.getElementById("lastUpdated").textContent =
			"Cập nhật lúc: " + new Date().toLocaleTimeString("vi-VN");
	} catch (error) {
		console.error("Lỗi tải đơn hàng:", error);

		ordersTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-message">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

		orderMessage.textContent = "Không thể tải dữ liệu đơn hàng.";
	}
}

// =====================================================
// 10. HIỂN THỊ DANH SÁCH ĐƠN HÀNG
// =====================================================

function renderOrders(orders) {
	if (!orders.length) {
		ordersTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-message">
                    Không có đơn hàng phù hợp.
                </td>
            </tr>
        `;

		return;
	}

	ordersTableBody.innerHTML = orders
		.map((order) => {
			const id = Number(order.ma_don_hang);

			const status = order.trang_thai;

			const paymentStatus = order.trang_thai_thanh_toan;

			let actions = `
            <button
                class="action-btn btn-detail"
                onclick="viewOrderDetail(${id})">
                Chi tiết
            </button>
        `;

			if (status === "cho_xac_nhan") {
				actions += `
                <button
                    class="action-btn btn-update"
                    onclick="updateOrderStatus(${id}, 'da_xac_nhan')">
                    Xác nhận
                </button>

                <button
                    class="action-btn btn-cancel"
                    onclick="updateOrderStatus(${id}, 'da_huy')">
                    Hủy
                </button>
            `;
			} else if (status === "da_xac_nhan") {
				actions += `
                <button
                    class="action-btn btn-update"
                    onclick="updateOrderStatus(${id}, 'dang_giao')">
                    Giao hàng
                </button>

                <button
                    class="action-btn btn-cancel"
                    onclick="updateOrderStatus(${id}, 'da_huy')">
                    Hủy
                </button>
            `;
			} else if (status === "dang_giao") {
				actions += `
                <button
                    class="action-btn btn-update"
                    onclick="updateOrderStatus(${id}, 'da_giao')">
                    Đã giao
                </button>
            `;
			}

			return `

            <tr>

                <td>
                    <strong>#${id}</strong>
                </td>

                <td>
                    Khách hàng #${escapeHTML(order.ma_khach_hang)}
                </td>

                <td>
                    ${escapeHTML(order.ten_nguoi_nhan || "--")}
                </td>

                <td>
                    ${formatDate(order.ngay_dat)}
                </td>

                <td>
                    ${Number(order.tong_so_luong || 0)}
                </td>

                <td>
                    <strong>
                        ${formatMoney(order.thanh_tien)}
                    </strong>
                </td>

                <td>
                    <div>
                        ${getPaymentName(order.phuong_thuc_thanh_toan)}
                    </div>

                    <span class="${
											paymentStatus === "da_thanh_toan"
												? "payment-paid"
												: "payment-unpaid"
										}">

                        ${
													paymentStatus === "da_thanh_toan"
														? "Đã thanh toán"
														: "Chưa thanh toán"
												}

                    </span>
                </td>

                <td>
                    ${renderStatus(status)}
                </td>

                <td>
                    <div class="action-group">
                        ${actions}
                    </div>
                </td>

            </tr>

        `;
		})
		.join("");
}

// =====================================================
// 11. THỐNG KÊ ĐƠN HÀNG
// =====================================================

function updateStatistics(orders) {
	const count = (status) =>
		orders.filter((order) => order.trang_thai === status).length;

	document.getElementById("totalOrders").textContent = orders.length;

	document.getElementById("pendingOrders").textContent = count("cho_xac_nhan");

	document.getElementById("confirmedOrders").textContent = count("da_xac_nhan");

	document.getElementById("shippingOrders").textContent = count("dang_giao");

	document.getElementById("deliveredOrders").textContent = count("da_giao");
}

// =====================================================
// 12. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
// =====================================================

async function updateOrderStatus(orderId, newStatus) {
	const order = allOrders.find(
		(item) => Number(item.ma_don_hang) === Number(orderId),
	);

	if (!order) {
		alert("Không tìm thấy đơn hàng.");

		return;
	}

	const actionName = getStatusName(newStatus);

	const confirmed = confirm(
		`Bạn có chắc chắn muốn chuyển đơn hàng #${orderId} sang trạng thái "${actionName}" không?`,
	);

	if (!confirmed) return;

	try {
		const response = await fetch(API_UPDATE_ORDER, {
			method: "POST",

			credentials: "same-origin",

			headers: {
				"Content-Type": "application/json",
			},

			body: JSON.stringify({
				order_id: orderId,
				trang_thai: newStatus,
			}),
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Cập nhật trạng thái thất bại.");
		}

		alert("Cập nhật trạng thái đơn hàng thành công.");

		await loadOrders();
	} catch (error) {
		console.error("Lỗi cập nhật đơn hàng:", error);

		alert(error.message);
	}
}

// =====================================================
// 13. XEM CHI TIẾT ĐƠN HÀNG
// =====================================================

async function viewOrderDetail(orderId) {
	const modal = document.getElementById("orderDetailModal");

	const content = document.getElementById("orderDetailContent");

	modal.classList.add("show");

	content.innerHTML = `
        <div class="dashboard-loading">
            Đang tải thông tin đơn hàng...
        </div>
    `;

	try {
		const params = new URLSearchParams();

		params.append("id", orderId);

		const response = await fetch(API_GET_DETAIL + "?" + params.toString(), {
			method: "GET",
			credentials: "same-origin",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể lấy chi tiết đơn hàng.");
		}

		const order = result.order;
		const products = result.details || [];

		content.innerHTML = `

            <div class="detail-grid">

                <div class="detail-item">
                    <span>Mã đơn hàng</span>
                    <strong>#${escapeHTML(order.ma_don_hang)}</strong>
                </div>

                <div class="detail-item">
                    <span>Ngày đặt</span>
                    <strong>${formatDate(order.ngay_dat)}</strong>
                </div>

                <div class="detail-item">
                    <span>Người nhận</span>
                    <strong>${escapeHTML(order.ten_nguoi_nhan || "--")}</strong>
                </div>

                <div class="detail-item">
                    <span>Số điện thoại</span>
                    <strong>${escapeHTML(order.so_dien_thoai || "--")}</strong>
                </div>

                <div class="detail-item">
                    <span>Địa chỉ giao hàng</span>
                    <strong>${escapeHTML(order.dia_chi_giao_hang || "--")}</strong>
                </div>

                <div class="detail-item">
                    <span>Phương thức thanh toán</span>
                    <strong>${getPaymentName(order.phuong_thuc_thanh_toan)}</strong>
                </div>

                <div class="detail-item">
                    <span>Trạng thái đơn hàng</span>
                    <strong>${getStatusName(order.trang_thai)}</strong>
                </div>

                <div class="detail-item">
                    <span>Trạng thái thanh toán</span>
                    <strong>
                        ${
													order.trang_thai_thanh_toan === "da_thanh_toan"
														? "Đã thanh toán"
														: "Chưa thanh toán"
												}
                    </strong>
                </div>

                <div class="detail-item">
                    <span>Ghi chú</span>
                    <strong>${escapeHTML(order.ghi_chu || "Không có")}</strong>
                </div>

            </div>

            <h3>Sản phẩm trong đơn hàng</h3>

            <table class="modal-products">

                <thead>
                    <tr>
                        <th>Sản phẩm</th>
                        <th>Màu sắc</th>
                        <th>Dung lượng</th>
                        <th>SL</th>
                        <th>Thành tiền</th>
                    </tr>
                </thead>

                <tbody>

                    ${
											products.length
												? products
														.map(
															(product) => `
                                <tr>
                                    <td>${escapeHTML(product.ten_san_pham || "--")}</td>
                                    <td>${escapeHTML(product.mau_sac || "--")}</td>
                                    <td>${escapeHTML(product.dung_luong || "--")}</td>
                                    <td>${Number(product.so_luong || 0)}</td>
                                    <td>${formatMoney(product.thanh_tien)}</td>
                                </tr>
                            `,
														)
														.join("")
												: `
                                <tr>
                                    <td colspan="5" class="empty-message">
                                        Không có dữ liệu sản phẩm.
                                    </td>
                                </tr>
                            `
										}

                </tbody>

            </table>

            <div class="modal-total">
                Tổng tiền: ${formatMoney(order.thanh_tien)}
            </div>

        `;
	} catch (error) {
		console.error("Lỗi xem chi tiết:", error);

		content.innerHTML = `
            <div class="empty-message">
                ${escapeHTML(error.message)}
            </div>
        `;
	}
}

// =====================================================
// 14. ĐÓNG MODAL
// =====================================================

function closeModal() {
	document.getElementById("orderDetailModal").classList.remove("show");
}

// =====================================================
// 15. CHỐNG CHÈN HTML
// =====================================================

function escapeHTML(value) {
	return String(value ?? "").replace(/[&<>"']/g, (char) => {
		const entities = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#039;",
		};

		return entities[char];
	});
}

// =====================================================
// 16. KHỞI TẠO SỰ KIỆN
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	loadAdminInfo();

	// Tải danh sách đơn hàng
	loadOrders();

	// Sự kiện tìm kiếm
	let searchTimeout = null;

	searchOrder.addEventListener("input", function () {
		clearTimeout(searchTimeout);

		searchTimeout = setTimeout(() => {
			loadOrders();
		}, 350);
	});

	// Sự kiện lọc trạng thái
	filterStatus.addEventListener("change", loadOrders);

	// Sự kiện làm mới
	document
		.getElementById("btnRefreshOrders")
		.addEventListener("click", loadOrders);

	// Sự kiện đóng modal
	document
		.getElementById("btnCloseModal")
		.addEventListener("click", closeModal);

	// Đóng modal khi nhấn bên ngoài
	document
		.getElementById("orderDetailModal")
		.addEventListener("click", function (event) {
			if (event.target === this) {
				closeModal();
			}
		});

	// Khởi tạo icon
	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}
});
