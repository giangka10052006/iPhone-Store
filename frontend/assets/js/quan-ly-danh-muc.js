(function () {
	"use strict";

	const CATEGORY_STORAGE_KEY = "ihub_admin_categories_v1";
	const CATEGORY_META_KEY = "ihub_admin_categories_meta_v1";
	const PRODUCT_CATEGORY_MAP_KEY = "ihub_admin_product_categories_v1";
	const INACTIVE_PRODUCTS_KEY = "ihub_admin_inactive_products_v1";
	const STATE_PREFIX = "IHUB_STATE:";

	const CATEGORY_API_BASE = "../../../backend/api/categories";
	const PRODUCT_API = "../../../backend/api/products/get-products.php";

	const $ = (id) => document.getElementById(id);

	const escapeHTML = (s) =>
		String(s ?? "").replace(
			/[&<>"']/g,
			(c) =>
				({
					"&": "&amp;",
					"<": "&lt;",
					">": "&gt;",
					'"': "&quot;",
					"'": "&#39;",
				})[c],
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

	function loadInactiveProducts() {
		const raw = safeStorageGet(INACTIVE_PRODUCTS_KEY);
		if (raw) {
			try {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) return parsed;
			} catch (_) {}
		}
		return readFallbackState().inactiveProducts || [];
	}

	function normalizeCategoryItem(raw) {
		const numericId = Number(raw?.db_id ?? raw?.id);
		const hasDbId = Number.isInteger(numericId) && numericId > 0;
		return {
			id: hasDbId ? String(numericId) : String(raw?.id || ""),
			db_id: hasDbId ? numericId : null,
			code: String(raw?.code || raw?.ma_danh_muc || "").trim(),
			name: String(raw?.name || raw?.ten_danh_muc || "").trim(),
			description: String(raw?.description ?? raw?.mo_ta ?? "").trim(),
			image:
				String(raw?.image || raw?.hinh_anh || "").trim() ||
				"assets/images/products/SP001.jpg",
			status:
				raw?.status === "inactive" ||
				raw?.trang_thai === 0 ||
				raw?.trang_thai === "0"
					? "inactive"
					: "active",
			product_count:
				typeof raw?.product_count === "number"
					? raw.product_count
					: typeof raw?.so_san_pham === "number"
						? raw.so_san_pham
						: null,
		};
	}

	let items = [];
	let productItems = [];
	let currentPage = 1;
	let dbConnected = false;
	let isLoading = true;
	let loadError = "";
	let isSubmitting = false;

	function saveCache() {
		const activeNames = items
			.filter((x) => x.status === "active")
			.map((x) => x.name);
		safeStorageSet(CATEGORY_STORAGE_KEY, JSON.stringify(activeNames));
		safeStorageSet(CATEGORY_META_KEY, JSON.stringify(items));
		writeFallbackState({
			categories: activeNames,
			categoriesMeta: items,
		});
	}

	function inferCategory(name) {
		const s = String(name || "")
			.trim()
			.toLowerCase();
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
		const fallback = activeItems.find(
			(x) => x.name.toLowerCase() === "iphone khác",
		);
		return fallback ? fallback.name : activeItems[0]?.name || "";
	}

	function getProductCategory(sp) {
		const map = loadProductCategoryMap();
		if (sp?.ma_san_pham && map[sp.ma_san_pham]) {
			return map[sp.ma_san_pham];
		}
		return inferCategory(sp?.ten_san_pham || "");
	}

	function getAllTrackedProducts() {
		const byId = new Map();
		for (const sp of productItems) {
			if (sp.ma_san_pham) byId.set(sp.ma_san_pham, sp);
		}
		for (const p of loadInactiveProducts()) {
			const code = p.ma_san_pham || p.code || "";
			if (!code || byId.has(code)) continue;
			byId.set(code, {
				ma_san_pham: code,
				ten_san_pham: p.name || p.ten_san_pham || "",
			});
		}
		return Array.from(byId.values());
	}

	function getFiltered() {
		const q = ($("categorySearchInput")?.value || "").trim().toLowerCase();
		const st = $("categoryStatusFilter")?.value || "";
		return items.filter(
			(item) =>
				(!q ||
					item.name.toLowerCase().includes(q) ||
					(item.code || "").toLowerCase().includes(q) ||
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
		const tbody = $("categoryRows");
		if (!tbody) return;

		if (isLoading && !items.length) {
			tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b;">Đang tải danh mục từ database...</td></tr>`;
			renderPagination(1);
			return;
		}

		if (loadError && !items.length) {
			tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:#dc2626;">${escapeHTML(loadError)}</td></tr>`;
			renderPagination(1);
			return;
		}

		const filtered = getFiltered();
		const pageSize = Number($("categoryPageSize")?.value || 10);
		const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
		if (currentPage > totalPages) currentPage = totalPages;

		const start = (currentPage - 1) * pageSize;
		const pageItems = filtered.slice(start, start + pageSize);
		const trackedProducts = getAllTrackedProducts();

		if (!pageItems.length) {
			tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b;">Không có danh mục phù hợp.</td></tr>`;
		} else {
			tbody.innerHTML = pageItems
				.map((item, idx) => {
					const isActive = item.status === "active";
					const count = !isActive
						? 0
						: dbConnected && typeof item.product_count === "number"
							? item.product_count
							: trackedProducts.filter(
									(sp) => getProductCategory(sp) === item.name,
								).length;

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

	async function fetchCategoriesFromDB() {
		isLoading = true;
		loadError = "";
		render();
		try {
			const res = await fetch(`${CATEGORY_API_BASE}/get-categories.php`, {
				cache: "no-store",
			});
			const data = await res.json();
			if (res.ok && data.success && Array.isArray(data.items)) {
				items = data.items.map(normalizeCategoryItem);
				dbConnected = true;
				isLoading = false;
				saveCache();
				render();
				return true;
			}
			throw new Error(data.message || "Không tải được danh mục từ database.");
		} catch (err) {
			dbConnected = false;
			isLoading = false;
			items = [];
			loadError = err?.message || "Không kết nối được database danh mục.";
			render();
			return false;
		}
	}

	async function loadProductCounts() {
		try {
			const res = await fetch(PRODUCT_API, { cache: "no-store" });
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

	function openModal(item) {
		$("categoryModalForm")?.reset();
		if ($("categoryFormError")) $("categoryFormError").textContent = "";
		if ($("categoryEditId"))
			$("categoryEditId").value = item ? String(item.db_id ?? item.id) : "";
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

	$("openAddCategoryBtn")?.addEventListener("click", () => openModal(null));
	$("closeCategoryModal")?.addEventListener("click", closeModal);
	$("cancelCategoryModal")?.addEventListener("click", closeModal);
	$("categoryModal")?.addEventListener("click", (e) => {
		if (e.target === $("categoryModal")) closeModal();
	});

	$("categoryModalForm")?.addEventListener("submit", async (e) => {
		e.preventDefault();
		if (isSubmitting) return;

		const editId = ($("categoryEditId")?.value || "").trim();
		const name = ($("categoryNameField")?.value || "").trim();
		const description = ($("categoryDescField")?.value || "").trim();
		const image = ($("categoryImageField")?.value || "").trim();
		const status = $("categoryStatusField")?.value || "active";

		if (!name) {
			if ($("categoryFormError"))
				$("categoryFormError").textContent = "Vui lòng nhập tên danh mục.";
			return;
		}

		const submitBtn =
			e.submitter ||
			$("categoryModalForm").querySelector('button[type="submit"]');
		isSubmitting = true;
		if (submitBtn) submitBtn.disabled = true;

		try {
			const endpoint = editId ? "update-category.php" : "create-category.php";
			const payload = { name, description, image, status };
			if (editId) payload.id = Number(editId);

			const res = await fetch(`${CATEGORY_API_BASE}/${endpoint}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const data = await res.json();

			if (!res.ok || !data.success) {
				if ($("categoryFormError"))
					$("categoryFormError").textContent =
						data.message || "Lưu danh mục thất bại.";
				return;
			}

			await fetchCategoriesFromDB();
			if (!editId) currentPage = 1;
			closeModal();
			toast(
				editId
					? "Đã cập nhật danh mục vào database."
					: "Đã thêm danh mục mới vào database.",
			);
		} catch (_) {
			if ($("categoryFormError"))
				$("categoryFormError").textContent =
					"Không kết nối được API danh mục.";
		} finally {
			isSubmitting = false;
			if (submitBtn) submitBtn.disabled = false;
		}
	});

	$("categoryRows")?.addEventListener("click", async (e) => {
		const btn = e.target.closest("button[data-act]");
		if (!btn) return;
		const id = btn.dataset.id;
		const item = items.find(
			(x) =>
				String(x.db_id ?? x.id) === String(id) ||
				String(x.id) === String(id),
		);
		if (!item) return;

		const numericId = Number(item.db_id ?? item.id);
		const act = btn.dataset.act;

		if (act === "edit") {
			openModal(item);
			return;
		}

		if (act === "toggle") {
			if (!Number.isInteger(numericId) || numericId <= 0) {
				toast("Danh mục chưa đồng bộ ID với database.");
				return;
			}
			const nextStatus = item.status === "active" ? "inactive" : "active";
			try {
				const res = await fetch(`${CATEGORY_API_BASE}/update-category.php`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						id: numericId,
						toggle_only: true,
						trang_thai: nextStatus === "active" ? 1 : 0,
					}),
				});
				const data = await res.json();
				if (!res.ok || !data.success) {
					throw new Error(data.message || "Không thể đổi trạng thái.");
				}
				await fetchCategoriesFromDB();
				toast("Đã cập nhật trạng thái danh mục.");
			} catch (err) {
				toast(err.message || "Không thể đổi trạng thái danh mục.");
			}
			return;
		}

		if (act === "delete") {
			if (!Number.isInteger(numericId) || numericId <= 0) {
				toast("Danh mục chưa đồng bộ ID với database.");
				return;
			}
			if (!confirm(`Xóa danh mục "${item.name}"?`)) return;
			try {
				const res = await fetch(`${CATEGORY_API_BASE}/delete-category.php`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ id: numericId }),
				});
				const data = await res.json();
				if (!res.ok || !data.success) {
					throw new Error(data.message || "Không thể xóa danh mục.");
				}
				await fetchCategoriesFromDB();
				toast("Đã xóa danh mục.");
			} catch (err) {
				alert(err.message || "Không thể xóa danh mục.");
			}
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
		fetchCategoriesFromDB();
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
			fetchCategoriesFromDB();
		}
	});

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") {
			fetchCategoriesFromDB();
			loadProductCounts();
		}
	});

	fetchCategoriesFromDB();
	loadProductCounts();
})();