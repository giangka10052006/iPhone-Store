(function () {
	"use strict";

	const API_BASE = "../../../backend/api/customers";
	const PAGE_SIZE = 5;

	let customers = [];
	let editingId = null;
	let currentPage = 1;

	const $ = (id) => document.getElementById(id);

	// =====================================================
	// 1. HÀM TIỆN ÍCH
	// =====================================================

	function formatCode(id) {
		return "KH" + String(id ?? "").padStart(3, "0");
	}

	function formatDateVN(value) {
		if (!value) return "-";

		const datePart = String(value).trim().split(/[ T]/)[0];
		const parts = datePart.split("-");

		if (parts.length === 3) {
			return `${parts[2]}/${parts[1]}/${parts[0]}`;
		}

		return value;
	}

	function isRecentCustomer(createdAt) {
		if (!createdAt) return false;

		const date = new Date(String(createdAt).replace(" ", "T"));

		if (Number.isNaN(date.getTime())) return false;

		const diff = Date.now() - date.getTime();
		return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
	}

	function escapeHTML(value) {
		return String(value ?? "").replace(
			/[&<>"']/g,
			(char) =>
				({
					"&": "&amp;",
					"<": "&lt;",
					">": "&gt;",
					'"': "&quot;",
					"'": "&#39;",
				})[char],
		);
	}

	async function requestJSON(url, options = {}) {
		const response = await fetch(url, {
			credentials: "same-origin",
			...options,
		});

		let result;

		try {
			result = await response.json();
		} catch {
			throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
		}

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Có lỗi xảy ra.");
		}

		return result;
	}

	function postJSON(url, body) {
		return requestJSON(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(body),
		});
	}

	// =====================================================
	// 2. CHUYỂN DỮ LIỆU DATABASE
	// =====================================================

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

	// =====================================================
	// 3. LẤY DANH SÁCH KHÁCH HÀNG
	// =====================================================

	async function fetchCustomers(showError = true) {
		try {
			const result = await requestJSON(`${API_BASE}/get-customers.php`);

			customers = (result.items || []).map(mapCustomer);

			renderTable();
		} catch (error) {
			if (showError) {
				alert(error.message || "Không thể tải danh sách khách hàng.");
			}
		}
	}

	// =====================================================
	// 4. TÌM KIẾM VÀ LỌC
	// =====================================================

	function getFilteredCustomers() {
		const keyword = ($("khSearch")?.value || "").trim().toLowerCase();

		const gender = $("khGenderFilter")?.value || "";

		return customers.filter((customer) => {
			const matchKeyword =
				!keyword ||
				customer.code.toLowerCase().includes(keyword) ||
				String(customer.id).includes(keyword) ||
				customer.name.toLowerCase().includes(keyword) ||
				customer.phone.toLowerCase().includes(keyword) ||
				customer.email.toLowerCase().includes(keyword);

			const matchGender = !gender || customer.gender === gender;

			return matchKeyword && matchGender;
		});
	}

	// =====================================================
	// 5. THỐNG KÊ
	// =====================================================

	function renderStats() {
		if ($("khTotal")) {
			$("khTotal").textContent = customers.length;
		}

		if ($("khMale")) {
			$("khMale").textContent = customers.filter(
				(customer) => customer.gender === "Nam",
			).length;
		}

		if ($("khFemale")) {
			$("khFemale").textContent = customers.filter(
				(customer) => customer.gender === "Nữ",
			).length;
		}

		if ($("khNew")) {
			$("khNew").textContent = customers.filter(
				(customer) => customer.isNew,
			).length;
		}
	}

	// =====================================================
	// 6. PHÂN TRANG
	// =====================================================

	function renderPagination(totalPages) {
		const pager = document.querySelector(".pagination");

		if (!pager) return;

		let html = `
			<button type="button"
				data-page="prev"
				${currentPage <= 1 ? "disabled" : ""}>
				‹
			</button>
		`;

		for (let page = 1; page <= totalPages; page++) {
			html += `
				<button type="button"
					data-page="${page}"
					class="${page === currentPage ? "current-page" : ""}">
					${page}
				</button>
			`;
		}

		html += `
			<button type="button"
				data-page="next"
				${currentPage >= totalPages ? "disabled" : ""}>
				›
			</button>
		`;

		pager.innerHTML = html;
	}

	// =====================================================
	// 7. HIỂN THỊ BẢNG KHÁCH HÀNG
	// =====================================================

	function renderTable() {
		const tbody = $("khTableBody");

		if (!tbody) return;

		const filtered = getFilteredCustomers();

		const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

		if (currentPage > totalPages) {
			currentPage = totalPages;
		}

		const startIndex = (currentPage - 1) * PAGE_SIZE;

		const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

		if (pageItems.length === 0) {
			tbody.innerHTML = `
				<tr>
					<td colspan="10"
						style="text-align:center;padding:24px;color:#64748b;">
						Không tìm thấy khách hàng phù hợp.
					</td>
				</tr>
			`;
		} else {
			tbody.innerHTML = pageItems
				.map((customer, index) => {
					let genderBadge = "-";

					if (customer.gender === "Nam") {
						genderBadge = `<span class="gender male">Nam</span>`;
					} else if (customer.gender === "Nữ") {
						genderBadge = `<span class="gender female">Nữ</span>`;
					} else if (customer.gender) {
						genderBadge = `<span>${escapeHTML(customer.gender)}</span>`;
					}

					return `
					<tr>
						<td>
							<input type="checkbox"
								class="kh-check"
								data-id="${customer.id}">
						</td>

						<td>${startIndex + index + 1}</td>

						<td>
							<strong>${escapeHTML(customer.code)}</strong>
						</td>

						<td>${escapeHTML(customer.name)}</td>

						<td>${escapeHTML(customer.phone) || "-"}</td>

						<td>${escapeHTML(customer.email) || "-"}</td>

						<td>${genderBadge}</td>

						<td>
							${formatDateVN(customer.dob || customer.createdAt)}
						</td>

						<td>${escapeHTML(customer.address) || "-"}</td>

						<td>
							<div class="action-buttons">
								<button type="button"
									class="btn-edit"
									data-act="edit"
									data-id="${customer.id}">
									Sửa
								</button>

								<button type="button"
									class="btn-delete"
									data-act="del"
									data-id="${customer.id}">
									Xóa
								</button>
							</div>
						</td>
					</tr>
				`;
				})
				.join("");
		}

		if ($("khCountText")) {
			$("khCountText").textContent = filtered.length;
		}

		if ($("khSelectAll")) {
			const checkboxes = tbody.querySelectorAll(".kh-check");

			$("khSelectAll").checked =
				checkboxes.length > 0 &&
				Array.from(checkboxes).every((checkbox) => checkbox.checked);
		}

		renderStats();
		renderPagination(totalPages);
	}

	// =====================================================
	// 8. LẤY DỮ LIỆU FORM
	// =====================================================

	function getFormData() {
		return {
			ho_ten: ($("hoTen")?.value || "").trim(),
			email: ($("email")?.value || "").trim(),
			so_dien_thoai: ($("soDienThoai")?.value || "").trim(),
			gioi_tinh: $("gioiTinh")?.value || "",
			ngay_sinh: $("ngaySinh")?.value || "",
			dia_chi: ($("diaChi")?.value || "").trim(),
		};
	}

	function validateForm(data) {
		if (!data.ho_ten || !data.email) {
			alert("Vui lòng nhập đầy đủ họ tên và email.");
			return false;
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!emailRegex.test(data.email)) {
			alert("Địa chỉ email không hợp lệ.");
			return false;
		}

		if (
			data.so_dien_thoai &&
			!/^(0|\+84)[0-9]{9,10}$/.test(data.so_dien_thoai)
		) {
			alert("Số điện thoại không hợp lệ.");
			return false;
		}

		if (data.ngay_sinh) {
			const dob = new Date(data.ngay_sinh + "T00:00:00");

			if (Number.isNaN(dob.getTime()) || dob > new Date()) {
				alert("Ngày sinh không hợp lệ.");
				return false;
			}
		}

		return true;
	}

	// =====================================================
	// 9. RESET FORM
	// =====================================================

	function resetForm() {
		$("customerForm")?.reset();

		editingId = null;

		if ($("maKH")) {
			$("maKH").value = "";
			$("maKH").disabled = false;
		}

		if ($("btnAddCustomer")) {
			$("btnAddCustomer").textContent = "Thêm khách hàng";
		}
	}

	// =====================================================
	// 10. THÊM KHÁCH HÀNG
	// =====================================================

	$("btnAddCustomer")?.addEventListener("click", async (event) => {
		event.preventDefault();

		if (editingId !== null) {
			alert(
				"Bạn đang chỉnh sửa khách hàng. Hãy bấm Làm mới trước khi thêm mới.",
			);
			return;
		}

		const data = getFormData();

		if (!validateForm(data)) return;

		try {
			const result = await postJSON(`${API_BASE}/create-customer.php`, data);

			alert(result.message || "Thêm khách hàng thành công.");

			resetForm();
			currentPage = 1;

			await fetchCustomers();
		} catch (error) {
			alert(error.message || "Thêm khách hàng thất bại.");
		}
	});

	// =====================================================
	// 11. CẬP NHẬT KHÁCH HÀNG
	// =====================================================

	$("btnSaveCustomer")?.addEventListener("click", async (event) => {
		event.preventDefault();

		if (editingId === null) {
			alert("Hãy chọn khách hàng và bấm Sửa trước khi lưu.");
			return;
		}

		const data = getFormData();

		if (!validateForm(data)) return;

		try {
			const result = await postJSON(`${API_BASE}/update-customer.php`, {
				id: editingId,
				...data,
			});

			alert(result.message || "Cập nhật khách hàng thành công.");

			resetForm();
			await fetchCustomers();
		} catch (error) {
			alert(error.message || "Cập nhật khách hàng thất bại.");
		}
	});

	// =====================================================
	// 12. LÀM MỚI FORM
	// =====================================================

	$("btnResetCustomer")?.addEventListener("click", (event) => {
		event.preventDefault();
		resetForm();
	});

	// =====================================================
	// 13. SỬA / XÓA KHÁCH HÀNG
	// =====================================================

	$("khTableBody")?.addEventListener("click", async (event) => {
		const button = event.target.closest("button[data-act]");

		if (!button) return;

		const id = Number(button.dataset.id);
		const action = button.dataset.act;

		const target = customers.find((customer) => customer.id === id);

		if (!target) return;

		// -----------------------------
		// SỬA KHÁCH HÀNG
		// -----------------------------

		if (action === "edit") {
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

			$("form-khach-hang")?.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});

			return;
		}

		// -----------------------------
		// XÓA KHÁCH HÀNG
		// -----------------------------

		if (action === "del") {
			const confirmed = confirm(
				`Bạn có chắc chắn muốn xóa khách hàng ${target.code} không?`,
			);

			if (!confirmed) return;

			try {
				const result = await postJSON(`${API_BASE}/delete-customer.php`, {
					id,
				});

				alert(result.message || "Đã xử lý yêu cầu xóa khách hàng.");

				if (editingId === id) resetForm();

				await fetchCustomers();
			} catch (error) {
				alert(error.message || "Xóa khách hàng thất bại.");
			}
		}
	});

	// =====================================================
	// 14. XÓA NHIỀU KHÁCH HÀNG
	// =====================================================

	$("btnDeleteSelected")?.addEventListener("click", async (event) => {
		event.preventDefault();

		const checkedIds = Array.from(
			document.querySelectorAll(".kh-check:checked"),
		).map((checkbox) => Number(checkbox.dataset.id));

		if (checkedIds.length === 0) {
			alert("Vui lòng chọn ít nhất một khách hàng.");
			return;
		}

		if (
			!confirm(
				`Bạn có chắc chắn muốn xử lý xóa ${checkedIds.length} khách hàng đã chọn?`,
			)
		) {
			return;
		}

		try {
			const result = await postJSON(`${API_BASE}/delete-customer.php`, {
				ids: checkedIds,
			});

			alert(result.message || "Đã xử lý yêu cầu xóa khách hàng.");

			if (editingId !== null && checkedIds.includes(editingId)) {
				resetForm();
			}

			if ($("khSelectAll")) {
				$("khSelectAll").checked = false;
			}

			await fetchCustomers();
		} catch (error) {
			alert(error.message || "Không thể xóa khách hàng đã chọn.");
		}
	});

	// =====================================================
	// 15. CHỌN TẤT CẢ KHÁCH HÀNG TRÊN TRANG HIỆN TẠI
	// =====================================================

	$("khSelectAll")?.addEventListener("change", (event) => {
		document.querySelectorAll(".kh-check").forEach((checkbox) => {
			checkbox.checked = event.target.checked;
		});
	});

	// =====================================================
	// 16. PHÂN TRANG
	// =====================================================

	document.querySelector(".pagination")?.addEventListener("click", (event) => {
		const button = event.target.closest("button[data-page]");

		if (!button || button.disabled) return;

		const page = button.dataset.page;

		const totalPages = Math.max(
			1,
			Math.ceil(getFilteredCustomers().length / PAGE_SIZE),
		);

		if (page === "prev") {
			currentPage--;
		} else if (page === "next") {
			currentPage++;
		} else {
			currentPage = Number(page);
		}

		currentPage = Math.max(1, Math.min(currentPage, totalPages));

		renderTable();
	});

	// =====================================================
	// 17. TÌM KIẾM VÀ LỌC
	// =====================================================

	$("khSearch")?.addEventListener("input", () => {
		currentPage = 1;
		renderTable();
	});

	$("khGenderFilter")?.addEventListener("change", () => {
		currentPage = 1;
		renderTable();
	});

	// =====================================================
	// 18. KHỞI TẠO
	// =====================================================

	fetchCustomers();
})();
