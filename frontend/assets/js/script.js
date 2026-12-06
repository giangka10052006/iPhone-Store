// =====================================================
// 1. KHỞI TẠO TRANG
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	// Khởi tạo icon Lucide
	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}

	// Mobile Menu
	const mobileMenuBtn = document.getElementById("mobileMenuBtn");
	const navMenu = document.getElementById("navMenu");

	// Menu điều hướng đến danh mục sản phẩm
	const productNavLinks = document.querySelectorAll(".nav-link[data-filter]");

	productNavLinks.forEach((link) => {
		link.addEventListener("click", function (event) {
			event.preventDefault();

			const filterValue = this.dataset.filter;

			// Lọc sản phẩm
			applyProductFilter(filterValue);

			// Cuộn đến khu vực sản phẩm nổi bật
			const productsSection = document.getElementById("products");

			if (productsSection) {
				productsSection.scrollIntoView({
					behavior: "smooth",
					block: "start",
				});
			}

			// Đóng menu trên điện thoại
			if (navMenu) {
				navMenu.classList.remove("open");
			}
		});
	});

	if (mobileMenuBtn && navMenu) {
		mobileMenuBtn.addEventListener("click", () => {
			navMenu.classList.toggle("open");
		});
	}

	// Hiển thị tài khoản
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
					loginBtn.style.display = "none";
					userDropdown.style.display = "block";

					const userName = document.getElementById("userName");
					const dropdownUserName = document.getElementById("dropdownUserName");
					const dropdownUserRole = document.getElementById("dropdownUserRole");

					if (userName) {
						userName.textContent = user.full_name;
					}

					if (dropdownUserName) {
						dropdownUserName.textContent = user.full_name;
					}

					if (dropdownUserRole) {
						dropdownUserRole.textContent =
							user.role === "admin" ? "Quản trị viên" : "Khách hàng";
					}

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

		document.addEventListener("click", function (event) {
			if (userDropdown && !userDropdown.contains(event.target)) {
				dropdownMenu.classList.remove("show");
			}
		});
	}

	// Cập nhật số lượng giỏ hàng khi mở trang
	updateCartCount();

	// =====================================================
	// TÌM KIẾM SẢN PHẨM
	// =====================================================

	const searchInput = document.getElementById("searchInput");

	if (searchInput) {
		searchInput.addEventListener("keydown", function (event) {
			if (event.key === "Enter") {
				event.preventDefault();

				searchKeyword = this.value.trim().toLowerCase();

				// Chuyển về trang hiển thị tất cả sản phẩm
				activeProductFilter = "all";

				// Hiển thị kết quả tìm kiếm
				applyProductFilter("all");

				// Cuộn đến khu vực sản phẩm
				const productsSection = document.getElementById("products");

				if (productsSection) {
					productsSection.scrollIntoView({
						behavior: "smooth",
						block: "start",
					});
				}
			}
		});
	}

	// Tải sản phẩm động khi mở trang chủ
	if (document.getElementById("productGrid")) {
		loadProducts();
	}
});

// =====================================================
// 2. CẤU HÌNH VÀ TẢI SẢN PHẨM TỪ DATABASE
// =====================================================

const PRODUCT_API = "/iPhone-Store/backend/api/products/get-products.php";

const CART_COUNT_API = "/iPhone-Store/backend/api/cart/get-cart.php";

let allProducts = [];
let activeProductFilter = "all";
let searchKeyword = "";

