(function () {
	"use strict";

	const CATEGORY_STORAGE_KEY = "ihub_admin_categories_v1";
	const CATEGORY_META_KEY = "ihub_admin_categories_meta_v1";
	const PRODUCT_CATEGORY_MAP_KEY = "ihub_admin_product_categories_v1";
	const STATE_PREFIX = "IHUB_STATE:";
	const PRODUCT_API = "../../../backend/api/products/get-products.php";

	const DEFAULT_ITEMS = [
		{
			id: "cat-15",
			name: "iPhone 15 Series",
			description: "Các dòng iPhone 15 chính hãng",
			image: "assets/images/products/SP001.jpg",
			status: "active",
		},
		{
			id: "cat-16",
			name: "iPhone 16 Series",
			description: "Các dòng iPhone 16 chính hãng",
			image: "assets/images/products/SP002.jpg",
			status: "active",
		},
		{
			id: "cat-17",
			name: "iPhone 17 Series",
			description: "Các dòng iPhone 17 chính hãng",
			image: "assets/images/products/SP003.jpg",
			status: "active",
		},
		{
			id: "cat-other",
			name: "iPhone khác",
			description: "Các dòng iPhone thế hệ trước và bản đặc biệt",
			image: "assets/images/products/SP004.jpg",
			status: "active",
		},
	];

	const $ = (id) => document.getElementById(id);

	const escapeHTML = (s) =>
		String(s ?? "").replace(
			/[&<>"']/g,
			(c) =>
				({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
					c
				],
		);

	function resolveImageUrl(src) {
		const val = String(src || "").trim();
		if (!val) return "https://placehold.co/88x72/f1f5f9/334155?text=iPhone";
		if (/^(https?:\/\/|data:|\/)/i.test(val)) return val;
		if (val.startsWith("frontend/"))
			return `../../${val.replace(/^frontend\//, "")}`;
		if (val.startsWith("assets/")) return `../../${val}`;
		return val;
	}

	function toast(msg) {
		const t = $("toast");
		if (!t) return;
		t.textContent = msg;
		t.classList.add("show");
		setTimeout(() => t.classList.remove("show"), 2600);
	}

	function readFallbackState() {
		try {
			if (window.name && window.name.startsWith(STATE_PREFIX)) {
				return JSON.parse(window.name.slice(STATE_PREFIX.length)) || {};
			}
		} catch (_) {}
		return window.__ihubMemoryState || {};
	}

	function writeFallbackState(patch) {
		const next = { ...readFallbackState(), ...patch };
		window.__ihubMemoryState = next;
		try {
			window.name = STATE_PREFIX + JSON.stringify(next);
		} catch (_) {}
	}

	function safeStorageGet(key) {
		try {
			return localStorage.getItem(key);
		} catch (_) {
			return null;
		}
	}

	function safeStorageSet(key, value) {
		try {
			localStorage.setItem(key, value);
			return true;
		} catch (_) {
			return false;
		}
	}

	function loadProductCategoryMap() {
		const raw = safeStorageGet(PRODUCT_CATEGORY_MAP_KEY);
		if (raw) {
			try {
				const parsed = JSON.parse(raw);
				if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
					return parsed;
				}
			} catch (_) {}
		}
		const fallback = readFallbackState();
		if (
			fallback.productCategories &&
			typeof fallback.productCategories === "object"
		) {
			return fallback.productCategories;
		}
		return {};
	}

	function loadItems() {
		let names = null;
		let meta = null;

		const rawNames = safeStorageGet(CATEGORY_STORAGE_KEY);
		if (rawNames) {
			try {
				const parsed = JSON.parse(rawNames);
				if (Array.isArray(parsed) && parsed.length) names = parsed;
			} catch (_) {}
		}

		const rawMeta = safeStorageGet(CATEGORY_META_KEY);
		if (rawMeta) {
			try {
				const parsed = JSON.parse(rawMeta);
				if (Array.isArray(parsed) && parsed.length) meta = parsed;
			} catch (_) {}
		}

		const fallback = readFallbackState();
		if (!meta && Array.isArray(fallback.categoriesMeta) && fallback.categoriesMeta.length) {
			meta = fallback.categoriesMeta;
		}
		if (!names && Array.isArray(fallback.categories) && fallback.categories.length) {
			names = fallback.categories;
		}

		if (meta) return meta;
		if (names) {
			return names.map((name, idx) => ({
				id: `cat-${idx + 1}`,
				name: String(name).trim(),
				description: `Danh mục ${String(name).trim()}`,
				image: DEFAULT_ITEMS[idx]?.image || "assets/images/products/SP001.jpg",
				status: "active",
			}));
		}
		return DEFAULT_ITEMS.map((x) => ({ ...x }));
	}

	let items = loadItems();
	let productItems = [];
	let currentPage = 1;

	function saveItems() {
		const activeNames = items
			.filter((x) => x.status === "active")
			.map((x) => x.name);
		const ok1 = safeStorageSet(CATEGORY_STORAGE_KEY, JSON.stringify(activeNames));
		const ok2 = safeStorageSet(CATEGORY_META_KEY, JSON.stringify(items));
		writeFallbackState({
			categories: activeNames,
			categoriesMeta: items,
		});
		if (!ok1 || !ok2) {
			toast("Trình duyệt đang chặn localStorage, đã lưu tạm trong phiên.");
		}
	}

	function inferCategory(name) {
		const s = String(name || "").trim().toLowerCase();
		const activeItems = items.filter((x) => x.status === "active");
		const matched = activeItems.find((cat) => {
			const lower = cat.name.toLowerCase();
			if (lower === "iphone khác") return false;
			const key = lower
				.replace(/^iphone\s+/i, "")
				.replace(/\s*series$/i, "")
				.trim();
			return key && s.includes(key);
		});
		if (matched) return matched.name;
		const fallback = activeItems.find((x) => x.name.toLowerCase() === "iphone khác");
		return fallback ? fallback.name : activeItems[0]?.name || "";
	}

	function getProductCategory(sp) {
		const map = loadProductCategoryMap();
		if (sp?.ma_san_pham && map[sp.ma_san_pham]) {
			return map[sp.ma_san_pham];
		}
		return inferCategory(sp?.ten_san_pham || "");
	}

	function getFiltered() {
		const q = ($("categorySearchInput")?.value || "").trim().toLowerCase();
		const st = $("categoryStatusFilter")?.value || "";
		return items.filter(
			(item) =>
				(!q ||
					item.name.toLowerCase().includes(q) ||
					(item.description || "").toLowerCase().includes(q)) &&
				(!st || item.status === st),
		);
	}

	function renderPagination(totalPages) {
		const pager = $("categoryPagination");
		if (!pager) return;
		let html = `<button type="button" data-page="prev" ${currentPage <= 1 ? "disabled" : ""}>←</button>`;
		for (let i = 1; i <= totalPages; i++) {
			html += `<button type="button" data-page="${i}" class="${i === currentPage ? "active" : ""}">${i}</button>`;
		}
		html += `<button type="button" data-page="next" ${currentPage >= totalPages ? "disabled" : ""}>→</button>`;
		pager.innerHTML = html;
	}

	function render() {
		const filtered = getFiltered();
		const pageSize = Number($("categoryPageSize")?.value || 10);
		const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
		if (currentPage > totalPages) currentPage = totalPages;

		const start = (currentPage - 1) * pageSize;
		const pageItems = filtered.slice(start, start + pageSize);
		const tbody = $("categoryRows");
		if (!tbody) return;

		if (!pageItems.length) {
			tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b;">Không có danh mục phù hợp.</td></tr>`;
		} else {
			tbody.innerHTML = pageItems
				.map((item, idx) => {
					const count =
						item.status === "active"
							? productItems.filter((sp) => getProductCategory(sp) === item.name)
									.length
							: 0;
					const isActive = item.status === "active";
					return `
						<tr>
							<td>${start + idx + 1}</td>
							<td><img src="${escapeHTML(resolveImageUrl(item.image))}" alt="${escapeHTML(item.name)}" class="cat-thumb" onerror="this.onerror=null;this.src='https://placehold.co/88x72/f1f5f9/334155?text=iPhone';"/></td>
							<td><strong>${escapeHTML(item.name)}</strong></td>
							<td>${escapeHTML(item.description || "-")}</td>
							<td>${count}</td>
							<td>
								<button type="button" class="cat-status-badge ${isActive ? "active" : "inactive"}" data-act="toggle" data-id="${escapeHTML(item.id)}">
									${isActive ? "● Hoạt động" : "○ Ngừng"}
								</button>
							</td>
							<td>
								<div class="cat-actions">
									<button type="button" class="cat-icon-btn edit" title="Sửa" data-act="edit" data-id="${escapeHTML(item.id)}">
										<i data-lucide="pencil" style="width:14px;height:14px;"></i>
									</button>
									<button type="button" class="cat-icon-btn delete" title="Xóa" data-act="delete" data-id="${escapeHTML(item.id)}">
										<i data-lucide="trash-2" style="width:14px;height:14px;"></i>
									</button>
								</div>
							</td>
						</tr>
					`;
				})
				.join("");
		}

		renderPagination(totalPages);
		if (window.lucide) lucide.createIcons();
	}

	function openModal(item) {
		$("categoryModalForm")?.reset();
		if ($("categoryFormError")) $("categoryFormError").textContent = "";
		if ($("categoryEditId")) $("categoryEditId").value = item ? item.id : "";
		if ($("categoryModalTitle"))
			$("categoryModalTitle").textContent = item
				? "Chỉnh sửa danh mục"
				: "Thêm danh mục";
		if ($("categoryNameField")) $("categoryNameField").value = item?.name || "";
		if ($("categoryDescField"))
			$("categoryDescField").value = item?.description || "";
		if ($("categoryImageField")) $("categoryImageField").value = item?.image || "";
		if ($("categoryStatusField"))
			$("categoryStatusField").value = item?.status || "active";
		$("categoryModal")?.classList.add("show");
		$("categoryModal")?.setAttribute("aria-hidden", "false");
	}

	function closeModal() {
		$("categoryModal")?.classList.remove("show");
		$("categoryModal")?.setAttribute("aria-hidden", "true");
	}

	async function loadProductCounts() {
		try {
			const res = await fetch(PRODUCT_API);
			const data = await res.json();
			if (res.ok && data.success && Array.isArray(data.items)) {
				productItems = data.items.map((sp) => ({
					ma_san_pham: sp.ma_san_pham || "",
					ten_san_pham: sp.ten_san_pham || "",
				}));
				render();
			}
		} catch (_) {}
	}

	$("openAddCategoryBtn")?.addEventListener("click", () => openModal(null));
	$("closeCategoryModal")?.addEventListener("click", closeModal);
	$("cancelCategoryModal")?.addEventListener("click", closeModal);
	$("categoryModal")?.addEventListener("click", (e) => {
		if (e.target === $("categoryModal")) closeModal();
	});

	$("categoryModalForm")?.addEventListener("submit", (e) => {
		e.preventDefault();
		const editId = $("categoryEditId")?.value.trim() || "";
		const name = ($("categoryNameField")?.value || "").trim();
		const description = ($("categoryDescField")?.value || "").trim();
		const image = ($("categoryImageField")?.value || "").trim();
		const status = $("categoryStatusField")?.value || "active";

		if (!name) {
			if ($("categoryFormError"))
				$("categoryFormError").textContent = "Vui lòng nhập tên danh mục.";
			return;
		}

		const duplicate = items.some(
			(x) => x.name.toLowerCase() === name.toLowerCase() && x.id !== editId,
		);
		if (duplicate) {
			if ($("categoryFormError"))
				$("categoryFormError").textContent = "Tên danh mục đã tồn tại.";
			return;
		}

		if (editId) {
			items = items.map((x) =>
				x.id === editId ? { ...x, name, description, image, status } : x,
			);
			toast("Đã cập nhật danh mục.");
		} else {
			items.unshift({
				id: `cat-${Date.now()}`,
				name,
				description: description || `Danh mục ${name}`,
				image: image || "assets/images/products/SP001.jpg",
				status,
			});
			currentPage = 1;
			toast("Đã thêm danh mục mới.");
		}

		saveItems();
		closeModal();
		render();
	});

	$("categoryRows")?.addEventListener("click", (e) => {
		const btn = e.target.closest("button[data-act]");
		if (!btn) return;
		const id = btn.dataset.id;
		const item = items.find((x) => x.id === id);
		if (!item) return;

		if (btn.dataset.act === "edit") openModal(item);

		if (btn.dataset.act === "toggle") {
			item.status = item.status === "active" ? "inactive" : "active";
			saveItems();
			render();
			toast("Đã đổi trạng thái danh mục.");
		}

		if (btn.dataset.act === "delete") {
			const usedCount = productItems.filter(
				(sp) => getProductCategory(sp) === item.name,
			).length;
			if (usedCount > 0) {
				alert(`Danh mục "${item.name}" đang có ${usedCount} sản phẩm khớp, không thể xóa.`);
				return;
			}
			if (!confirm(`Xóa danh mục "${item.name}"?`)) return;
			items = items.filter((x) => x.id !== id);
			saveItems();
			render();
			toast("Đã xóa danh mục.");
		}
	});

	$("categorySearchBtn")?.addEventListener("click", () => {
		currentPage = 1;
		render();
	});
	$("categorySearchInput")?.addEventListener("keydown", (e) => {
		if (e.key === "Enter") {
			currentPage = 1;
			render();
		}
	});
	$("categoryStatusFilter")?.addEventListener("change", () => {
		currentPage = 1;
		render();
	});
	$("categoryPageSize")?.addEventListener("change", () => {
		currentPage = 1;
		render();
	});
	$("categoryResetBtn")?.addEventListener("click", () => {
		if ($("categorySearchInput")) $("categorySearchInput").value = "";
		if ($("categoryStatusFilter")) $("categoryStatusFilter").value = "";
		currentPage = 1;
		render();
		loadProductCounts();
	});

	$("categoryPagination")?.addEventListener("click", (e) => {
		const btn = e.target.closest("button[data-page]");
		if (!btn || btn.disabled) return;
		const pageSize = Number($("categoryPageSize")?.value || 10);
		const totalPages = Math.max(1, Math.ceil(getFiltered().length / pageSize));
		const val = btn.dataset.page;
		if (val === "prev" && currentPage > 1) currentPage--;
		else if (val === "next" && currentPage < totalPages) currentPage++;
		else if (!Number.isNaN(Number(val))) currentPage = Number(val);
		render();
	});

	window.addEventListener("storage", (e) => {
		if (
			e.key === CATEGORY_STORAGE_KEY ||
			e.key === CATEGORY_META_KEY ||
			e.key === PRODUCT_CATEGORY_MAP_KEY
		) {
			items = loadItems();
			render();
		}
	});

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") {
			items = loadItems();
			render();
			loadProductCounts();
		}
	});

	saveItems();
	render();
	loadProductCounts();
})();