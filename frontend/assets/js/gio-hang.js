// =====================================================
// 1. KHAI BÁO DỮ LIỆU
// =====================================================

let cartItems = [];
let discountAmount = 0;
let isCartUpdating = false;

// Địa chỉ các API giỏ hàng
const CART_API = "/iPhone-Store/backend/api/cart/get-cart.php";
const UPDATE_CART_API = "/iPhone-Store/backend/api/cart/update-cart.php";
const REMOVE_CART_API = "/iPhone-Store/backend/api/cart/remove-from-cart.php";
const CLEAR_CART_API = "/iPhone-Store/backend/api/cart/clear-cart.php";

// =====================================================
// 2. KHỞI TẠO
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}

	// Bắt sự kiện các nút trong danh sách sản phẩm
	const container = document.getElementById("cartItemsContainer");

	if (container) {
		container.addEventListener("click", handleCartClick);
	}

	loadCart();
});

// =====================================================
// 3. ĐỊNH DẠNG DỮ LIỆU
// =====================================================

function formatVND(amount) {
	return Number(amount || 0).toLocaleString("vi-VN") + "đ";
}

// Tránh dữ liệu database làm ảnh hưởng HTML
function escapeHTML(value) {
	return String(value ?? "").replace(
		/[&<>"']/g,
		(char) =>
			({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;",
			})[char],
	);
}

// =====================================================
// 4. XỬ LÝ ĐƯỜNG DẪN ẢNH
// =====================================================

function getCartProductImage(imagePath) {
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
// 5. GỌI API
// =====================================================

async function postCartAPI(apiUrl, data = {}) {
	const response = await fetch(apiUrl, {
		method: "POST",
		credentials: "same-origin",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(data),
	});

	const result = await response.json();

	if (!response.ok || !result.success) {
		throw new Error(result.message || "Có lỗi xảy ra!");
	}

	return result;
}

// =====================================================
// 6. LẤY DỮ LIỆU GIỎ HÀNG
// =====================================================

async function loadCart() {
	const container = document.getElementById("cartItemsContainer");

	try {
		const response = await fetch(CART_API, {
			method: "GET",
			credentials: "same-origin",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể tải giỏ hàng!");
		}

		cartItems = result.items || [];

		renderCart();
		calculateTotal();
	} catch (error) {
		console.error("Lỗi tải giỏ hàng:", error);

		if (container) {
			container.innerHTML = `
                <p style="text-align:center;padding:30px;">
                    ${escapeHTML(error.message || "Không thể kết nối đến máy chủ!")}
                </p>
            `;
		}

		cartItems = [];
		calculateTotal();
	}
}

// =====================================================
// 7. HIỂN THỊ DANH SÁCH SẢN PHẨM
// =====================================================

function renderCart() {
	const container = document.getElementById("cartItemsContainer");

	if (!container) return;

	if (cartItems.length === 0) {
		container.innerHTML = `
            <div style="text-align:center;padding:40px 0;color:var(--text-gray);">
                <p style="font-size:16px;margin-bottom:10px;">
                    Giỏ hàng của bạn đang trống!
                </p>

                <a href="../index.html" class="btn btn-primary"
                   style="display:inline-flex;">
                    Mua sắm ngay
                </a>
            </div>
        `;

		return;
	}

	container.innerHTML = cartItems
		.map((item) => {
			const maChiTiet = escapeHTML(item.ma_chi_tiet);
			const soLuong = Number(item.so_luong);
			const tonKho = Number(item.so_luong_ton_kho);

			return `
            <div class="cart-item" id="item-${maChiTiet}">

                <div class="item-img">
                    <img
                        src="${escapeHTML(getCartProductImage(item.hinh_anh))}"
                        alt="${escapeHTML(item.ten_san_pham)}"
                        onerror="this.onerror=null; this.src='../assets/images/logo.png';"
                        style="width:100%;height:100%;object-fit:contain;"
                    >
                </div>

                <div class="item-info">
                    <h3 class="item-name">
                        ${escapeHTML(item.ten_san_pham)}
                    </h3>

                    <p class="item-meta">
                        Dung lượng: ${escapeHTML(item.dung_luong)}
                        | Màu: ${escapeHTML(item.mau_sac)}
                    </p>

                    <span class="item-price">
                        ${formatVND(item.don_gia)}
                    </span>
                </div>

                <div class="item-qty">

                    <button
                        class="qty-btn"
                        data-action="decrease"
                        data-id="${maChiTiet}"
                        title="Giảm số lượng"
                    >-</button>

                    <span class="qty-val" id="qty-${maChiTiet}">
                        ${soLuong}
                    </span>

                    <button
                        class="qty-btn"
                        data-action="increase"
                        data-id="${maChiTiet}"
                        ${soLuong >= tonKho ? "disabled" : ""}
                        title="Tăng số lượng"
                    >+</button>

                </div>

                <div class="item-total" id="total-${maChiTiet}">
                    ${formatVND(item.thanh_tien)}
                </div>

                <button
                    class="remove-btn"
                    data-action="remove"
                    data-id="${maChiTiet}"
                    title="Xóa sản phẩm"
                >
                    <i data-lucide="trash-2"></i>
                </button>

            </div>
        `;
		})
		.join("");

	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}
}

function handleCartClick(event) {
	const button = event.target.closest("button[data-action]");

	if (!button || isCartUpdating || button.disabled) {
		return;
	}

	const action = button.dataset.action;
	const maChiTiet = button.dataset.id;

	const item = cartItems.find((product) => product.ma_chi_tiet === maChiTiet);

	if (!item) return;

	const soLuong = Number(item.so_luong);

	if (action === "increase") {
		updateQty(maChiTiet, soLuong + 1);
	}

	if (action === "decrease") {
		if (soLuong === 1) {
			const confirmed = confirm(
				"Sản phẩm đang có số lượng là 1. Bạn có muốn xóa sản phẩm này khỏi giỏ hàng không?",
			);

			if (confirmed) {
				removeItem(maChiTiet);
			}

			return;
		}

		updateQty(maChiTiet, soLuong - 1);
	}

	if (action === "remove") {
		removeItem(maChiTiet);
	}
}

// =====================================================
// 9. CẬP NHẬT SỐ LƯỢNG SẢN PHẨM
// =====================================================

async function updateQty(maChiTiet, soLuongMoi) {
	if (isCartUpdating) return;

	if (soLuongMoi < 1) return;

	const item = cartItems.find((product) => product.ma_chi_tiet === maChiTiet);

	if (!item) return;

	if (soLuongMoi > Number(item.so_luong_ton_kho)) {
		alert("Số lượng vượt quá tồn kho!");
		return;
	}

	isCartUpdating = true;

	try {
		const result = await postCartAPI(UPDATE_CART_API, {
			ma_chi_tiet: maChiTiet,
			so_luong: soLuongMoi,
		});

		// Tải lại dữ liệu mới nhất từ database
		await loadCart();
	} catch (error) {
		alert(error.message);
	} finally {
		isCartUpdating = false;
	}
}

// =====================================================
// 10. XÓA MỘT SẢN PHẨM
// =====================================================

async function removeItem(maChiTiet) {
	if (isCartUpdating) return;

	const item = cartItems.find((product) => product.ma_chi_tiet === maChiTiet);

	if (!item) return;

	const confirmed = confirm(
		`Bạn có chắc chắn muốn xóa "${item.ten_san_pham}" khỏi giỏ hàng?`,
	);

	if (!confirmed) return;

	isCartUpdating = true;

	try {
		const result = await postCartAPI(REMOVE_CART_API, {
			ma_chi_tiet: maChiTiet,
		});

		alert(result.message);

		await loadCart();
	} catch (error) {
		alert(error.message);
	} finally {
		isCartUpdating = false;
	}
}

// =====================================================
// 11. XÓA TOÀN BỘ GIỎ HÀNG
// =====================================================

async function clearAllCart() {
	if (isCartUpdating) return;

	if (cartItems.length === 0) {
		alert("Giỏ hàng hiện đang trống!");
		return;
	}

	const confirmed = confirm(
		"Bạn có chắc chắn muốn xóa toàn bộ sản phẩm trong giỏ hàng?",
	);

	if (!confirmed) return;

	isCartUpdating = true;

	try {
		const result = await postCartAPI(CLEAR_CART_API);

		alert(result.message);

		// Tải lại giỏ hàng sau khi xóa
		discountAmount = 0;
		await loadCart();
	} catch (error) {
		alert(error.message);
	} finally {
		isCartUpdating = false;
	}
}

// =====================================================
// 12. TÍNH TOÁN TỔNG TIỀN
// =====================================================

function calculateTotal() {
	let subTotal = 0;
	let totalItemsCount = 0;

	cartItems.forEach((item) => {
		subTotal += Number(item.thanh_tien || 0);
		totalItemsCount += Number(item.so_luong || 0);
	});

	const finalTotal = Math.max(0, subTotal - discountAmount);

	const subTotalText = document.getElementById("subTotalText");
	const discountText = document.getElementById("discountText");
	const finalPriceText = document.getElementById("finalPriceText");
	const cartTotalItems = document.getElementById("cartTotalItems");

	if (subTotalText) {
		subTotalText.innerText = formatVND(subTotal);
	}

	if (discountText) {
		discountText.innerText = "-" + formatVND(discountAmount);
	}

	if (finalPriceText) {
		finalPriceText.innerText = formatVND(finalTotal);
	}

	if (cartTotalItems) {
		cartTotalItems.innerText = totalItemsCount;
	}

	// Cập nhật số lượng trên biểu tượng giỏ hàng
	const cartCount = document.getElementById("cartCount");

	if (cartCount) {
		cartCount.innerText = totalItemsCount;
	}

	const cartCountHeader = document.getElementById("cartCountHeader");

	if (cartCountHeader) {
		cartCountHeader.innerText = totalItemsCount;
	}
}

// =====================================================
// 13. ÁP DỤNG MÃ GIẢM GIÁ
// =====================================================

function applyCoupon() {
	const couponInput = document.getElementById("couponCode");
	const msg = document.getElementById("couponMsg");

	const code = couponInput.value.trim().toUpperCase();

	if (code === "IHUB2026") {
		discountAmount = 2000000;
		msg.style.color = "#34D399";
		msg.innerText = "✓ Áp dụng mã IHUB2026 thành công! Giảm 2.000.000đ";
	} else if (code === "") {
		discountAmount = 0;
		msg.style.color = "#F87171";
		msg.innerText = "Vui lòng nhập mã giảm giá!";
	} else {
		discountAmount = 0;
		msg.style.color = "#F87171";
		msg.innerText = "Mã không hợp lệ hoặc đã hết hạn!";
	}

	calculateTotal();
}

// =====================================================
// 14. THANH TOÁN
// =====================================================

async function handleCheckout(event) {
	event.preventDefault();

	// 1. Lấy thông tin người nhận
	const receiverName = document.getElementById("receiverName").value.trim();
	const receiverPhone = document.getElementById("receiverPhone").value.trim();
	const receiverAddress = document
		.getElementById("receiverAddress")
		.value.trim();
	const orderNote = document.getElementById("orderNote").value.trim();

	const paymentInput = document.querySelector('input[name="payment"]:checked');

	if (!receiverName || !receiverPhone || !receiverAddress) {
		alert("Vui lòng nhập đầy đủ thông tin nhận hàng!");
		return;
	}

	if (!paymentInput) {
		alert("Vui lòng chọn phương thức thanh toán!");
		return;
	}

	try {
		// 2. Kiểm tra giỏ hàng
		const cartResponse = await fetch(CART_API);
		const cartResult = await cartResponse.json();

		if (!cartResponse.ok || !cartResult.success) {
			alert("Không thể kiểm tra giỏ hàng!");
			return;
		}

		if (!cartResult.items || cartResult.items.length === 0) {
			alert("Giỏ hàng đang trống!");
			return;
		}

		// 3. Lưu địa chỉ vào database
		const addressResponse = await fetch(
			"/iPhone-Store/backend/api/user/update-address.php",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					dia_chi: receiverAddress,
				}),
			},
		);

		const addressResult = await addressResponse.json();

		if (!addressResponse.ok || !addressResult.success) {
			alert(addressResult.message || "Không thể lưu địa chỉ!");
			return;
		}

		// 4. Lưu thông tin để chuyển sang trang đặt hàng
		const checkoutInfo = {
			receiverName,
			receiverPhone,
			receiverAddress,
			orderNote,
			payment: paymentInput.value,
		};

		sessionStorage.setItem("checkoutInfo", JSON.stringify(checkoutInfo));

		// 5. Chuyển sang trang xác nhận đặt hàng
		window.location.href = "dat-hang.html";
	} catch (error) {
		console.error("Lỗi xử lý đặt hàng:", error);
		alert("Có lỗi xảy ra. Vui lòng thử lại!");
	}
}

// =====================================================
// TỰ ĐỘNG LẤY THÔNG TIN NGƯỜI NHẬN TỪ TÀI KHOẢN
// =====================================================

async function loadReceiverInfo() {
	const nameInput = document.getElementById("receiverName");
	const phoneInput = document.getElementById("receiverPhone");
	const addressInput = document.getElementById("receiverAddress");

	// Kiểm tra các ô nhập có tồn tại không
	if (!nameInput || !phoneInput || !addressInput) {
		return;
	}

	try {
		const response = await fetch(
			"/iPhone-Store/backend/api/user/get-user-info.php",
		);

		const result = await response.json();

		if (result.success && result.user) {
			nameInput.value = result.user.ho_ten || "";
			phoneInput.value = result.user.so_dien_thoai || "";
			addressInput.value = result.user.dia_chi || "";
		}
	} catch (error) {
		console.error("Lỗi lấy thông tin người nhận:", error);
	}
}

// Chạy khi trang giỏ hàng tải xong
document.addEventListener("DOMContentLoaded", function () {
	loadReceiverInfo();
});