async function loadProducts() {
	const productGrid = document.getElementById("productGrid");

	if (!productGrid) return;

	try {
		const response = await fetch(PRODUCT_API, {
			method: "GET",
			credentials: "same-origin",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể tải sản phẩm.");
		}

		allProducts = result.items || [];

		renderProducts(allProducts);
		setupProductFilters();
	} catch (error) {
		console.error("Lỗi tải sản phẩm:", error);

		productGrid.innerHTML = `
			<p class="loading-products">
				Không thể tải danh sách sản phẩm. Vui lòng thử lại!
			</p>
		`;
	}
}

// =====================================================
// 3. PHÂN LOẠI SẢN PHẨM
// =====================================================

function getProductCategory(productName) {
	const name = productName.toLowerCase();

	if (name.includes("iphone 18")) {
		return "iphone18";
	}

	if (name.includes("iphone 17") || name.includes("iphone air")) {
		return "iphone17";
	}

	return "other";
}

// =====================================================
// 4. HIỂN THỊ SẢN PHẨM
// =====================================================

function renderProducts(products) {
	const productGrid = document.getElementById("productGrid");

	if (!productGrid) return;

	if (!products.length) {
		productGrid.innerHTML = `
			<p class="loading-products">
				Hiện chưa có sản phẩm nào.
			</p>
		`;
		return;
	}

	productGrid.innerHTML = products
		.map((product) => {
			const variants = product.variants || [];

			// Chọn phiên bản còn hàng đầu tiên
			const availableVariant = variants.find(
				(variant) => variant.so_luong_ton_kho > 0,
			);

			const defaultVariant = availableVariant || variants[0];

			const price = defaultVariant
				? defaultVariant.don_gia
				: product.gia_co_ban;

			const imagePath = getProductImage(product.hinh_anh);

			const category = getProductCategory(product.ten_san_pham);

			const variantOptions = variants
				.map((variant) => {
					const outOfStock = variant.so_luong_ton_kho <= 0;

					return `
						<option
							value="${escapeHTML(variant.ma_chi_tiet)}"
							${variant.ma_chi_tiet === defaultVariant?.ma_chi_tiet ? "selected" : ""}
							${outOfStock ? "disabled" : ""}
						>
							${escapeHTML(variant.mau_sac)} -
							${escapeHTML(variant.dung_luong)}
							${outOfStock ? "(Hết hàng)" : ""}
						</option>
					`;
				})
				.join("");

			const hasStock = !!availableVariant;

			return `
				<div class="product-card" data-category="${category}">
					<div class="card-img-box">
						${
							imagePath
								? `<img
									src="${escapeHTML(imagePath)}"
									alt="${escapeHTML(product.ten_san_pham)}"
									onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
								>`
								: ""
						}

						<div class="product-image-placeholder"
							style="display:${imagePath ? "none" : "flex"}">
							<i data-lucide="smartphone"></i>
							<span>iHub</span>
						</div>
					</div>

					<div class="card-body">
						<div class="color-dots">
							${renderColorDots(variants)}
						</div>

						<h3 class="product-name">
							${escapeHTML(product.ten_san_pham)}
						</h3>

						<p class="product-spec">
							${variants.length} phiên bản
						</p>

						<div class="price-box">
							<span class="current-price">
								${formatPrice(price)}
							</span>
						</div>

						${
							variants.length
								? `
									<select class="product-variant-select">
										${variantOptions}
									</select>
								`
								: `
									<p class="product-spec">
										Chưa có phiên bản
									</p>
								`
						}

						<button
							class="btn-add-cart"
							data-product="${escapeHTML(product.ma_san_pham)}"
							data-variant="${defaultVariant ? escapeHTML(defaultVariant.ma_chi_tiet) : ""}"
							${!hasStock ? "disabled" : ""}
						>
							<i data-lucide="shopping-cart"></i>
							${hasStock ? "Thêm Giỏ Hàng" : "Hết hàng"}
						</button>
					</div>
				</div>
			`;
		})
		.join("");
	// Bấm vào sản phẩm để chuyển sang trang chi tiết
	productGrid.querySelectorAll(".product-card").forEach((card) => {
		card.style.cursor = "pointer";

		card.addEventListener("click", function (event) {
			// Không chuyển trang khi bấm nút thêm giỏ hàng
			// hoặc chọn màu sắc, dung lượng
			if (event.target.closest("button") || event.target.closest("select")) {
				return;
			}

			const addCartButton = card.querySelector(".btn-add-cart");
			const productId = addCartButton?.dataset.product;

			if (!productId) return;

			window.location.href = `pages/chi-tiet-san-pham.html?id=${encodeURIComponent(productId)}`;
		});
	});
	// Áp dụng lại bộ lọc đang chọn sau khi tải sản phẩm
	applyProductFilter(activeProductFilter);
	// Khởi tạo lại icon sau khi tạo HTML
	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}

	// Sự kiện chọn màu sắc / dung lượng
	productGrid.querySelectorAll(".product-card").forEach((card) => {
		const select = card.querySelector(".product-variant-select");
		const button = card.querySelector(".btn-add-cart");
		const priceElement = card.querySelector(".current-price");

		if (!select || !button) return;

		select.addEventListener("change", function () {
			const productId = button.dataset.product;

			const product = allProducts.find(
				(item) => item.ma_san_pham === productId,
			);

			if (!product) return;

			const selectedVariant = product.variants.find(
				(variant) => variant.ma_chi_tiet === select.value,
			);

			if (!selectedVariant) return;

			button.dataset.variant = selectedVariant.ma_chi_tiet;
			button.disabled = selectedVariant.so_luong_ton_kho <= 0;

			button.innerHTML = `
				<i data-lucide="shopping-cart"></i>
				${button.disabled ? "Hết hàng" : "Thêm Giỏ Hàng"}
			`;

			priceElement.textContent = formatPrice(selectedVariant.don_gia);

			if (typeof lucide !== "undefined") {
				lucide.createIcons();
			}
		});
	});

	// Sự kiện thêm vào giỏ hàng
	productGrid.querySelectorAll(".btn-add-cart").forEach((button) => {
		button.addEventListener("click", function () {
			const variantId = this.dataset.variant;
			const productId = this.dataset.product;

			const product = allProducts.find(
				(item) => item.ma_san_pham === productId,
			);

			if (!product || !variantId) {
				alert("Sản phẩm chưa có phiên bản hợp lệ!");
				return;
			}

			addToCart(variantId, product.ten_san_pham);
		});
	});
}

