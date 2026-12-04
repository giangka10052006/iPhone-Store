// Khởi tạo icon Lucide
if (typeof lucide !== "undefined") {
	lucide.createIcons();
}

// Cấu hình địa chỉ API Backend (chỉnh port theo server backend của bạn)
const API_BASE_URL = "http://localhost/iPhone-Store/backend/auth";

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

		// 1. Kiểm tra dữ liệu
		if (!email || !password) {
			showAlert("Vui lòng nhập đầy đủ email và mật khẩu.", "error");
			return;
		}

		// 2. Khóa nút đăng nhập
		submitBtn.disabled = true;
		submitBtn.innerHTML = "<span>Đang xử lý...</span>";

		try {
			// 3. Chuẩn bị dữ liệu gửi đến PHP
			const formData = new FormData();
			formData.append("email", email);
			formData.append("password", password);

			// 4. Gửi dữ liệu đến backend
			const response = await fetch("/iPhone-Store/backend/process/login.php", {
				method: "POST",
				body: formData,
				credentials: "same-origin",
			});

			// 5. Đọc phản hồi
			const responseText = await response.text();
			let data;

			try {
				data = JSON.parse(responseText);
			} catch (error) {
				console.error("Phản hồi không hợp lệ:", responseText);
				throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
			}

			// 6. Kiểm tra đăng nhập
			if (!response.ok || !data.success) {
				throw new Error(data.message || "Email hoặc mật khẩu không chính xác.");
			}

			// 7. Lưu thông tin người dùng ở frontend
			localStorage.setItem("ihub_user", JSON.stringify(data.user));

			// 8. Thông báo thành công
			showAlert("Đăng nhập thành công! Đang chuyển hướng...", "success");

			// 9. Chuyển trang theo quyền
			setTimeout(() => {
				if (data.user.role === "admin") {
					window.location.href = "../admin/dashboard.html";
				} else {
					window.location.href = "../../index.html";
				}
			}, 1000);
		} catch (err) {
			console.error("Lỗi đăng nhập:", err);

			showAlert(err.message || "Không thể kết nối đến máy chủ.", "error");

			// Mở lại nút đăng nhập
			submitBtn.disabled = false;
			submitBtn.innerHTML =
				'<span>Đăng Nhập</span><i data-lucide="arrow-right"></i>';

			if (typeof lucide !== "undefined") {
				lucide.createIcons();
			}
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

		// 1. Kiểm tra dữ liệu đầu vào
		if (!fullName || !email || !phone || !password || !confirmPassword) {
			showAlert("Vui lòng điền đầy đủ tất cả thông tin.", "error");
			return;
		}

		// 2. Kiểm tra email
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!emailRegex.test(email)) {
			showAlert("Địa chỉ email không đúng định dạng.", "error");
			return;
		}

		// 3. Kiểm tra số điện thoại
		const phoneRegex = /^(0|\+84)[0-9]{9}$/;

		if (!phoneRegex.test(phone)) {
			showAlert("Số điện thoại không hợp lệ.", "error");
			return;
		}

		// 4. Kiểm tra mật khẩu
		if (password.length < 6) {
			showAlert("Mật khẩu phải có ít nhất 6 ký tự.", "error");
			return;
		}

		// 5. Kiểm tra xác nhận mật khẩu
		if (password !== confirmPassword) {
			showAlert("Mật khẩu xác nhận không khớp.", "error");
			return;
		}

		// 6. Kiểm tra điều khoản
		if (!agreeTerms) {
			showAlert("Bạn cần đồng ý với điều khoản dịch vụ của iHub.", "error");
			return;
		}

		// Khóa nút đăng ký trong khi xử lý
		submitBtn.disabled = true;
		submitBtn.innerHTML = "<span>Đang tạo tài khoản...</span>";

		try {
			// Chuẩn bị dữ liệu gửi đến PHP
			const formData = new FormData();

			formData.append("full_name", fullName);
			formData.append("email", email);
			formData.append("phone", phone);
			formData.append("password", password);

			// Gửi dữ liệu đến PHP
			const response = await fetch(
				"/iPhone-Store/backend/process/register.php",
				{
					method: "POST",
					body: formData,
				},
			);

			// Đọc phản hồi từ PHP
			const responseText = await response.text();

			let data;

			try {
				data = JSON.parse(responseText);
			} catch (error) {
				console.error("Phản hồi không phải JSON:", responseText);
				throw new Error(
					"Máy chủ trả về dữ liệu không hợp lệ. Vui lòng kiểm tra PHP.",
				);
			}

			// Kiểm tra kết quả đăng ký
			if (!response.ok || !data.success) {
				throw new Error(data.message || "Đăng ký thất bại.");
			}

			// Thông báo đăng ký thành công
			showAlert(
				"Đăng ký tài khoản thành công! Đang chuyển sang trang đăng nhập...",
				"success",
			);

			// Chuyển sang trang đăng nhập
			setTimeout(() => {
				window.location.href = "dang-nhap.html";
			}, 1500);
		} catch (err) {
			console.error("Lỗi đăng ký:", err);

			showAlert(err.message || "Không thể kết nối đến máy chủ.", "error");

			// Mở lại nút đăng ký khi xảy ra lỗi
			submitBtn.disabled = false;
			submitBtn.innerHTML =
				'<span>Đăng Ký Tài Khoản</span><i data-lucide="user-plus"></i>';

			if (typeof lucide !== "undefined") {
				lucide.createIcons();
			}
		}
	});
}

