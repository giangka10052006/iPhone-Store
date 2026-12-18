const API_BASE = "../../../backend/api/products";
const CATEGORY_STORAGE_KEY = "ihub_admin_categories_v1";
const PRODUCT_CATEGORY_MAP_KEY = "ihub_admin_product_categories_v1";
const INACTIVE_PRODUCTS_KEY = "ihub_admin_inactive_products_v1";
const STATE_PREFIX = "IHUB_STATE:";
const DEFAULT_CATEGORIES = [
	"iPhone 15 Series",
	"iPhone 16 Series",
	"iPhone 17 Series",
	"iPhone khác",
];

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

function loadCategories() {
	try {
		const raw = localStorage.getItem(CATEGORY_STORAGE_KEY);
		const parsed = raw ? JSON.parse(raw) : null;
		if (Array.isArray(parsed) && parsed.length) {
			return parsed.map((x) => String(x).trim()).filter(Boolean);
		}
	} catch (_) {}

	const fallback = readFallbackState();
	if (Array.isArray(fallback.categories) && fallback.categories.length) {
		return fallback.categories.map((x) => String(x).trim()).filter(Boolean);
	}
	if (Array.isArray(fallback.categoriesMeta) && fallback.categoriesMeta.length) {
		const activeNames = fallback.categoriesMeta
			.filter((x) => x && x.status === "active" && x.name)
			.map((x) => String(x.name).trim());
		if (activeNames.length) return activeNames;
	}

	return [...DEFAULT_CATEGORIES];
}

function getCategories() {
	return loadCategories();
}

function loadProductCategoryMap() {
	try {
		const raw = localStorage.getItem(PRODUCT_CATEGORY_MAP_KEY);
		const parsed = raw ? JSON.parse(raw) : null;
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
			return parsed;
		}
	} catch (_) {}

	const fallback = readFallbackState();
	if (
		fallback.productCategories &&
		typeof fallback.productCategories === "object"
	) {
		return fallback.productCategories;
	}
	return {};
}

function saveProductCategory(code, category) {
	if (!code || !category) return;
	const map = loadProductCategoryMap();
	map[code] = category;
	try {
		localStorage.setItem(PRODUCT_CATEGORY_MAP_KEY, JSON.stringify(map));
	} catch (_) {}
	writeFallbackState({ productCategories: map });
}

function loadInactiveProducts() {
	try {
		const raw = localStorage.getItem(INACTIVE_PRODUCTS_KEY);
		const parsed = raw ? JSON.parse(raw) : null;
		if (Array.isArray(parsed)) return parsed;
	} catch (_) {}

	const fallback = readFallbackState();
	if (Array.isArray(fallback.inactiveProducts)) {
		return fallback.inactiveProducts;
	}
	return [];
}

function saveInactiveProducts(list) {
	const clean = Array.isArray(list) ? list : [];
	inactiveProducts = clean;
	try {
		localStorage.setItem(INACTIVE_PRODUCTS_KEY, JSON.stringify(clean));
	} catch (_) {}
	writeFallbackState({ inactiveProducts: clean });
}

let products = [];
let inactiveProducts = loadInactiveProducts();

const $ = (id) => document.getElementById(id);
const money = (n) => Number(n || 0).toLocaleString("vi-VN") + " ₫";
const escapeHTML = (s) =>
	String(s ?? "").replace(
		/[&<>"']/g,
		(c) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
				c
			],
	);

function inferCategory(name) {
	const categories = getCategories();
	const s = String(name || "").trim().toLowerCase();
	const customMatch = categories.find((cat) => {
		const lower = cat.toLowerCase();
		if (lower === "iphone khác") return false;
		const key = lower
			.replace(/^iphone\s+/i, "")
			.replace(/\s*series$/i, "")
			.trim();
		return key && s.includes(key);
	});
	if (customMatch) return customMatch;

	if (s.includes("iphone 15") && categories.includes("iPhone 15 Series"))
		return "iPhone 15 Series";
	if (s.includes("iphone 16") && categories.includes("iPhone 16 Series"))
		return "iPhone 16 Series";
	if (s.includes("iphone 17") && categories.includes("iPhone 17 Series"))
		return "iPhone 17 Series";

	return categories.includes("iPhone khác")
		? "iPhone khác"
		: categories[0] || "iPhone khác";
}

