(function () {
	"use strict";

	var KEY = "ihub_promotions_v2";
	var PAGE_SIZE = 6;

	// Giá niêm yết mẫu để tính thử khuyến mãi
	var PRODUCTS = [
		{ name: "iPhone 18 Pro Max 256GB", price: 38990000 },
		{ name: "iPhone 18 Pro 256GB", price: 30990000 },
		{ name: "iPhone 18 Standard 128GB", price: 23990000 },
		{ name: "iPhone 17 Pro Max 256GB", price: 34990000 },
	];

	var TYPE_META = {
		percent: { label: "Giảm theo %", icon: "％" },
		amount: { label: "Giảm số tiền", icon: "💸" },
		trade: { label: "Thu cũ đổi mới", icon: "🔄" },
		installment: { label: "Trả góp 0%", icon: "💳" },
		ship: { label: "Miễn phí vận chuyển", icon: "🚚" },
	};

	var STATUS_META = {
		active: { label: "Đang diễn ra", cls: "b-active" },
		upcoming: { label: "Sắp diễn ra", cls: "b-upcoming" },
		expired: { label: "Đã kết thúc", cls: "b-expired" },
		paused: { label: "Tạm dừng", cls: "b-paused" },
		out: { label: "Hết lượt", cls: "b-out" },
	};

	/* ---------- HÀM HỖ TRỢ ---------- */

	function $(id) {
		return document.getElementById(id);
	}

	function esc(s) {
		return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
			return {
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;",
			}[c];
		});
	}

	function vnd(n) {
		return Number(n || 0).toLocaleString("vi-VN") + "đ";
	}

	function pad(n) {
		return n < 10 ? "0" + n : "" + n;
	}

	function ymd(d) {
		return (
			d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
		);
	}

	function today() {
		return ymd(new Date());
	}

	function offsetDay(n) {
		var d = new Date();
		d.setDate(d.getDate() + n);
		return ymd(d);
	}

	function dmy(s) {
		if (!s) return "";
		var p = s.split("-");
		return p[2] + "/" + p[1] + "/" + p[0];
	}

	/* ---------- DỮ LIỆU ---------- */

	function sampleData() {
		return [
			{
				id: 1,
				code: "SALE1111",
				name: "Siêu sale 11.11",
				type: "percent",
				value: 10,
				maxDiscount: 3000000,
				minOrder: 15000000,
				scope: "all",
				start: offsetDay(-4),
				end: offsetDay(6),
				limit: 500,
				used: 312,
				active: true,
				desc: "Giảm 10% cho mọi đơn từ 15 triệu.",
			},
			{
				id: 2,
				code: "THUCU25",
				name: "Thu cũ đổi mới - Trợ giá 2.5 triệu",
				type: "trade",
				value: 2500000,
				extraPercent: 2,
				maxDiscount: 1000000,
				minOrder: 0,
				scope: "iPhone 18 Series",
				start: offsetDay(-20),
				end: offsetDay(40),
				limit: 300,
				used: 121,
				active: true,
				desc: "Đổi máy cũ lấy iPhone mới, thủ tục trong 15 phút.",
			},
			{
				id: 3,
				code: "BLACKFRI",
				name: "Black Friday 2026",
				type: "percent",
				value: 15,
				maxDiscount: 5000000,
				minOrder: 20000000,
				scope: "all",
				start: offsetDay(15),
				end: offsetDay(25),
				limit: 1000,
				used: 0,
				active: true,
				desc: "Ưu đãi lớn nhất năm.",
			},
			{
				id: 4,
				code: "TRAGOP0",
				name: "Trả góp 0% lãi suất 12 tháng",
				type: "installment",
				value: 0,
				maxDiscount: 0,
				minOrder: 10000000,
				scope: "all",
				start: offsetDay(-60),
				end: offsetDay(120),
				limit: 2000,
				used: 640,
				active: true,
				desc: "Hỗ trợ qua thẻ tín dụng của 25 ngân hàng.",
			},
			{
				id: 5,
				code: "FREESHIP",
				name: "Miễn phí vận chuyển toàn quốc",
				type: "ship",
				value: 0,
				maxDiscount: 0,
				minOrder: 5000000,
				scope: "all",
				start: offsetDay(-30),
				end: offsetDay(60),
				limit: 3000,
				used: 1480,
				active: true,
				desc: "",
			},
			{
				id: 6,
				code: "I17GIAM1",
				name: "iPhone 17 Series giảm 1 triệu",
				type: "amount",
				value: 1000000,
				extraPercent: 3,
				maxDiscount: 1500000,
				minOrder: 0,
				scope: "iPhone 17 Series",
				start: offsetDay(-45),
				end: offsetDay(-5),
				limit: 200,
				used: 200,
				active: true,
				desc: "Chương trình xả hàng dòng cũ.",
			},
			{
				id: 7,
				code: "KHAITRUONG",
				name: "Chào mừng thành viên mới",
				type: "amount",
				value: 500000,
				maxDiscount: 0,
				minOrder: 8000000,
				scope: "all",
				start: offsetDay(-90),
				end: offsetDay(-30),
				limit: 400,
				used: 233,
				active: true,
				desc: "",
			},
			{
				id: 8,
				code: "I16SALE",
				name: "iPhone 16 Series giảm sâu",
				type: "percent",
				value: 8,
				maxDiscount: 2000000,
				minOrder: 0,
				scope: "iPhone 16 Series",
				start: offsetDay(-10),
				end: offsetDay(20),
				limit: 150,
				used: 47,
				active: false,
				desc: "Đang tạm dừng để điều chỉnh tồn kho.",
			},
		];
	}

	function load() {
		try {
			var raw = localStorage.getItem(KEY);
			if (raw) {
				var arr = JSON.parse(raw);
				if (Array.isArray(arr)) return arr;
			}
		} catch (e) {}

		return sampleData();
	}

	function save() {
		try {
			localStorage.setItem(KEY, JSON.stringify(promos));
		} catch (e) {}
	}

	var promos = load();
	var page = 1;
	var editingId = null;
	var deletingId = null;

	/* ---------- TÍNH TIỀN KHUYẾN MÃI ---------- */

	function calcDiscount(p, price) {
		var extra = Number(p.extraPercent) || 0;
		var cap = Number(p.maxDiscount) || 0;
		var pctPart = 0;
		var fixed = 0;

		if (p.type === "percent") {
			pctPart = (price * (Number(p.value) || 0)) / 100;
		} else if (p.type === "amount" || p.type === "trade") {
			fixed = Number(p.value) || 0;
			pctPart = (price * extra) / 100;
		} else {
			return 0;
		}

		if (cap > 0 && pctPart > cap) {
			pctPart = cap;
		}

		return Math.min(price, Math.round(fixed + pctPart));
	}

	/* ---------- XÁC ĐỊNH TRẠNG THÁI ---------- */

	function statusOf(p) {
		var t = today();

		if (!p.active) return "paused";
		if (t > p.end) return "expired";
		if (p.limit > 0 && p.used >= p.limit) return "out";
		if (t < p.start) return "upcoming";

		return "active";
	}

	function valueText(p) {
		var ex = Number(p.extraPercent) > 0 ? " & -" + p.extraPercent + "%" : "";

		switch (p.type) {
			case "percent":
				return "-" + p.value + "%";

			case "amount":
				return "-" + vnd(p.value) + ex;

			case "trade":
				return "Trợ giá " + vnd(p.value) + ex;

			case "installment":
				return "Lãi suất 0%";

			case "ship":
				return "Freeship";
		}

		return "";
	}

	function valueHtml(p) {
		var extra = Number(p.extraPercent) || 0;

		if ((p.type === "amount" || p.type === "trade") && extra > 0) {
			var head = (p.type === "trade" ? "Trợ giá " : "-") + vnd(p.value);

			return (
				'<span class="value">' +
				head +
				'</span><span class="pill">+ giảm ' +
				extra +
				"% giá sản phẩm</span>"
			);
		}

		return '<span class="value">' + valueText(p) + "</span>";
	}

	/* ---------- LỌC DỮ LIỆU ---------- */

	function filtered() {
		var q = $("fSearch").value.trim().toLowerCase();
		var ft = $("fType").value;
		var fs = $("fStatus").value;

		return promos.filter(function (p) {
			if (
				q &&
				p.name.toLowerCase().indexOf(q) < 0 &&
				p.code.toLowerCase().indexOf(q) < 0
			) {
				return false;
			}

			if (ft && p.type !== ft) return false;
			if (fs && statusOf(p) !== fs) return false;

			return true;
		});
	}

	/* ---------- HIỂN THỊ THỐNG KÊ ---------- */

	function renderStats() {
		var a = 0;
		var u = 0;
		var used = 0;

		promos.forEach(function (p) {
			var s = statusOf(p);

			if (s === "active") a++;
			if (s === "upcoming") u++;

			used += Number(p.used) || 0;
		});

		$("stTotal").textContent = promos.length;
		$("stActive").textContent = a;
		$("stUpcoming").textContent = u;
		$("stUsed").textContent = used.toLocaleString("vi-VN");
	}

	/* ---------- HIỂN THỊ BẢNG ---------- */

	function renderTable() {
		var list = filtered();

		var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));

		if (page > pages) page = pages;

		var slice = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

		var tb = $("tbody");

		if (!slice.length) {
			tb.innerHTML =
				'<tr><td colspan="9">' +
				'<div class="empty">' +
				"<div>🏷️</div>" +
				"<b>Không có khuyến mãi nào</b>" +
				"<p>Hãy thử đổi bộ lọc hoặc thêm khuyến mãi mới.</p>" +
				"</div></td></tr>";
		} else {
			tb.innerHTML = slice
				.map(function (p) {
					var st = statusOf(p);
					var sm = STATUS_META[st];
					var tm = TYPE_META[p.type];

					var pct =
						p.limit > 0
							? Math.min(100, Math.round((p.used / p.limit) * 100))
							: 0;

					var cond =
						p.minOrder > 0 ? "Đơn từ " + vnd(p.minOrder) : "Không yêu cầu";

					var hasPct =
						p.type === "percent" ||
						((p.type === "amount" || p.type === "trade") &&
							Number(p.extraPercent) > 0);

					if (hasPct && p.maxDiscount > 0) {
						cond +=
							'<span class="sub">Phần % giảm tối đa ' +
							vnd(p.maxDiscount) +
							"</span>";
					}

					return (
						"<tr>" +
						'<td><div class="promo">' +
						'<div class="pic">' +
						tm.icon +
						"</div>" +
						"<div><b>" +
						esc(p.name) +
						"</b>" +
						'<span class="code">' +
						esc(p.code) +
						"</span></div>" +
						"</div></td>" +
						"<td>" +
						tm.label +
						"</td>" +
						"<td>" +
						valueHtml(p) +
						"</td>" +
						"<td>" +
						cond +
						"</td>" +
						"<td>" +
						(p.scope === "all" ? "Tất cả sản phẩm" : esc(p.scope)) +
						"</td>" +
						"<td>" +
						dmy(p.start) +
						'<span class="sub">đến ' +
						dmy(p.end) +
						"</span>" +
						"</td>" +
						'<td class="usage">' +
						"<b>" +
						(Number(p.used) || 0).toLocaleString("vi-VN") +
						"</b> / " +
						Number(p.limit).toLocaleString("vi-VN") +
						'<div class="bar"><i class="' +
						(pct >= 100 ? "full" : "") +
						'" style="width:' +
						pct +
						'%"></i></div>' +
						"</td>" +
						'<td><span class="badge ' +
						sm.cls +
						'">' +
						sm.label +
						"</span></td>" +
						'<td><div class="actions">' +
						'<label class="switch" title="Bật / tắt">' +
						'<input type="checkbox" data-act="toggle" data-id="' +
						p.id +
						'"' +
						(p.active ? " checked" : "") +
						">" +
						"<span></span>" +
						"</label>" +
						'<button class="icon-btn" data-act="edit" data-id="' +
						p.id +
						'" title="Sửa">✏️</button>' +
						'<button class="icon-btn del" data-act="del" data-id="' +
						p.id +
						'" title="Xóa">🗑️</button>' +
						"</div></td>" +
						"</tr>"
					);
				})
				.join("");
		}

		$("showCount").textContent = list.length;

		// Phân trang
		var html =
			'<button data-pg="prev"' +
			(page === 1 ? " disabled" : "") +
			">‹</button>";

		for (var i = 1; i <= pages; i++) {
			html +=
				'<button data-pg="' +
				i +
				'"' +
				(i === page ? ' class="on"' : "") +
				">" +
				i +
				"</button>";
		}

		html +=
			'<button data-pg="next"' +
			(page === pages ? " disabled" : "") +
			">›</button>";

		$("pager").innerHTML = pages > 1 ? html : "";
	}

	function render() {
		renderStats();
		renderTable();
	}

	/* ---------- THÔNG BÁO ---------- */

	var toastTimer;

	function toast(msg) {
		var t = $("toast");

		t.textContent = msg;
		t.classList.add("show");

		clearTimeout(toastTimer);

		toastTimer = setTimeout(function () {
			t.classList.remove("show");
		}, 2400);
	}

	/* ---------- FORM THÊM / SỬA ---------- */

	function syncTypeFields() {
		var t = $("type").value;

		var vf = $("valueField");
		var mf = $("maxField");
		var ef = $("extraField");

		var noValue = t === "installment" || t === "ship";

		vf.style.display = noValue ? "none" : "";
		ef.style.display = t === "amount" || t === "trade" ? "" : "none";

		mf.style.display = noValue ? "none" : "";
		$("previewBox").style.display = noValue ? "none" : "";

		$("maxLabel").textContent =
			t === "percent" ? "Giảm tối đa (VNĐ)" : "Phần % giảm tối đa (VNĐ)";

		var lbl = {
			percent: "Phần trăm giảm (%)",
			amount: "Số tiền giảm (VNĐ)",
			trade: "Mức trợ giá (VNĐ)",
		}[t];

		if (lbl) {
			$("valueLabel").innerHTML = lbl + " <em>*</em>";
		}

		$("value").placeholder = t === "percent" ? "VD: 10" : "VD: 1000000";

		updatePreview();
	}

	/* ---------- XEM TRƯỚC GIÁ SAU KHUYẾN MÃI ---------- */

	function updatePreview() {
		var sel = $("pvProduct");
		var prod = PRODUCTS[Number(sel.value) || 0];

		var tmp = {
			type: $("type").value,
			value: Number($("value").value) || 0,
			extraPercent: Number($("extraPercent").value) || 0,
			maxDiscount: Number($("maxDiscount").value) || 0,
		};

		var d = calcDiscount(tmp, prod.price);

		$("pvOld").textContent = vnd(prod.price);

		$("pvCut").textContent =
			d > 0
				? "-" +
					vnd(d) +
					" (" +
					((d / prod.price) * 100).toFixed(1).replace(".0", "") +
					"%)"
				: "0đ";

		$("pvFinal").textContent = vnd(prod.price - d);
	}

	/* ---------- KIỂM TRA LỖI FORM ---------- */

	function clearErrors() {
		document.querySelectorAll("#promoForm .field").forEach(function (f) {
			f.classList.remove("err");

			var m = f.querySelector(".msg");

			if (m) m.textContent = "";
		});
	}

	function setError(key, text) {
		var f = document.querySelector('#promoForm .field[data-f="' + key + '"]');

		if (!f) return;

		f.classList.add("err");

		var m = f.querySelector(".msg");

		if (m) m.textContent = text;
	}

	/* ---------- MỞ FORM ---------- */

	function openForm(id) {
		editingId = id || null;

		clearErrors();

		var p = id
			? promos.filter(function (x) {
					return x.id === id;
				})[0]
			: null;

		$("formTitle").textContent = p
			? "Chỉnh sửa khuyến mãi"
			: "Thêm khuyến mãi mới";

		$("code").value = p ? p.code : "";
		$("name").value = p ? p.name : "";
		$("type").value = p ? p.type : "percent";
		$("value").value = p ? p.value : "";

		$("extraPercent").value = p && p.extraPercent ? p.extraPercent : "";

		$("maxDiscount").value = p && p.maxDiscount ? p.maxDiscount : "";

		$("minOrder").value = p && p.minOrder ? p.minOrder : "";

		$("scope").value = p ? p.scope : "all";
		$("limit").value = p ? p.limit : "";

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

	/* ---------- LƯU FORM ---------- */

	function submitForm(e) {
		e.preventDefault();

		clearErrors();

		var ok = true;

		var code = $("code").value.trim().toUpperCase();
		var name = $("name").value.trim();
		var type = $("type").value;

		var value = Number($("value").value);
		var limit = Number($("limit").value);

		var start = $("start").value;
		var end = $("end").value;

		// Kiểm tra mã khuyến mãi
		if (!code) {
			setError("code", "Vui lòng nhập mã khuyến mãi.");
			ok = false;
		} else if (!/^[A-Z0-9_-]+$/.test(code)) {
			setError("code", "Chỉ dùng chữ không dấu, số, gạch ngang.");
			ok = false;
		} else if (
			promos.some(function (p) {
				return p.code === code && p.id !== editingId;
			})
		) {
			setError("code", "Mã này đã tồn tại.");
			ok = false;
		}

		// Kiểm tra tên chương trình
		if (!name) {
			setError("name", "Vui lòng nhập tên chương trình.");
			ok = false;
		}

		// Kiểm tra mức giảm
		if (type === "percent") {
			if (!(value > 0 && value <= 100)) {
				setError("value", "Nhập phần trăm từ 1 đến 100.");
				ok = false;
			}
		} else if (type === "amount" || type === "trade") {
			if (!(value > 0)) {
				setError("value", "Nhập số tiền lớn hơn 0.");
				ok = false;
			}
		} else {
			value = 0;
		}

		var extraPercent = Number($("extraPercent").value) || 0;

		if (
			(type === "amount" || type === "trade") &&
			(extraPercent < 0 || extraPercent > 100)
		) {
			setError("extraPercent", "Nhập phần trăm từ 0 đến 100.");
			ok = false;
		}

		// Kiểm tra số lượt
		if (!(limit >= 1)) {
			setError("limit", "Số lượt tối thiểu là 1.");
			ok = false;
		}

		// Kiểm tra ngày
		if (!start) {
			setError("start", "Chọn ngày bắt đầu.");
			ok = false;
		}

		if (!end) {
			setError("end", "Chọn ngày kết thúc.");
			ok = false;
		} else if (start && end < start) {
			setError("end", "Ngày kết thúc phải sau ngày bắt đầu.");
			ok = false;
		}

		if (!ok) return;

		var data = {
			code: code,
			name: name,
			type: type,
			value: value,

			extraPercent: type === "amount" || type === "trade" ? extraPercent : 0,

			maxDiscount:
				type === "installment" || type === "ship"
					? 0
					: Number($("maxDiscount").value) || 0,

			minOrder: Number($("minOrder").value) || 0,
			scope: $("scope").value,
			start: start,
			end: end,
			limit: limit,
			active: $("active").checked,
			desc: $("desc").value.trim(),
		};

		if (editingId) {
			promos = promos.map(function (p) {
				return p.id === editingId ? Object.assign({}, p, data) : p;
			});

			toast("Đã cập nhật khuyến mãi " + code);
		} else {
			var nextId =
				promos.reduce(function (m, p) {
					return Math.max(m, p.id);
				}, 0) + 1;

			data.id = nextId;
			data.used = 0;

			promos.unshift(data);
			page = 1;

			toast("Đã thêm khuyến mãi " + code);
		}

		save();
		closeForm();
		render();
	}

	/* ---------- XÓA KHUYẾN MÃI ---------- */

	function askDelete(id) {
		var p = promos.filter(function (x) {
			return x.id === id;
		})[0];

		if (!p) return;

		deletingId = id;

		$("delText").textContent =
			'Chương trình "' + p.name + '" (' + p.code + ") sẽ bị xóa vĩnh viễn.";

		$("delOverlay").classList.add("show");
	}

	function closeDelete() {
		$("delOverlay").classList.remove("show");
		deletingId = null;
	}

	/* ---------- XUẤT FILE CSV ---------- */

	function exportCSV() {
		var list = filtered();

		if (!list.length) {
			toast("Không có dữ liệu để xuất");
			return;
		}

		var head = [
			"Mã",
			"Tên chương trình",
			"Loại",
			"Mức giảm",
			"Giảm tối đa",
			"Đơn tối thiểu",
			"Áp dụng",
			"Bắt đầu",
			"Kết thúc",
			"Đã dùng",
			"Tối đa",
			"Trạng thái",
		];

		var rows = list.map(function (p) {
			return [
				p.code,
				p.name,
				TYPE_META[p.type].label,
				valueText(p),
				p.maxDiscount,
				p.minOrder,
				p.scope === "all" ? "Tất cả sản phẩm" : p.scope,
				dmy(p.start),
				dmy(p.end),
				p.used,
				p.limit,
				STATUS_META[statusOf(p)].label,
			];
		});

		var csv = [head]
			.concat(rows)
			.map(function (r) {
				return r
					.map(function (c) {
						return '"' + String(c).replace(/"/g, '""') + '"';
					})
					.join(",");
			})
			.join("\r\n");

		var blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });

		var a = document.createElement("a");

		a.href = URL.createObjectURL(blob);
		a.download = "khuyen-mai-ihub.csv";

		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);

		setTimeout(function () {
			URL.revokeObjectURL(a.href);
		}, 500);

		toast("Đã xuất " + list.length + " khuyến mãi");
	}

	/* ---------- GẮN SỰ KIỆN ---------- */

	$("btnAdd").addEventListener("click", function () {
		openForm();
	});

	$("btnCancel").addEventListener("click", closeForm);

	$("promoForm").addEventListener("submit", submitForm);

	$("type").addEventListener("change", syncTypeFields);

	// Danh sách sản phẩm để xem trước
	$("pvProduct").innerHTML = PRODUCTS.map(function (p, i) {
		return (
			'<option value="' + i + '">' + p.name + " - " + vnd(p.price) + "</option>"
		);
	}).join("");

	["pvProduct", "value", "extraPercent", "maxDiscount"].forEach(function (id) {
		$(id).addEventListener(
			id === "pvProduct" ? "change" : "input",
			updatePreview,
		);
	});

	// Đóng form khi nhấn ra ngoài
	$("formOverlay").addEventListener("mousedown", function (e) {
		if (e.target === this) closeForm();
	});

	$("delOverlay").addEventListener("mousedown", function (e) {
		if (e.target === this) closeDelete();
	});

	$("delNo").addEventListener("click", closeDelete);

	// Xác nhận xóa
	$("delYes").addEventListener("click", function () {
		promos = promos.filter(function (p) {
			return p.id !== deletingId;
		});

		save();
		closeDelete();
		render();

		toast("Đã xóa khuyến mãi");
	});

	// Đóng form bằng phím ESC
	document.addEventListener("keydown", function (e) {
		if (e.key === "Escape") {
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
	$("btnRefresh").addEventListener("click", function (e) {
		e.preventDefault();

		render();
		toast("Đã làm mới danh sách");
	});

	// Xuất CSV
	$("btnExport").addEventListener("click", exportCSV);

	// Sửa và xóa khuyến mãi
	$("tbody").addEventListener("click", function (e) {
		var el = e.target.closest("[data-act]");

		if (!el) return;

		var id = Number(el.getAttribute("data-id"));
		var act = el.getAttribute("data-act");

		if (act === "edit") openForm(id);
		if (act === "del") askDelete(id);
	});

	// Bật / tắt khuyến mãi
	$("tbody").addEventListener("change", function (e) {
		if (e.target.getAttribute("data-act") !== "toggle") {
			return;
		}

		var id = Number(e.target.getAttribute("data-id"));

		promos = promos.map(function (p) {
			return p.id === id
				? Object.assign({}, p, { active: e.target.checked })
				: p;
		});

		save();
		render();

		toast(
			e.target.checked ? "Đã kích hoạt khuyến mãi" : "Đã tạm dừng khuyến mãi",
		);
	});

	// Chuyển trang
	$("pager").addEventListener("click", function (e) {
		var b = e.target.closest("button");

		if (!b || b.disabled) return;

		var v = b.getAttribute("data-pg");

		if (v === "prev") {
			page--;
		} else if (v === "next") {
			page++;
		} else {
			page = Number(v);
		}

		renderTable();
	});

	// Hiển thị dữ liệu ban đầu
	render();
})();
