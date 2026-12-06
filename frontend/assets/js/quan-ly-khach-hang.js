(function () {
	"use strict";

	const API_BASE = "../../../backend/api/customers";

	let customers = [];
	let editingId = null;
	let currentPage = 1;
	const pageSize = 5;

	const $ = (id) => document.getElementById(id);

	function formatCode(id) {
		return "KH" + String(id ?? "").padStart(3, "0");
	}

	function formatDateVN(val) {
		if (!val) return "-";
		const str = String(val).trim();
		const datePart = str.includes(" ") ? str.split(" ")[0] : str.split("T")[0];
		const parts = datePart.split("-");
		if (parts.length === 3) {
			return `${parts[2]}/${parts[1]}/${parts[0]}`;
		}
		const d = new Date(str.replace(" ", "T"));
		return Number.isNaN(d.getTime()) ? str : d.toLocaleDateString("vi-VN");
	}

	function isRecentCustomer(ngayTao) {
		if (!ngayTao) return false;
		const d = new Date(String(ngayTao).replace(" ", "T"));
		if (Number.isNaN(d.getTime())) return false;
		return (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24) <= 7;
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

	function mapCustomer(row) {
		const id = Number(row.id);
		return {
			id,
			code: formatCode(id),
			name: row.ho_ten || "",
			phone: row.so_dien_thoai || "",
			email: row.email || "",
			gender: row.gioi_tinh || "",
			dob: row.ngay_sinh || "",
			address: row.dia_chi || "",
			createdAt: row.ngay_tao || "",
			isNew: isRecentCustomer(row.ngay_tao),
		};
	}

	async function fetchCustomers() {
		try {
			const res = await fetch(`${API_BASE}/get-customers.php`);
			const data = await res.json();
			if (!res.ok || !data.success) {
				throw new Error(data.message || "Không tải được danh sách khách hàng.");
			}
			customers = (data.items || []).map(mapCustomer);
			renderTable();
		} catch (err) {
			alert(err.message || "Lỗi kết nối tới máy chủ PHP.");
		}
	}

	function getFilteredCustomers() {
		const keyword = ($("khSearch")?.value || "").trim().toLowerCase();
		const genderFilter = $("khGenderFilter")?.value || "";

		return customers.filter((c) => {
			const matchKeyword =
				!keyword ||
				c.code.toLowerCase().includes(keyword) ||
				String(c.id).includes(keyword) ||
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
							<td><input type="checkbox" class="kh-check" data-id="${c.id}"></td>
							<td>${startIdx + idx + 1}</td>
							<td><strong>${escapeHTML(c.code)}</strong></td>
							<td>${escapeHTML(c.name)}</td>
							<td>${escapeHTML(c.phone) || "-"}</td>
							<td>${escapeHTML(c.email) || "-"}</td>
							<td>${genderBadge}</td>
							<td>${c.dob ? formatDateVN(c.dob) : formatDateVN(c.createdAt)}</td>
							<td>${escapeHTML(c.address) || "-"}</td>
							<td>
								<div class="action-buttons">
									<button type="button" class="btn-edit" data-act="edit" data-id="${c.id}">Sửa</button>
									<button type="button" class="btn-delete" data-act="del" data-id="${c.id}">Xóa</button>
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
			name: ($("hoTen")?.value || "").trim(),
			phone: ($("soDienThoai")?.value || "").trim(),
			email: ($("email")?.value || "").trim(),
			gender: $("gioiTinh")?.value || "",
			dob: $("ngaySinh")?.value || "",
			address: ($("diaChi")?.value || "").trim(),
		};
	}

	function resetForm() {
		$("customerForm")?.reset();
		editingId = null;
		if ($("maKH")) {
			$("maKH").value = "";
			$("maKH").disabled = false;
		}
	}

	$("btnAddCustomer")?.addEventListener("click", async () => {
		const data = getFormData();
		if (!data.name || !data.email) {
			alert("Vui lòng nhập đầy đủ Họ và tên và Email.");
			return;
		}

		try {
			const res = await fetch(`${API_BASE}/create-customer.php`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					ho_ten: data.name,
					email: data.email,
					so_dien_thoai: data.phone,
					dia_chi: data.address,
				}),
			});
			const result = await res.json();
			if (!res.ok || !result.success) {
				alert(result.message || "Thêm khách hàng thất bại.");
				return;
			}
			currentPage = 1;
			resetForm();
			await fetchCustomers();
		} catch (err) {
			alert("Lỗi kết nối tới máy chủ PHP.");
		}
	});

	$("btnSaveCustomer")?.addEventListener("click", async () => {
		if (!editingId) {
			alert("Hãy bấm nút Sửa ở một dòng khách hàng trước khi lưu.");
			return;
		}
		const data = getFormData();
		if (!data.name || !data.email) {
			alert("Họ và tên và Email không được để trống.");
			return;
		}

		try {
			const res = await fetch(`${API_BASE}/update-customer.php`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					id: editingId,
					ho_ten: data.name,
					email: data.email,
					so_dien_thoai: data.phone,
					dia_chi: data.address,
				}),
			});
			const result = await res.json();
			if (!res.ok || !result.success) {
				alert(result.message || "Cập nhật khách hàng thất bại.");
				return;
			}
			resetForm();
			await fetchCustomers();
		} catch (err) {
			alert("Lỗi kết nối tới máy chủ PHP.");
		}
	});

	$("btnResetCustomer")?.addEventListener("click", () => {
		resetForm();
	});

	$("khTableBody")?.addEventListener("click", async (e) => {
		const btn = e.target.closest("button[data-act]");
		if (!btn) return;
		const id = Number(btn.dataset.id);
		const act = btn.dataset.act;

		if (act === "edit") {
			const target = customers.find((c) => c.id === id);
			if (!target) return;
			editingId = target.id;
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
			const target = customers.find((c) => c.id === id);
			if (!confirm(`Xóa khách hàng ${target?.code || id}?`)) return;
			try {
				const res = await fetch(`${API_BASE}/delete-customer.php`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ id }),
				});
				const result = await res.json();
				if (!res.ok || !result.success) {
					alert(result.message || "Xóa khách hàng thất bại.");
					return;
				}
				if (editingId === id) resetForm();
				await fetchCustomers();
			} catch (err) {
				alert("Lỗi kết nối tới máy chủ PHP.");
			}
		}
	});

	$("btnDeleteSelected")?.addEventListener("click", async () => {
		const checkedIds = [
			...document.querySelectorAll(".kh-check:checked"),
		].map((el) => Number(el.dataset.id));

		if (!checkedIds.length) {
			alert("Vui lòng chọn ít nhất một khách hàng để xóa.");
			return;
		}
		if (!confirm(`Xóa ${checkedIds.length} khách hàng đã chọn?`)) return;

		try {
			const res = await fetch(`${API_BASE}/delete-customer.php`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ids: checkedIds }),
			});
			const result = await res.json();
			if (!res.ok || !result.success) {
				alert(result.message || "Xóa khách hàng thất bại.");
				return;
			}
			if (checkedIds.includes(editingId)) resetForm();
			if ($("khSelectAll")) $("khSelectAll").checked = false;
			await fetchCustomers();
		} catch (err) {
			alert("Lỗi kết nối tới máy chủ PHP.");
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

	fetchCustomers();
})();