// =====================================================
// 5. HIỂN THỊ CHẤM MÀU SẮC
// =====================================================

function renderColorDots(variants) {
	const colors = [...new Set(variants.map((variant) => variant.mau_sac))];

	return colors
		.slice(0, 5)
		.map((color) => {
			const colorName = color.toLowerCase();

			let colorClass = "black";

			if (colorName.includes("bạc")) {
				colorClass = "silver";
			} else if (colorName.includes("vàng")) {
				colorClass = "gold";
			} else if (colorName.includes("xanh")) {
				colorClass = "blue";
			} else if (colorName.includes("hồng")) {
				colorClass = "pink";
			} else if (colorName.includes("trắng")) {
				colorClass = "silver";
			}

			return `
				<span
					class="dot ${colorClass}"
					title="${escapeHTML(color)}"
				></span>
			`;
		})
		.join("");
}

// =====================================================
// 6. XỬ LÝ ĐƯỜNG DẪN HÌNH ẢNH
// =====================================================

function getProductImage(imagePath) {
	if (!imagePath) return "";

	let path = imagePath.trim();

	// Dữ liệu có thể lưu dạng frontend/assets/images/...
	if (path.startsWith("frontend/")) {
		path = path.substring("frontend/".length);
	}

	return path;
}

// =====================================================
// 7. ĐỊNH DẠNG GIÁ TIỀN
// =====================================================

function formatPrice(price) {
	return Number(price || 0).toLocaleString("vi-VN") + "đ";
}

// =====================================================
// 8. LỌC SẢN PHẨM
// =====================================================

