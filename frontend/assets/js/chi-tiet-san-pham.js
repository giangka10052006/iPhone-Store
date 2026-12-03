(function () {
	"use strict";

	// Dữ liệu chi tiết sản phẩm (dùng đúng ảnh có trong assets/images)
	const productData = {
		id: "IP18PM",
		baseName: "iPhone 18 Pro Max",
		images: [
			"../assets/images/iphone18proo.jpg",
			"../assets/images/apple-iphone-18-pro.png",
			"../assets/images/iphone18pro.jpg",
			"../assets/images/apple-iphone-17-pro-2.jpg",
		],
		storages: [
			{ size: "256GB", price: 34990000, originalPrice: 38990000, stock: 12 },
			{ size: "512GB", price: 40990000, originalPrice: 44990000, stock: 7 },
			{ size: "1TB", price: 46990000, originalPrice: 51990000, stock: 3 },
		],
		colors: [
			{
				name: "Titan Sa Mạc",
				code: "TSM",
				hex: "#C5A059",
				image: "../assets/images/iphone18proo.jpg",
			},
			{
				name: "Titan Tự Nhiên",
				code: "TTN",
				hex: "#E2E8F0",
				image: "../assets/images/apple-iphone-18-pro.png",
			},
			{
				name: "Titan Đen",
				code: "TD",
				hex: "#334155",
				image: "../assets/images/iphone18pro.jpg",
			},
		],
		specs: [
			["Màn hình", "6.9 inch, Super Retina XDR OLED, ProMotion 120Hz"],
			["Chip xử lý", "Apple A20 Pro (tiến trình 2nm, 6 nhân CPU, 6 nhân GPU)"],
			["RAM", "12 GB"],
			[
				"Camera sau",
				"Chính 48MP Fusion + Góc siêu rộng 48MP + Telephoto 12MP (Zoom quang 5x)",
			],
			["Camera trước", "12MP TrueDepth, hỗ trợ Face ID & quay 4K Dolby Vision"],
			["Pin & Sạc", "4.850 mAh, sạc nhanh 35W, sạc không dây MagSafe 25W"],
			["Khung viền", "Titanium cấp độ 5, mặt kính Ceramic Shield"],
			["Kháng nước & bụi", "IP68 (tối đa 6 mét trong 30 phút)"],
			["Hệ điều hành", "iOS 20"],
		],
	};

	const initialReviews = [
		{
			name: "Nguyễn Hoàng Nam",
			rating: 5,
			date: "03/12/2026",
			comment:
				"Máy màu Titan Sa Mạc bên ngoài cực kỳ sang, giao hàng nhanh đúng 2 tiếng.",
		},
		{
			name: "Trần Thu Hà",
			rating: 5,
			date: "28/11/2026",
			comment:
				"Camera chụp đêm rất nét, pin dùng cả ngày thoải mái, nhân viên iHub tư vấn nhiệt tình.",
		},
		{
			name: "Lê Minh Quân",
			rating: 4,
			date: "25/11/2026",
			comment: "Hàng nguyên seal VN/A chuẩn, thu cũ đổi mới được trợ giá tốt.",
		},
	];

	const relatedProducts = [
		{
			name: "iPhone 18 Pro",
			spec: 'Màn hình 6.3" 120Hz, Camera 48MP Zoom 5x',
			price: 28990000,
			oldPrice: 30990000,
			tag: "HOT",
			tagClass: "tag-hot",
			dots: ["silver", "black"],
			img: "../assets/images/iphone18pro.jpg",
		},
		{
			name: "iPhone 18 Standard",
			spec: "Nút Điều Khiển Camera Mới, Chip A18",
			price: 22490000,
			oldPrice: 23990000,
			tag: "",
			tagClass: "",
			dots: ["pink", "teal", "blue"],
			img: "../assets/images/iphone18pro.webp",
		},
		{
			name: "iPhone 17 Pro Max",
			spec: "Titan Tự Nhiên, Chip A19 Pro, USB-C",
			price: 29490000,
			oldPrice: 34990000,
			tag: "BÁN CHẠY",
			tagClass: "tag-best",
			dots: ["gold", "silver"],
			img: "../assets/images/apple-iphone-17-pro-2.jpg",
		},
		{
			name: "iPhone 18 Pro Max",
			spec: 'Màn hình 6.9" Super Retina XDR, Chip A20 Pro',
			price: 34990000,
			oldPrice: 38990000,
			tag: "-10%",
			tagClass: "tag-sale",
			dots: ["gold", "silver", "black"],
			img: "../assets/images/iphone18proo.jpg",
		},
	];

	let selectedStorage = productData.storages[0];
	let selectedColor = productData.colors[0];
	let reviews = [...initialReviews];

	const $ = (id) => document.getElementById(id);

	function formatPrice(value) {
		return value.toLocaleString("vi-VN") + "đ";
	}

	function showToast(msg) {
		const toast = $("toastMsg");
		if (!toast) return;
		toast.textContent = msg;
		toast.classList.add("show");
		clearTimeout(toast._timer);
		toast._timer = setTimeout(() => toast.classList.remove("show"), 2500);
	}

	function syncCartBadge() {
		const cart = JSON.parse(localStorage.getItem("ihub_cart") || "[]");
		if (cart.length > 0 && $("cartCount")) {
			const total = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
			$("cartCount").textContent = total;
		}
	}

	function renderThumbnails() {
		const wrap = $("thumbnailList");
		if (!wrap) return;
		wrap.innerHTML = productData.images
			.map(
				(src, idx) => `
                <button type="button" class="thumb-btn ${idx === 0 ? "active" : ""}" data-src="${src}">
                    <img src="${src}" alt="Ảnh ${idx + 1}" />
                </button>
            `,
			)
			.join("");

		wrap.addEventListener("click", (e) => {
			const btn = e.target.closest(".thumb-btn");
			if (!btn) return;
			$("mainProductImg").src = btn.dataset.src;
			wrap
				.querySelectorAll(".thumb-btn")
				.forEach((el) => el.classList.remove("active"));
			btn.classList.add("active");
		});
	}

	function renderOptions() {
		$("storageOptions").innerHTML = productData.storages
			.map(
				(s) => `
                <button type="button" class="storage-option ${s.size === selectedStorage.size ? "active" : ""}" data-size="${s.size}">
                    ${s.size}
                </button>
            `,
			)
			.join("");

		$("colorOptions").innerHTML = productData.colors
			.map(
				(c) => `
                <button type="button" class="color-option ${c.code === selectedColor.code ? "active" : ""}" data-code="${c.code}">
                    <span class="swatch-circle" style="background:${c.hex};"></span>
                    <span>${c.name}</span>
                </button>
            `,
			)
			.join("");
	}

	function updateDisplay() {
		const title = `${productData.baseName} ${selectedStorage.size}`;
		const discount = Math.round(
			((selectedStorage.originalPrice - selectedStorage.price) /
				selectedStorage.originalPrice) *
				100,
		);

		$("productTitle").textContent = title;
		$("breadcrumbName").textContent = title;
		$("productSku").textContent =
			`${productData.id}-${selectedStorage.size}-${selectedColor.code}`;
		$("selectedColorName").textContent = selectedColor.name;
		$("currentPrice").textContent = formatPrice(selectedStorage.price);
		$("originalPrice").textContent = formatPrice(selectedStorage.originalPrice);
		$("discountBadge").textContent = `-${discount}%`;
		$("mainProductImg").src = selectedColor.image;

		const stockEl = $("stockStatus");
		if (selectedStorage.stock > 0) {
			stockEl.className = "stock-pill in-stock";
			stockEl.textContent = `Còn hàng (${selectedStorage.stock} máy)`;
		} else {
			stockEl.className = "stock-pill out-stock";
			stockEl.textContent = "Tạm hết hàng";
		}
	}

	function renderSpecs() {
		$("specsTable").innerHTML = productData.specs
			.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`)
			.join("");
	}

	function renderReviews() {
		$("tabReviewCount").textContent = reviews.length;
		$("reviewCount").textContent = 125 + reviews.length;
		$("reviewList").innerHTML = reviews
			.map(
				(r) => `
                <div class="review-card">
                    <div class="review-card-head">
                        <strong>${r.name}</strong>
                        <span>${r.date}</span>
                    </div>
                    <div class="r-stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
                    <p>${r.comment}</p>
                </div>
            `,
			)
			.join("");
	}

	function renderRelated() {
		$("relatedProductsGrid").innerHTML = relatedProducts
			.map(
				(p) => `
                <div class="product-card">
                    <a href="chi-tiet-san-pham.html" style="text-decoration:none;color:inherit;">
                        <div class="card-img-box">
                            ${p.tag ? `<span class="tag ${p.tagClass}">${p.tag}</span>` : ""}
                            <img src="${p.img}" alt="${p.name}" />
                        </div>
                        <div class="card-body">
                            <div class="color-dots">
                                ${p.dots.map((d) => `<span class="dot ${d}"></span>`).join("")}
                            </div>
                            <h3 class="product-name">${p.name}</h3>
                            <p class="product-spec">${p.spec}</p>
                            <div class="price-box">
                                <span class="current-price">${formatPrice(p.price)}</span>
                                <span class="old-price">${formatPrice(p.oldPrice)}</span>
                            </div>
                        </div>
                    </a>
                    <button type="button" class="btn-add-cart" data-quick-add="${p.name}">
                        <i data-lucide="shopping-cart"></i> Thêm Giỏ Hàng
                    </button>
                </div>
            `,
			)
			.join("");
	}

	function saveToCart() {
		const qty = Math.max(1, parseInt($("qtyInput").value, 10) || 1);
		const sku = `${productData.id}-${selectedStorage.size}-${selectedColor.code}`;
		const cart = JSON.parse(localStorage.getItem("ihub_cart") || "[]");

		const found = cart.find((item) => item.sku === sku);
		if (found) {
			found.quantity += qty;
		} else {
			cart.push({
				sku,
				name: `${productData.baseName} ${selectedStorage.size} - ${selectedColor.name}`,
				price: selectedStorage.price,
				image: selectedColor.image,
				quantity: qty,
			});
		}

		localStorage.setItem("ihub_cart", JSON.stringify(cart));
		syncCartBadge();
	}

	// Sự kiện chọn dung lượng & màu
	$("storageOptions")?.addEventListener("click", (e) => {
		const btn = e.target.closest(".storage-option");
		if (!btn) return;
		selectedStorage =
			productData.storages.find((s) => s.size === btn.dataset.size) ||
			selectedStorage;
		renderOptions();
		updateDisplay();
	});

	$("colorOptions")?.addEventListener("click", (e) => {
		const btn = e.target.closest(".color-option");
		if (!btn) return;
		selectedColor =
			productData.colors.find((c) => c.code === btn.dataset.code) ||
			selectedColor;
		renderOptions();
		updateDisplay();
	});

	// Tăng/giảm số lượng
	$("btnDecreaseQty")?.addEventListener("click", () => {
		const input = $("qtyInput");
		const val = parseInt(input.value, 10) || 1;
		if (val > 1) input.value = val - 1;
	});

	$("btnIncreaseQty")?.addEventListener("click", () => {
		const input = $("qtyInput");
		const val = parseInt(input.value, 10) || 1;
		if (val < selectedStorage.stock) input.value = val + 1;
	});

	// Thêm giỏ hàng & Mua ngay
	$("btnAddToCart")?.addEventListener("click", () => {
		saveToCart();
		showToast("Đã thêm sản phẩm vào giỏ hàng!");
	});

	$("btnBuyNow")?.addEventListener("click", () => {
		saveToCart();
		window.location.href = "gio-hang.html";
	});

	// Thêm nhanh từ sản phẩm tương tự
	$("relatedProductsGrid")?.addEventListener("click", (e) => {
		const btn = e.target.closest("[data-quick-add]");
		if (!btn) return;
		if (typeof window.addToCart === "function") {
			window.addToCart(btn.dataset.quickAdd);
		}
		showToast(`Đã thêm ${btn.dataset.quickAdd} vào giỏ hàng!`);
	});

	// Chuyển Tab
	document.querySelector(".detail-tab-nav")?.addEventListener("click", (e) => {
		const btn = e.target.closest(".tab-btn");
		if (!btn) return;
		document
			.querySelectorAll(".detail-tab-nav .tab-btn")
			.forEach((el) => el.classList.remove("active"));
		document
			.querySelectorAll(".detail-tab-pane")
			.forEach((el) => el.classList.remove("active"));
		btn.classList.add("active");
		$(`tab-${btn.dataset.tab}`)?.classList.add("active");
	});

	// Gửi đánh giá
	$("reviewForm")?.addEventListener("submit", (e) => {
		e.preventDefault();
		const name = $("reviewerName").value.trim();
		const rating = parseInt($("reviewerRating").value, 10) || 5;
		const comment = $("reviewerComment").value.trim();
		if (!name || !comment) return;

		reviews.unshift({
			name,
			rating,
			date: new Date().toLocaleDateString("vi-VN"),
			comment,
		});
		renderReviews();
		e.target.reset();
		showToast("Cảm ơn bạn đã gửi đánh giá!");
	});

	// Khởi chạy
	renderThumbnails();
	renderOptions();
	updateDisplay();
	renderSpecs();
	renderReviews();
	renderRelated();
	syncCartBadge();

	if (window.lucide && typeof window.lucide.createIcons === "function") {
		window.lucide.createIcons();
	}
})();
