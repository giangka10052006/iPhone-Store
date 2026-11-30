// 1. KHỞI TẠO BIỂU TƯỢNG (LUCIDE ICONS)
document.addEventListener("DOMContentLoaded", function () {
	// Khởi tạo tất cả icon Lucide có trên trang

	lucide.createIcons();

	// Logic bật/tắt Mobile Menu
	const mobileMenuBtn = document.getElementById("mobileMenuBtn");
	const navMenu = document.getElementById("navMenu");

	if (mobileMenuBtn && navMenu) {
		mobileMenuBtn.addEventListener("click", () => {
			navMenu.classList.toggle("open");
		});
	}
});

// 2. CHỨC NĂNG THÊM VÀO GIỎ HÀNG (SHOPPING CART)
let cartCount = 0; // Biến đếm số lượng giỏ hàng

function addToCart(productName) {
	// Tăng số lượng sản phẩm
	cartCount++;

	// Cập nhật con số hiển thị trên Header
	const cartBadge = document.getElementById("cartCount");
	cartBadge.innerText = cartCount;

	// Hiệu ứng nảy số giỏ hàng
	cartBadge.style.transform = "scale(1.3)";
	setTimeout(() => {
		cartBadge.style.transform = "scale(1)";
	}, 200);

	// Thông báo cho người dùng
	alert(`Đã thêm "${productName}" vào giỏ hàng thành công!`);
}

// 3. CHỨC NĂNG BỘ LỌC SẢN PHẨM (FILTER TABS)
const filterButtons = document.querySelectorAll(".tab-btn");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach((button) => {
	button.addEventListener("click", () => {
		// 1. Đổi trạng thái Active cho nút được nhấn
		filterButtons.forEach((btn) => btn.classList.remove("active"));
		button.classList.add("active");

		// 2. Lấy giá trị bộ lọc (all, iphone16, iphone15)
		const filterValue = button.getAttribute("data-filter");

		// 3. Ẩn/Hiện sản phẩm tương ứng
		productCards.forEach((card) => {
			const cardCategory = card.getAttribute("data-category");

			if (filterValue === "all" || filterValue === cardCategory) {
				card.style.display = "flex"; // Hiện sản phẩm
			} else {
				card.style.display = "none"; // Ẩn sản phẩm
			}
		});
	});
});

