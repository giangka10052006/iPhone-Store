// JavaScript tương tác phía giao diện cho trang tài khoản iHub.
// Khi kết nối PHP/MySQL, thay phần mô phỏng thông báo bằng request tới backend.
document.addEventListener("DOMContentLoaded", () => {
  const toast = document.getElementById("toastMessage");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  // Chuyển tab thông tin cá nhân / bảo mật.
  const menuLinks = document.querySelectorAll(".account-menu-link[data-tab]");
  const panels = document.querySelectorAll(".tab-panel");

  menuLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const target = link.dataset.tab;

      menuLinks.forEach((item) => item.classList.toggle("active", item === link));
      panels.forEach((panel) => panel.classList.toggle("active", panel.id === target));
      history.replaceState(null, "", `#${target}`);
    });
  });

  // Đồng bộ tab theo hash khi tải trang.
  const initialTab = window.location.hash.replace("#", "");
  if (initialTab === "security") {
    document.querySelector('[data-tab="security"]')?.click();
  }

  // Kiểm tra và mô phỏng lưu thông tin cá nhân trên giao diện.
  const profileForm = document.getElementById("profileForm");
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();

    document.getElementById("nameError").textContent = "";
    document.getElementById("phoneError").textContent = "";

    if (!fullName) {
      document.getElementById("nameError").textContent = "Vui lòng nhập họ và tên.";
      document.getElementById("fullName").focus();
      return;
    }

    if (phone && !/^[0-9+\s().-]{8,25}$/.test(phone)) {
      document.getElementById("phoneError").textContent = "Số điện thoại chưa đúng định dạng.";
      document.getElementById("phone").focus();
      return;
    }

    if (fullName.length > 100 || address.length > 255) {
      showToast("Họ tên hoặc địa chỉ vượt quá độ dài cho phép.");
      return;
    }

    document.getElementById("sidebarName").textContent = fullName;
    showToast("Thông tin đã được kiểm tra trên giao diện. Cần kết nối máy chủ để lưu vào CSDL.");
  });

  // Kiểm tra mật khẩu mới và xác nhận mật khẩu.
  const passwordForm = document.getElementById("passwordForm");
  passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const current = document.getElementById("currentPassword").value;
    const next = document.getElementById("newPassword").value;
    const confirm = document.getElementById("confirmPassword").value;
    const error = document.getElementById("passwordError");
    error.textContent = "";

    if (!current) {
      showToast("Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    if (next.length < 8) {
      error.textContent = "Mật khẩu mới phải có ít nhất 8 ký tự.";
      document.getElementById("newPassword").focus();
      return;
    }
    if (next !== confirm) {
      error.textContent = "Mật khẩu xác nhận không khớp.";
      document.getElementById("confirmPassword").focus();
      return;
    }

    showToast("Dữ liệu hợp lệ trên giao diện. Cần xác thực mật khẩu và cập nhật tại máy chủ.");
    passwordForm.reset();
  });

  // Nút hiện/ẩn mật khẩu.
  document.querySelectorAll(".toggle-password").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.target);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.innerHTML = show
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';
      if (window.lucide) lucide.createIcons();
    });
  });

  // Xóa thông báo lỗi khi người dùng nhập lại.
  ["fullName", "phone", "newPassword", "confirmPassword"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      if (id === "fullName") document.getElementById("nameError").textContent = "";
      if (id === "phone") document.getElementById("phoneError").textContent = "";
      if (id === "newPassword" || id === "confirmPassword") {
        document.getElementById("passwordError").textContent = "";
      }
    });
  });
});
