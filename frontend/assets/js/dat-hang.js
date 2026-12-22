// =====================================================
// 1. KHAI BÁO API
// =====================================================

const CHECKOUT_CART_API = "/iPhone-Store/backend/api/cart/get-cart.php";
const CHECKOUT_USER_API = "/iPhone-Store/backend/api/user/get-user-info.php";
const CHECKOUT_DISCOUNT_API =
	"/iPhone-Store/backend/api/discount/check-discount.php";
const CHECKOUT_AVAILABLE_DISCOUNTS_API =
	"/iPhone-Store/backend/api/discount/get-available-discounts.php";
const CREATE_ORDER_API = "/iPhone-Store/backend/api/order/create-order.php";
const CHECKOUT_PRODUCT_API =
	"/iPhone-Store/backend/api/products/get-products.php";
// =====================================================
// 2. BIẾN TOÀN CỤC
// =====================================================

let checkoutSubTotal = 0;
let appliedDiscount = null;
let checkoutTotalItems = 0;
let checkoutBuyNow = null;
// =====================================================
// 3. ĐỊNH DẠNG TIỀN TỆ
// =====================================================

function formatCheckoutPrice(price) {
	return Number(price || 0).toLocaleString("vi-VN") + "đ";
}

// =====================================================
// 4. XỬ LÝ ĐƯỜNG DẪN HÌNH ẢNH
// =====================================================

function getCheckoutImage(imagePath) {
	if (!imagePath) {
		return "../assets/images/logo.png";
	}

	let path = imagePath.trim();

	if (path.startsWith("frontend/")) {
		path = path.substring("frontend/".length);
	}

	if (path.startsWith("assets/")) {
		return "../" + path;
	}

	return path;
}

// =====================================================
// 5. LẤY THÔNG TIN NGƯỜI NHẬN
// =====================================================

async function loadCheckoutUser() {
	const savedInfo = sessionStorage.getItem("checkoutInfo");

	if (savedInfo) {
		try {
			const user = JSON.parse(savedInfo);

			document.getElementById("receiverName").value = user.receiverName || "";

			document.getElementById("receiverPhone").value = user.receiverPhone || "";

			document.getElementById("receiverAddress").value =
				user.receiverAddress || "";

			document.getElementById("orderNote").value = user.orderNote || "";

			const paymentInput = document.querySelector(
				`input[name="payment"][value="${user.payment}"]`,
			);

			if (paymentInput) {
				paymentInput.checked = true;
			}

			return;
		} catch (error) {
			console.error("Lỗi đọc thông tin nhận hàng:", error);
		}
	}

	try {
		const response = await fetch(CHECKOUT_USER_API);
		const result = await response.json();

		if (result.success && result.user) {
			document.getElementById("receiverName").value = result.user.ho_ten || "";

			document.getElementById("receiverPhone").value =
				result.user.so_dien_thoai || "";

			document.getElementById("receiverAddress").value =
				result.user.dia_chi || "";
		}
	} catch (error) {
		console.error("Lỗi lấy thông tin người nhận:", error);
	}
}

// =====================================================
// 6. LẤY SẢN PHẨM TRONG GIỎ HÀNG
// =====================================================

