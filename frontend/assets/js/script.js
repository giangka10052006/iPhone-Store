// =====================================================
// 1. KHỞI TẠO BIỂU TƯỢNG VÀ MOBILE MENU
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	// Khởi tạo icon Lucide
	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}

	// Logic bật/tắt Mobile Menu
	const mobileMenuBtn = document.getElementById("mobileMenuBtn");
	const navMenu = document.getElementById("navMenu");

	if (mobileMenuBtn && navMenu) {
		mobileMenuBtn.addEventListener("click", () => {
			navMenu.classList.toggle("open");
		});
	}

	// =================================================
	// 2. HIỂN THỊ TÀI KHOẢN NGƯỜI DÙNG
	// =================================================

	const loginBtn = document.getElementById("loginBtn");
	const userDropdown = document.getElementById("userDropdown");
	const userMenuBtn = document.getElementById("userMenuBtn");
	const dropdownMenu = document.getElementById("dropdownMenu");

	if (loginBtn && userDropdown) {
		const userData = localStorage.getItem("ihub_user");

		if (userData) {
			try {
				const user = JSON.parse(userData);

				if (user && user.full_name && user.role) {
					// Ẩn nút đăng nhập
					loginBtn.style.display = "none";

					// Hiện khu vực tài khoản
					userDropdown.style.display = "block";

					// Hiển thị tên người dùng
					document.getElementById("userName").textContent = user.full_name;

					document.getElementById("dropdownUserName").textContent =
						user.full_name;

					// Hiển thị vai trò
					const roleText =
						user.role === "admin" ? "Quản trị viên" : "Khách hàng";

					document.getElementById("dropdownUserRole").textContent = roleText;

					// Chỉ Admin mới hiện mục quản trị
					const adminLink = document.getElementById("adminLink");

					if (adminLink && user.role === "admin") {
						adminLink.style.display = "flex";
					}
				}
			} catch (error) {
				console.error("Lỗi đọc thông tin tài khoản:", error);
				localStorage.removeItem("ihub_user");
			}
		}
	}

	// Bật/tắt menu tài khoản
	if (userMenuBtn && dropdownMenu) {
		userMenuBtn.addEventListener("click", function (event) {
			event.stopPropagation();
			dropdownMenu.classList.toggle("show");
		});

		// Nhấn ra ngoài để đóng menu
		document.addEventListener("click", function (event) {
			if (!userDropdown.contains(event.target)) {
				dropdownMenu.classList.remove("show");
			}
		});
	}
});

// =====================================================
// 3. CHỨC NĂNG THÊM VÀO GIỎ HÀNG
// =====================================================

let cartCount = 0;

function addToCart(productName) {
	cartCount++;

	const cartBadge = document.getElementById("cartCount");

	if (cartBadge) {
		cartBadge.innerText = cartCount;

		// Hiệu ứng nảy số
		cartBadge.style.transform = "scale(1.3)";

		setTimeout(() => {
			cartBadge.style.transform = "scale(1)";
		}, 200);
	}

	alert(`Đã thêm "${productName}" vào giỏ hàng thành công!`);
}

// =====================================================
// 4. CHỨC NĂNG BỘ LỌC SẢN PHẨM
// =====================================================

const filterButtons = document.querySelectorAll(".tab-btn");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach((button) => {
	button.addEventListener("click", () => {
		// Đổi trạng thái Active
		filterButtons.forEach((btn) => btn.classList.remove("active"));
		button.classList.add("active");

		// Lấy giá trị bộ lọc
		const filterValue = button.getAttribute("data-filter");

		// Ẩn/hiện sản phẩm
		productCards.forEach((card) => {
			const cardCategory = card.getAttribute("data-category");

			if (filterValue === "all" || filterValue === cardCategory) {
				card.style.display = "flex";
			} else {
				card.style.display = "none";
			}
		});
	});
});
