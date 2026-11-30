// Dữ liệu mẫu tạm thời (sau này thay bằng fetch API từ backend)
const mockRecentOrders = [
	{
		id: "#DH1024",
		customer: "Nguyễn Văn A",
		product: "iPhone 18 Pro Max 256GB",
		total: "34.990.000đ",
		status: "pending",
		statusText: "Chờ xác nhận",
	},
	{
		id: "#DH1023",
		customer: "Trần Thị B",
		product: "iPhone 17 Pro 128GB",
		total: "28.990.000đ",
		status: "shipping",
		statusText: "Đang giao",
	},
	{
		id: "#DH1022",
		customer: "Lê Minh C",
		product: "iPhone 18 128GB",
		total: "22.490.000đ",
		status: "done",
		statusText: "Hoàn thành",
	},
	{
		id: "#DH1021",
		customer: "Phạm Thu D",
		product: "iPhone 16 Plus 256GB",
		total: "21.990.000đ",
		status: "done",
		statusText: "Hoàn thành",
	},
];

const mockLowStock = [
	{ name: "iPhone 18 Pro Max - Titan Sa Mạc", remaining: 2 },
	{ name: "iPhone 17 Pro - Titan Tự Nhiên", remaining: 3 },
	{ name: "iPhone 18 - Đen Nhám 256GB", remaining: 4 },
];

// Render bảng đơn hàng gần đây
function renderRecentOrders(orders) {
	const tbody = document.getElementById("recentOrdersBody");
	if (!tbody) return;

	tbody.innerHTML = orders
		.map(
			(order) => `
      <tr>
        <td><strong>${order.id}</strong></td>
        <td>${order.customer}</td>
        <td>${order.product}</td>
        <td>${order.total}</td>
        <td>
          <span class="status-badge status-${order.status}">
            ${order.statusText}
          </span>
        </td>
      </tr>
    `,
		)
		.join("");
}

// Render danh sách cảnh báo tồn kho
function renderLowStock(items) {
	const list = document.getElementById("lowStockList");
	if (!list) return;

	list.innerHTML = items
		.map(
			(item) => `
      <li class="low-stock-item">
        <span>${item.name}</span>
        <span class="stock-count">Còn ${item.remaining}</span>
      </li>
    `,
		)
		.join("");
}

// Khởi chạy khi tải trang
document.addEventListener("DOMContentLoaded", () => {
	renderRecentOrders(mockRecentOrders);
	renderLowStock(mockLowStock);

	const btnRefresh = document.getElementById("btnRefreshOrders");
	if (btnRefresh) {
		btnRefresh.addEventListener("click", () => {
			renderRecentOrders(mockRecentOrders);
			alert("Đã làm mới dữ liệu tổng quan!");
		});
	}
});
