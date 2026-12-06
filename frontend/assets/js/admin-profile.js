(function () {
	"use strict";

	async function loadAdminProfile() {
		const nameElement = document.getElementById("adminName");
		const emailElement = document.getElementById("adminEmail");
		const avatarElement = document.getElementById("adminAvatar");

		if (!nameElement || !emailElement || !avatarElement) {
			return;
		}

		try {
			const response = await fetch(
				"../../../backend/api/dashboard/get-dashboard.php",
				{
					method: "GET",
					credentials: "include",
				},
			);

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(result.message);
			}

			const admin = result.data.admin;

			nameElement.textContent = admin.name;
			emailElement.textContent = admin.email;

			const initials = admin.name
				.trim()
				.split(/\s+/)
				.slice(-2)
				.map((word) => word.charAt(0))
				.join("")
				.toUpperCase();

			avatarElement.textContent = initials || "AD";
		} catch (error) {
			console.error("Lỗi tải thông tin admin:", error);

			nameElement.textContent = "Quản trị viên";
			emailElement.textContent = "";
			avatarElement.textContent = "AD";
		}
	}

	document.addEventListener("DOMContentLoaded", loadAdminProfile);
})();