async function loadCheckoutCart() {
	const container = document.getElementById("checkoutItemsContainer");

	try {
		// Kiểm tra xem người dùng có đi từ nút Mua ngay không.
		const savedBuyNow = sessionStorage.getItem("buyNowItem");

		if (savedBuyNow) {
			checkoutBuyNow = JSON.parse(savedBuyNow);

			const response = await fetch(CHECKOUT_PRODUCT_API, {
				credentials: "same-origin",
			});

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error("Không thể tải thông tin sản phẩm.");
			}

			let foundProduct = null;
			let foundVariant = null;

			for (const product of result.items || []) {
				const variant = (product.variants || []).find(
					(item) =>
						String(item.ma_chi_tiet) === String(checkoutBuyNow.ma_chi_tiet),
				);

				if (variant) {
					foundProduct = product;
					foundVariant = variant;
					break;
				}
			}

			if (!foundProduct || !foundVariant) {
				throw new Error("Phiên bản sản phẩm không còn tồn tại.");
			}

			const quantity = Number(checkoutBuyNow.so_luong);
			const stock = Number(foundVariant.so_luong_ton_kho);

			if (!Number.isInteger(quantity) || quantity <= 0 || quantity > stock) {
				throw new Error(
					"Số lượng sản phẩm không hợp lệ hoặc không đủ tồn kho.",
				);
			}

			const item = {
				ma_chi_tiet: foundVariant.ma_chi_tiet,
				ten_san_pham: foundProduct.ten_san_pham,
				hinh_anh: foundProduct.hinh_anh,
				mau_sac: foundVariant.mau_sac,
				dung_luong: foundVariant.dung_luong,
				so_luong: quantity,
				thanh_tien: Number(foundVariant.don_gia) * quantity,
			};

			renderCheckoutItems([item]);

			checkoutTotalItems = quantity;
			checkoutSubTotal = Number(item.thanh_tien);
			appliedDiscount = null;

			updateCheckoutSummary();
			loadAvailableDiscounts();
			return;
		}

		// Không phải Mua ngay: giữ nguyên luồng lấy giỏ hàng.
		const response = await fetch(CHECKOUT_CART_API, {
			credentials: "same-origin",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			container.innerHTML = `
				<p style="text-align:center;padding:25px">
					Không thể tải dữ liệu giỏ hàng.
				</p>
			`;
			return;
		}

		const items = result.items || [];

		if (items.length === 0) {
			container.innerHTML = `
				<p style="text-align:center;padding:25px">
					Giỏ hàng của bạn đang trống.
					<br><br>
					<a href="gio-hang.html">Quay lại giỏ hàng</a>
				</p>
			`;

			checkoutSubTotal = 0;
			checkoutTotalItems = 0;
			appliedDiscount = null;

			updateCheckoutSummary();
			loadAvailableDiscounts();
			return;
		}

		renderCheckoutItems(items);

		checkoutTotalItems = items.reduce(
			(sum, item) => sum + Number(item.so_luong || 0),
			0,
		);

		checkoutSubTotal = items.reduce(
			(sum, item) => sum + Number(item.thanh_tien || 0),
			0,
		);

		updateCheckoutSummary();
		loadAvailableDiscounts();
	} catch (error) {
		console.error("Lỗi tải sản phẩm thanh toán:", error);

		container.innerHTML = `
			<p style="text-align:center;padding:25px">
				${error.message || "Có lỗi xảy ra khi tải sản phẩm."}
				<br><br>
				<a href="index.html">Quay lại trang chủ</a>
			</p>
		`;

		checkoutSubTotal = 0;
		checkoutTotalItems = 0;
		appliedDiscount = null;

		updateCheckoutSummary();
	}
}

// =====================================================
// 7. HIỂN THỊ SẢN PHẨM
// =====================================================

function renderCheckoutItems(items) {
	const container = document.getElementById("checkoutItemsContainer");

	container.innerHTML = items
		.map(
			(item) => `
        <div class="checkout-product-item">
            <img
                src="${getCheckoutImage(item.hinh_anh)}"
                alt="${item.ten_san_pham || "iPhone"}"
                onerror="this.onerror=null; this.src='../assets/images/logo.png';"
            >

            <div class="checkout-product-info">
                <h3>${item.ten_san_pham || "Sản phẩm"}</h3>

                <p>
                    Màu: ${item.mau_sac || "Chưa xác định"}
                    | Dung lượng: ${item.dung_luong || "Chưa xác định"}
                </p>

                <p>
                    Số lượng: ${Number(item.so_luong || 0)}
                </p>
            </div>

            <div class="checkout-product-price">
                ${formatCheckoutPrice(item.thanh_tien)}
            </div>
        </div>
    `,
		)
		.join("");
}