function resolveImageUrl(src) {
	const val = String(src || "").trim();
	if (!val) return "https://placehold.co/100x100/f5f5f7/333333?text=iPhone";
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

function refreshCategories() {
	const categories = getCategories();
	const oldFilter = $("categoryFilter")?.value || "";
	const oldModal = $("category")?.value || "";
	const defaultOption = '<option value="">Tất cả danh mục</option>';
	const extraOptions = categories
		.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`)
		.join("");

	if ($("categoryFilter")) {
		$("categoryFilter").innerHTML = defaultOption + extraOptions;
		$("categoryFilter").value = categories.includes(oldFilter) ? oldFilter : "";
	}
	if ($("category")) {
		$("category").innerHTML =
			'<option value="">Chọn danh mục</option>' + extraOptions;
		if (oldModal && categories.includes(oldModal)) {
			$("category").value = oldModal;
		}
	}
}

window.addEventListener("storage", (e) => {
	if (
		e.key === CATEGORY_STORAGE_KEY ||
		e.key === PRODUCT_CATEGORY_MAP_KEY ||
		e.key === INACTIVE_PRODUCTS_KEY
	) {
		if (e.key === INACTIVE_PRODUCTS_KEY) {
			inactiveProducts = loadInactiveProducts();
		}
		refreshCategories();
		render();
	}
});

document.addEventListener("visibilitychange", () => {
	if (document.visibilityState === "visible") {
		inactiveProducts = loadInactiveProducts();
		refreshCategories();
		render();
	}
});

function flattenProducts(items) {
	const categoryMap = loadProductCategoryMap();
	return items.map((sp) => {
		const v = (sp.variants && sp.variants[0]) || {};
		const mappedCat = categoryMap[sp.ma_san_pham];
		return {
			ma_san_pham: sp.ma_san_pham,
			ma_chi_tiet: v.ma_chi_tiet || "",
			code: sp.ma_san_pham,
			name: sp.ten_san_pham,
			category: mappedCat || inferCategory(sp.ten_san_pham),
			image: sp.hinh_anh || "",
			color: v.mau_sac || "Mặc định",
			storage: v.dung_luong || "128GB",
			price: Number(v.don_gia ?? sp.gia_co_ban ?? 0),
			stock: Number(v.so_luong_ton_kho ?? 0),
			status:
				sp.trang_thai_kinh_doanh === undefined ||
				Number(sp.trang_thai_kinh_doanh) === 1
					? "Đang kinh doanh"
					: "Ngừng kinh doanh",
		};
	});
}

function syncInactiveInProducts(activeList) {
	const activeIds = new Set(activeList.map((item) => item.ma_san_pham));
	const persistedInactive = loadInactiveProducts().filter(
		(item) => !activeIds.has(item.ma_san_pham),
	);
	saveInactiveProducts(persistedInactive);
	return [...activeList, ...inactiveProducts];
}

async function fetchProducts(showToast = false) {
	try {
		const res = await fetch(`${API_BASE}/get-products.php`);
		const data = await res.json();
		if (!res.ok || !data.success) {
			throw new Error(data.message || "Không tải được danh sách sản phẩm.");
		}
		const activeList = flattenProducts(data.items || []).map((item) => ({
			...item,
			status: "Đang kinh doanh",
		}));
		products = syncInactiveInProducts(activeList);
		render();
		if (showToast) toast("Đã làm mới danh sách sản phẩm.");
	} catch (err) {
		toast(err.message || "Lỗi kết nối máy chủ.");
	}
}

function render() {
	const q = ($("tableSearch")?.value || $("searchInput")?.value || "")
		.trim()
		.toLowerCase();
	const cat = $("categoryFilter")?.value || "";
	const status = $("statusFilter")?.value || "";

	const shown = products.filter(
		(p) =>
			(!q || (p.code + " " + p.name).toLowerCase().includes(q)) &&
			(!cat || p.category === cat) &&
			(!status || p.status === status),
	);

	if ($("productRows")) {
		$("productRows").innerHTML = shown.length
			? shown
					.map(
						(p) => `
            <tr>
                <td><input type="checkbox" class="row-check" data-id="${escapeHTML(p.ma_san_pham)}" aria-label="Chọn ${escapeHTML(p.name)}"></td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${escapeHTML(resolveImageUrl(p.image))}" alt="${escapeHTML(p.name)}" loading="lazy" style="width: 40px; height: 40px; object-fit: contain; border-radius: 6px; background: #fff; padding: 2px;" onerror="this.onerror=null; this.src='https://placehold.co/100x100/f5f5f7/333333?text=iPhone';"/>
                        <div>
                            <div style="font-weight: 600;">${escapeHTML(p.name)}</div>
                            <div style="font-size: 12px; color: #666;">${escapeHTML(p.color)} · ${escapeHTML(p.storage)}${p.ma_chi_tiet ? ` (${escapeHTML(p.ma_chi_tiet)})` : ""}</div>
                        </div>
                    </div>
                </td>
                <td><code>${escapeHTML(p.code)}</code></td>
                <td>${escapeHTML(p.category)}</td>
                <td style="font-weight: 600; color: #0071e3;">${money(p.price)}</td>
                <td style="color: ${p.stock < 10 ? "#d93838" : "#2ecc71"}; font-weight: 600;">${p.stock}</td>
                <td><span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: ${p.status === "Đang kinh doanh" ? "#e8f8f0; color: #2ecc71;" : "#f8f9fa; color: #6c757d;"}">${escapeHTML(p.status)}</span></td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn btn-outline" style="padding: 4px 8px;" title="Sửa" data-action="edit" data-id="${escapeHTML(p.ma_san_pham)}"><i data-lucide="edit-2" style="width: 14px; height: 14px;"></i></button>
                        <button class="btn btn-outline" style="padding: 4px 8px;" title="Đổi trạng thái" data-action="toggle" data-id="${escapeHTML(p.ma_san_pham)}"><i data-lucide="repeat" style="width: 14px; height: 14px;"></i></button>
                        <button class="btn btn-outline" style="padding: 4px 8px; color: #d93838; border-color: #d93838;" title="Xóa" data-action="delete" data-id="${escapeHTML(p.ma_san_pham)}"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
                    </div>
                </td>
            </tr>
        `,
					)
					.join("")
			: '<tr><td colspan="8" style="text-align: center; padding: 20px; color: #666;">Không tìm thấy sản phẩm phù hợp.</td></tr>';
	}

	if ($("totalStat")) $("totalStat").textContent = products.length;
	if ($("activeStat"))
		$("activeStat").textContent = products.filter(
			(p) => p.status === "Đang kinh doanh",
		).length;
	if ($("lowStat"))
		$("lowStat").textContent = products.filter((p) => p.stock < 10).length;
	if ($("valueStat"))
		$("valueStat").textContent = money(
			products.reduce((sum, p) => sum + p.price * p.stock, 0),
		);
	if ($("resultCount"))
		$("resultCount").textContent =
			`Hiển thị ${shown.length} / ${products.length} sản phẩm`;

	if ($("selectAll")) $("selectAll").checked = false;

	if (window.lucide) {
		lucide.createIcons();
	}
}

function openModal(product) {
	refreshCategories();
	if ($("productForm")) $("productForm").reset();
	if ($("formError")) $("formError").textContent = "";
	if ($("originalCode")) {
		$("originalCode").value = product ? product.ma_san_pham : "";
		$("originalCode").dataset.ctId = product?.ma_chi_tiet || "";
	}
	if ($("modalTitle"))
		$("modalTitle").textContent = product
			? "Chỉnh sửa sản phẩm"
			: "Thêm sản phẩm mới";
	if ($("code")) $("code").disabled = !!product;

	[
		"code",
		"name",
		"category",
		"image",
		"color",
		"storage",
		"price",
		"stock",
		"status",
	].forEach((k) => {
		if ($(k)) {
			$(k).value = product
				? product[k]
				: k === "status"
					? "Đang kinh doanh"
					: "";
		}
	});

	if ($("productModal")) {
		$("productModal").classList.add("show");
		$("productModal").setAttribute("aria-hidden", "false");
	}
}

function closeModal() {
	if ($("productModal")) {
		$("productModal").classList.remove("show");
		$("productModal").setAttribute("aria-hidden", "true");
	}
	if ($("code")) $("code").disabled = false;
}

if ($("addBtn")) $("addBtn").addEventListener("click", () => openModal(null));
if ($("closeModal")) $("closeModal").addEventListener("click", closeModal);
if ($("cancelModal")) $("cancelModal").addEventListener("click", closeModal);
if ($("productModal")) {
	$("productModal").addEventListener("click", (e) => {
		if (e.target === $("productModal")) closeModal();
	});
}

if ($("searchInput")) {
	$("searchInput").addEventListener("input", (e) => {
		if ($("tableSearch")) $("tableSearch").value = e.target.value;
		render();
	});
}
if ($("tableSearch")) {
	$("tableSearch").addEventListener("input", (e) => {
		if ($("searchInput")) $("searchInput").value = e.target.value;
		render();
	});
}

["categoryFilter", "statusFilter"].forEach((id) => {
	if ($(id)) $(id).addEventListener("change", render);
});

if ($("resetFilter")) {
	$("resetFilter").addEventListener("click", () => {
		if ($("searchInput")) $("searchInput").value = "";
		if ($("tableSearch")) $("tableSearch").value = "";
		if ($("categoryFilter")) $("categoryFilter").value = "";
		if ($("statusFilter")) $("statusFilter").value = "";
		render();
	});
}

if ($("refreshBtn")) {
	$("refreshBtn").addEventListener("click", () => fetchProducts(true));
}

if ($("productRows")) {
	$("productRows").addEventListener("click", async (e) => {
		const b = e.target.closest("button[data-action]");
		if (!b) return;
		const id = b.dataset.id;
		const p = products.find((x) => x.ma_san_pham === id);
		if (!p) return;

		if (b.dataset.action === "edit") openModal(p);

		if (b.dataset.action === "toggle") {
			const nextStatus = p.status === "Đang kinh doanh" ? 0 : 1;
			try {
				const res = await fetch(`${API_BASE}/update-product.php`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						ma_san_pham: p.ma_san_pham,
						toggle_only: true,
						status: nextStatus,
					}),
				});
				const data = await res.json();
				if (!res.ok || !data.success) throw new Error(data.message);

				if (nextStatus === 0) {
					const updatedInactive = { ...p, status: "Ngừng kinh doanh" };
					saveInactiveProducts([
						...inactiveProducts.filter((x) => x.ma_san_pham !== p.ma_san_pham),
						updatedInactive,
					]);
					products = products.map((x) =>
						x.ma_san_pham === p.ma_san_pham ? updatedInactive : x,
					);
					render();
				} else {
					saveInactiveProducts(
						inactiveProducts.filter((x) => x.ma_san_pham !== p.ma_san_pham),
					);
					await fetchProducts();
				}

				toast("Đã cập nhật trạng thái sản phẩm.");
			} catch (err) {
				toast(err.message || "Không thể đổi trạng thái.");
			}
		}

		if (b.dataset.action === "delete") {
			if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${p.name}"?`)) return;
			try {
				const res = await fetch(`${API_BASE}/delete-product.php`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ ma_san_pham: p.ma_san_pham }),
				});
				const data = await res.json();
				if (!res.ok || !data.success) throw new Error(data.message);

				saveInactiveProducts(
					inactiveProducts.filter((x) => x.ma_san_pham !== p.ma_san_pham),
				);
				await fetchProducts();
				toast("Đã xóa sản phẩm.");
			} catch (err) {
				toast(err.message || "Không thể xóa sản phẩm.");
			}
		}
	});
}

