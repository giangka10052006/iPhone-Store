-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1:3307
-- Thời gian đã tạo: Th12 21, 2026 lúc 04:59 PM
-- Phiên bản máy phục vụ: 10.11.19-MariaDB
-- Phiên bản PHP: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `iphone_store`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chi_tiet_gio_hang`
--

CREATE TABLE `chi_tiet_gio_hang` (
  `ma_gio_hang` int(11) NOT NULL,
  `ma_chi_tiet` varchar(20) NOT NULL,
  `so_luong` int(11) NOT NULL DEFAULT 1,
  `thanh_tien` decimal(18,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `chi_tiet_gio_hang`
--

INSERT INTO `chi_tiet_gio_hang` (`ma_gio_hang`, `ma_chi_tiet`, `so_luong`, `thanh_tien`) VALUES
(1, 'CT001', 1, 4990000.00),
(1, 'CT004', 1, 6990000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chi_tiet_san_pham`
--

CREATE TABLE `chi_tiet_san_pham` (
  `ma_chi_tiet` varchar(20) NOT NULL,
  `ma_san_pham` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mau_sac` varchar(50) NOT NULL,
  `dung_luong` varchar(20) NOT NULL,
  `don_gia` decimal(18,2) NOT NULL,
  `so_luong_ton_kho` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `chi_tiet_san_pham`
--

INSERT INTO `chi_tiet_san_pham` (`ma_chi_tiet`, `ma_san_pham`, `mau_sac`, `dung_luong`, `don_gia`, `so_luong_ton_kho`) VALUES
('CT001', 'SP001', 'Đen', '128GB', 4990000.00, 20),
('CT002', 'SP001', 'Bạc', '128GB', 4990000.00, 15),
('CT003', 'SP001', 'Xanh', '256GB', 6990000.00, 10),
('CT004', 'SP001', 'Vàng', '256GB', 6990000.00, 10),
('CT005', 'SP002', 'Đen', '128GB', 5990000.00, 20),
('CT006', 'SP002', 'Bạc', '128GB', 5990000.00, 15),
('CT007', 'SP002', 'Xanh', '256GB', 7990000.00, 10),
('CT008', 'SP002', 'Vàng', '256GB', 7990000.00, 10),
('CT009', 'SP003', 'Đen', '128GB', 6490000.00, 20),
('CT010', 'SP003', 'Bạc', '128GB', 6490000.00, 15),
('CT011', 'SP003', 'Xanh', '256GB', 8490000.00, 10),
('CT012', 'SP003', 'Vàng', '256GB', 8490000.00, 10),
('CT013', 'SP004', 'Đen', '128GB', 7490000.00, 20),
('CT014', 'SP004', 'Bạc', '128GB', 7490000.00, 15),
('CT015', 'SP004', 'Xanh', '256GB', 9490000.00, 10),
('CT016', 'SP004', 'Vàng', '256GB', 9490000.00, 10),
('CT017', 'SP005', 'Đen', '128GB', 7990000.00, 20),
('CT018', 'SP005', 'Bạc', '128GB', 7990000.00, 15),
('CT019', 'SP005', 'Xanh', '256GB', 9990000.00, 10),
('CT020', 'SP005', 'Vàng', '256GB', 9990000.00, 10),
('CT021', 'SP006', 'Đen', '128GB', 9990000.00, 20),
('CT022', 'SP006', 'Bạc', '128GB', 9990000.00, 15),
('CT023', 'SP006', 'Xanh', '256GB', 11990000.00, 10),
('CT024', 'SP006', 'Vàng', '256GB', 11990000.00, 10),
('CT025', 'SP007', 'Đen', '128GB', 11990000.00, 20),
('CT026', 'SP007', 'Bạc', '128GB', 11990000.00, 15),
('CT027', 'SP007', 'Xanh', '256GB', 13990000.00, 10),
('CT028', 'SP007', 'Vàng', '256GB', 13990000.00, 10),
('CT029', 'SP008', 'Đen', '128GB', 7990000.00, 20),
('CT030', 'SP008', 'Bạc', '128GB', 7990000.00, 15),
('CT031', 'SP008', 'Xanh', '256GB', 9990000.00, 10),
('CT032', 'SP008', 'Vàng', '256GB', 9990000.00, 10),
('CT033', 'SP009', 'Đen', '128GB', 8990000.00, 20),
('CT034', 'SP009', 'Bạc', '128GB', 8990000.00, 15),
('CT035', 'SP009', 'Xanh', '256GB', 10990000.00, 10),
('CT036', 'SP009', 'Vàng', '256GB', 10990000.00, 10),
('CT037', 'SP010', 'Đen', '128GB', 11990000.00, 20),
('CT038', 'SP010', 'Bạc', '128GB', 11990000.00, 15),
('CT039', 'SP010', 'Xanh', '256GB', 13990000.00, 10),
('CT040', 'SP010', 'Vàng', '256GB', 13990000.00, 10),
('CT041', 'SP011', 'Đen', '128GB', 13990000.00, 20),
('CT042', 'SP011', 'Bạc', '128GB', 13990000.00, 15),
('CT043', 'SP011', 'Xanh', '256GB', 15990000.00, 10),
('CT044', 'SP011', 'Vàng', '256GB', 15990000.00, 10),
('CT045', 'SP012', 'Đen', '128GB', 8990000.00, 20),
('CT046', 'SP012', 'Bạc', '128GB', 8990000.00, 15),
('CT047', 'SP012', 'Xanh', '256GB', 10990000.00, 10),
('CT048', 'SP012', 'Vàng', '256GB', 10990000.00, 10),
('CT049', 'SP013', 'Đen', '128GB', 10990000.00, 20),
('CT050', 'SP013', 'Bạc', '128GB', 10990000.00, 15),
('CT051', 'SP013', 'Xanh', '256GB', 12990000.00, 10),
('CT052', 'SP013', 'Vàng', '256GB', 12990000.00, 10),
('CT053', 'SP014', 'Đen', '128GB', 13990000.00, 20),
('CT054', 'SP014', 'Bạc', '128GB', 13990000.00, 15),
('CT055', 'SP014', 'Xanh', '256GB', 15990000.00, 10),
('CT056', 'SP014', 'Vàng', '256GB', 15990000.00, 10),
('CT057', 'SP015', 'Đen', '128GB', 15990000.00, 20),
('CT058', 'SP015', 'Bạc', '128GB', 15990000.00, 15),
('CT059', 'SP015', 'Xanh', '256GB', 17990000.00, 10),
('CT060', 'SP015', 'Vàng', '256GB', 17990000.00, 10),
('CT061', 'SP016', 'Đen', '128GB', 12990000.00, 20),
('CT062', 'SP016', 'Bạc', '128GB', 12990000.00, 15),
('CT063', 'SP016', 'Xanh', '256GB', 14990000.00, 10),
('CT064', 'SP016', 'Vàng', '256GB', 14990000.00, 10),
('CT065', 'SP017', 'Đen', '128GB', 13990000.00, 20),
('CT066', 'SP017', 'Bạc', '128GB', 13990000.00, 15),
('CT067', 'SP017', 'Xanh', '256GB', 15990000.00, 10),
('CT068', 'SP017', 'Vàng', '256GB', 15990000.00, 10),
('CT069', 'SP018', 'Đen', '128GB', 16990000.00, 20),
('CT070', 'SP018', 'Bạc', '128GB', 16990000.00, 15),
('CT071', 'SP018', 'Xanh', '256GB', 18990000.00, 10),
('CT072', 'SP018', 'Vàng', '256GB', 18990000.00, 10),
('CT073', 'SP019', 'Đen', '128GB', 18990000.00, 20),
('CT074', 'SP019', 'Bạc', '128GB', 18990000.00, 15),
('CT075', 'SP019', 'Xanh', '256GB', 20990000.00, 10),
('CT076', 'SP019', 'Vàng', '256GB', 20990000.00, 10),
('CT077', 'SP020', 'Đen', '128GB', 14990000.00, 20),
('CT078', 'SP020', 'Bạc', '128GB', 14990000.00, 15),
('CT079', 'SP020', 'Xanh', '256GB', 16990000.00, 10),
('CT080', 'SP020', 'Vàng', '256GB', 16990000.00, 10),
('CT081', 'SP021', 'Đen', '128GB', 15990000.00, 20),
('CT082', 'SP021', 'Bạc', '128GB', 15990000.00, 15),
('CT083', 'SP021', 'Xanh', '256GB', 17990000.00, 10),
('CT084', 'SP021', 'Vàng', '256GB', 17990000.00, 10),
('CT085', 'SP022', 'Đen', '128GB', 19990000.00, 20),
('CT086', 'SP022', 'Bạc', '128GB', 19990000.00, 15),
('CT087', 'SP022', 'Xanh', '256GB', 21990000.00, 10),
('CT088', 'SP022', 'Vàng', '256GB', 21990000.00, 10),
('CT089', 'SP023', 'Đen', '128GB', 21990000.00, 20),
('CT090', 'SP023', 'Bạc', '128GB', 21990000.00, 15),
('CT091', 'SP023', 'Xanh', '256GB', 23990000.00, 10),
('CT092', 'SP023', 'Vàng', '256GB', 23990000.00, 10),
('CT093', 'SP024', 'Đen', '128GB', 14990000.00, 20),
('CT094', 'SP024', 'Bạc', '128GB', 14990000.00, 15),
('CT095', 'SP024', 'Xanh', '256GB', 16990000.00, 10),
('CT096', 'SP024', 'Vàng', '256GB', 16990000.00, 10),
('CT097', 'SP025', 'Đen', '128GB', 16990000.00, 20),
('CT098', 'SP025', 'Bạc', '128GB', 16990000.00, 15),
('CT099', 'SP025', 'Xanh', '256GB', 18990000.00, 10),
('CT100', 'SP025', 'Vàng', '256GB', 18990000.00, 10),
('CT101', 'SP026', 'Đen', '128GB', 18990000.00, 20),
('CT102', 'SP026', 'Bạc', '128GB', 18990000.00, 15),
('CT103', 'SP026', 'Xanh', '256GB', 20990000.00, 10),
('CT104', 'SP026', 'Vàng', '256GB', 20990000.00, 10),
('CT105', 'SP027', 'Đen', '128GB', 21990000.00, 20),
('CT106', 'SP027', 'Bạc', '128GB', 21990000.00, 15),
('CT107', 'SP027', 'Xanh', '256GB', 23990000.00, 10),
('CT108', 'SP027', 'Vàng', '256GB', 23990000.00, 10),
('CT109', 'SP028', 'Đen', '128GB', 24990000.00, 20),
('CT110', 'SP028', 'Bạc', '128GB', 24990000.00, 15),
('CT111', 'SP028', 'Xanh', '256GB', 26990000.00, 10),
('CT112', 'SP028', 'Vàng', '256GB', 26990000.00, 10),
('CT113', 'SP029', 'Đen', '128GB', 15990000.00, 20),
('CT114', 'SP029', 'Bạc', '128GB', 15990000.00, 15),
('CT115', 'SP029', 'Xanh', '256GB', 17990000.00, 10),
('CT116', 'SP029', 'Vàng', '256GB', 17990000.00, 10),
('CT117', 'SP030', 'Đen', '128GB', 18990000.00, 20),
('CT118', 'SP030', 'Bạc', '128GB', 18990000.00, 15),
('CT119', 'SP030', 'Xanh', '256GB', 20990000.00, 10),
('CT120', 'SP030', 'Vàng', '256GB', 20990000.00, 10),
('CT121', 'SP031', 'Đen', '128GB', 22990000.00, 20),
('CT122', 'SP031', 'Bạc', '128GB', 22990000.00, 15),
('CT123', 'SP031', 'Xanh', '256GB', 24990000.00, 10),
('CT124', 'SP031', 'Vàng', '256GB', 24990000.00, 10),
('CT125', 'SP032', 'Đen', '128GB', 27990000.00, 20),
('CT126', 'SP032', 'Bạc', '128GB', 27990000.00, 15),
('CT127', 'SP032', 'Xanh', '256GB', 29990000.00, 10),
('CT128', 'SP032', 'Vàng', '256GB', 29990000.00, 10),
('CT129', 'SP033', 'Đen', '128GB', 30990000.00, 20),
('CT130', 'SP033', 'Bạc', '128GB', 30990000.00, 15),
('CT131', 'SP033', 'Xanh', '256GB', 32990000.00, 10),
('CT132', 'SP033', 'Vàng', '256GB', 32990000.00, 10),
('CT133', 'SP034', 'Đen', '128GB', 31990000.00, 20),
('CT134', 'SP034', 'Bạc', '128GB', 31990000.00, 15),
('CT135', 'SP034', 'Xanh', '256GB', 33990000.00, 10),
('CT136', 'SP034', 'Vàng', '256GB', 33990000.00, 10),
('CT137', 'SP035', 'Đen', '128GB', 34990000.00, 20),
('CT138', 'SP035', 'Bạc', '128GB', 34990000.00, 15),
('CT139', 'SP035', 'Xanh', '256GB', 36990000.00, 10),
('CT140', 'SP035', 'Vàng', '256GB', 36990000.00, 10),
('CT141', 'SP036', 'Đen', '128GB', 49990000.00, 20),
('CT142', 'SP036', 'Bạc', '128GB', 49990000.00, 15),
('CT143', 'SP036', 'Xanh', '256GB', 51990000.00, 10),
('CT144', 'SP036', 'Vàng', '256GB', 51990000.00, 10),
('CT1B8F1A', 'SP2406', 'Hồng', '128GB', 5000000.00, 2),
('CT4B6B6F', 'SP2006', 'Hồng', '1TB', 24062006.00, 26),
('CT8341A5', 'iphone cube', 'Titan Đen', '1TB', 24062006.00, 24),
('CTA0EEDB', 'IPduo', 'Trắng', '1TB', 60000000.00, 24);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `danh_muc`
--

CREATE TABLE `danh_muc` (
  `id` int(11) NOT NULL,
  `ma_danh_muc` varchar(50) NOT NULL,
  `ten_danh_muc` varchar(150) NOT NULL,
  `mo_ta` varchar(255) DEFAULT NULL,
  `hinh_anh` varchar(255) DEFAULT NULL,
  `trang_thai` tinyint(1) NOT NULL DEFAULT 1,
  `ngay_tao` timestamp NULL DEFAULT current_timestamp(),
  `ngay_cap_nhat` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `danh_muc`
--

INSERT INTO `danh_muc` (`id`, `ma_danh_muc`, `ten_danh_muc`, `mo_ta`, `hinh_anh`, `trang_thai`, `ngay_tao`, `ngay_cap_nhat`) VALUES
(1, 'CAT-15', 'iPhone 15 Series', 'Các dòng iPhone 15 chính hãng', 'assets/images/products/SP001.jpg', 1, '2026-12-21 14:21:00', '2026-12-21 14:21:00'),
(2, 'CAT-16', 'iPhone 16 Series', 'Các dòng iPhone 16 chính hãng', 'assets/images/products/SP002.jpg', 1, '2026-12-21 14:21:00', '2026-12-21 14:21:00'),
(3, 'CAT-17', 'iPhone 17 Series', 'Các dòng iPhone 17 chính hãng', 'assets/images/products/SP003.jpg', 1, '2026-12-21 14:21:00', '2026-12-21 14:21:00'),
(4, 'CAT-DUO', 'iPhone Duo', 'iPhone Duo dòng máy hướng tới tương lai', 'assets/images/products/SP001.jpg', 1, '2026-12-21 14:21:00', '2026-12-21 14:21:00'),
(5, 'CAT-OTHER', 'iPhone khác', 'Các dòng iPhone thế hệ trước và bản đặc biệt', 'assets/images/products/SP004.jpg', 1, '2026-12-21 14:21:00', '2026-12-21 14:21:00'),
(7, 'CAT-IPHONE4-515', 'iPhone 4', 'Iphone  4 bước tiến công nghệ', 'https://tse1.mm.bing.net/th/id/OIP.I2opRmjt3LwT50JYW_QrNQHaEK?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', 1, '2026-12-21 15:03:20', '2026-12-21 15:03:20');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `gio_hang`
--

CREATE TABLE `gio_hang` (
  `ma_gio_hang` int(11) NOT NULL,
  `ma_khach_hang` int(11) NOT NULL,
  `tong_tien` decimal(18,2) NOT NULL DEFAULT 0.00,
  `ngay_cap_nhat` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `gio_hang`
--

INSERT INTO `gio_hang` (`ma_gio_hang`, `ma_khach_hang`, `tong_tien`, `ngay_cap_nhat`) VALUES
(1, 5, 11980000.00, '2026-12-04 01:08:15');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nguoi_dung`
--

CREATE TABLE `nguoi_dung` (
  `id` int(11) NOT NULL,
  `ho_ten` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `mat_khau` varchar(255) NOT NULL,
  `so_dien_thoai` varchar(15) DEFAULT NULL,
  `dia_chi` varchar(255) DEFAULT NULL,
  `vai_tro` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `ngay_tao` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `nguoi_dung`
--

INSERT INTO `nguoi_dung` (`id`, `ho_ten`, `email`, `mat_khau`, `so_dien_thoai`, `dia_chi`, `vai_tro`, `ngay_tao`) VALUES
(4, 'Admin', 'admin@gmail.com', '$2y$10$77LYYeaJWvJ3BZbExRmWkeCkpXNfp0hmzm/Uu1QEtHe7xmBdnM7/i', '0987654321', NULL, 'admin', '2026-12-01 17:24:17'),
(5, 'Nguyễn Đức Giang', 'giangka20061005@gmail.com', '$2y$10$JBcAWjxAZ0FnHz2IgZ7ISusDeWfwugIoM9T16HK0jQGK.gUTGfyI6', '0987654321', 'XW3F+F3', 'customer', '2026-12-01 17:26:06'),
(6, 'Đào Ngọc Chiến', 'chiendao2710@gmail.com', '$2y$10$2hpO3CVkW7rtb3FZ7Owt0u4KVNwC5AzacDW743KtY/IUiUuhb/oX.', '0972127362', 'hà nội', 'customer', '2026-12-01 18:27:31'),
(8, 'Phạm THị a', 'xyz@gmail.com', '$2y$10$9fhaUqDTcQ3a1.lxEmIPreXqvAbez/1Edb5gTiN7VXX6d0ntJw4uK', '0123456789', 'VĨnh Phúc', 'customer', '2026-12-06 13:48:41');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `password_reset_otps`
--

CREATE TABLE `password_reset_otps` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `otp_hash` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `attempts` int(11) DEFAULT 0,
  `is_used` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `verified_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `san_pham`
--

CREATE TABLE `san_pham` (
  `ma_san_pham` varchar(20) NOT NULL,
  `ten_san_pham` varchar(100) NOT NULL,
  `hinh_anh` varchar(255) DEFAULT NULL,
  `gia_co_ban` decimal(18,2) NOT NULL DEFAULT 0.00,
  `danh_muc_id` int(11) DEFAULT NULL,
  `trang_thai_kinh_doanh` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `san_pham`
--

INSERT INTO `san_pham` (`ma_san_pham`, `ten_san_pham`, `hinh_anh`, `gia_co_ban`, `danh_muc_id`, `trang_thai_kinh_doanh`) VALUES
('SP001', 'iPhone X', 'assets/images/products/SP001.jpg', 4990000.00, 5, 1),
('SP002', 'iPhone XR', 'assets/images/products/SP002.jpg', 5990000.00, 5, 1),
('SP003', 'iPhone XS', 'assets/images/products/SP003.jpg', 6490000.00, 5, 1),
('SP004', 'iPhone XS Max', 'assets/images/products/SP004.jpg', 7490000.00, 5, 1),
('SP005', 'iPhone 11', NULL, 7990000.00, 5, 1),
('SP006', 'iPhone 11 Pro', NULL, 9990000.00, 5, 1),
('SP007', 'iPhone 11 Pro Max', NULL, 11990000.00, 5, 1),
('SP008', 'iPhone 12 mini', NULL, 7990000.00, 5, 1),
('SP009', 'iPhone 12', NULL, 8990000.00, 5, 1),
('SP010', 'iPhone 12 Pro', NULL, 11990000.00, 5, 1),
('SP011', 'iPhone 12 Pro Max', NULL, 13990000.00, 5, 1),
('SP012', 'iPhone 13 mini', NULL, 8990000.00, 5, 1),
('SP013', 'iPhone 13', NULL, 10990000.00, 5, 1),
('SP014', 'iPhone 13 Pro', NULL, 13990000.00, 5, 1),
('SP015', 'iPhone 13 Pro Max', NULL, 15990000.00, 5, 1),
('SP016', 'iPhone 14', NULL, 12990000.00, 5, 1),
('SP017', 'iPhone 14 Plus', NULL, 13990000.00, 5, 1),
('SP018', 'iPhone 14 Pro', NULL, 16990000.00, 5, 1),
('SP019', 'iPhone 14 Pro Max', NULL, 18990000.00, 5, 1),
('SP020', 'iPhone 15', NULL, 14990000.00, 1, 1),
('SP021', 'iPhone 15 Plus', NULL, 15990000.00, 1, 1),
('SP022', 'iPhone 15 Pro', NULL, 19990000.00, 1, 1),
('SP023', 'iPhone 15 Pro Max', NULL, 21990000.00, 1, 1),
('SP024', 'iPhone 16e', NULL, 14990000.00, 2, 1),
('SP025', 'iPhone 16', NULL, 16990000.00, 2, 1),
('SP026', 'iPhone 16 Plus', NULL, 18990000.00, 2, 1),
('SP027', 'iPhone 16 Pro', NULL, 21990000.00, 2, 1),
('SP028', 'iPhone 16 Pro Max', NULL, 24990000.00, 2, 1),
('SP029', 'iPhone 17e', NULL, 15990000.00, 3, 1),
('SP030', 'iPhone 17', NULL, 18990000.00, 3, 1),
('SP031', 'iPhone Air', NULL, 22990000.00, 3, 1),
('SP032', 'iPhone 17 Pro', NULL, 27990000.00, 3, 1),
('SP033', 'iPhone 17 Pro Max', NULL, 30990000.00, 3, 1),
('SP034', 'iPhone 18 Pro', NULL, 31990000.00, 5, 1),
('SP035', 'iPhone 18 Pro Max', NULL, 34990000.00, 5, 1),
('SP036', 'iPhone Duo', NULL, 49990000.00, 4, 0),
('SP2006', 'Iphone duo 1', 'https://tse2.mm.bing.net/th/id/OIP.OhFz6jLZYjUokHiTGWHj3QHaEK?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', 24062006.00, 4, 0),
('SP2406', 'iPhone 4', 'https://www.renderhub.com/frezzy/apple-iphone-4/apple-iphone-4-01.jpg', 5000000.00, 7, 0);

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `chi_tiet_gio_hang`
--
ALTER TABLE `chi_tiet_gio_hang`
  ADD PRIMARY KEY (`ma_gio_hang`,`ma_chi_tiet`),
  ADD KEY `fk_ctgh_chitietsanpham` (`ma_chi_tiet`);

--
-- Chỉ mục cho bảng `chi_tiet_san_pham`
--
ALTER TABLE `chi_tiet_san_pham`
  ADD PRIMARY KEY (`ma_chi_tiet`),
  ADD UNIQUE KEY `uk_phien_ban` (`ma_san_pham`,`mau_sac`,`dung_luong`);

--
-- Chỉ mục cho bảng `danh_muc`
--
ALTER TABLE `danh_muc`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_danh_muc_ma` (`ma_danh_muc`),
  ADD UNIQUE KEY `uk_danh_muc_ten` (`ten_danh_muc`);

--
-- Chỉ mục cho bảng `gio_hang`
--
ALTER TABLE `gio_hang`
  ADD PRIMARY KEY (`ma_gio_hang`),
  ADD UNIQUE KEY `uk_giohang_khachhang` (`ma_khach_hang`);

--
-- Chỉ mục cho bảng `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Chỉ mục cho bảng `password_reset_otps`
--
ALTER TABLE `password_reset_otps`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `san_pham`
--
ALTER TABLE `san_pham`
  ADD PRIMARY KEY (`ma_san_pham`),
  ADD KEY `idx_sanpham_danhmuc` (`danh_muc_id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `danh_muc`
--
ALTER TABLE `danh_muc`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT cho bảng `gio_hang`
--
ALTER TABLE `gio_hang`
  MODIFY `ma_gio_hang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT cho bảng `password_reset_otps`
--
ALTER TABLE `password_reset_otps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Ràng buộc đối với các bảng kết xuất
--

--
-- Ràng buộc cho bảng `chi_tiet_gio_hang`
--
ALTER TABLE `chi_tiet_gio_hang`
  ADD CONSTRAINT `fk_ctgh_chitietsanpham` FOREIGN KEY (`ma_chi_tiet`) REFERENCES `chi_tiet_san_pham` (`ma_chi_tiet`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ctgh_giohang` FOREIGN KEY (`ma_gio_hang`) REFERENCES `gio_hang` (`ma_gio_hang`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ràng buộc cho bảng `san_pham`
--
ALTER TABLE `san_pham`
  ADD CONSTRAINT `fk_sanpham_danhmuc` FOREIGN KEY (`danh_muc_id`) REFERENCES `danh_muc` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
-- ==========================================
-- BO SUNG CAC BANG DON HANG VA THANH TOAN
-- ==========================================

CREATE TABLE `ma_giam_gia` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ma_code` varchar(50) NOT NULL,
  `ten_khuyen_mai` varchar(150) DEFAULT NULL,
  `pham_vi_ap_dung` varchar(30) NOT NULL DEFAULT 'all',
  `mo_ta` text DEFAULT NULL,
  `loai_giam_gia` varchar(20) NOT NULL,
  `gia_tri_giam` decimal(18,2) NOT NULL,
  `don_hang_toi_thieu` decimal(18,2) NOT NULL DEFAULT 0.00,
  `giam_toi_da` decimal(18,2) DEFAULT NULL,
  `ngay_bat_dau` datetime DEFAULT NULL,
  `ngay_ket_thuc` datetime DEFAULT NULL,
  `so_luong` int(11) DEFAULT NULL,
  `da_su_dung` int(11) NOT NULL DEFAULT 0,
  `trang_thai` tinyint(1) NOT NULL DEFAULT 1,
  `ngay_tao` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ma_giam_gia_code` (`ma_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `don_hang` (
  `ma_don_hang` int(11) NOT NULL AUTO_INCREMENT,
  `ma_khach_hang` int(11) NOT NULL,
  `ma_giam_gia_id` int(11) DEFAULT NULL,
  `ma_code_giam_gia` varchar(50) DEFAULT NULL,
  `ten_nguoi_nhan` varchar(100) NOT NULL,
  `so_dien_thoai` varchar(15) NOT NULL,
  `dia_chi_giao_hang` varchar(255) NOT NULL,
  `ghi_chu` text DEFAULT NULL,
  `phuong_thuc_thanh_toan` varchar(20) NOT NULL,
  `tong_tien` decimal(18,2) NOT NULL DEFAULT 0.00,
  `giam_gia` decimal(18,2) NOT NULL DEFAULT 0.00,
  `thanh_tien` decimal(18,2) NOT NULL DEFAULT 0.00,
  `trang_thai` varchar(30) NOT NULL DEFAULT 'cho_xac_nhan',
  `trang_thai_thanh_toan` varchar(30) NOT NULL DEFAULT 'chua_thanh_toan',
  `thoi_gian_thanh_toan` datetime DEFAULT NULL,
  `ngay_dat` datetime NOT NULL DEFAULT current_timestamp(),
  `ma_giao_dich_vnpay` varchar(100) DEFAULT NULL COMMENT 'Ma giao dich do VNPay cung cap',
  `ma_phan_hoi_vnpay` varchar(20) DEFAULT NULL COMMENT 'Ma phan hoi thanh toan tu VNPay',
  PRIMARY KEY (`ma_don_hang`),
  KEY `fk_donhang_nguoidung` (`ma_khach_hang`),
  KEY `fk_donhang_magiamgia` (`ma_giam_gia_id`),
  CONSTRAINT `fk_donhang_magiamgia`
    FOREIGN KEY (`ma_giam_gia_id`) REFERENCES `ma_giam_gia` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_donhang_nguoidung`
    FOREIGN KEY (`ma_khach_hang`) REFERENCES `nguoi_dung` (`id`)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `chi_tiet_don_hang` (
  `ma_chi_tiet_don_hang` int(11) NOT NULL AUTO_INCREMENT,
  `ma_don_hang` int(11) NOT NULL,
  `ma_chi_tiet` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `ten_san_pham` varchar(100) NOT NULL,
  `mau_sac` varchar(50) NOT NULL,
  `dung_luong` varchar(20) NOT NULL,
  `don_gia` decimal(18,2) NOT NULL,
  `so_luong` int(11) NOT NULL,
  `thanh_tien` decimal(18,2) NOT NULL,
  PRIMARY KEY (`ma_chi_tiet_don_hang`),
  KEY `fk_ctdh_donhang` (`ma_don_hang`),
  KEY `fk_ctdh_chitietsanpham` (`ma_chi_tiet`),
  CONSTRAINT `fk_ctdh_chitietsanpham`
    FOREIGN KEY (`ma_chi_tiet`) REFERENCES `chi_tiet_san_pham` (`ma_chi_tiet`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ctdh_donhang`
    FOREIGN KEY (`ma_don_hang`) REFERENCES `don_hang` (`ma_don_hang`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==========================================
-- DU LIEU MA GIAM GIA
-- Khong them don hang thu nghiem
-- ==========================================

INSERT INTO `ma_giam_gia`
(`id`, `ma_code`, `ten_khuyen_mai`, `pham_vi_ap_dung`, `mo_ta`,
 `loai_giam_gia`, `gia_tri_giam`, `don_hang_toi_thieu`, `giam_toi_da`,
 `ngay_bat_dau`, `ngay_ket_thuc`, `so_luong`, `da_su_dung`,
 `trang_thai`, `ngay_tao`)
VALUES
(1, 'IHUB10', NULL, 'all', NULL, 'percent', 10.00, 5000000.00, 2000000.00, NULL, NULL, 100, 3, 1, '2026-12-05 00:34:05'),
(2, 'IHUB500K', NULL, 'all', NULL, 'fixed', 500000.00, 3000000.00, NULL, NULL, NULL, 100, 0, 1, '2026-12-05 00:34:05'),
(4, 'IHUB15', 'Uu dai thanh vien 15%', 'all', 'Giam 15% cho don hang tu 8 trieu dong', 'percent', 15.00, 8000000.00, 3000000.00, '2026-12-01 00:00:00', '2026-12-31 23:59:59', 100, 12, 1, '2026-12-06 22:13:53'),
(5, 'IPHONE1M', 'Uu dai iPhone giam 1 trieu', 'all', 'Giam truc tiep 1 trieu cho don tu 15 trieu dong', 'fixed', 1000000.00, 15000000.00, NULL, '2026-12-01 00:00:00', '2026-12-31 23:59:59', 50, 5, 1, '2026-12-06 22:13:53'),
(6, 'FLASH300', 'Flash Sale cuoi nam', 'all', 'Giam 300 nghin cho don hang tu 4 trieu dong', 'fixed', 300000.00, 4000000.00, NULL, '2026-12-01 00:00:00', '2026-12-10 23:59:59', 30, 8, 1, '2026-12-06 22:13:53'),
(7, 'VIP20', 'Dac quyen khach hang VIP', 'all', 'Giam 20% cho don hang tu 20 trieu dong', 'percent', 20.00, 20000000.00, 5000000.00, '2026-12-01 00:00:00', '2026-12-31 23:59:59', 20, 3, 1, '2026-12-06 22:13:54'),
(8, 'NEWYEAR10', 'Chao nam moi 2027', 'all', 'Uu dai nam moi giam 10% cho don tu 5 trieu dong', 'percent', 10.00, 5000000.00, 1500000.00, '2026-12-20 00:00:00', '2027-01-10 23:59:59', 200, 0, 1, '2026-12-06 22:13:54'),
(9, 'WELCOME5', 'Chao mung khach hang moi', 'all', 'Giam 5% cho don tu 3 trieu dong', 'percent', 5.00, 3000000.00, 500000.00, '2026-11-01 00:00:00', '2026-11-30 23:59:59', 100, 25, 1, '2026-12-06 22:13:54'),
(10, 'SUMMER500', 'Uu dai mua he', 'all', 'Giam 500 nghin cho don tu 5 trieu dong', 'fixed', 500000.00, 5000000.00, NULL, '2026-12-01 00:00:00', '2026-12-31 23:59:59', 50, 0, 0, '2026-12-06 22:13:54');