// =====================================================
// 8. CẬP NHẬT TỔNG TIỀN
// =====================================================

function updateCheckoutSummary() {
	const discountAmount = appliedDiscount
		? Number(appliedDiscount.so_tien_giam || 0)
		: 0;

	const finalPrice = Math.max(0, checkoutSubTotal - discountAmount);

	document.getElementById("checkoutTotalItems").textContent =
		checkoutTotalItems;

	document.getElementById("checkoutSubTotal").textContent =
		formatCheckoutPrice(checkoutSubTotal);

	document.getElementById("checkoutDiscount").textContent =
		formatCheckoutPrice(discountAmount);

	document.getElementById("checkoutFinalPrice").textContent =
		formatCheckoutPrice(finalPrice);
}

// =====================================================
// 9. HIỂN THỊ THÔNG BÁO MÃ GIẢM GIÁ
// =====================================================

function showDiscountMessage(message, type) {
	const messageElement = document.getElementById("discountMessage");

	if (!messageElement) return;

	messageElement.textContent = message;
	messageElement.className = "discount-message " + type;
}

async function loadAvailableDiscounts() {
	const container = document.getElementById("availableDiscounts");
	if (!container) return;
	if (checkoutSubTotal <= 0) {
		container.innerHTML = '<p class="available-discounts-empty">Thêm sản phẩm vào đơn để xem mã phù hợp.</p>';
		return;
	}

	container.innerHTML = '<p class="available-discounts-empty">Đang tìm mã giảm giá phù hợp...</p>';
	try {
		const response = await fetch(CHECKOUT_AVAILABLE_DISCOUNTS_API, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "same-origin",
			body: JSON.stringify({ tong_tien: checkoutSubTotal }),
		});
		const result = await response.json();
		if (!response.ok || !result.success) throw new Error(result.message || "Không thể tải mã giảm giá.");

		const discounts = result.discounts || [];
		if (!discounts.length) {
			container.innerHTML = '<p class="available-discounts-empty">Chưa có mã nào phù hợp với đơn hàng này.</p>';
			return;
		}
		const discountValue = (discount) => {
			const value = Number(discount.gia_tri_giam || 0);
			const amount = discount.loai_giam_gia === "percent"
				? Math.min(
					checkoutSubTotal * value / 100,
					discount.giam_toi_da == null ? Infinity : Number(discount.giam_toi_da),
				)
				: value;
			return Math.min(amount, checkoutSubTotal);
		};
		discounts.sort((a, b) => discountValue(b) - discountValue(a));

		container.innerHTML = discounts.map((discount) => {
			const details = `Giảm ${formatCheckoutPrice(discountValue(discount))} cho đơn này`;
			const title = discount.ten_khuyen_mai || details;
			return `<button type="button" class="available-discount" data-discount-code="${escapeCheckoutHtml(discount.ma_code)}">
				<span class="available-discount-copy"><strong>${escapeCheckoutHtml(discount.ma_code)}</strong><span>${escapeCheckoutHtml(title)} · ${escapeCheckoutHtml(details)}</span></span>
				<span class="available-discount-min">Đơn từ ${formatCheckoutPrice(discount.don_hang_toi_thieu)}</span>
			</button>`;
		}).join("");
	} catch (error) {
		container.innerHTML = '<p class="available-discounts-empty">Không tải được danh sách mã. Bạn vẫn có thể nhập mã để kiểm tra.</p>';
		console.error("Lỗi tải mã giảm giá phù hợp:", error);
	}
}

function escapeCheckoutHtml(value) {
	return String(value ?? "").replace(/[&<>"']/g, (char) => ({
		"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
	})[char]);
}

// =====================================================
// 10. ÁP DỤNG MÃ GIẢM GIÁ
// =====================================================

