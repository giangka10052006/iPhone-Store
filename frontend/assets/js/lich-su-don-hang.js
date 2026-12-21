// =====================================================
// LỊCH SỬ ĐƠN HÀNG - IHUB
// =====================================================

// 1. CẤU HÌNH API
const ORDER_HISTORY_API =
	"/iPhone-Store/backend/api/order/get-order-history.php";

const ORDER_DETAIL_API = "/iPhone-Store/backend/api/order/get-order-detail.php";

const USER_INFO_API = "/iPhone-Store/backend/api/user/get-user-info.php";
const CANCEL_ORDER_API = "/iPhone-Store/backend/api/order/cancel-order.php";

// 2. BIẾN TOÀN CỤC
let allOrders = [];
let filteredOrders = [];

let currentPage = 1;
const ORDERS_PER_PAGE = 5;

// =====================================================
// 3. KHỞI TẠO TRANG
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	initializeIcons();
	setupOrderFilter();
	setupOrderModal();
	loadUserInfo();
	loadOrderHistory();
});

// =====================================================
// 4. KHỞI TẠO ICON LUCIDE
// =====================================================

function initializeIcons() {
	if (window.lucide) {
		lucide.createIcons();
	}
}

function refreshIcons() {
	if (window.lucide) {
		lucide.createIcons();
	}
}

// =====================================================
// 5. HÀM ĐỊNH DẠNG
// =====================================================

