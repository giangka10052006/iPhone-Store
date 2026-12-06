(function () {
	"use strict";

	// =====================================================
	// 1. CẤU HÌNH
	// =====================================================

	const PRODUCT_API = "/iPhone-Store/backend/api/products/get-products.php";

	const ADD_CART_API = "/iPhone-Store/backend/api/cart/add-to-cart.php";

	const $ = (id) => document.getElementById(id);

	let allProducts = [];
	let productData = null;
	let selectedVariant = null;

	let selectedStorage = "";
	let selectedColor = "";

	let productImages = [];
	let reviews = [];

	let currentImageIndex = 0;

	const colorMap = {
		đen: "#252525",
		"đen titan": "#252525",
		bạc: "#D9DDE2",
		trắng: "#F1F1F1",
		xanh: "#477A9B",
		"xanh dương": "#477A9B",
		"xanh titan": "#477A9B",
		vàng: "#D6B66C",
		"vàng titan": "#D6B66C",
		hồng: "#E8B7C2",
		tím: "#A99ACB",
	};

	// =====================================================
	// 2. HÀM TIỆN ÍCH
	// =====================================================

	function formatPrice(value) {
		return Number(value || 0).toLocaleString("vi-VN") + "đ";
	}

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

	function showToast(message) {
		const toast = $("toastMsg");

		if (!toast) {
			alert(message);
			return;
		}

		toast.textContent = message;
		toast.classList.add("show");

		clearTimeout(toast._timer);

		toast._timer = setTimeout(() => {
			toast.classList.remove("show");
		}, 2500);
	}

	// =====================================================
	// 3. XỬ LÝ ĐƯỜNG DẪN ẢNH
	// =====================================================

	function getProductImage(imagePath) {
		if (!imagePath) {
			return "../assets/images/no-image.png";
		}

		let path = String(imagePath).trim();

		if (!path) {
			return "../assets/images/no-image.png";
		}

		// Ảnh từ website bên ngoài.
		if (/^https?:\/\//i.test(path)) {
			return path;
		}

		// Chuẩn hóa dấu gạch.
		path = path.replace(/\\/g, "/");

		// Loại bỏ dấu / đầu đường dẫn.
		path = path.replace(/^\/+/, "");

		// Nếu đường dẫn bắt đầu bằng frontend/
		path = path.replace(/^frontend\//i, "");

		// Nếu chỉ lưu tên file, ví dụ SP002.jpg
		if (!path.includes("/")) {
			path = "assets/images/products/" + path;
		}

		// Nếu đã có assets/
		if (path.startsWith("assets/")) {
			return "../" + path;
		}

		// Nếu đường dẫn bắt đầu bằng images/
		if (path.startsWith("images/")) {
			return "../assets/" + path;
		}

		return "../" + path;
	}

	function getColorHex(colorName) {
		const key = String(colorName || "")
			.trim()
			.toLowerCase();

		return colorMap[key] || "#A1A1AA";
	}

	// =====================================================
	// 4. LẤY DANH SÁCH ẢNH SẢN PHẨM
	// =====================================================

	function getProductImageList(product) {
		let images = [];

		// Ảnh chính từ database.
		if (product.hinh_anh) {
			images.push(product.hinh_anh);
		}

		// Các trường ảnh phụ nếu API có trả về.
		const extraImageFields = [
			product.hinh_anh_phu,
			product.danh_sach_anh,
			product.images,
			product.gallery_images,
		];

		extraImageFields.forEach((field) => {
			if (!field) return;

			if (Array.isArray(field)) {
				images.push(...field);
				return;
			}

			if (typeof field === "string") {
				const value = field.trim();

				if (!value) return;

				// Hỗ trợ dữ liệu JSON dạng mảng.
				try {
					const parsed = JSON.parse(value);

					if (Array.isArray(parsed)) {
						images.push(...parsed);
						return;
					}
				} catch (error) {
					// Không phải JSON thì tiếp tục xử lý chuỗi.
				}

				// Hỗ trợ nhiều ảnh phân cách bằng dấu phẩy hoặc |
				images.push(...value.split(/[,|]/).map((item) => item.trim()));
			}
		});

		// Loại bỏ ảnh trống và ảnh trùng.
		const uniqueImages = [
			...new Set(images.filter(Boolean).map((image) => String(image).trim())),
		];

		return uniqueImages.length ? uniqueImages : ["assets/images/no-image.png"];
	}

	// =====================================================
	// 5. TẢI SẢN PHẨM TỪ DATABASE
	// =====================================================

	async function loadProduct() {
		try {
			const params = new URLSearchParams(window.location.search);
			const productId = params.get("id");

			if (!productId) {
				showProductError("Không tìm thấy mã sản phẩm.");
				return;
			}

			const response = await fetch(PRODUCT_API, {
				method: "GET",
				credentials: "same-origin",
			});

			if (!response.ok) {
				throw new Error("Không thể kết nối đến máy chủ.");
			}

			const result = await response.json();

			if (!result.success || !Array.isArray(result.items)) {
				throw new Error(result.message || "Không thể tải danh sách sản phẩm.");
			}

			allProducts = result.items;

			productData = allProducts.find(
				(item) => String(item.ma_san_pham) === String(productId),
			);

			if (!productData) {
				showProductError("Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.");
				return;
			}

			if (
				!Array.isArray(productData.variants) ||
				productData.variants.length === 0
			) {
				showProductError("Sản phẩm hiện chưa có phiên bản để đặt hàng.");
				return;
			}

			// Lấy danh sách ảnh.
			productImages = getProductImageList(productData);

			// Ưu tiên phiên bản còn hàng.
			selectedVariant =
				productData.variants.find(
					(variant) => Number(variant.so_luong_ton_kho) > 0,
				) || productData.variants[0];

			selectedStorage = selectedVariant.dung_luong;
			selectedColor = selectedVariant.mau_sac;

			renderProduct();
			renderRelated();
		} catch (error) {
			console.error("Lỗi tải chi tiết sản phẩm:", error);

			showProductError("Không thể tải thông tin sản phẩm. Vui lòng thử lại.");
		}
	}

	function showProductError(message) {
		if ($("productTitle")) {
			$("productTitle").textContent = message;
		}

		if ($("breadcrumbName")) {
			$("breadcrumbName").textContent = "Sản phẩm";
		}

		if ($("storageOptions")) {
			$("storageOptions").innerHTML = "";
		}

		if ($("colorOptions")) {
			$("colorOptions").innerHTML = "";
		}

		if ($("thumbnailList")) {
			$("thumbnailList").innerHTML = "";
		}

		if ($("stockStatus")) {
			$("stockStatus").textContent = message;
		}

		if ($("btnAddToCart")) {
			$("btnAddToCart").disabled = true;
		}

		if ($("btnBuyNow")) {
			$("btnBuyNow").disabled = true;
		}
	}

	// =====================================================
	// 6. HIỂN THỊ THÔNG TIN SẢN PHẨM
	// =====================================================

	function renderProduct() {
		if (!productData) return;

		const productName = productData.ten_san_pham;

		if ($("productTitle")) {
			$("productTitle").textContent = productName;
		}

		if ($("breadcrumbName")) {
			$("breadcrumbName").textContent = productName;
		}

		if ($("productSku")) {
			$("productSku").textContent = productData.ma_san_pham;
		}

		// Hiển thị thư viện ảnh.
		renderThumbnails();

		// Hiển thị lựa chọn cấu hình.
		renderOptions();

		// Cập nhật giá, tồn kho.
		updateDisplay();

		// Hiển thị thông số.
		renderSpecs();

		// Hiển thị đánh giá.
		renderReviews();
	}

	// =====================================================
	// 7. THƯ VIỆN ẢNH SẢN PHẨM
	// =====================================================

	function changeMainImage(index) {
		if (!productImages.length) return;

		if (index < 0 || index >= productImages.length) return;

		currentImageIndex = index;

		const image = getProductImage(productImages[index]);

		const mainImage = $("mainProductImg");

		if (mainImage) {
			mainImage.src = image;
			mainImage.alt = productData?.ten_san_pham || "Ảnh sản phẩm";

			mainImage.onerror = function () {
				this.onerror = null;
				this.src = "../assets/images/no-image.png";
			};
		}

		$("thumbnailList")
			?.querySelectorAll(".thumb-btn")
			.forEach((button, buttonIndex) => {
				button.classList.toggle("active", buttonIndex === index);
			});
	}

	function renderThumbnails() {
		const wrap = $("thumbnailList");

		if (!wrap) return;

		if (!productImages.length) {
			wrap.innerHTML = "";
			return;
		}

		wrap.innerHTML = productImages
			.map((image, index) => {
				const imageUrl = getProductImage(image);

				return `
                    <button
                        type="button"
                        class="thumb-btn ${index === 0 ? "active" : ""}"
                        data-index="${index}"
                        aria-label="Xem ảnh ${index + 1}"
                    >
                        <img
                            src="${escapeHTML(imageUrl)}"
                            alt="Ảnh ${index + 1}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='../assets/images/no-image.png';"
                        />
                    </button>
                `;
			})
			.join("");

		changeMainImage(0);

		wrap.onclick = function (event) {
			const button = event.target.closest(".thumb-btn");

			if (!button) return;

			const index = Number(button.dataset.index);

			changeMainImage(index);
		};
	}

	// =====================================================
	// 8. CHỌN DUNG LƯỢNG VÀ MÀU SẮC
	// =====================================================

	function getUniqueValues(field) {
		return [
			...new Set(
				productData.variants.map((variant) => variant[field]).filter(Boolean),
			),
		];
	}

	function renderOptions() {
		const storageWrap = $("storageOptions");
		const colorWrap = $("colorOptions");

		const storages = getUniqueValues("dung_luong");
		const colors = getUniqueValues("mau_sac");

		// Dung lượng.
		if (storageWrap) {
			storageWrap.innerHTML = storages
				.map((size) => {
					const hasVariant = productData.variants.some(
						(variant) => variant.dung_luong === size,
					);

					return `
                        <button
                            type="button"
                            class="storage-option ${
															size === selectedStorage ? "active" : ""
														}"
                            data-size="${escapeHTML(size)}"
                            ${!hasVariant ? "disabled" : ""}
                        >
                            ${escapeHTML(size)}
                        </button>
                    `;
				})
				.join("");
		}

		// Màu sắc.
		if (colorWrap) {
			colorWrap.innerHTML = colors
				.map((color) => {
					const hasVariant = productData.variants.some(
						(variant) =>
							variant.dung_luong === selectedStorage &&
							variant.mau_sac === color,
					);

					return `
                        <button
                            type="button"
                            class="color-option ${
															color === selectedColor ? "active" : ""
														}"
                            data-color="${escapeHTML(color)}"
                            ${!hasVariant ? "disabled" : ""}
                        >
                            <span
                                class="swatch-circle"
                                style="background:${getColorHex(color)};"
                            ></span>

                            <span>${escapeHTML(color)}</span>
                        </button>
                    `;
				})
				.join("");
		}

		if ($("selectedColorName")) {
			$("selectedColorName").textContent = selectedColor;
		}
	}

	function findSelectedVariant() {
		return productData.variants.find(
			(variant) =>
				String(variant.dung_luong) === String(selectedStorage) &&
				String(variant.mau_sac) === String(selectedColor),
		);
	}

	function updateDisplay() {
		if (!productData) return;

		selectedVariant = findSelectedVariant();

		if (!selectedVariant) {
			showToast("Phiên bản này hiện không có sẵn.");
			return;
		}

		const stock = Number(selectedVariant.so_luong_ton_kho);
		const price = Number(selectedVariant.don_gia);

		const fullName = `${productData.ten_san_pham} ${selectedStorage}`;

		if ($("productTitle")) {
			$("productTitle").textContent = fullName;
		}

		if ($("breadcrumbName")) {
			$("breadcrumbName").textContent = fullName;
		}

		if ($("productSku")) {
			$("productSku").textContent = selectedVariant.ma_chi_tiet;
		}

		if ($("selectedColorName")) {
			$("selectedColorName").textContent = selectedColor;
		}

		if ($("currentPrice")) {
			$("currentPrice").textContent = formatPrice(price);
		}

		// Không hiển thị giá gốc giả.
		if ($("originalPrice")) {
			$("originalPrice").textContent = "";
			$("originalPrice").hidden = true;
		}

		if ($("discountBadge")) {
			$("discountBadge").textContent = "";
			$("discountBadge").hidden = true;
		}

		// Tồn kho.
		const stockElement = $("stockStatus");

		if (stockElement) {
			if (stock > 0) {
				stockElement.className = "stock-pill in-stock";
				stockElement.textContent = `Còn hàng (${stock} máy)`;
			} else {
				stockElement.className = "stock-pill out-stock";
				stockElement.textContent = "Tạm hết hàng";
			}
		}

		// Số lượng.
		const quantityInput = $("qtyInput");

		if (quantityInput) {
			quantityInput.value = 1;
			quantityInput.min = 1;
			quantityInput.max = Math.max(stock, 1);
		}

		// Nút mua hàng.
		if ($("btnAddToCart")) {
			$("btnAddToCart").disabled = stock <= 0;
		}

		if ($("btnBuyNow")) {
			$("btnBuyNow").disabled = stock <= 0;
		}

		// Cập nhật trạng thái nút chọn.
		$("storageOptions")
			?.querySelectorAll(".storage-option")
			.forEach((button) => {
				button.classList.toggle(
					"active",
					button.dataset.size === selectedStorage,
				);
			});

		$("colorOptions")
			?.querySelectorAll(".color-option")
			.forEach((button) => {
				button.classList.toggle(
					"active",
					button.dataset.color === selectedColor,
				);
			});
	}

	// Chọn dung lượng.
	$("storageOptions")?.addEventListener("click", (event) => {
		const button = event.target.closest(".storage-option");

		if (!button || !productData || button.disabled) return;

		selectedStorage = button.dataset.size;

		const matchingVariant = productData.variants.find(
			(variant) =>
				variant.dung_luong === selectedStorage &&
				variant.mau_sac === selectedColor,
		);

		// Nếu màu hiện tại không có trong dung lượng mới,
		// chọn màu đầu tiên có phiên bản tương ứng.
		if (!matchingVariant) {
			const firstVariant = productData.variants.find(
				(variant) => variant.dung_luong === selectedStorage,
			);

			if (!firstVariant) return;

			selectedColor = firstVariant.mau_sac;
		}

		renderOptions();
		updateDisplay();
	});

	// Chọn màu.
	$("colorOptions")?.addEventListener("click", (event) => {
		const button = event.target.closest(".color-option");

		if (!button || !productData || button.disabled) return;

		selectedColor = button.dataset.color;

		renderOptions();
		updateDisplay();
	});

	// =====================================================
	// 9. THÔNG SỐ KỸ THUẬT
	// =====================================================

	function renderSpecs() {
		const table = $("specsTable");

		if (!table || !productData) return;

		const specs = [
			["Mã sản phẩm", productData.ma_san_pham],
			["Tên sản phẩm", productData.ten_san_pham],
			["Các dung lượng", getUniqueValues("dung_luong").join(", ")],
			["Các màu sắc", getUniqueValues("mau_sac").join(", ")],
			["Số phiên bản", productData.variants.length],
		];

		table.innerHTML = specs
			.map(
				([key, value]) => `
                    <tr>
                        <td>${escapeHTML(key)}</td>
                        <td>${escapeHTML(value)}</td>
                    </tr>
                `,
			)
			.join("");
	}

	// =====================================================
	// 10. ĐÁNH GIÁ SẢN PHẨM
	// =====================================================

	function renderReviews() {
		const reviewList = $("reviewList");

		if ($("tabReviewCount")) {
			$("tabReviewCount").textContent = reviews.length;
		}

		if ($("reviewCount")) {
			$("reviewCount").textContent = reviews.length;
		}

		if (!reviewList) return;

		if (reviews.length === 0) {
			reviewList.innerHTML = `
                <p>Chưa có đánh giá nào cho sản phẩm này.</p>
            `;
			return;
		}

		reviewList.innerHTML = reviews
			.map(
				(review) => `
                    <div class="review-card">
                        <div class="review-card-head">
                            <strong>${escapeHTML(review.name)}</strong>
                            <span>${escapeHTML(review.date)}</span>
                        </div>

                        <div class="r-stars">
                            ${"★".repeat(review.rating)}
                            ${"☆".repeat(5 - review.rating)}
                        </div>

                        <p>${escapeHTML(review.comment)}</p>
                    </div>
                `,
			)
			.join("");
	}

	// =====================================================
	// 11. SẢN PHẨM LIÊN QUAN
	// =====================================================

	function renderRelated() {
		const wrap = $("relatedProductsGrid");

		if (!wrap || !productData) return;

		const related = allProducts
			.filter(
				(product) =>
					String(product.ma_san_pham) !== String(productData.ma_san_pham),
			)
			.slice(0, 4);

		if (related.length === 0) {
			wrap.innerHTML = "<p>Chưa có sản phẩm liên quan.</p>";
			return;
		}

		wrap.innerHTML = related
			.map((product) => {
				const firstVariant = product.variants?.[0];

				const price = firstVariant?.don_gia || product.gia_co_ban;

				const image = getProductImage(product.hinh_anh);

				return `
                    <div class="product-card">
                        <a
                            href="chi-tiet-san-pham.html?id=${encodeURIComponent(product.ma_san_pham)}"
                            style="text-decoration:none;color:inherit;"
                        >
                            <div class="card-img-box">
                                <img
                                    src="${escapeHTML(image)}"
                                    alt="${escapeHTML(product.ten_san_pham)}"
                                    loading="lazy"
                                    onerror="this.onerror=null;this.src='../assets/images/no-image.png';"
                                />
                            </div>

                            <div class="card-body">
                                <h3 class="product-name">
                                    ${escapeHTML(product.ten_san_pham)}
                                </h3>

                                <div class="price-box">
                                    <span class="current-price">
                                        ${formatPrice(price)}
                                    </span>
                                </div>
                            </div>
                        </a>
                    </div>
                `;
			})
			.join("");
	}

	// =====================================================
	// 12. TĂNG / GIẢM SỐ LƯỢNG
	// =====================================================

	$("btnDecreaseQty")?.addEventListener("click", () => {
		const input = $("qtyInput");

		if (!input) return;

		const quantity = parseInt(input.value, 10) || 1;

		if (quantity > 1) {
			input.value = quantity - 1;
		}
	});

	$("btnIncreaseQty")?.addEventListener("click", () => {
		const input = $("qtyInput");

		if (!input || !selectedVariant) return;

		const quantity = parseInt(input.value, 10) || 1;

		const stock = Number(selectedVariant.so_luong_ton_kho);

		if (quantity < stock) {
			input.value = quantity + 1;
		} else {
			showToast(`Số lượng tồn kho chỉ còn ${stock} máy.`);
		}
	});

	function getSelectedQuantity() {
		const quantity = Math.max(1, parseInt($("qtyInput")?.value, 10) || 1);

		const stock = Number(selectedVariant?.so_luong_ton_kho || 0);

		if (!selectedVariant) {
			showToast("Vui lòng chọn phiên bản sản phẩm.");
			return null;
		}

		if (stock <= 0) {
			showToast("Sản phẩm hiện đã hết hàng.");
			return null;
		}

		if (quantity > stock) {
			showToast(`Số lượng tồn kho chỉ còn ${stock} máy.`);
			return null;
		}

		return quantity;
	}

	// =====================================================
	// 13. THÊM GIỎ HÀNG
	// =====================================================

	async function addSelectedProductToCart() {
		const quantity = getSelectedQuantity();

		if (quantity === null) return false;

		try {
			const response = await fetch(ADD_CART_API, {
				method: "POST",
				credentials: "same-origin",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					ma_chi_tiet: selectedVariant.ma_chi_tiet,
					so_luong: quantity,
				}),
			});

			const result = await response.json();

			if (!response.ok || !result.success) {
				showToast(result.message || "Không thể thêm vào giỏ hàng.");

				return false;
			}

			showToast("Đã thêm sản phẩm vào giỏ hàng!");

			if (typeof window.updateCartCount === "function") {
				window.updateCartCount();
			}

			return true;
		} catch (error) {
			console.error("Lỗi thêm giỏ hàng:", error);

			showToast("Có lỗi xảy ra. Vui lòng thử lại.");

			return false;
		}
	}

	$("btnAddToCart")?.addEventListener("click", async () => {
		await addSelectedProductToCart();
	});

	// =====================================================
	// 14. MUA NGAY - CHỈ MUA SẢN PHẨM ĐANG CHỌN
	// =====================================================

	$("btnBuyNow")?.addEventListener("click", () => {
		const quantity = getSelectedQuantity();

		if (quantity === null) return;

		const buyNowItem = {
			ma_chi_tiet: selectedVariant.ma_chi_tiet,
			so_luong: quantity,
		};

		sessionStorage.setItem("buyNowItem", JSON.stringify(buyNowItem));

		// Chuyển thẳng đến trang thanh toán.
		// Không thêm sản phẩm vào giỏ hàng.
		window.location.href = "dat-hang.html";
	});

	// =====================================================
	// 15. CHUYỂN TAB
	// =====================================================

	document
		.querySelector(".detail-tab-nav")
		?.addEventListener("click", (event) => {
			const button = event.target.closest(".tab-btn");

			if (!button) return;

			document.querySelectorAll(".detail-tab-nav .tab-btn").forEach((item) => {
				item.classList.remove("active");
			});

			document.querySelectorAll(".detail-tab-pane").forEach((item) => {
				item.classList.remove("active");
			});

			button.classList.add("active");

			$(`tab-${button.dataset.tab}`)?.classList.add("active");
		});

	// =====================================================
	// 16. GỬI ĐÁNH GIÁ
	// =====================================================

	$("reviewForm")?.addEventListener("submit", (event) => {
		event.preventDefault();

		const name = $("reviewerName")?.value.trim();

		const rating = parseInt($("reviewerRating")?.value, 10) || 5;

		const comment = $("reviewerComment")?.value.trim();

		if (!name || !comment) {
			showToast("Vui lòng nhập đầy đủ thông tin.");
			return;
		}

		reviews.unshift({
			name,
			rating,
			date: new Date().toLocaleDateString("vi-VN"),
			comment,
		});

		renderReviews();

		event.target.reset();

		showToast("Đã hiển thị đánh giá của bạn.");
	});

	// =====================================================
	// 17. KHỞI CHẠY
	// =====================================================

	loadProduct();

	if (window.lucide && typeof window.lucide.createIcons === "function") {
		window.lucide.createIcons();
	}
})();