async function applyDiscountCode() {
	const input = document.getElementById("discountCode");
	const button = document.getElementById("applyDiscountBtn");

	const maCode = input.value.trim().toUpperCase();

	if (!maCode) {
		showDiscountMessage("Vui lòng nhập mã giảm giá!", "error");
		input.focus();
		return;
	}

	if (checkoutSubTotal <= 0) {
		showDiscountMessage("Giỏ hàng chưa có sản phẩm!", "error");
		return;
	}

	// Tránh gửi nhiều yêu cầu cùng lúc
	button.disabled = true;
	button.textContent = "Đang kiểm tra...";

	try {
		const response = await fetch(CHECKOUT_DISCOUNT_API, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				ma_code: maCode,
				tong_tien: checkoutSubTotal,
			}),
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			appliedDiscount = null;

			updateCheckoutSummary();

			showDiscountMessage(
				result.message || "Không thể áp dụng mã giảm giá!",
				"error",
			);

			return;
		}

		// Lưu thông tin mã giảm giá đang áp dụng
		appliedDiscount = result.discount;

		updateCheckoutSummary();

		showDiscountMessage(
			result.message +
				" Bạn tiết kiệm được " +
				formatCheckoutPrice(appliedDiscount.so_tien_giam),
			"success",
		);

		input.value = appliedDiscount.ma_code;

		button.textContent = "Đã áp dụng";
	} catch (error) {
		console.error("Lỗi áp dụng mã giảm giá:", error);

		appliedDiscount = null;
		updateCheckoutSummary();

		showDiscountMessage(
			"Không thể kết nối đến máy chủ. Vui lòng thử lại!",
			"error",
		);
	} finally {
		button.disabled = false;

		if (appliedDiscount) {
			button.textContent = "Đã áp dụng";
		} else {
			button.textContent = "Áp dụng";
		}
	}
}

// =====================================================
// 11. HỦY MÃ GIẢM GIÁ KHI THAY ĐỔI MÃ
// =====================================================

function resetDiscountCode() {
	appliedDiscount = null;

	updateCheckoutSummary();

	const button = document.getElementById("applyDiscountBtn");

	if (button) {
		button.textContent = "Áp dụng";
	}

	showDiscountMessage("", "");
}