// Định dạng tiền Việt Nam
function formatCurrency(value) {
	return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

// Định dạng ngày giờ
function formatDate(value) {
	if (!value) return "Không có thông tin";

	// MySQL thường trả về YYYY-MM-DD HH:mm:ss
	const date = new Date(String(value).replace(" ", "T"));

	if (isNaN(date.getTime())) {
		return escapeHTML(String(value));
	}

	return date.toLocaleString("vi-VN", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

// Tránh chèn HTML không an toàn
function escapeHTML(value) {
	return String(value ?? "").replace(/[&<>"']/g, function (char) {
		const entities = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		};

		return entities[char];
	});
}

// =====================================================
// 6. HIỂN THỊ THÔNG BÁO
// =====================================================

function showOrderToast(message, type = "success") {
	const toast = document.getElementById("toastMessage");

	if (!toast) return;

	toast.textContent = message;

	if (type === "error") {
		toast.style.background = "#301919";
		toast.style.color = "#ffaaaa";
		toast.style.borderColor = "rgba(255, 100, 100, 0.35)";
	} else {
		toast.style.background = "#12251d";
		toast.style.color = "#a5f0c7";
		toast.style.borderColor = "rgba(58, 190, 125, 0.35)";
	}

	toast.classList.add("show");

	clearTimeout(showOrderToast.timer);

	showOrderToast.timer = setTimeout(function () {
		toast.classList.remove("show");
	}, 3000);
}

// =====================================================
// 7. LẤY THÔNG TIN TÀI KHOẢN
// =====================================================

async function loadUserInfo() {
	try {
		const response = await fetch(USER_INFO_API, {
			method: "GET",
			credentials: "same-origin",
		});

		if (response.status === 401) {
			window.location.href = "auth/dang-nhap.html";
			return;
		}

		const result = await response.json();

		if (!result.success || !result.user) return;

		const user = result.user;

		const sidebarName = document.getElementById("sidebarName");
		const sidebarEmail = document.getElementById("sidebarEmail");

		if (sidebarName) {
			sidebarName.textContent = user.ho_ten || "Thành viên iHub";
		}

		if (sidebarEmail) {
			sidebarEmail.textContent = user.email || "";
		}
	} catch (error) {
		console.error("Lỗi lấy thông tin tài khoản:", error);
	}
}

// =====================================================
// 8. LẤY LỊCH SỬ ĐƠN HÀNG
// =====================================================

async function loadOrderHistory() {
	const orderList = document.getElementById("orderList");

	if (!orderList) return;

	orderList.innerHTML = `
        <div class="order-loading">
            <i data-lucide="loader-circle"></i>
            <p>Đang tải lịch sử đơn hàng...</p>
        </div>
    `;

	refreshIcons();

	try {
		const response = await fetch(ORDER_HISTORY_API, {
			method: "GET",
			credentials: "same-origin",
		});

		if (response.status === 401) {
			window.location.href = "auth/dang-nhap.html";
			return;
		}

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể lấy lịch sử đơn hàng!");
		}

		allOrders = Array.isArray(result.orders) ? result.orders : [];

		// Mặc định hiển thị tất cả
		filteredOrders = [...allOrders];

		currentPage = 1;

		updateOrderStatistics();
		renderOrderList();
	} catch (error) {
		console.error("Lỗi lấy lịch sử đơn hàng:", error);

		orderList.innerHTML = `
            <div class="order-empty">
                <i data-lucide="alert-circle"></i>
                <h3>Không thể tải đơn hàng</h3>
                <p>${escapeHTML(error.message)}</p>
                <button class="btn-order-detail" type="button" onclick="loadOrderHistory()">
                    <i data-lucide="refresh-cw"></i>
                    Thử lại
                </button>
            </div>
        `;

		updateOrderStatistics();
		refreshIcons();
	}
}

// =====================================================
// 9. CẬP NHẬT THỐNG KÊ
// =====================================================

function updateOrderStatistics() {
	const totalOrders = document.getElementById("totalOrders");
	const pendingOrders = document.getElementById("pendingOrders");
	const completedOrders = document.getElementById("completedOrders");

	if (totalOrders) {
		totalOrders.textContent = allOrders.length;
	}

	if (pendingOrders) {
		pendingOrders.textContent = allOrders.filter(
			(order) => order.trang_thai === "cho_xac_nhan",
		).length;
	}

	if (completedOrders) {
		completedOrders.textContent = allOrders.filter(
			(order) => order.trang_thai === "da_giao",
		).length;
	}
}

// =====================================================
// 10. ÁNH XẠ TRẠNG THÁI ĐƠN HÀNG
// =====================================================

function getOrderStatus(status) {
	const statuses = {
		cho_xac_nhan: {
			label: "Chờ xác nhận",
			className: "status-pending",
		},

		da_xac_nhan: {
			label: "Đã xác nhận",
			className: "status-confirmed",
		},

		dang_giao: {
			label: "Đang giao hàng",
			className: "status-shipping",
		},

		da_giao: {
			label: "Đã giao hàng",
			className: "status-completed",
		},

		da_huy: {
			label: "Đã hủy",
			className: "status-cancelled",
		},
	};

	return (
		statuses[status] || {
			label: status || "Chưa xác định",
			className: "status-default",
		}
	);
}

// =====================================================
// 11. ÁNH XẠ PHƯƠNG THỨC THANH TOÁN
// =====================================================

function getPaymentMethod(method) {
	const methods = {
		cod: "Thanh toán khi nhận hàng",
		tien_mat: "Tiền mặt",
		chuyen_khoan: "Chuyển khoản ngân hàng",
		banking: "Chuyển khoản ngân hàng",
		bank_transfer: "Chuyển khoản ngân hàng",
	};

	return methods[method] || method || "Chưa xác định";
}

// =====================================================
// 12. ÁNH XẠ TRẠNG THÁI THANH TOÁN
// =====================================================

function getPaymentStatus(status) {
	const statuses = {
		chua_thanh_toan: "Chưa thanh toán",
		da_thanh_toan: "Đã thanh toán",
		thanh_toan_that_bai: "Thanh toán thất bại",
		cho_thanh_toan: "Chờ thanh toán",
	};

	return statuses[status] || status || "Chưa xác định";
}

// =====================================================
// 13. HIỂN THỊ DANH SÁCH ĐƠN HÀNG
// =====================================================

function renderOrderList() {
	const orderList = document.getElementById("orderList");
	const resultCount = document.getElementById("orderResultCount");

	if (!orderList) return;

	if (resultCount) {
		resultCount.textContent = `Hiển thị ${filteredOrders.length} đơn hàng`;
	}

	if (filteredOrders.length === 0) {
		orderList.innerHTML = `
            <div class="order-empty">
                <i data-lucide="package-open"></i>
                <h3>Chưa có đơn hàng nào</h3>
                <p>Không tìm thấy đơn hàng phù hợp với trạng thái đã chọn.</p>
                <a href="../index.html#products">
                    Khám phá iPhone
                </a>
            </div>
        `;

		renderPagination();
		refreshIcons();
		return;
	}

	const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;

	const currentOrders = filteredOrders.slice(
		startIndex,
		startIndex + ORDERS_PER_PAGE,
	);

	orderList.innerHTML = currentOrders
		.map((order) => {
			const status = getOrderStatus(order.trang_thai);

			const orderId = Number(order.ma_don_hang);

			const totalQuantity = Number(order.tong_so_luong || 0);
			const productTypes = Number(order.so_loai_san_pham || 0);

			return `
            <article class="order-card">

                <div class="order-card-header">

                    <div>
                        <div class="order-code">
                            Đơn hàng #${escapeHTML(order.ma_don_hang)}
                        </div>

                        <div class="order-date">
                            <i class="fa-regular fa-clock"></i>
                            ${formatDate(order.ngay_dat)}
                        </div>
                    </div>

                    <span class="order-status ${status.className}">
                        ${status.label}
                    </span>

                </div>

                <div class="order-card-body">

                    <div class="order-product-summary">

                        <div class="order-product-icon">
                            <i data-lucide="smartphone"></i>
                        </div>

                        <div class="order-product-info">
                            <strong>
                                ${totalQuantity} sản phẩm
                            </strong>

                            <p>
                                ${productTypes} loại sản phẩm khác nhau
                            </p>
                        </div>

                        <span class="order-product-quantity">
                            x${totalQuantity}
                        </span>

                    </div>

                </div>

                <div class="order-card-footer">

                    <div class="order-payment-info">
                        <span>Thanh toán</span>

                        <strong>
                            ${escapeHTML(getPaymentMethod(order.phuong_thuc_thanh_toan))}
                        </strong>

                        <span>
                            ${escapeHTML(getPaymentStatus(order.trang_thai_thanh_toan))}
                        </span>
                    </div>

                    <div class="order-total">
                        <span>Tổng thanh toán</span>

                        <strong>
                            ${formatCurrency(order.thanh_tien)}
                        </strong>
                    </div>

                </div>

                <div class="order-card-actions">
                    <button
												type="button"
												class="btn-order-detail"
												data-order-id="${orderId}"
										>
												<i data-lucide="eye"></i>
												Xem chi tiết
										</button>

										${
											order.trang_thai === "cho_xac_nhan"
												? `
												<button
														type="button"
														class="btn-cancel-order"
														data-cancel-id="${orderId}"
												>
														<i data-lucide="x-circle"></i>
														Hủy đơn hàng
												</button>
												`
												: ""
										}
                </div>

            </article>
        `;
		})
		.join("");

	// Gắn sự kiện xem chi tiết
	document.querySelectorAll("[data-order-id]").forEach((button) => {
		button.addEventListener("click", function () {
			const orderId = this.dataset.orderId;

			loadOrderDetail(orderId);
		});
	});

	// Gắn sự kiện hủy đơn hàng
	document.querySelectorAll("[data-cancel-id]").forEach((button) => {
		button.addEventListener("click", function () {
			const orderId = this.dataset.cancelId;

			cancelOrder(orderId);
		});
	});

	renderPagination();
	refreshIcons();
}

// =====================================================
// 14. BỘ LỌC TRẠNG THÁI
// =====================================================

function setupOrderFilter() {
	const statusFilter = document.getElementById("statusFilter");

	if (!statusFilter) return;

	statusFilter.addEventListener("change", function () {
		const selectedStatus = this.value;

		if (selectedStatus === "all") {
			filteredOrders = [...allOrders];
		} else {
			filteredOrders = allOrders.filter(
				(order) => order.trang_thai === selectedStatus,
			);
		}

		currentPage = 1;

		renderOrderList();
	});
}

// =====================================================
// 15. PHÂN TRANG
// =====================================================

function renderPagination() {
	const pagination = document.getElementById("orderPagination");

	if (!pagination) return;

	const totalPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);

	if (totalPages <= 1) {
		pagination.innerHTML = "";
		return;
	}

	let html = `
        <button
            type="button"
            data-page="${currentPage - 1}"
            ${currentPage === 1 ? "disabled" : ""}
        >
            <i class="fa-solid fa-chevron-left"></i>
        </button>
    `;

	for (let page = 1; page <= totalPages; page++) {
		html += `
            <button
                type="button"
                data-page="${page}"
                class="${page === currentPage ? "active" : ""}"
            >
                ${page}
            </button>
        `;
	}

	html += `
        <button
            type="button"
            data-page="${currentPage + 1}"
            ${currentPage === totalPages ? "disabled" : ""}
        >
            <i class="fa-solid fa-chevron-right"></i>
        </button>
    `;

	pagination.innerHTML = html;

	pagination.querySelectorAll("[data-page]").forEach((button) => {
		button.addEventListener("click", function () {
			const page = Number(this.dataset.page);

			if (page < 1 || page > totalPages) return;

			currentPage = page;

			renderOrderList();

			document.querySelector(".order-panel")?.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
		});
	});
}