// =========================================================
// 3. XỬ LÝ QUÊN MẬT KHẨU
// =========================================================

const forgotEmailForm = document.getElementById("forgotEmailForm");
const resetPasswordForm = document.getElementById("resetPasswordForm");
const forgotSubtitle = document.getElementById("forgotSubtitle");

if (forgotEmailForm && resetPasswordForm) {
	let pendingEmail = "";

	// Gửi mã OTP đến Gmail
	async function requestResetCode(email) {
		const sendCodeBtn = document.getElementById("sendCodeBtn");

		sendCodeBtn.disabled = true;
		sendCodeBtn.innerHTML = "<span>Đang gửi mã...</span>";

		try {
			const formData = new FormData();
			formData.append("email", email);

			const response = await fetch(
				"/iPhone-Store/backend/process/send-otp.php",
				{
					method: "POST",
					body: formData,
					credentials: "same-origin",
				},
			);

			const responseText = await response.text();
			let data;

			try {
				data = JSON.parse(responseText);
			} catch (error) {
				console.error("Phản hồi PHP:", responseText);
				throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
			}

			if (!response.ok || !data.success) {
				throw new Error(data.message || "Không thể gửi mã OTP.");
			}

			// Chỉ chuyển sang màn hình nhập OTP khi gửi thành công
			pendingEmail = email;

			forgotEmailForm.style.display = "none";
			resetPasswordForm.style.display = "block";

			if (forgotSubtitle) {
				forgotSubtitle.textContent = `Mã xác thực đã được gửi tới ${email}`;
			}

			showAlert(data.message, "success");
		} catch (err) {
			console.error("Lỗi gửi OTP:", err);
			showAlert(err.message, "error");
		} finally {
			sendCodeBtn.disabled = false;
			sendCodeBtn.innerHTML =
				'<span>Gửi Mã Xác Thực</span><i data-lucide="send"></i>';

			if (typeof lucide !== "undefined") {
				lucide.createIcons();
			}
		}
	}

	// Xử lý form nhập email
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

	// Gửi lại mã OTP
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

	// Quay lại màn hình nhập email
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

	// Phần xác thực OTP và đổi mật khẩu sẽ kết nối API ở bước tiếp theo

	resetPasswordForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		clearAlert();

		const otp = document.getElementById("resetOtp").value.trim();
		const newPassword = document.getElementById("newPassword").value;
		const confirmNewPassword =
			document.getElementById("confirmNewPassword").value;

		const resetSubmitBtn = document.getElementById("resetSubmitBtn");

		// Kiểm tra OTP
		if (!/^\d{6}$/.test(otp)) {
			showAlert("Mã OTP phải gồm đúng 6 chữ số.", "error");
			return;
		}

		// Kiểm tra mật khẩu mới
		if (newPassword.length < 6) {
			showAlert("Mật khẩu mới phải có ít nhất 6 ký tự.", "error");
			return;
		}

		if (newPassword !== confirmNewPassword) {
			showAlert("Mật khẩu xác nhận không khớp.", "error");
			return;
		}

		resetSubmitBtn.disabled = true;
		resetSubmitBtn.innerHTML = "<span>Đang xác thực...</span>";

		try {
			// BƯỚC 1: XÁC THỰC OTP
			const otpFormData = new FormData();
			otpFormData.append("email", pendingEmail);
			otpFormData.append("otp", otp);

			const verifyResponse = await fetch(
				"/iPhone-Store/backend/process/verify-otp.php",
				{
					method: "POST",
					body: otpFormData,
				},
			);

			const verifyData = await verifyResponse.json();

			if (!verifyResponse.ok || !verifyData.success) {
				throw new Error(verifyData.message || "Xác thực OTP thất bại.");
			}

			// BƯỚC 2: ĐỔI MẬT KHẨU
			resetSubmitBtn.innerHTML = "<span>Đang cập nhật mật khẩu...</span>";

			const resetFormData = new FormData();
			resetFormData.append("email", pendingEmail);
			resetFormData.append("new_password", newPassword);

			const resetResponse = await fetch(
				"/iPhone-Store/backend/process/reset-password.php",
				{
					method: "POST",
					body: resetFormData,
				},
			);

			const resetData = await resetResponse.json();

			if (!resetResponse.ok || !resetData.success) {
				throw new Error(resetData.message || "Đặt lại mật khẩu thất bại.");
			}

			// BƯỚC 3: THÔNG BÁO THÀNH CÔNG
			showAlert(
				"Đặt lại mật khẩu thành công! Đang chuyển về đăng nhập...",
				"success",
			);

			resetPasswordForm.reset();

			setTimeout(() => {
				window.location.href = "dang-nhap.html";
			}, 1500);
		} catch (err) {
			console.error("Lỗi đặt lại mật khẩu:", err);
			showAlert(err.message || "Đã xảy ra lỗi.", "error");
		} finally {
			resetSubmitBtn.disabled = false;
			resetSubmitBtn.innerHTML =
				'<span>Đặt Lại Mật Khẩu</span><i data-lucide="check-circle"></i>';

			if (typeof lucide !== "undefined") {
				lucide.createIcons();
			}
		}
	});
}