// =====================================================
// 12. KHỞI TẠO TRANG
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	// Tải thông tin người nhận
	loadCheckoutUser();

	// Tải sản phẩm trong giỏ hàng
	loadCheckoutCart();

	// Nút áp dụng mã giảm giá
	const applyDiscountBtn = document.getElementById("applyDiscountBtn");

	if (applyDiscountBtn) {
		applyDiscountBtn.addEventListener("click", applyDiscountCode);
	}

	const availableDiscounts = document.getElementById("availableDiscounts");
	if (availableDiscounts) {
		availableDiscounts.addEventListener("click", (event) => {
			const option = event.target.closest("[data-discount-code]");
			if (!option) return;
			document.getElementById("discountCode").value = option.dataset.discountCode;
			applyDiscountCode();
		});
	}

	// Nhấn Enter trong ô mã giảm giá
	const discountInput = document.getElementById("discountCode");

	if (discountInput) {
		discountInput.addEventListener("keydown", function (event) {
			if (event.key === "Enter") {
				event.preventDefault();
				applyDiscountCode();
			}
		});

		// Khi sửa mã thì hủy mã đã áp dụng trước đó
		discountInput.addEventListener("input", function () {
			if (appliedDiscount) {
				resetDiscountCode();
			}
		});
	}

	// Xử lý xác nhận đặt hàng

	// Xử lý xác nhận đặt hàng
	const checkoutForm = document.getElementById("checkoutForm");

	if (checkoutForm) {
		checkoutForm.addEventListener("submit", async function (event) {
			event.preventDefault();

			const confirmOrderBtn = document.getElementById("confirmOrderBtn");
			const discountInput = document.getElementById("discountCode");

			// 1. Kiểm tra mã giảm giá
			if (
				discountInput &&
				discountInput.value.trim() !== "" &&
				!appliedDiscount
			) {
				showDiscountMessage(
					"Bạn cần áp dụng mã giảm giá trước khi đặt hàng!",
					"error",
				);

				discountInput.focus();
				return;
			}

			// 2. Lấy phương thức thanh toán
			const paymentInput = document.querySelector(
				'input[name="payment"]:checked',
			);

			if (!paymentInput) {
				alert("Vui lòng chọn phương thức thanh toán!");
				return;
			}

			// 3. Chuẩn bị dữ liệu đặt hàng
			const orderData = {
				receiverName: document.getElementById("receiverName").value.trim(),
				receiverPhone: document.getElementById("receiverPhone").value.trim(),
				receiverAddress: document
					.getElementById("receiverAddress")
					.value.trim(),
				orderNote: document.getElementById("orderNote").value.trim(),
				payment: paymentInput.value,
				ma_code: appliedDiscount ? appliedDiscount.ma_code : "",

				// Có dữ liệu thì mua riêng sản phẩm, null thì đặt hàng từ giỏ.
				buyNow: checkoutBuyNow
					? {
							ma_chi_tiet: checkoutBuyNow.ma_chi_tiet,
							so_luong: checkoutBuyNow.so_luong,
						}
					: null,
			};

			// 4. Khóa nút đặt hàng tránh nhấn nhiều lần
			confirmOrderBtn.disabled = true;
			confirmOrderBtn.textContent = "ĐANG XỬ LÝ ĐƠN HÀNG...";

			let orderCreated = false;

			try {
				// 5. Gửi dữ liệu đến PHP
				const response = await fetch(CREATE_ORDER_API, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					credentials: "same-origin",
					body: JSON.stringify(orderData),
				});

				const result = await response.json();

				// 6. Xử lý nếu đặt hàng thất bại
				if (!response.ok || !result.success) {
					alert(result.message || "Không thể tạo đơn hàng!");
					return;
				}

				// Đánh dấu đơn hàng đã được tạo
				orderCreated = true;

				// Kiểm tra URL nếu khách chọn VNPay
				if (
					orderData.payment === "vnpay" &&
					(typeof result.payment_url !== "string" ||
						!result.payment_url.startsWith("https://sandbox.vnpayment.vn/"))
				) {
					alert(
						"Đơn hàng đã được tạo nhưng đường dẫn thanh toán VNPay không hợp lệ. " +
							"Vui lòng liên hệ hỗ trợ và không đặt lại đơn hàng.",
					);

					return;
				}

				// 7. Lưu thông tin đơn hàng
				const orderInfo = {
					...result.order,
					ten_nguoi_nhan: orderData.receiverName,
					so_dien_thoai: orderData.receiverPhone,
					dia_chi_giao_hang: orderData.receiverAddress,
					phuong_thuc_thanh_toan: orderData.payment,
				};

				sessionStorage.setItem("lastOrder", JSON.stringify(orderInfo));

				// 8. Xóa thông tin nhận hàng tạm thời
				sessionStorage.removeItem("checkoutInfo");
				sessionStorage.removeItem("buyNowItem");

				// 9. Xử lý phương thức thanh toán
				if (orderData.payment === "vnpay") {
					window.location.href = result.payment_url;
					return;
				}

				// COD
				window.location.href = "don-hang-thanh-cong.html";
			} catch (error) {
				console.error("Lỗi tạo đơn hàng:", error);

				if (orderCreated) {
					alert(
						"Đơn hàng đã được tạo. Vui lòng kiểm tra lịch sử đơn hàng, " +
							"không đặt lại để tránh trùng đơn.",
					);
				} else {
					alert("Không thể kết nối đến máy chủ. Vui lòng thử lại!");
				}
			} finally {
				// Chỉ mở lại nút nếu chưa tạo được đơn hàng
				if (!orderCreated) {
					confirmOrderBtn.disabled = false;

					confirmOrderBtn.innerHTML =
						'<i data-lucide="shield-check"></i> XÁC NHẬN ĐẶT HÀNG';

					if (typeof lucide !== "undefined") {
						lucide.createIcons();
					}
				}
			}
		});
	}
});