if ($("productForm")) {
	$("productForm").addEventListener("submit", async (e) => {
		e.preventDefault();
		const editingId = $("originalCode")?.value.trim() || "";
		const ctId = $("originalCode")?.dataset.ctId?.trim() || "";
		const inputCode = $("code")?.value.trim() || "";
		const selectedStatusLabel = $("status")?.value || "Đang kinh doanh";
		const statusInt = selectedStatusLabel === "Đang kinh doanh" ? 1 : 0;

		const payload = {
			ma_san_pham: editingId || inputCode,
			ma_chi_tiet: ctId || undefined,
			name: $("name")?.value.trim() || "",
			image: $("image")?.value.trim() || "",
			color: $("color")?.value || "",
			storage: $("storage")?.value || "",
			price: Number($("price")?.value || 0),
			stock: Number($("stock")?.value || 0),
			status: statusInt,
		};

		if (
			!payload.ma_san_pham ||
			!payload.name ||
			!$("category")?.value ||
			!payload.color ||
			!payload.storage ||
			$("price").value === "" ||
			$("stock").value === ""
		) {
			if ($("formError"))
				$("formError").textContent = "Vui lòng nhập đầy đủ các trường bắt buộc.";
			return;
		}
		if (
			payload.price < 0 ||
			payload.stock < 0 ||
			!Number.isInteger(payload.stock)
		) {
			if ($("formError"))
				$("formError").textContent =
					"Đơn giá và tồn kho phải không âm; tồn kho phải là số nguyên.";
			return;
		}

		try {
			const endpoint = editingId ? "update-product.php" : "create-product.php";
			const res = await fetch(`${API_BASE}/${endpoint}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const data = await res.json();
			if (!res.ok || !data.success) {
				if ($("formError"))
					$("formError").textContent = data.message || "Lưu sản phẩm thất bại.";
				return;
			}

			const savedItem = {
				ma_san_pham: payload.ma_san_pham,
				ma_chi_tiet: ctId || "",
				code: payload.ma_san_pham,
				name: payload.name,
				category: $("category")?.value || inferCategory(payload.name),
				image: payload.image,
				color: payload.color,
				storage: payload.storage,
				price: payload.price,
				stock: payload.stock,
				status: selectedStatusLabel,
			};

			saveProductCategory(savedItem.ma_san_pham, savedItem.category);

			if (statusInt === 0) {
				saveInactiveProducts([
					...inactiveProducts.filter(
						(x) => x.ma_san_pham !== savedItem.ma_san_pham,
					),
					savedItem,
				]);
			} else {
				saveInactiveProducts(
					inactiveProducts.filter(
						(x) => x.ma_san_pham !== savedItem.ma_san_pham,
					),
				);
			}

			closeModal();
			await fetchProducts();
			if (
				statusInt === 0 &&
				!products.some((x) => x.ma_san_pham === savedItem.ma_san_pham)
			) {
				products = [...products, savedItem];
				render();
			}
			toast(
				editingId
					? "Cập nhật sản phẩm thành công."
					: "Thêm sản phẩm mới thành công.",
			);
		} catch (err) {
			if ($("formError"))
				$("formError").textContent = "Lỗi kết nối tới máy chủ PHP.";
		}
	});
}

if ($("selectAll")) {
	$("selectAll").addEventListener("change", (e) => {
		document
			.querySelectorAll(".row-check")
			.forEach((c) => (c.checked = e.target.checked));
	});
}

if ($("exportBtn")) {
	$("exportBtn").addEventListener("click", () => {
		const rows = [
			[
				"MaSanPham",
				"TenSanPham",
				"MaDanhMuc",
				"HinhAnh",
				"MauSac",
				"DungLuong",
				"DonGia",
				"SoLuongTon",
				"TrangThai",
			],
			...products.map((p) => [
				p.code,
				p.name,
				p.category,
				p.image,
				p.color,
				p.storage,
				p.price,
				p.stock,
				p.status,
			]),
		];
		const csv =
			"\ufeff" +
			rows
				.map((r) =>
					r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
				)
				.join("\r\n");
		const url = URL.createObjectURL(
			new Blob([csv], { type: "text/csv;charset=utf-8;" }),
		);
		const a = document.createElement("a");
		a.href = url;
		a.download = "danh-sach-san-pham.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast("Đã xuất danh sách CSV.");
	});
}

if ($("logoutBtn")) {
	$("logoutBtn").addEventListener("click", () => {
		if (confirm("Bạn muốn đăng xuất khỏi giao diện demo?")) {
			toast("Đã đăng xuất hệ thống demo.");
		}
	});
}

refreshCategories();
fetchProducts();