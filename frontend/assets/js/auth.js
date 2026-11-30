// Khởi tạo icon Lucide
if (typeof lucide !== "undefined") {
	lucide.createIcons();
}

// Cấu hình địa chỉ API Backend (chỉnh port theo server backend của bạn)
const API_BASE_URL = "http://localhost:3000/api/auth";

// Hàm hiển thị thông báo lỗi / thành công trên form
function showAlert(message, type = "error") {
	const alertBox = document.getElementById("authAlert");
	if (!alertBox) return;

	alertBox.textContent = message;
	alertBox.className = `auth-alert ${type}`;
}

function clearAlert() {
	const alertBox = document.getElementById("authAlert");
	if (!alertBox) return;

	alertBox.textContent = "";
	alertBox.className = "auth-alert";
}

// Bật / tắt hiển thị mật khẩu
document.querySelectorAll(".toggle-password").forEach((btn) => {
	btn.addEventListener("click", () => {
		const targetId = btn.getAttribute("data-target");
		const input = document.getElementById(targetId);
		if (!input) return;

		const isPassword = input.type === "password";
		input.type = isPassword ? "text" : "password";
		btn.innerHTML = `<i data-lucide="${isPassword ? "eye-off" : "eye"}"></i>`;
		if (typeof lucide !== "undefined") {
			lucide.createIcons();
		}
	});
});

// =========================================================
// 1. XỬ LÝ FORM ĐĂNG NHẬP
// =========================================================
const loginForm = document.getElementById("loginForm");
if (loginForm) {
	loginForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		clearAlert();

		const email = document.getElementById("loginEmail").value.trim();
		const password = document.getElementById("loginPassword").value;
		const submitBtn = document.getElementById("loginSubmitBtn");

		if (!email || !password) {
			showAlert("Vui lòng nhập đầy đủ email và mật khẩu.", "error");
			return;
		}

		submitBtn.disabled = true;
		submitBtn.innerHTML = "<span>Đang xử lý...</span>";

		try {
			/* --- KHI CÓ BACKEND, BỎ COMMENT ĐOẠN NÀY ---
			const response = await fetch(`${API_BASE_URL}/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password })
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || "Email hoặc mật khẩu không chính xác.");
			}
			localStorage.setItem("ihub_user", JSON.stringify(data.user));
			localStorage.setItem("ihub_token", data.token);
			*/

			// Giả lập đăng nhập thành công để test giao diện
			const demoUser = {
				full_name: email.split("@")[0],
				email: email,
				role: email.includes("admin") ? "ADMIN" : "USER",
			};
			localStorage.setItem("ihub_user", JSON.stringify(demoUser));

			showAlert("Đăng nhập thành công! Đang chuyển hướng...", "success");
			setTimeout(() => {
				if (demoUser.role === "ADMIN") {
					window.location.href = "admin/quan-ly-san-pham.html";
				} else {
					window.location.href = "../index.html";
				}
			}, 900);
		} catch (err) {
			showAlert(err.message, "error");
			submitBtn.disabled = false;
			submitBtn.innerHTML =
				'<span>Đăng Nhập</span><i data-lucide="arrow-right"></i>';
			if (typeof lucide !== "undefined") lucide.createIcons();
		}
	});
}

// =========================================================
// 2. XỬ LÝ FORM ĐĂNG KÝ
// =========================================================
const registerForm = document.getElementById("registerForm");
if (registerForm) {
	registerForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		clearAlert();

		const fullName = document.getElementById("regFullName").value.trim();
		const email = document.getElementById("regEmail").value.trim();
		const phone = document.getElementById("regPhone").value.trim();
		const password = document.getElementById("regPassword").value;
		const confirmPassword = document.getElementById("regConfirmPassword").value;
		const agreeTerms = document.getElementById("agreeTerms").checked;
		const submitBtn = document.getElementById("registerSubmitBtn");

		// Kiểm tra dữ liệu đầu vào
		if (!fullName || !email || !phone || !password || !confirmPassword) {
			showAlert("Vui lòng điền đầy đủ tất cả thông tin.", "error");
			return;
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			showAlert("Địa chỉ email không đúng định dạng.", "error");
			return;
		}

		const phoneRegex = /^(0|\+84)[0-9]{9}$/;
		if (!phoneRegex.test(phone)) {
			showAlert("Số điện thoại không hợp lệ (gồm 10 chữ số).", "error");
			return;
		}

		if (password.length < 6) {
			showAlert("Mật khẩu phải có ít nhất 6 ký tự.", "error");
			return;
		}

		if (password !== confirmPassword) {
			showAlert("Mật khẩu xác nhận không khớp.", "error");
			return;
		}

		if (!agreeTerms) {
			showAlert("Bạn cần đồng ý với điều khoản dịch vụ của iHub.", "error");
			return;
		}

		submitBtn.disabled = true;
		submitBtn.innerHTML = "<span>Đang tạo tài khoản...</span>";

		try {
			/* --- KHI CÓ BACKEND, BỎ COMMENT ĐOẠN NÀY ---
			const response = await fetch(`${API_BASE_URL}/register`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ full_name: fullName, email, phone, password })
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || "Đăng ký thất bại.");
			}
			*/

			showAlert(
				"Đăng ký thành công! Đang chuyển sang trang đăng nhập...",
				"success",
			);
			setTimeout(() => {
				window.location.href = "dang-nhap.html";
			}, 1000);
		} catch (err) {
			showAlert(err.message, "error");
			submitBtn.disabled = false;
			submitBtn.innerHTML =
				'<span>Đăng Ký Tài Khoản</span><i data-lucide="user-plus"></i>';
			if (typeof lucide !== "undefined") lucide.createIcons();
		}
	});
}

