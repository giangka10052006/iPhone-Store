// =====================================================
// 1. CẤU HÌNH API
// =====================================================

const GET_USER_API = "/iPhone-Store/backend/api/user/get-user-info.php";

const UPDATE_USER_API = "/iPhone-Store/backend/api/user/update-user-info.php";

// Lưu thông tin ban đầu để khôi phục khi nhấn Hủy
let originalProfile = {};

// =====================================================
// 2. HIỂN THỊ THÔNG BÁO
// =====================================================

function showToast(message, type = "success") {
	const toast = document.getElementById("toastMessage");

	if (!toast) {
		alert(message);
		return;
	}

	toast.textContent = message;

	toast.classList.remove("success", "error");
	toast.classList.add(type, "show");

	clearTimeout(window.toastTimeout);

	window.toastTimeout = setTimeout(() => {
		toast.classList.remove("show");
	}, 3000);
}

// =====================================================
// 3. ĐỒNG BỘ TÊN NGƯỜI DÙNG
// =====================================================

function syncUserName(fullName) {
	if (!fullName) return;

	// Cập nhật localStorage
	try {
		const user = JSON.parse(localStorage.getItem("ihub_user") || "{}");

		// Giữ nguyên role và các thông tin khác
		user.full_name = fullName;

		localStorage.setItem("ihub_user", JSON.stringify(user));
	} catch (error) {
		console.error("Lỗi đồng bộ localStorage:", error);
	}

	// Cập nhật tên trên giao diện
	const userName = document.getElementById("userName");
	const dropdownUserName = document.getElementById("dropdownUserName");
	const sidebarName = document.getElementById("sidebarName");

	if (userName) {
		userName.textContent = fullName;
	}

	if (dropdownUserName) {
		dropdownUserName.textContent = fullName;
	}

	if (sidebarName) {
		sidebarName.textContent = fullName;
	}
}

// =====================================================
// 4. CHUYỂN TAB TÀI KHOẢN
// =====================================================

function setupAccountTabs() {
	const menuLinks = document.querySelectorAll(".account-menu-link[data-tab]");

	const tabPanels = document.querySelectorAll(".tab-panel");

	function activateTab(tabName) {
		menuLinks.forEach((link) => {
			link.classList.toggle("active", link.dataset.tab === tabName);
		});

		tabPanels.forEach((panel) => {
			panel.classList.toggle(
				"active",
				panel.id === tabName || panel.dataset.tab === tabName,
			);
		});
	}

	menuLinks.forEach((link) => {
		link.addEventListener("click", function (event) {
			event.preventDefault();

			const tabName = this.dataset.tab;

			if (!tabName) return;

			activateTab(tabName);

			// Cập nhật URL hash
			history.replaceState(null, "", `#${tabName}`);
		});
	});

	// Mở tab theo URL hash nếu có
	const initialTab = window.location.hash.replace("#", "");

	if (
		initialTab &&
		document.querySelector(`.account-menu-link[data-tab="${initialTab}"]`)
	) {
		activateTab(initialTab);
	} else if (menuLinks.length > 0) {
		activateTab(menuLinks[0].dataset.tab);
	}
}

// =====================================================
// 5. LẤY THÔNG TIN TÀI KHOẢN TỪ DATABASE
// =====================================================

async function loadUserInfo() {
	try {
		const response = await fetch(GET_USER_API, {
			method: "GET",
			credentials: "same-origin",
			cache: "no-store",
		});

		const result = await response.json();

		if (!response.ok || !result.success) {
			throw new Error(result.message || "Không thể tải thông tin tài khoản.");
		}

		const user = result.user;

		// Lấy các ô nhập thông tin
		const emailInput = document.getElementById("email");
		const fullNameInput = document.getElementById("fullName");
		const phoneInput = document.getElementById("phone");
		const addressInput = document.getElementById("address");

		// Hiển thị thông tin
		if (emailInput) {
			emailInput.value = user.email || "";
		}

		if (fullNameInput) {
			fullNameInput.value = user.ho_ten || "";
		}

		if (phoneInput) {
			phoneInput.value = user.so_dien_thoai || "";
		}

		if (addressInput) {
			addressInput.value = user.dia_chi || "";
		}

		// Lưu dữ liệu ban đầu
		originalProfile = {
			fullName: user.ho_ten || "",
			phone: user.so_dien_thoai || "",
			address: user.dia_chi || "",
		};

		// Đồng bộ tên mới nhất từ database
		syncUserName(user.ho_ten);

		// Cập nhật email trên sidebar
		const sidebarEmail = document.getElementById("sidebarEmail");

		if (sidebarEmail) {
			sidebarEmail.textContent = user.email || "";
		}
	} catch (error) {
		console.error("Lỗi tải thông tin tài khoản:", error);

		showToast(error.message || "Không thể tải thông tin tài khoản!", "error");
	}
}