function applyProductFilter(filterValue) {
	activeProductFilter = filterValue;

	// Cập nhật trạng thái nút lọc
	const filterButtons = document.querySelectorAll(".tab-btn");

	filterButtons.forEach((button) => {
		button.classList.toggle("active", button.dataset.filter === filterValue);
	});

	// Hiển thị sản phẩm theo danh mục và từ khóa
	const productCards = document.querySelectorAll(".product-card");

	let visibleCount = 0;

	productCards.forEach((card) => {
		const category = card.dataset.category;

		const productName = (
			card.querySelector(".product-name")?.textContent || ""
		).toLowerCase();

		const matchesCategory = filterValue === "all" || category === filterValue;

		const matchesSearch = productName.includes(searchKeyword);

		const isVisible = matchesCategory && matchesSearch;

		card.style.display = isVisible ? "flex" : "none";

		if (isVisible) {
			visibleCount++;
		}
	});

	// Thông báo khi không tìm thấy sản phẩm
	const productGrid = document.getElementById("productGrid");

	if (productGrid) {
		let emptyMessage = document.getElementById("searchEmptyMessage");

		if (visibleCount === 0) {
			if (!emptyMessage) {
				emptyMessage = document.createElement("p");
				emptyMessage.id = "searchEmptyMessage";
				emptyMessage.className = "loading-products";
				productGrid.appendChild(emptyMessage);
			}

			emptyMessage.textContent = searchKeyword
				? `Không tìm thấy iPhone phù hợp với "${searchKeyword}".`
				: "Hiện chưa có sản phẩm nào.";
		} else if (emptyMessage) {
			emptyMessage.remove();
		}
	}
}

function setupProductFilters() {
	const filterButtons = document.querySelectorAll(".tab-btn");

	filterButtons.forEach((button) => {
		button.addEventListener("click", function () {
			applyProductFilter(this.dataset.filter);
		});
	});

	// Áp dụng bộ lọc đang được chọn
	applyProductFilter(activeProductFilter);
}

// =====================================================
// 9. CẬP NHẬT SỐ LƯỢNG TRÊN BIỂU TƯỢNG GIỎ HÀNG
// =====================================================

async function updateCartCount() {
	const cartBadge = document.getElementById("cartCount");

	if (!cartBadge) return;

	try {
		const response = await fetch(CART_COUNT_API, {
			method: "GET",
			credentials: "same-origin",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			cartBadge.innerText = "0";
			return;
		}

		// Tổng số lượng của tất cả sản phẩm trong giỏ
		const totalItems = (result.items || []).reduce((total, item) => {
			return total + Number(item.so_luong || 0);
		}, 0);

		cartBadge.innerText = totalItems;
	} catch (error) {
		console.error("Lỗi cập nhật số lượng giỏ hàng:", error);
		cartBadge.innerText = "0";
	}
}

// =====================================================
// 10. THÊM SẢN PHẨM VÀO GIỎ HÀNG
// =====================================================

async function addToCart(maChiTiet, productName) {
	try {
		const response = await fetch(
			"/iPhone-Store/backend/api/cart/add-to-cart.php",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "same-origin",
				body: JSON.stringify({
					ma_chi_tiet: maChiTiet,
					so_luong: 1,
				}),
			},
		);

		const result = await response.json();

		if (!response.ok || !result.success) {
			alert(result.message || "Không thể thêm sản phẩm vào giỏ hàng!");
			return;
		}

		alert(`Đã thêm "${productName}" vào giỏ hàng thành công!`);

		// Lấy số lượng mới nhất từ database
		await updateCartCount();

		const cartBadge = document.getElementById("cartCount");

		if (cartBadge) {
			cartBadge.style.transform = "scale(1.3)";

			setTimeout(() => {
				cartBadge.style.transform = "scale(1)";
			}, 200);
		}
	} catch (error) {
		console.error("Lỗi thêm giỏ hàng:", error);
		alert("Không thể kết nối đến máy chủ!");
	}
}

// =====================================================
// 11. HÀM BẢO VỆ NỘI DUNG HTML
// =====================================================

function escapeHTML(value) {
	return String(value ?? "").replace(/[&<>"']/g, function (char) {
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