// =========================================================
// 3. XỬ LÝ QUÊN MẬT KHẨU (GỬI MÃ -> ĐẶT LẠI MẬT KHẨU)
// =========================================================
const forgotEmailForm = document.getElementById("forgotEmailForm");
const resetPasswordForm = document.getElementById("resetPasswordForm");
const forgotSubtitle = document.getElementById("forgotSubtitle");

if (forgotEmailForm && resetPasswordForm) {
	let pendingEmail = "";

	async function requestResetCode(email) {
		const sendCodeBtn = document.getElementById("sendCodeBtn");
		sendCodeBtn.disabled = true;
		sendCodeBtn.innerHTML = "<span>Đang gửi mã...</span>";

		try {
			/* --- KHI CÓ BACKEND, BỎ COMMENT ĐOẠN NÀY ---
			const response = await fetch(`${API_BASE_URL}/forgot-password`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email })
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || "Không thể gửi mã xác thực.");
			}
			*/

			pendingEmail = email;
			forgotEmailForm.style.display = "none";
			resetPasswordForm.style.display = "block";
			if (forgotSubtitle) {
				forgotSubtitle.textContent = `Mã xác thực đã gửi tới ${email} (test nhập mã 6 số bất kỳ)`;
			}
			showAlert("Đã gửi mã xác thực! Vui lòng kiểm tra hộp thư của bạn.", "success");
		} catch (err) {
			showAlert(err.message, "error");
		} finally {
			sendCodeBtn.disabled = false;
			sendCodeBtn.innerHTML = '<span>Gửi Mã Xác Thực</span><i data-lucide="send"></i>';
			if (typeof lucide !== "undefined") lucide.createIcons();
		}
	}

	forgotEmailForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		clearAlert();

		const email = document.getElementById("forgotEmail").value.trim();
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!email || !emailRegex.test(email)) {
			showAlert("Vui lòng nhập địa chỉ email hợp lệ.", "error");
			return;
		}

		await requestResetCode(email);
	});

	const resendCodeBtn = document.getElementById("resendCodeBtn");
	if (resendCodeBtn) {
		resendCodeBtn.addEventListener("click", async (e) => {
			e.preventDefault();
			clearAlert();
			if (pendingEmail) {
				await requestResetCode(pendingEmail);
			}
		});
	}

	const backToEmailBtn = document.getElementById("backToEmailBtn");
	if (backToEmailBtn) {
		backToEmailBtn.addEventListener("click", (e) => {
			e.preventDefault();
			clearAlert();
			resetPasswordForm.style.display = "none";
			forgotEmailForm.style.display = "block";
			if (forgotSubtitle) {
				forgotSubtitle.textContent =
					"Nhập email đã đăng ký để nhận mã xác thực đặt lại mật khẩu";
			}
		});
	}

	resetPasswordForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		clearAlert();

		const otp = document.getElementById("resetOtp").value.trim();
		const newPassword = document.getElementById("newPassword").value;
		const confirmNewPassword = document.getElementById("confirmNewPassword").value;
		const resetSubmitBtn = document.getElementById("resetSubmitBtn");

		if (!otp || otp.length < 4) {
			showAlert("Vui lòng nhập mã xác thực hợp lệ.", "error");
			return;
		}

		if (newPassword.length < 6) {
			showAlert("Mật khẩu mới phải có ít nhất 6 ký tự.", "error");
			return;
		}

		if (newPassword !== confirmNewPassword) {
			showAlert("Mật khẩu xác nhận không khớp.", "error");
			return;
		}

		resetSubmitBtn.disabled = true;
		resetSubmitBtn.innerHTML = "<span>Đang cập nhật...</span>";

		try {
			/* --- KHI CÓ BACKEND, BỎ COMMENT ĐOẠN NÀY ---
			const response = await fetch(`${API_BASE_URL}/reset-password`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: pendingEmail,
					otp,
					new_password: newPassword
				})
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.message || "Đặt lại mật khẩu thất bại.");
			}
			*/

			showAlert(
				"Đặt lại mật khẩu thành công! Đang chuyển về trang đăng nhập...",
				"success"
			);
			setTimeout(() => {
				window.location.href = "dang-nhap.html";
			}, 1100);
		} catch (err) {
			showAlert(err.message, "error");
			resetSubmitBtn.disabled = false;
			resetSubmitBtn.innerHTML =
				'<span>Đặt Lại Mật Khẩu</span><i data-lucide="check-circle"></i>';
			if (typeof lucide !== "undefined") lucide.createIcons();
		}
	});
}