// =====================================================
// 6. XÓA THÔNG BÁO LỖI
// =====================================================

function clearProfileErrors() {
	const nameError = document.getElementById("nameError");
	const phoneError = document.getElementById("phoneError");

	if (nameError) {
		nameError.textContent = "";
	}

	if (phoneError) {
		phoneError.textContent = "";
	}
}

// =====================================================
// 7. KIỂM TRA THÔNG TIN CÁ NHÂN
// =====================================================

function validateProfile(fullName, phone) {
	clearProfileErrors();

	let isValid = true;

	const nameError = document.getElementById("nameError");
	const phoneError = document.getElementById("phoneError");

	if (!fullName) {
		if (nameError) {
			nameError.textContent = "Vui lòng nhập họ và tên.";
		}

		isValid = false;
	} else if (fullName.length > 100) {
		if (nameError) {
			nameError.textContent = "Họ và tên không được vượt quá 100 ký tự.";
		}

		isValid = false;
	}

	if (phone && !/^[0-9+\s().-]{8,25}$/.test(phone)) {
		if (phoneError) {
			phoneError.textContent = "Số điện thoại không hợp lệ.";
		}

		isValid = false;
	}

	return isValid;
}

// =====================================================
// 8. CẬP NHẬT THÔNG TIN CÁ NHÂN
// =====================================================

function setupProfileForm() {
	const profileForm = document.getElementById("profileForm");

	if (!profileForm) return;

	profileForm.addEventListener("submit", async function (event) {
		event.preventDefault();

		const fullNameInput = document.getElementById("fullName");
		const phoneInput = document.getElementById("phone");
		const addressInput = document.getElementById("address");

		if (!fullNameInput || !phoneInput || !addressInput) {
			return;
		}

		const fullName = fullNameInput.value.trim();
		const phone = phoneInput.value.trim();
		const address = addressInput.value.trim();

		// Kiểm tra dữ liệu
		if (!validateProfile(fullName, phone)) {
			return;
		}

		const submitButton = profileForm.querySelector(
			'button[type="submit"], input[type="submit"]',
		);

		const originalButtonText = submitButton ? submitButton.textContent : "";

		try {
			if (submitButton) {
				submitButton.disabled = true;
				submitButton.textContent = "Đang lưu...";
			}

			const response = await fetch(UPDATE_USER_API, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "same-origin",
				body: JSON.stringify({
					fullName: fullName,
					phone: phone,
					address: address,
				}),
			});

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(result.message || "Không thể cập nhật thông tin.");
			}

			// Cập nhật tên trên Header, Sidebar và localStorage
			syncUserName(fullName);

			// Lưu lại thông tin mới nhất
			originalProfile = {
				fullName: fullName,
				phone: phone,
				address: address,
			};

			showToast(result.message || "Cập nhật thông tin thành công!", "success");
		} catch (error) {
			console.error("Lỗi cập nhật thông tin:", error);

			showToast(error.message || "Không thể cập nhật thông tin!", "error");
		} finally {
			if (submitButton) {
				submitButton.disabled = false;
				submitButton.textContent = originalButtonText;
			}
		}
	});
}

// =====================================================
// 9. KHÔI PHỤC THÔNG TIN BAN ĐẦU
// =====================================================

function setupResetProfile() {
	const resetButton = document.getElementById("resetProfile");

	if (!resetButton) return;

	resetButton.addEventListener("click", function (event) {
		event.preventDefault();

		const fullNameInput = document.getElementById("fullName");
		const phoneInput = document.getElementById("phone");
		const addressInput = document.getElementById("address");

		if (fullNameInput) {
			fullNameInput.value = originalProfile.fullName || "";
		}

		if (phoneInput) {
			phoneInput.value = originalProfile.phone || "";
		}

		if (addressInput) {
			addressInput.value = originalProfile.address || "";
		}

		clearProfileErrors();
	});
}

