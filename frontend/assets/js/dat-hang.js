// =====================================================
// 1. KHAI BÁO API
// =====================================================

const CHECKOUT_CART_API = "/iPhone-Store/backend/api/cart/get-cart.php";
const CHECKOUT_USER_API = "/iPhone-Store/backend/api/user/get-user-info.php";

// =====================================================
// 2. ĐỊNH DẠNG TIỀN TỆ
// =====================================================

function formatCheckoutPrice(price) {
	return Number(price || 0).toLocaleString("vi-VN") + "đ";
}

// =====================================================
// 3. XỬ LÝ ĐƯỜNG DẪN HÌNH ẢNH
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
// 4. LẤY THÔNG TIN NGƯỜI NHẬN
// =====================================================

async function loadCheckoutUser() {
	// Ưu tiên lấy thông tin đã nhập từ trang giỏ hàng
	const savedInfo = sessionStorage.getItem("checkoutInfo");

	if (savedInfo) {
		try {
			const user = JSON.parse(savedInfo);

			document.getElementById("receiverName").value = user.receiverName || "";

			document.getElementById("receiverPhone").value = user.receiverPhone || "";

			document.getElementById("receiverAddress").value =
				user.receiverAddress || "";

			document.getElementById("orderNote").value = user.orderNote || "";

			// Khôi phục phương thức thanh toán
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

	// Nếu không có dữ liệu chuyển từ giỏ hàng thì lấy từ tài khoản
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
// 5. LẤY SẢN PHẨM TRONG GIỎ HÀNG
// =====================================================

async function loadCheckoutCart() {
	const container = document.getElementById("checkoutItemsContainer");

	try {
		const response = await fetch(CHECKOUT_CART_API);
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

			updateCheckoutSummary(0, 0);
			return;
		}

		renderCheckoutItems(items);

		const totalItems = items.reduce(
			(sum, item) => sum + Number(item.so_luong || 0),
			0,
		);

		const totalPrice = items.reduce(
			(sum, item) => sum + Number(item.thanh_tien || 0),
			0,
		);

		updateCheckoutSummary(totalItems, totalPrice);
	} catch (error) {
		console.error("Lỗi tải giỏ hàng:", error);

		container.innerHTML = `
            <p style="text-align:center;padding:25px">
                Có lỗi xảy ra khi tải giỏ hàng.
            </p>
        `;
	}
}

// =====================================================
// 6. HIỂN THỊ SẢN PHẨM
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
// 7. CẬP NHẬT TỔNG TIỀN
// =====================================================

function updateCheckoutSummary(totalItems, totalPrice) {
	document.getElementById("checkoutTotalItems").textContent = totalItems;

	document.getElementById("checkoutSubTotal").textContent =
		formatCheckoutPrice(totalPrice);

	document.getElementById("checkoutDiscount").textContent =
		formatCheckoutPrice(0);

	document.getElementById("checkoutFinalPrice").textContent =
		formatCheckoutPrice(totalPrice);
}

// =====================================================
// 8. KHỞI TẠO TRANG
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	loadCheckoutUser();
	loadCheckoutCart();

	const checkoutForm = document.getElementById("checkoutForm");

	if (checkoutForm) {
		checkoutForm.addEventListener("submit", function (event) {
			event.preventDefault();

			alert(
				"Thông tin đã được kiểm tra. Chức năng lưu đơn hàng sẽ được hoàn thiện ở bước tiếp theo.",
			);
		});
	}
});