// =====================================================
// 16. LẤY CHI TIẾT ĐƠN HÀNG
// =====================================================

async function loadOrderDetail(orderId) {
	const modal = document.getElementById("orderModal");
	const detailContent = document.getElementById("orderDetailContent");
	const modalOrderCode = document.getElementById("modalOrderCode");

	if (!modal || !detailContent) return;

	modal.classList.add("show");
	modal.setAttribute("aria-hidden", "false");

	document.body.style.overflow = "hidden";

	modalOrderCode.textContent = `Đơn hàng #${orderId}`;

	detailContent.innerHTML = `
        <div class="order-loading">
            <i data-lucide="loader-circle"></i>
            <p>Đang tải chi tiết đơn hàng...</p>
        </div>
    `;

	refreshIcons();

	try {
		const response = await fetch(
			`${ORDER_DETAIL_API}?id=${encodeURIComponent(orderId)}`,
			{
				method: "GET",
				credentials: "same-origin",
			},
		);

		if (response.status === 401) {
			window.location.href = "auth/dang-nhap.html";
			return;
		}

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể lấy chi tiết đơn hàng!");
		}

		renderOrderDetail(result.order, result.details);
	} catch (error) {
		console.error("Lỗi chi tiết đơn hàng:", error);

		detailContent.innerHTML = `
            <div class="order-empty">
                <i data-lucide="alert-circle"></i>
                <h3>Không thể tải chi tiết</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

		refreshIcons();
	}
}

// =====================================================
// 17. HIỂN THỊ CHI TIẾT ĐƠN HÀNG
// =====================================================

function renderOrderDetail(order, details) {
	const detailContent = document.getElementById("orderDetailContent");

	const status = getOrderStatus(order.trang_thai);

	const products = Array.isArray(details) ? details : [];

	const productsHTML = products
		.map((product) => {
			return `
            <div class="detail-product-item">

                <div class="detail-product-info">
                    <strong>
                        ${escapeHTML(product.ten_san_pham)}
                    </strong>

                    <p>
                        Mã phiên bản: ${escapeHTML(product.ma_chi_tiet)}
                        <br>
                        Màu sắc: ${escapeHTML(product.mau_sac)}
                        <br>
                        Dung lượng: ${escapeHTML(product.dung_luong)}
                        <br>
                        Đơn giá: ${formatCurrency(product.don_gia)}
                        <br>
                        Số lượng: ${Number(product.so_luong || 0)}
                    </p>
                </div>

                <div class="detail-product-price">
                    ${formatCurrency(product.thanh_tien)}
                </div>

            </div>
        `;
		})
		.join("");

	detailContent.innerHTML = `

        <!-- THÔNG TIN ĐƠN HÀNG -->
        <div class="detail-section">

            <h3>
                <i data-lucide="receipt"></i>
                Thông tin đơn hàng
            </h3>

            <div class="detail-info-grid">

                <div class="detail-info-item">
                    <span>Mã đơn hàng</span>
                    <strong>#${escapeHTML(order.ma_don_hang)}</strong>
                </div>

                <div class="detail-info-item">
                    <span>Ngày đặt hàng</span>
                    <strong>${formatDate(order.ngay_dat)}</strong>
                </div>

                <div class="detail-info-item">
                    <span>Trạng thái đơn hàng</span>
                    <strong class="${status.className}">
                        ${status.label}
                    </strong>
                </div>

                <div class="detail-info-item">
                    <span>Trạng thái thanh toán</span>
                    <strong>
                        ${escapeHTML(getPaymentStatus(order.trang_thai_thanh_toan))}
                    </strong>
                </div>

                <div class="detail-info-item">
                    <span>Phương thức thanh toán</span>
                    <strong>
                        ${escapeHTML(getPaymentMethod(order.phuong_thuc_thanh_toan))}
                    </strong>
                </div>

                <div class="detail-info-item">
                    <span>Thời gian thanh toán</span>
                    <strong>
                        ${
													order.thoi_gian_thanh_toan
														? formatDate(order.thoi_gian_thanh_toan)
														: "Chưa thanh toán"
												}
                    </strong>
                </div>

            </div>

        </div>

        <!-- THÔNG TIN NGƯỜI NHẬN -->
        <div class="detail-section">

            <h3>
                <i data-lucide="map-pin"></i>
                Thông tin nhận hàng
            </h3>

            <div class="detail-info-grid">

                <div class="detail-info-item">
                    <span>Người nhận</span>
                    <strong>${escapeHTML(order.ten_nguoi_nhan)}</strong>
                </div>

                <div class="detail-info-item">
                    <span>Số điện thoại</span>
                    <strong>${escapeHTML(order.so_dien_thoai)}</strong>
                </div>

                <div class="detail-info-item" style="grid-column: 1/-1">
                    <span>Địa chỉ giao hàng</span>
                    <strong>${escapeHTML(order.dia_chi_giao_hang)}</strong>
                </div>

                ${
									order.ghi_chu
										? `
                    <div class="detail-info-item" style="grid-column: 1/-1">
                        <span>Ghi chú</span>
                        <strong>${escapeHTML(order.ghi_chu)}</strong>
                    </div>
                `
										: ""
								}

            </div>

        </div>

        <!-- SẢN PHẨM -->
        <div class="detail-section">

            <h3>
                <i data-lucide="smartphone"></i>
                Sản phẩm đã đặt (${products.length})
            </h3>

            <div class="detail-product-list">
                ${
									productsHTML ||
									`
                    <p>Không có sản phẩm trong đơn hàng.</p>
                `
								}
            </div>

        </div>

        <!-- TỔNG TIỀN -->
        <div class="detail-section">

            <h3>
                <i data-lucide="wallet"></i>
                Chi tiết thanh toán
            </h3>

            <div class="detail-total">

                <div class="detail-total-row">
                    <span>Tạm tính</span>
                    <strong>${formatCurrency(order.tong_tien)}</strong>
                </div>

                <div class="detail-total-row">
                    <span>Giảm giá</span>
                    <strong>-${formatCurrency(order.giam_gia)}</strong>
                </div>

                ${
									order.ma_code_giam_gia
										? `
                    <div class="detail-total-row">
                        <span>Mã giảm giá</span>
                        <strong>${escapeHTML(order.ma_code_giam_gia)}</strong>
                    </div>
                `
										: ""
								}

                <div class="detail-total-row final">
                    <span>Tổng thanh toán</span>
                    <strong>${formatCurrency(order.thanh_tien)}</strong>
                </div>

            </div>

        </div>
    `;

	refreshIcons();
}

// =====================================================
// 18. ĐÓNG MODAL
// =====================================================

function setupOrderModal() {
	const modal = document.getElementById("orderModal");

	if (!modal) return;

	modal.querySelectorAll("[data-close-modal]").forEach((button) => {
		button.addEventListener("click", closeOrderModal);
	});

	document.addEventListener("keydown", function (event) {
		if (event.key === "Escape") {
			closeOrderModal();
		}
	});
}

function closeOrderModal() {
	const modal = document.getElementById("orderModal");

	if (!modal) return;

	modal.classList.remove("show");
	modal.setAttribute("aria-hidden", "true");

	document.body.style.overflow = "";
}


// =====================================================
// 19. HỦY ĐƠN HÀNG
// =====================================================

async function cancelOrder(orderId) {

    // 1. Xác nhận trước khi hủy
    const confirmed = confirm(
        `Bạn có chắc chắn muốn hủy đơn hàng #${orderId}?`
    );

    if (!confirmed) {
        return;
    }

    try {

        // 2. Gửi yêu cầu đến API
        const response = await fetch(CANCEL_ORDER_API, {
            method: "POST",

            credentials: "same-origin",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                order_id: Number(orderId)
            })
        });

        // 3. Nhận kết quả từ API
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Không thể hủy đơn hàng!"
            );
        }

        // 4. Thông báo thành công
        showOrderToast(
            "Hủy đơn hàng thành công!",
            "success"
        );

        // 5. Tải lại danh sách đơn hàng
        await loadOrderHistory();

    } catch (error) {

        console.error("Lỗi hủy đơn hàng:", error);

        showOrderToast(
            error.message,
            "error"
        );
    }
}