// =====================================================
// 10. HIỆN / ẨN MẬT KHẨU
// =====================================================

function setupPasswordToggles() {
	const toggleButtons = document.querySelectorAll(".toggle-password");

	toggleButtons.forEach((button) => {
		button.addEventListener("click", function () {
			const input = this.parentElement.querySelector("input");

			if (!input) return;

			const isPassword = input.type === "password";

			input.type = isPassword ? "text" : "password";

			const icon = this.querySelector("i");

			if (icon) {
				icon.setAttribute("data-lucide", isPassword ? "eye-off" : "eye");

				if (typeof lucide !== "undefined") {
					lucide.createIcons();
				}
			}
		});
	});
}

// =====================================================
// 11. XÓA THÔNG BÁO LỖI MẬT KHẨU KHI NHẬP
// =====================================================

function setupPasswordValidationUI() {
	const passwordInputs = document.querySelectorAll(
		"#currentPassword, #newPassword, #confirmPassword",
	);

	const passwordError = document.getElementById("passwordError");

	passwordInputs.forEach((input) => {
		input.addEventListener("input", function () {
			if (passwordError) {
				passwordError.textContent = "";
			}
		});
	});
}


// =====================================================
// 12. XỬ LÝ ĐỔI MẬT KHẨU
// =====================================================

function setupPasswordForm() {
	const passwordForm = document.getElementById("passwordForm");

	if (!passwordForm) return;

	passwordForm.addEventListener("submit", async function (event) {
		event.preventDefault();

		const currentPassword = document.getElementById("currentPassword");
		const newPassword = document.getElementById("newPassword");
		const confirmPassword = document.getElementById("confirmPassword");
		const passwordError = document.getElementById("passwordError");

		if (!currentPassword || !newPassword || !confirmPassword) {
			return;
		}

		const currentValue = currentPassword.value;
		const newValue = newPassword.value;
		const confirmValue = confirmPassword.value;

		if (passwordError) {
			passwordError.textContent = "";
		}

		if (!currentValue || !newValue || !confirmValue) {
			if (passwordError) {
				passwordError.textContent = "Vui lòng nhập đầy đủ thông tin.";
			}
			return;
		}

		if (newValue.length < 8) {
			if (passwordError) {
				passwordError.textContent = "Mật khẩu mới phải có ít nhất 8 ký tự.";
			}
			return;
		}

		if (newValue !== confirmValue) {
			if (passwordError) {
				passwordError.textContent = "Mật khẩu xác nhận không khớp.";
			}
			return;
		}

		if (currentValue === newValue) {
			if (passwordError) {
				passwordError.textContent = "Mật khẩu mới phải khác mật khẩu hiện tại.";
			}
			return;
		}

		const submitButton = passwordForm.querySelector(
			'button[type="submit"], input[type="submit"]'
		);

		const originalText = submitButton
			? submitButton.textContent
			: "";

		try {
			if (submitButton) {
				submitButton.disabled = true;
				submitButton.textContent = "Đang cập nhật...";
			}

			const response = await fetch(
				"/iPhone-Store/backend/api/user/change-password.php",
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					credentials: "same-origin",
					body: JSON.stringify({
						currentPassword: currentValue,
						newPassword: newValue,
						confirmPassword: confirmValue,
					}),
				}
			);

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(
					result.message || "Không thể đổi mật khẩu."
				);
			}

			// Xóa các ô mật khẩu sau khi đổi thành công
			passwordForm.reset();

			showToast(
				result.message || "Đổi mật khẩu thành công!",
				"success"
			);

		} catch (error) {
			console.error("Lỗi đổi mật khẩu:", error);

			if (passwordError) {
				passwordError.textContent = error.message;
			} else {
				showToast(error.message, "error");
			}

		} finally {
			if (submitButton) {
				submitButton.disabled = false;
				submitButton.textContent = originalText;
			}
		}
	});
}

// =====================================================
// 13. KHỞI TẠO TRANG TÀI KHOẢN
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
	// Khởi tạo icon
	if (typeof lucide !== "undefined") {
		lucide.createIcons();
	}

	// Khởi tạo các chức năng
	setupAccountTabs();
	setupProfileForm();
	setupResetProfile();
	setupPasswordToggles();
	setupPasswordValidationUI();
  setupPasswordForm();
	// Tải thông tin mới nhất từ database
	loadUserInfo();
});
