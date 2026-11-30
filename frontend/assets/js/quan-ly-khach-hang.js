(function () {
	"use strict";

	// Dữ liệu mẫu khách hàng iHub (sau này thay bằng fetch API từ backend)
	const initialCustomers = [
		{
			code: "KH001",
			name: "Nguyễn Văn An",
			phone: "0912345678",
			email: "an.nguyen@gmail.com",
			gender: "Nam",
			dob: "2000-05-12",
			address: "Cầu Giấy, Hà Nội",
			isNew: false,
		},
		{
			code: "KH002",
			name: "Trần Thị Bích",
			phone: "0987654321",
			email: "bich.tran@gmail.com",
			gender: "Nữ",
			dob: "1999-11-08",
			address: "Ngô Quyền, Hải Phòng",
			isNew: false,
		},
		{
			code: "KH003",
			name: "Lê Quang Huy",
			phone: "0909123456",
			email: "huy.le@gmail.com",
			gender: "Nam",
			dob: "2001-03-22",
			address: "Hải Châu, Đà Nẵng",
			isNew: false,
		},
		{
			code: "KH004",
			name: "Phạm Thị Lan",
			phone: "0978123456",
			email: "lan.pham@gmail.com",
			gender: "Nữ",
			dob: "2002-07-15",
			address: "Quận 1, TP. Hồ Chí Minh",
			isNew: true,
		},
		{
			code: "KH005",
			name: "Hoàng Văn Minh",
			phone: "0934567890",
			email: "minh.hoang@gmail.com",
			gender: "Nam",
			dob: "1998-09-30",
			address: "Ninh Kiều, Cần Thơ",
			isNew: false,
		},
		{
			code: "KH006",
			name: "Vũ Thuỳ Linh",
			phone: "0965432198",
			email: "linh.vu@gmail.com",
			gender: "Nữ",
			dob: "2001-12-04",
			address: "Thanh Xuân, Hà Nội",
			isNew: true,
		},
		{
			code: "KH007",
			name: "Đặng Quốc Bảo",
			phone: "0941223344",
			email: "bao.dang@gmail.com",
			gender: "Nam",
			dob: "1997-02-19",
			address: "Thành phố Thanh Hóa, Thanh Hóa",
			isNew: false,
		},
		{
			code: "KH008",
			name: "Ngô Khánh Vy",
			phone: "0928776655",
			email: "vy.ngo@gmail.com",
			gender: "Nữ",
			dob: "2003-06-27",
			address: "Thủ Đức, TP. Hồ Chí Minh",
			isNew: true,
		},
		{
			code: "KH009",
			name: "Bùi Đức Thành",
			phone: "0919887766",
			email: "thanh.bui@gmail.com",
			gender: "Nam",
			dob: "1996-10-11",
			address: "TP. Vinh, Nghệ An",
			isNew: false,
		},
		{
			code: "KH010",
			name: "Đỗ Minh Phương",
			phone: "0983445566",
			email: "phuong.do@gmail.com",
			gender: "Nữ",
			dob: "2000-01-25",
			address: "Hoàn Kiếm, Hà Nội",
			isNew: true,
		},
	];

	let customers = [...initialCustomers];
	let editingCode = null;
	let currentPage = 1;
	const pageSize = 5;

	const $ = (id) => document.getElementById(id);

	function formatDateVN(isoDate) {
		if (!isoDate) return "-";
		const parts = isoDate.split("-");
		return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : isoDate;
	}

	function escapeHTML(str) {
		return String(str ?? "").replace(
			/[&<>"']/g,
			(ch) =>
				({
					"&": "&amp;",
					"<": "&lt;",
					">": "&gt;",
					'"': "&quot;",
					"'": "&#39;",
				})[ch],
		);
	}

	function getFilteredCustomers() {
		const keyword = ($("khSearch")?.value || "").trim().toLowerCase();
		const genderFilter = $("khGenderFilter")?.value || "";

		return customers.filter((c) => {
			const matchKeyword =
				!keyword ||
				c.code.toLowerCase().includes(keyword) ||
				c.name.toLowerCase().includes(keyword) ||
				c.phone.toLowerCase().includes(keyword) ||
				c.email.toLowerCase().includes(keyword);
			const matchGender = !genderFilter || c.gender === genderFilter;
			return matchKeyword && matchGender;
		});
	}

	function renderStats() {
		if ($("khTotal")) $("khTotal").textContent = customers.length;
		if ($("khMale"))
			$("khMale").textContent = customers.filter(
				(c) => c.gender === "Nam",
			).length;
		if ($("khFemale"))
			$("khFemale").textContent = customers.filter(
				(c) => c.gender === "Nữ",
			).length;
		if ($("khNew"))
			$("khNew").textContent = customers.filter((c) => c.isNew).length;
	}

	function renderPagination(totalPages) {
		const pager = document.querySelector(".pagination");
		if (!pager) return;

		let html = `<button type="button" data-page="prev" ${currentPage <= 1 ? "disabled" : ""}>‹</button>`;
		for (let i = 1; i <= totalPages; i++) {
			html += `<button type="button" data-page="${i}" class="${i === currentPage ? "current-page" : ""}">${i}</button>`;
		}
		html += `<button type="button" data-page="next" ${currentPage >= totalPages ? "disabled" : ""}>›</button>`;
		pager.innerHTML = html;
	}

	function renderTable() {
		const filtered = getFilteredCustomers();
		const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
		if (currentPage > totalPages) currentPage = totalPages;

		const startIdx = (currentPage - 1) * pageSize;
		const pageItems = filtered.slice(startIdx, startIdx + pageSize);

		const tbody = $("khTableBody");
		if (!tbody) return;

		if (!pageItems.length) {
			tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:#64748b;padding:24px;">Không tìm thấy khách hàng phù hợp.</td></tr>`;
		} else {
			tbody.innerHTML = pageItems
				.map((c, idx) => {
					const genderBadge =
						c.gender === "Nam"
							? `<span class="gender male">Nam</span>`
							: c.gender === "Nữ"
								? `<span class="gender female">Nữ</span>`
								: `<span>${escapeHTML(c.gender) || "-"}</span>`;

					return `
						<tr>
							<td><input type="checkbox" class="kh-check" data-code="${escapeHTML(c.code)}"></td>
							<td>${startIdx + idx + 1}</td>
							<td><strong>${escapeHTML(c.code)}</strong></td>
							<td>${escapeHTML(c.name)}</td>
							<td>${escapeHTML(c.phone)}</td>
							<td>${escapeHTML(c.email) || "-"}</td>
							<td>${genderBadge}</td>
							<td>${formatDateVN(c.dob)}</td>
							<td>${escapeHTML(c.address) || "-"}</td>
							<td>
								<div class="action-buttons">
									<button type="button" class="btn-edit" data-act="edit" data-code="${escapeHTML(c.code)}">Sửa</button>
									<button type="button" class="btn-delete" data-act="del" data-code="${escapeHTML(c.code)}">Xóa</button>
								</div>
							</td>
						</tr>
					`;
				})
				.join("");
		}

		if ($("khCountText")) $("khCountText").textContent = filtered.length;
		renderStats();
		renderPagination(totalPages);
	}

	function getFormData() {
		return {
			code: ($("maKH")?.value || "").trim().toUpperCase(),
			name: ($("hoTen")?.value || "").trim(),
			phone: ($("soDienThoai")?.value || "").trim(),
			email: ($("email")?.value || "").trim(),
			gender: $("gioiTinh")?.value || "",
			dob: $("ngaySinh")?.value || "",
			address: ($("diaChi")?.value || "").trim(),
			isNew: true,
		};
	}

	function resetForm() {
		$("customerForm")?.reset();
		editingCode = null;
		if ($("maKH")) $("maKH").disabled = false;
	}

	$("btnAddCustomer")?.addEventListener("click", () => {
		const data = getFormData();
		if (!data.code || !data.name || !data.phone) {
			alert("Vui lòng nhập đầy đủ Mã khách hàng, Họ và tên và Số điện thoại.");
			return;
		}
		if (customers.some((c) => c.code === data.code)) {
			alert("Mã khách hàng đã tồn tại.");
			return;
		}
		customers.unshift(data);
		currentPage = 1;
		resetForm();
		renderTable();
	});

	$("btnSaveCustomer")?.addEventListener("click", () => {
		if (!editingCode) {
			alert("Hãy bấm nút Sửa ở một dòng khách hàng trước khi lưu.");
			return;
		}
		const data = getFormData();
		if (!data.name || !data.phone) {
			alert("Họ và tên và Số điện thoại không được để trống.");
			return;
		}
		customers = customers.map((c) =>
			c.code === editingCode ? { ...c, ...data, code: editingCode } : c,
		);
		resetForm();
		renderTable();
	});

	$("btnResetCustomer")?.addEventListener("click", () => {
		editingCode = null;
		if ($("maKH")) $("maKH").disabled = false;
	});

	$("khTableBody")?.addEventListener("click", (e) => {
		const btn = e.target.closest("button[data-act]");
		if (!btn) return;
		const code = btn.dataset.code;
		const act = btn.dataset.act;

		if (act === "edit") {
			const target = customers.find((c) => c.code === code);
			if (!target) return;
			editingCode = target.code;
			if ($("maKH")) {
				$("maKH").value = target.code;
				$("maKH").disabled = true;
			}
			if ($("hoTen")) $("hoTen").value = target.name;
			if ($("soDienThoai")) $("soDienThoai").value = target.phone;
			if ($("email")) $("email").value = target.email;
			if ($("gioiTinh")) $("gioiTinh").value = target.gender;
			if ($("ngaySinh")) $("ngaySinh").value = target.dob;
			if ($("diaChi")) $("diaChi").value = target.address;
			$("form-khach-hang")?.scrollIntoView({ behavior: "smooth" });
		}

		if (act === "del") {
			if (confirm(`Xóa khách hàng ${code}?`)) {
				customers = customers.filter((c) => c.code !== code);
				renderTable();
			}
		}
	});

	$("btnDeleteSelected")?.addEventListener("click", () => {
		const checkedCodes = [
			...document.querySelectorAll(".kh-check:checked"),
		].map((el) => el.dataset.code);
		if (!checkedCodes.length) {
			alert("Vui lòng chọn ít nhất một khách hàng để xóa.");
			return;
		}
		if (confirm(`Xóa ${checkedCodes.length} khách hàng đã chọn?`)) {
			customers = customers.filter((c) => !checkedCodes.includes(c.code));
			if ($("khSelectAll")) $("khSelectAll").checked = false;
			renderTable();
		}
	});

	$("khSelectAll")?.addEventListener("change", (e) => {
		document.querySelectorAll(".kh-check").forEach((cb) => {
			cb.checked = e.target.checked;
		});
	});

	document.querySelector(".pagination")?.addEventListener("click", (e) => {
		const btn = e.target.closest("button[data-page]");
		if (!btn || btn.disabled) return;
		const val = btn.dataset.page;
		const totalPages = Math.max(
			1,
			Math.ceil(getFilteredCustomers().length / pageSize),
		);

		if (val === "prev" && currentPage > 1) currentPage--;
		else if (val === "next" && currentPage < totalPages) currentPage++;
		else if (!Number.isNaN(Number(val))) currentPage = Number(val);

		renderTable();
	});

	$("khSearch")?.addEventListener("input", () => {
		currentPage = 1;
		renderTable();
	});

	$("khGenderFilter")?.addEventListener("change", () => {
		currentPage = 1;
		renderTable();
	});

	renderTable();
})();
