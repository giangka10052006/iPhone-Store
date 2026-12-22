(function () {
	"use strict";

	// =====================================================
	// 1. CẤU HÌNH
	// =====================================================

	const API = "../../../backend/api/discount/admin/";
	const PAGE_SIZE = 6;

	const PRODUCTS = [
		{ name: "iPhone 18 Pro Max 256GB", price: 38990000 },
		{ name: "iPhone 18 Pro 256GB", price: 30990000 },
		{ name: "iPhone 18 Standard 128GB", price: 23990000 },
		{ name: "iPhone 17 Pro Max 256GB", price: 34990000 },
	];

	const TYPE_META = {
		percent: { label: "Giảm theo %", icon: "％" },
		fixed: { label: "Giảm số tiền", icon: "💸" },
	};

	const STATUS_META = {
		active: { label: "Đang diễn ra", cls: "b-active" },
		upcoming: { label: "Sắp diễn ra", cls: "b-upcoming" },
		expired: { label: "Đã kết thúc", cls: "b-expired" },
		paused: { label: "Tạm dừng", cls: "b-paused" },
		out: { label: "Hết lượt", cls: "b-out" },
	};

	let promos = [];
	let page = 1;
	let editingId = null;
	let deletingId = null;
	let isSaving = false;
	let toastTimer = null;

	// =====================================================
	// 2. HÀM HỖ TRỢ
	// =====================================================

	function $(id) {
		return document.getElementById(id);
	}

	function esc(value) {
		return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
			return {
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;",
			}[c];
		});
	}

	function vnd(value) {
		return Number(value || 0).toLocaleString("vi-VN") + "đ";
	}

	function pad(value) {
		return String(value).padStart(2, "0");
	}

	function today() {
		const d = new Date();

		return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
	}

	function offsetDay(number) {
		const d = new Date();
		d.setDate(d.getDate() + number);

		return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
	}

	function dateOnly(value) {
		if (!value) return "";

		return String(value).substring(0, 10);
	}

	function dmy(value) {
		const date = dateOnly(value);

		if (!date) return "Không giới hạn";

		const parts = date.split("-");

		return parts[2] + "/" + parts[1] + "/" + parts[0];
	}

	function showToast(message) {
		const element = $("toast");

		element.textContent = message;
		element.classList.add("show");

		clearTimeout(toastTimer);

		toastTimer = setTimeout(function () {
			element.classList.remove("show");
		}, 2500);
	}

	async function request(endpoint, options = {}) {
		const response = await fetch(API + endpoint, {
			credentials: "same-origin",
			...options,
			headers: {
				...(options.body
					? {
							"Content-Type": "application/json",
						}
					: {}),
				...(options.headers || {}),
			},
		});

		let result;

		try {
			result = await response.json();
		} catch (error) {
			throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
		}

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Có lỗi xảy ra khi xử lý yêu cầu.");
		}

		return result;
	}

	// =====================================================
	// 3. CHUẨN HÓA DỮ LIỆU DATABASE
	// =====================================================

	function normalizeDiscount(row) {
		// Tổng số lượng mã giảm giá
		const total =
			row.so_luong === null || row.so_luong === ""
				? null
				: Number(row.so_luong);

		// Số lượt đã sử dụng
		const used = Number(row.da_su_dung || 0);

		// Số lượng còn lại
		const remaining =
			total === null
				? null
				: row.so_luong_con_lai !== null &&
					  row.so_luong_con_lai !== undefined &&
					  row.so_luong_con_lai !== ""
					? Number(row.so_luong_con_lai)
					: Math.max(total - used, 0);

		return {
			id: Number(row.id),

			code: row.ma_code || "",
			name: row.ten_khuyen_mai || row.ma_code || "",

			type: ["fixed", "amount"].includes(
				String(row.loai_giam_gia || "")
					.toLowerCase()
					.trim(),
			)
				? "fixed"
				: "percent",

			value: Number(row.gia_tri_giam || 0),

			maxDiscount: Number(row.giam_toi_da || 0),
			minOrder: Number(row.don_hang_toi_thieu || 0),

			scope: row.pham_vi_ap_dung || "all",
			desc: row.mo_ta || "",

			start: dateOnly(row.ngay_bat_dau),
			end: dateOnly(row.ngay_ket_thuc),

			// Tổng số lượng được phát hành
			limit: total,

			// Số lượt đã sử dụng
			used: used,

			// Số lượng còn lại
			remaining: remaining,

			active: Number(row.trang_thai) === 1,
		};
	}

	// =====================================================
	// 4. LẤY DANH SÁCH TỪ DATABASE
	// =====================================================

	async function loadPromotions(showMessage = false) {
		$("tbody").innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty">
                        <div>⏳</div>
                        <b>Đang tải dữ liệu...</b>
                    </div>
                </td>
            </tr>
        `;

		try {
			const result = await request("get-discounts.php");

			promos = (result.discounts || []).map(normalizeDiscount);

			render();

			if (showMessage) {
				showToast("Đã tải lại danh sách khuyến mãi.");
			}
		} catch (error) {
			$("tbody").innerHTML = `
                <tr>
                    <td colspan="9">
                        <div class="empty">
                            <div>⚠️</div>
                            <b>Không thể tải dữ liệu</b>
                            <p>${esc(error.message)}</p>
                        </div>
                    </td>
                </tr>
            `;

			showToast(error.message);
		}
	}

	// =====================================================
	// 5. TÍNH TRẠNG THÁI
	// =====================================================

	function statusOf(p) {
		const current = today();

		if (!p.active) return "paused";

		if (p.end && current > p.end) {
			return "expired";
		}

		if (p.limit !== null && p.used >= p.limit) {
			return "out";
		}

		if (p.start && current < p.start) {
			return "upcoming";
		}

		return "active";
	}

	function valueText(p) {
		if (p.type === "percent") {
			return "-" + p.value + "%";
		}

		return "-" + vnd(p.value);
	}

	function valueHtml(p) {
		return '<span class="value">' + esc(valueText(p)) + "</span>";
	}

	// =====================================================
	// 6. TÌM KIẾM VÀ LỌC
	// =====================================================

	function filtered() {
		const q = $("fSearch").value.trim().toLowerCase();
		const type = $("fType").value;
		const status = $("fStatus").value;

		return promos.filter(function (p) {
			const searchText = (p.name + " " + p.code).toLowerCase();

			if (q && !searchText.includes(q)) {
				return false;
			}

			if (type && p.type !== type) {
				return false;
			}

			if (status && statusOf(p) !== status) {
				return false;
			}

			return true;
		});
	}

	// =====================================================
	// 7. THỐNG KÊ
	// =====================================================

	function renderStats() {
		let active = 0;
		let upcoming = 0;
		let used = 0;

		promos.forEach(function (p) {
			const status = statusOf(p);

			if (status === "active") active++;
			if (status === "upcoming") upcoming++;

			used += p.used;
		});

		$("stTotal").textContent = promos.length;
		$("stActive").textContent = active;
		$("stUpcoming").textContent = upcoming;
		$("stUsed").textContent = used.toLocaleString("vi-VN");
	}

	// =====================================================
	// 8. HIỂN THỊ BẢNG
	// =====================================================

	function renderTable() {
		const list = filtered();

		const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));

		if (page > pages) page = pages;

		const slice = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

		if (!slice.length) {
			$("tbody").innerHTML = `
                <tr>
                    <td colspan="9">
                        <div class="empty">
                            <div>🏷️</div>
                            <b>Không có khuyến mãi nào</b>
                            <p>Hãy thử đổi bộ lọc hoặc thêm khuyến mãi mới.</p>
                        </div>
                    </td>
                </tr>
            `;
		} else {
			$("tbody").innerHTML = slice
				.map(function (p) {
					const status = statusOf(p);
					const statusMeta = STATUS_META[status];
					const typeMeta = TYPE_META[p.type] || TYPE_META.percent;

					const percent =
						p.limit !== null && p.limit > 0
							? Math.min(100, Math.round((p.used / p.limit) * 100))
							: 0;

					let condition =
						p.minOrder > 0 ? "Đơn từ " + vnd(p.minOrder) : "Không yêu cầu";

					if (p.type === "percent" && p.maxDiscount > 0) {
						condition += `
                            <span class="sub">
                                Giảm tối đa ${vnd(p.maxDiscount)}
                            </span>
                        `;
					}

					// Hiển thị lượt sử dụng và số lượng còn lại
					const usageText =
						p.limit === null
							? `Đã dùng: ${p.used.toLocaleString("vi-VN")} | Không giới hạn`
							: `Đã dùng: ${p.used.toLocaleString("vi-VN")} | ` +
								`Còn lại: ${p.remaining.toLocaleString("vi-VN")} | ` +
								`Tổng: ${p.limit.toLocaleString("vi-VN")}`;

					return `
                        <tr>
                            <td>
                                <div class="promo">
                                    <div class="pic">${typeMeta.icon}</div>
                                    <div>
                                        <b>${esc(p.name)}</b>
                                        <span class="code">${esc(p.code)}</span>
                                    </div>
                                </div>
                            </td>

                            <td>${typeMeta.label}</td>

                            <td>${valueHtml(p)}</td>

                            <td>
                                ${condition}
                            </td>

                            <td>Tất cả sản phẩm</td>

                            <td>
                                ${dmy(p.start)}
                                <span class="sub">đến ${dmy(p.end)}</span>
                            </td>

                            <td class="usage">
                                <b>${usageText}</b>

                                ${
																	p.limit !== null
																		? `
                                            <div class="bar">
                                                <i
                                                    class="${percent >= 100 ? "full" : ""}"
                                                    style="width:${percent}%"
                                                ></i>
                                            </div>
                                        `
																		: ""
																}
                            </td>

                            <td>
                                <span class="badge ${statusMeta.cls}">
                                    ${statusMeta.label}
                                </span>
                            </td>

                            <td>
                                <div class="actions">
                                    <label class="switch" title="Bật / tắt">
                                        <input
                                            type="checkbox"
                                            data-act="toggle"
                                            data-id="${p.id}"
                                            ${p.active ? "checked" : ""}
                                        >
                                        <span></span>
                                    </label>

                                    <button
                                        class="icon-btn"
                                        data-act="edit"
                                        data-id="${p.id}"
                                        title="Sửa"
                                    >✏️</button>

                                    <button
                                        class="icon-btn del"
                                        data-act="del"
                                        data-id="${p.id}"
                                        title="Xóa"
                                    >🗑️</button>
                                </div>
                            </td>
                        </tr>
                    `;
				})
				.join("");
		}

		$("showCount").textContent = list.length;

		let pagination = `
            <button data-pg="prev" ${page === 1 ? "disabled" : ""}>‹</button>
        `;

		for (let i = 1; i <= pages; i++) {
			pagination += `
                <button data-pg="${i}" ${i === page ? 'class="on"' : ""}>
                    ${i}
                </button>
            `;
		}

		pagination += `
            <button data-pg="next" ${page === pages ? "disabled" : ""}>›</button>
        `;

		$("pager").innerHTML = pages > 1 ? pagination : "";
	}

	function render() {
		renderStats();
		renderTable();
	}

	// =====================================================
	// 9. XEM TRƯỚC GIÁ
	// =====================================================

	function calcDiscount(p, price) {
		let discount = 0;

		if (p.type === "percent") {
			discount = (price * p.value) / 100;

			if (p.maxDiscount > 0) {
				discount = Math.min(discount, p.maxDiscount);
			}
		} else {
			discount = p.value;
		}

		return Math.min(price, Math.round(discount));
	}

	function updatePreview() {
		const index = Number($("pvProduct").value) || 0;
		const product = PRODUCTS[index];

		if (!product) return;

		const type = $("type").value;

		const data = {
			type: type,
			value: Number($("value").value) || 0,
			maxDiscount: Number($("maxDiscount").value) || 0,
		};

		const discount = calcDiscount(data, product.price);

		$("pvOld").textContent = vnd(product.price);

		$("pvCut").textContent =
			discount > 0
				? "-" +
					vnd(discount) +
					" (" +
					((discount / product.price) * 100).toFixed(1).replace(".0", "") +
					"%)"
				: "0đ";

		$("pvFinal").textContent = vnd(product.price - discount);
	}

	function syncTypeFields() {
		const type = $("type").value;

		$("valueField").style.display = "";
		$("maxField").style.display = type === "percent" ? "" : "none";

		$("previewBox").style.display = "";

		$("maxLabel").textContent = "Giảm tối đa (VNĐ)";

		$("valueLabel").innerHTML =
			type === "percent"
				? "Phần trăm giảm (%) <em>*</em>"
				: "Số tiền giảm (VNĐ) <em>*</em>";

		$("value").placeholder = type === "percent" ? "VD: 10" : "VD: 1000000";

		updatePreview();
	}

	// =====================================================
	// 10. KIỂM TRA FORM
	// =====================================================

	function clearErrors() {
		document.querySelectorAll("#promoForm .field").forEach(function (field) {
			field.classList.remove("err");

			const message = field.querySelector(".msg");

			if (message) {
				message.textContent = "";
			}
		});
	}

	function setError(key, message) {
		const field = document.querySelector(
			'#promoForm .field[data-f="' + key + '"]',
		);

		if (!field) return;

		field.classList.add("err");

		const msg = field.querySelector(".msg");

		if (msg) {
			msg.textContent = message;
		}
	}

	function validateForm() {
		clearErrors();

		let valid = true;

		const code = $("code").value.trim().toUpperCase();
		const name = $("name").value.trim();
		const type = $("type").value;
		const value = Number($("value").value);

		const limitText = $("limit").value.trim();

		const limit = limitText === "" ? null : Number(limitText);

		const start = $("start").value;
		const end = $("end").value;

		if (!code) {
			setError("code", "Vui lòng nhập mã khuyến mãi.");
			valid = false;
		} else if (!/^[A-Z0-9_-]+$/.test(code)) {
			setError("code", "Chỉ dùng chữ không dấu, số và gạch ngang.");
			valid = false;
		} else if (
			promos.some(function (p) {
				return p.code.toUpperCase() === code && p.id !== editingId;
			})
		) {
			setError("code", "Mã khuyến mãi đã tồn tại.");
			valid = false;
		}

		if (!name) {
			setError("name", "Vui lòng nhập tên chương trình.");
			valid = false;
		}

		if (type === "percent") {
			if (!(value > 0 && value <= 100)) {
				setError("value", "Nhập phần trăm từ 1 đến 100.");
				valid = false;
			}
		} else if (type === "fixed") {
			if (!(value > 0)) {
				setError("value", "Số tiền giảm phải lớn hơn 0.");
				valid = false;
			}
		} else {
			setError("type", "Loại khuyến mãi không hợp lệ.");
			valid = false;
		}

		const minOrder = Number($("minOrder").value);

		if (minOrder < 0 || !Number.isFinite(minOrder)) {
			setError("minOrder", "Đơn hàng tối thiểu không hợp lệ.");
			valid = false;
		}

		const maxDiscount = Number($("maxDiscount").value);

		if (
			type === "percent" &&
			$("maxDiscount").value.trim() !== "" &&
			(!(maxDiscount > 0) || !Number.isFinite(maxDiscount))
		) {
			setError("maxDiscount", "Mức giảm tối đa phải lớn hơn 0.");
			valid = false;
		}

		if (limit !== null && (!Number.isInteger(limit) || limit < 1)) {
			setError("limit", "Số lượt phải là số nguyên dương hoặc để trống.");
			valid = false;
		}

		if (!start) {
			setError("start", "Chọn ngày bắt đầu.");
			valid = false;
		}

		if (!end) {
			setError("end", "Chọn ngày kết thúc.");
			valid = false;
		} else if (start && end <= start) {
			setError("end", "Ngày kết thúc phải sau ngày bắt đầu.");
			valid = false;
		}

		return valid;
	}

	// =====================================================
	// 11. MỞ / ĐÓNG FORM
	// =====================================================

	function openForm(id = null) {
		editingId = id;

		clearErrors();

		const p = id
			? promos.find(function (item) {
					return item.id === id;
				})
			: null;

		$("formTitle").textContent = p
			? "Chỉnh sửa khuyến mãi"
			: "Thêm khuyến mãi mới";

		$("code").value = p ? p.code : "";
		$("name").value = p ? p.name : "";
		$("type").value = p ? p.type : "percent";
		$("value").value = p ? p.value : "";

		$("maxDiscount").value = p && p.maxDiscount > 0 ? p.maxDiscount : "";

		$("minOrder").value = p ? p.minOrder : "";

		$("scope").value = "all";

		$("limit").value = p && p.limit !== null ? p.limit : "";

		$("start").value = p ? p.start : today();
		$("end").value = p ? p.end : offsetDay(30);

		$("desc").value = p ? p.desc : "";
		$("active").checked = p ? p.active : true;

		syncTypeFields();

		$("formOverlay").classList.add("show");
		document.body.style.overflow = "hidden";

		setTimeout(function () {
			$("code").focus();
		}, 50);
	}

	function closeForm() {
		$("formOverlay").classList.remove("show");
		document.body.style.overflow = "";
	}

	// =====================================================
	// 12. THÊM / CẬP NHẬT KHUYẾN MÃI
	// =====================================================

	async function submitForm(event) {
		event.preventDefault();

		if (isSaving || !validateForm()) return;

		const code = $("code").value.trim().toUpperCase();
		const type = $("type").value;

		const limitText = $("limit").value.trim();

		const data = {
			ma_code: code,
			ten_khuyen_mai: $("name").value.trim(),

			pham_vi_ap_dung: "all",
			mo_ta: $("desc").value.trim(),

			loai_giam_gia: type,
			gia_tri_giam: Number($("value").value),

			don_hang_toi_thieu: Number($("minOrder").value) || 0,

			giam_toi_da:
				type === "percent" && $("maxDiscount").value.trim()
					? Number($("maxDiscount").value)
					: null,

			ngay_bat_dau: $("start").value + " 00:00:00",
			ngay_ket_thuc: $("end").value + " 23:59:59",

			so_luong: limitText === "" ? null : Number(limitText),

			trang_thai: $("active").checked ? 1 : 0,
		};

		if (editingId !== null) {
			data.id = editingId;
		}

		isSaving = true;

		const submitButton = $("promoForm").querySelector('button[type="submit"]');

		submitButton.disabled = true;
		submitButton.textContent = "Đang lưu...";

		try {
			const endpoint =
				editingId !== null ? "update-discount.php" : "create-discount.php";

			const result = await request(endpoint, {
				method: "POST",
				body: JSON.stringify(data),
			});

			closeForm();

			await loadPromotions();

			showToast(result.message || "Lưu khuyến mãi thành công.");
		} catch (error) {
			showToast(error.message);
		} finally {
			isSaving = false;

			submitButton.disabled = false;
			submitButton.textContent = "Lưu khuyến mãi";
		}
	}

	// =====================================================
	// 13. XÓA KHUYẾN MÃI
	// =====================================================

	function askDelete(id) {
		const p = promos.find(function (item) {
			return item.id === id;
		});

		if (!p) return;

		deletingId = id;

		$("delText").textContent =
			'Bạn có chắc muốn xóa chương trình "' + p.name + '" (' + p.code + ")?";

		$("delOverlay").classList.add("show");
	}

	function closeDelete() {
		$("delOverlay").classList.remove("show");
		deletingId = null;
	}

	async function confirmDelete() {
		if (deletingId === null) return;

		const button = $("delYes");
		button.disabled = true;

		try {
			const result = await request("delete-discount.php", {
				method: "POST",
				body: JSON.stringify({
					id: deletingId,
				}),
			});

			closeDelete();

			await loadPromotions();

			if (result.action === "deleted") {
				showToast("Đã xóa hẳn khuyến mãi khỏi database.");
			} else if (result.action === "deactivated") {
				showToast("Mã đã được sử dụng nên chỉ được tạm dừng.");
			} else {
				showToast(result.message || "Đã xử lý khuyến mãi.");
			}
		} catch (error) {
			showToast(error.message);
		} finally {
			button.disabled = false;
		}
	}

	// =====================================================
	// 14. BẬT / TẮT KHUYẾN MÃI
	// =====================================================

	async function togglePromotion(input) {
		const id = Number(input.dataset.id);
		const newStatus = input.checked ? 1 : 0;

		input.disabled = true;

		try {
			const result = await request("toggle-discount.php", {
				method: "POST",
				body: JSON.stringify({
					id: id,
					trang_thai: newStatus,
				}),
			});

			await loadPromotions();

			showToast(result.message);
		} catch (error) {
			input.checked = !input.checked;
			input.disabled = false;

			showToast(error.message);
		}
	}

	// =====================================================
	// 15. XUẤT CSV
	// =====================================================

	function exportCSV() {
		const list = filtered();

		if (!list.length) {
			showToast("Không có dữ liệu để xuất.");
			return;
		}

		const head = [
			"Mã khuyến mãi",
			"Tên chương trình",
			"Loại",
			"Mức giảm",
			"Giảm tối đa",
			"Đơn tối thiểu",
			"Áp dụng",
			"Ngày bắt đầu",
			"Ngày kết thúc",
			"Đã sử dụng",
			"Còn lại",
			"Số lượt tối đa",
			"Trạng thái",
		];

		const rows = list.map(function (p) {
			return [
				p.code,
				p.name,
				TYPE_META[p.type].label,
				valueText(p),
				p.maxDiscount,
				p.minOrder,
				"Tất cả sản phẩm",
				dmy(p.start),
				dmy(p.end),
				p.used,
				p.remaining === null ? "Không giới hạn" : p.remaining,
				p.limit === null ? "Không giới hạn" : p.limit,
				STATUS_META[statusOf(p)].label,
			];
		});

		const csv = [head]
			.concat(rows)
			.map(function (row) {
				return row
					.map(function (value) {
						return '"' + String(value ?? "").replace(/"/g, '""') + '"';
					})
					.join(",");
			})
			.join("\r\n");

		const blob = new Blob(["\uFEFF" + csv], {
			type: "text/csv;charset=utf-8;",
		});

		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");

		a.href = url;
		a.download = "khuyen-mai-ihub.csv";

		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);

		URL.revokeObjectURL(url);

		showToast("Đã xuất " + list.length + " khuyến mãi.");
	}

	// =====================================================
	// 16. GẮN SỰ KIỆN
	// =====================================================

	$("btnAdd").addEventListener("click", function () {
		openForm();
	});

	$("btnCancel").addEventListener("click", closeForm);

	$("promoForm").addEventListener("submit", submitForm);

	$("type").addEventListener("change", syncTypeFields);

	// Danh sách sản phẩm xem trước
	$("pvProduct").innerHTML = PRODUCTS.map(function (p, index) {
		return `
            <option value="${index}">
                ${esc(p.name)} - ${vnd(p.price)}
            </option>
        `;
	}).join("");

	["pvProduct", "value", "maxDiscount"].forEach(function (id) {
		$(id).addEventListener(
			id === "pvProduct" ? "change" : "input",
			updatePreview,
		);
	});

	$("formOverlay").addEventListener("mousedown", function (event) {
		if (event.target === this) {
			closeForm();
		}
	});

	$("delOverlay").addEventListener("mousedown", function (event) {
		if (event.target === this) {
			closeDelete();
		}
	});

	$("delNo").addEventListener("click", closeDelete);

	$("delYes").addEventListener("click", confirmDelete);

	document.addEventListener("keydown", function (event) {
		if (event.key === "Escape") {
			closeForm();
			closeDelete();
		}
	});

	// Tìm kiếm và lọc
	["fSearch", "fType", "fStatus"].forEach(function (id) {
		$(id).addEventListener(id === "fSearch" ? "input" : "change", function () {
			page = 1;
			renderTable();
		});
	});

	// Đặt lại bộ lọc
	$("btnReset").addEventListener("click", function () {
		$("fSearch").value = "";
		$("fType").value = "";
		$("fStatus").value = "";

		page = 1;
		renderTable();
	});

	// Làm mới danh sách
	$("btnRefresh").addEventListener("click", function (event) {
		event.preventDefault();
		loadPromotions(true);
	});

	// Xuất CSV
	$("btnExport").addEventListener("click", exportCSV);

	// Sửa / xóa
	$("tbody").addEventListener("click", function (event) {
		const element = event.target.closest("[data-act]");

		if (!element) return;

		const id = Number(element.dataset.id);
		const action = element.dataset.act;

		if (action === "edit") {
			openForm(id);
		}

		if (action === "del") {
			askDelete(id);
		}
	});

	// Bật / tắt
	$("tbody").addEventListener("change", function (event) {
		if (event.target.dataset.act === "toggle") {
			togglePromotion(event.target);
		}
	});

	// Phân trang
	$("pager").addEventListener("click", function (event) {
		const button = event.target.closest("button");

		if (!button || button.disabled) return;

		const value = button.dataset.pg;

		if (value === "prev") {
			page--;
		} else if (value === "next") {
			page++;
		} else {
			page = Number(value);
		}

		renderTable();
	});

	// =====================================================
	// 17. KHỞI TẠO
	// =====================================================

	syncTypeFields();
	loadPromotions();
})();
