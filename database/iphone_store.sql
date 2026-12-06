-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 06, 2026 at 03:44 PM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `iphone_store`
--

-- --------------------------------------------------------

--
-- Table structure for table `chi_tiet_don_hang`
--

CREATE TABLE `chi_tiet_don_hang` (
  `ma_chi_tiet_don_hang` int(11) NOT NULL,
  `ma_don_hang` int(11) NOT NULL,
  `ma_chi_tiet` varchar(20) NOT NULL,
  `ten_san_pham` varchar(100) NOT NULL,
  `mau_sac` varchar(50) NOT NULL,
  `dung_luong` varchar(20) NOT NULL,
  `don_gia` decimal(18,2) NOT NULL,
  `so_luong` int(11) NOT NULL,
  `thanh_tien` decimal(18,2) NOT NULL
) ;

--
-- Dumping data for table `chi_tiet_don_hang`
--

INSERT INTO `chi_tiet_don_hang` (`ma_chi_tiet_don_hang`, `ma_don_hang`, `ma_chi_tiet`, `ten_san_pham`, `mau_sac`, `dung_luong`, `don_gia`, `so_luong`, `thanh_tien`) VALUES
(1, 1, 'CT004', 'iPhone X', 'Vàng', '256GB', 6990000.00, 1, 6990000.00),
(2, 1, 'CT005', 'iPhone XR', 'Đen', '128GB', 5990000.00, 1, 5990000.00),
(3, 2, 'CT021', 'iPhone 11 Pro', 'Đen', '128GB', 9990000.00, 1, 9990000.00),
(4, 3, 'CT005', 'iPhone XR', 'Đen', '128GB', 5990000.00, 1, 5990000.00),
(5, 4, 'CT001', 'iPhone X', 'Đen', '128GB', 4990000.00, 1, 4990000.00),
(6, 5, 'CT053', 'iPhone 13 Pro', 'Đen', '128GB', 13990000.00, 1, 13990000.00),
(7, 6, 'CT005', 'iPhone XR', 'Đen', '128GB', 5990000.00, 1, 5990000.00);

-- --------------------------------------------------------

--
-- Table structure for table `chi_tiet_gio_hang`
--

CREATE TABLE `chi_tiet_gio_hang` (
  `ma_gio_hang` int(11) NOT NULL,
  `ma_chi_tiet` varchar(20) NOT NULL,
  `so_luong` int(11) NOT NULL DEFAULT 1,
  `thanh_tien` decimal(18,2) NOT NULL DEFAULT 0.00
) ;

--
-- Dumping data for table `chi_tiet_gio_hang`
--

INSERT INTO `chi_tiet_gio_hang` (`ma_gio_hang`, `ma_chi_tiet`, `so_luong`, `thanh_tien`) VALUES
(1, 'CT001', 1, 4990000.00);

-- --------------------------------------------------------

--
-- Table structure for table `chi_tiet_san_pham`
--

CREATE TABLE `chi_tiet_san_pham` (
  `ma_chi_tiet` varchar(20) NOT NULL,
  `ma_san_pham` varchar(20) NOT NULL,
  `mau_sac` varchar(50) NOT NULL,
  `dung_luong` varchar(20) NOT NULL,
  `don_gia` decimal(18,2) NOT NULL,
  `so_luong_ton_kho` int(11) NOT NULL DEFAULT 0
) ;

--
-- Dumping data for table `chi_tiet_san_pham`
--

INSERT INTO `chi_tiet_san_pham` (`ma_chi_tiet`, `ma_san_pham`, `mau_sac`, `dung_luong`, `don_gia`, `so_luong_ton_kho`) VALUES
('CT001', 'SP001', 'Đen', '128GB', 4990000.00, 16),
('CT002', 'SP001', 'Bạc', '128GB', 4990000.00, 15),
('CT003', 'SP001', 'Xanh', '256GB', 6990000.00, 10),
('CT004', 'SP001', 'Vàng', '256GB', 6990000.00, 9),
('CT005', 'SP002', 'Đen', '128GB', 5990000.00, 17),
('CT006', 'SP002', 'Bạc', '128GB', 5990000.00, 15),
('CT007', 'SP002', 'Xanh', '256GB', 7990000.00, 10),
('CT008', 'SP002', 'Vàng', '256GB', 7990000.00, 10),
('CT009', 'SP003', 'Đen', '128GB', 6490000.00, 19),
('CT010', 'SP003', 'Bạc', '128GB', 6490000.00, 15),
('CT011', 'SP003', 'Xanh', '256GB', 8490000.00, 10),
('CT012', 'SP003', 'Vàng', '256GB', 8490000.00, 10),
('CT013', 'SP004', 'Đen', '128GB', 7490000.00, 20),
('CT014', 'SP004', 'Bạc', '128GB', 7490000.00, 13),
('CT015', 'SP004', 'Xanh', '256GB', 9490000.00, 10),
('CT016', 'SP004', 'Vàng', '256GB', 9490000.00, 10),
('CT017', 'SP005', 'Đen', '128GB', 7990000.00, 20),
('CT018', 'SP005', 'Bạc', '128GB', 7990000.00, 15),
('CT019', 'SP005', 'Xanh', '256GB', 9990000.00, 10),
('CT020', 'SP005', 'Vàng', '256GB', 9990000.00, 10),
('CT021', 'SP006', 'Đen', '128GB', 9990000.00, 19),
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
('CT053', 'SP014', 'Đen', '128GB', 13990000.00, 19),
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
('CT144', 'SP036', 'Vàng', '256GB', 51990000.00, 10);

-- --------------------------------------------------------

--
-- Table structure for table `don_hang`
--

CREATE TABLE `don_hang` (
  `ma_don_hang` int(11) NOT NULL,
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
  `ngay_dat` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `don_hang`
--

INSERT INTO `don_hang` (`ma_don_hang`, `ma_khach_hang`, `ma_giam_gia_id`, `ma_code_giam_gia`, `ten_nguoi_nhan`, `so_dien_thoai`, `dia_chi_giao_hang`, `ghi_chu`, `phuong_thuc_thanh_toan`, `tong_tien`, `giam_gia`, `thanh_tien`, `trang_thai`, `trang_thai_thanh_toan`, `thoi_gian_thanh_toan`, `ngay_dat`) VALUES
(1, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 12980000.00, 0.00, 12980000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-05 00:59:22'),
(2, 5, 1, 'IHUB10', 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 9990000.00, 999000.00, 8991000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-05 01:01:34'),
(3, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 5990000.00, 0.00, 5990000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-05 01:02:22'),
(4, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 4990000.00, 0.00, 4990000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-05 01:10:09'),
(5, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 13990000.00, 0.00, 13990000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-05 01:15:02'),
(6, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'banking', 5990000.00, 0.00, 5990000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-05 01:46:40'),
(7, 5, 1, 'IHUB10', 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 14970000.00, 1497000.00, 13473000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-06 19:25:13'),
(8, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 14980000.00, 0.00, 14980000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-06 19:50:42'),
(9, 5, NULL, NULL, 'Nguyễn Đức Giang', '0987654321', 'XW3F+F3', NULL, 'cod', 6490000.00, 0.00, 6490000.00, 'cho_xac_nhan', 'chua_thanh_toan', NULL, '2026-12-06 19:51:07');

-- --------------------------------------------------------

--
-- Table structure for table `gio_hang`
--

CREATE TABLE `gio_hang` (
  `ma_gio_hang` int(11) NOT NULL,
  `ma_khach_hang` int(11) NOT NULL,
  `tong_tien` decimal(18,2) NOT NULL DEFAULT 0.00,
  `ngay_cap_nhat` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `gio_hang`
--

INSERT INTO `gio_hang` (`ma_gio_hang`, `ma_khach_hang`, `tong_tien`, `ngay_cap_nhat`) VALUES
(1, 5, 4990000.00, '2026-12-06 20:02:24');

-- --------------------------------------------------------

--
-- Table structure for table `ma_giam_gia`
--

CREATE TABLE `ma_giam_gia` (
  `id` int(11) NOT NULL,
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
  `ngay_tao` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `ma_giam_gia`
--

INSERT INTO `ma_giam_gia` (`id`, `ma_code`, `ten_khuyen_mai`, `pham_vi_ap_dung`, `mo_ta`, `loai_giam_gia`, `gia_tri_giam`, `don_hang_toi_thieu`, `giam_toi_da`, `ngay_bat_dau`, `ngay_ket_thuc`, `so_luong`, `da_su_dung`, `trang_thai`, `ngay_tao`) VALUES
(1, 'IHUB10', NULL, 'all', NULL, 'percent', 10.00, 5000000.00, 2000000.00, NULL, NULL, 100, 2, 1, '2026-12-05 00:34:05'),
(2, 'IHUB500K', NULL, 'all', NULL, 'fixed', 500000.00, 3000000.00, NULL, NULL, NULL, 100, 0, 1, '2026-12-05 00:34:05');

-- --------------------------------------------------------

--
-- Table structure for table `nguoi_dung`
--

CREATE TABLE `nguoi_dung` (
  `id` int(11) NOT NULL,
  `ho_ten` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `mat_khau` varchar(255) NOT NULL,
  `so_dien_thoai` varchar(15) DEFAULT NULL,
  `gioi_tinh` varchar(20) DEFAULT NULL,
  `ngay_sinh` date DEFAULT NULL,
  `dia_chi` varchar(255) DEFAULT NULL,
  `vai_tro` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `ngay_tao` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nguoi_dung`
--

INSERT INTO `nguoi_dung` (`id`, `ho_ten`, `email`, `mat_khau`, `so_dien_thoai`, `gioi_tinh`, `ngay_sinh`, `dia_chi`, `vai_tro`, `ngay_tao`) VALUES
(4, 'Admin', 'admin@gmail.com', '$2y$10$77LYYeaJWvJ3BZbExRmWkeCkpXNfp0hmzm/Uu1QEtHe7xmBdnM7/i', '0987654321', NULL, NULL, NULL, 'admin', '2026-12-01 17:24:17'),
(5, 'Đức Giang', 'giangka20061005@gmail.com', '$2y$10$Eckl/ehQvLBlCFyb1SSMter0w3ojIb5YkJ9O.3PXfWkAcpPwrNK1e', '0362611815', 'Nam', NULL, 'XW3F+F4', 'customer', '2026-12-01 17:26:06');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_otps`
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
-- Table structure for table `san_pham`
--

CREATE TABLE `san_pham` (
  `ma_san_pham` varchar(20) NOT NULL,
  `ten_san_pham` varchar(100) NOT NULL,
  `hinh_anh` varchar(255) DEFAULT NULL,
  `gia_co_ban` decimal(18,2) NOT NULL DEFAULT 0.00,
  `trang_thai_kinh_doanh` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `san_pham`
--

INSERT INTO `san_pham` (`ma_san_pham`, `ten_san_pham`, `hinh_anh`, `gia_co_ban`, `trang_thai_kinh_doanh`) VALUES
('SP001', 'iPhone X', 'assets/images/products/SP001.jpg', 4990000.00, 1),
('SP002', 'iPhone XR', 'assets/images/products/SP002.jpg', 5990000.00, 1),
('SP003', 'iPhone XS', 'assets/images/products/SP003.jpg', 6490000.00, 1),
('SP004', 'iPhone XS Max', 'assets/images/products/SP004.jpg', 7490000.00, 1),
('SP005', 'iPhone 11', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXZp9DCDAveEzi-_Gf3ZTZn7JxQBU7tUth8WdAAY734Q&s=10', 7990000.00, 1),
('SP006', 'iPhone 11 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbQ8tISpY66GQjucTkZwx75rqYKPISMBFtgnQionzWhA&s=10', 9990000.00, 1),
('SP007', 'iPhone 11 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQESuUxkj02Nu4fgvZfEvrESGUWpd8tYIqTR5A7ehHTGQ&s=10', 11990000.00, 1),
('SP008', 'iPhone 12 mini', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSe5ryiliG-853EykJJpgl2hFx9H7M34AUCyCWic7TWMw&s=10', 7990000.00, 1),
('SP009', 'iPhone 12', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6wCzejUn41ZGjNg9gGuVFfrjQTD6B8nl1stpOaQBE6A&s=10', 8990000.00, 1),
('SP010', 'iPhone 12 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjSBtH1KemN-0b4dF4nTgOzsneyT0sADXJUE34bWWVWw&s=10', 11990000.00, 1),
('SP011', 'iPhone 12 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjSBtH1KemN-0b4dF4nTgOzsneyT0sADXJUE34bWWVWw&s=10', 13990000.00, 1),
('SP012', 'iPhone 13 mini', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8URqDymIy7Uob-gUVp41hcPsrp1NjRV36fx6Ii1HOlA&s=10', 8990000.00, 1),
('SP013', 'iPhone 13', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGDHmn73fF3NZzqWNRrc_TODBzCoyP7zWM3VfwB3_HYA&s=10', 10990000.00, 1),
('SP014', 'iPhone 13 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4OQYzoWW2lEnxgM7_UW4A03ddkPlqRoy7beSuIxsUzg&s=10', 13990000.00, 1),
('SP015', 'iPhone 13 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBnHsdR5_AXu-fe5UFaLbsLcRvVzHyzxw0lx4azltI6Q&s=10', 15990000.00, 1),
('SP016', 'iPhone 14', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9-VeekeS_pHHHQKXIXlTYk8lTsXzwfTVaqR_VwQlUVg&s=10', 12990000.00, 1),
('SP017', 'iPhone 14 Plus', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsybKXvvoXuU3BpSOAWCCripgMhPPgPmrMBQazOJR50A&s=10', 13990000.00, 1),
('SP018', 'iPhone 14 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5q6P2D_59-aRuGedENXneaFUIjXbQuesJ1EObif3vXg&s=10', 16990000.00, 1),
('SP019', 'iPhone 14 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTX42tB43V4_PISCxS0U4MttOxdYFcNALMoP3W5nazXfQ&s=10', 18990000.00, 1),
('SP020', 'iPhone 15', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwxaCDyPj3ZO80ePyYMtOwwrTSXR6wEtptUys_B4FocQ&s=10', 14990000.00, 1),
('SP021', 'iPhone 15 Plus', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_lmmmrDcJX4ftL1BvPkkfS7R1wNLuOa9oH3qndfEa7w&s=10', 15990000.00, 1),
('SP022', 'iPhone 15 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTexzcpZsND49tSHaMVh-7Qi2wJpxKAkC1OeoItC7l0_w&s=10', 19990000.00, 1),
('SP023', 'iPhone 15 Pro Max', 'https://file.hstatic.net/1000359786/file/291703442_72b39a250c9c4bc5ae4f887fdf927cfb_grande.jpeg', 21990000.00, 1),
('SP024', 'iPhone 16e', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo1SZ86mSwxjmnoX5AeALV_5dnn3n91uvTGGwvHE4yUw&s=10', 14990000.00, 1),
('SP025', 'iPhone 16', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQM0IN5CSpwXt1nIi-5X4_dcwC4QU7Ab-bQ9HrXEVH75Q&s=10', 16990000.00, 1),
('SP026', 'iPhone 16 Plus', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDLWJR1XvHbFPk4f1UcpVc2aNaL7MkJ_7SefX_jgh9HQ&s', 18990000.00, 1),
('SP027', 'iPhone 16 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwkEK7b6ZHi94jgdwfU5AvH3eTrGiQRPD51m1WpQqELg&s=10', 21990000.00, 1),
('SP028', 'iPhone 16 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRlApUE6y4eit75637FyRKMDa_eeEb2UCqaOxycnySflQ&s=10', 24990000.00, 1),
('SP029', 'iPhone 17e', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuCbos4g5pBTRKXbqwChnyKvMNCEt_sOiFHThtswiWzQ&s=10', 15990000.00, 1),
('SP030', 'iPhone 17', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-baLOMJ82jx90tDwJSWSFBTxAfqRCC7THZiIlqbFGGg&s=10', 18990000.00, 1),
('SP031', 'iPhone Air', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5hO7a9PE611w5UpegBdWwI2WRBaXHUA-VOSp5Rq31Qg&s=10', 22990000.00, 1),
('SP032', 'iPhone 17 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoIRpU3EahjFuTDVEd9RqpiEuCYkGTT4j0K8BCjKr_4Q&s=10', 27990000.00, 1),
('SP033', 'iPhone 17 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRf-PcXbAUwUBWZeplvh_7cmCZUGJujxlDeR_406u5bg&s=10', 30990000.00, 1),
('SP034', 'iPhone 18 Pro', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdpee4Stx0aMAuMG13HA0x7uMVS0eJbMLFvGbk2l6Ieg&s', 31990000.00, 1),
('SP035', 'iPhone 18 Pro Max', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQvt-fmQGTp6qmng-bIxp7beimgwEOnkI7Q_u7c1NKDg&s=10', 34990000.00, 1),
('SP036', 'iPhone Duo', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTP0L-yoPNVevaeQKh4Fkrw-BsBUrX2Shgyhex1K32E0Q&s=10', 49990000.00, 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `chi_tiet_don_hang`
--
ALTER TABLE `chi_tiet_don_hang`
  ADD PRIMARY KEY (`ma_chi_tiet_don_hang`),
  ADD KEY `fk_ctdh_donhang` (`ma_don_hang`),
  ADD KEY `fk_ctdh_chitietsanpham` (`ma_chi_tiet`);

--
-- Indexes for table `chi_tiet_gio_hang`
--
ALTER TABLE `chi_tiet_gio_hang`
  ADD PRIMARY KEY (`ma_gio_hang`,`ma_chi_tiet`),
  ADD KEY `fk_ctgh_chitietsanpham` (`ma_chi_tiet`);

--
-- Indexes for table `chi_tiet_san_pham`
--
ALTER TABLE `chi_tiet_san_pham`
  ADD PRIMARY KEY (`ma_chi_tiet`),
  ADD UNIQUE KEY `uk_phien_ban` (`ma_san_pham`,`mau_sac`,`dung_luong`);

--
-- Indexes for table `don_hang`
--
ALTER TABLE `don_hang`
  ADD PRIMARY KEY (`ma_don_hang`),
  ADD KEY `fk_donhang_nguoidung` (`ma_khach_hang`),
  ADD KEY `fk_donhang_magiamgia` (`ma_giam_gia_id`);

--
-- Indexes for table `gio_hang`
--
ALTER TABLE `gio_hang`
  ADD PRIMARY KEY (`ma_gio_hang`),
  ADD UNIQUE KEY `uk_giohang_khachhang` (`ma_khach_hang`);

--
-- Indexes for table `ma_giam_gia`
--
ALTER TABLE `ma_giam_gia`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_ma_giam_gia_code` (`ma_code`);

--
-- Indexes for table `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `password_reset_otps`
--
ALTER TABLE `password_reset_otps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `san_pham`
--
ALTER TABLE `san_pham`
  ADD PRIMARY KEY (`ma_san_pham`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `chi_tiet_don_hang`
--
ALTER TABLE `chi_tiet_don_hang`
  MODIFY `ma_chi_tiet_don_hang` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `don_hang`
--
ALTER TABLE `don_hang`
  MODIFY `ma_don_hang` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `gio_hang`
--
ALTER TABLE `gio_hang`
  MODIFY `ma_gio_hang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `ma_giam_gia`
--
ALTER TABLE `ma_giam_gia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `password_reset_otps`
--
ALTER TABLE `password_reset_otps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `chi_tiet_don_hang`
--
ALTER TABLE `chi_tiet_don_hang`
  ADD CONSTRAINT `fk_ctdh_chitietsanpham` FOREIGN KEY (`ma_chi_tiet`) REFERENCES `chi_tiet_san_pham` (`ma_chi_tiet`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ctdh_donhang` FOREIGN KEY (`ma_don_hang`) REFERENCES `don_hang` (`ma_don_hang`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `chi_tiet_gio_hang`
--
ALTER TABLE `chi_tiet_gio_hang`
  ADD CONSTRAINT `fk_ctgh_chitietsanpham` FOREIGN KEY (`ma_chi_tiet`) REFERENCES `chi_tiet_san_pham` (`ma_chi_tiet`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ctgh_giohang` FOREIGN KEY (`ma_gio_hang`) REFERENCES `gio_hang` (`ma_gio_hang`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `chi_tiet_san_pham`
--
ALTER TABLE `chi_tiet_san_pham`
  ADD CONSTRAINT `fk_ctsp_sanpham` FOREIGN KEY (`ma_san_pham`) REFERENCES `san_pham` (`ma_san_pham`) ON UPDATE CASCADE;

--
-- Constraints for table `don_hang`
--
ALTER TABLE `don_hang`
  ADD CONSTRAINT `fk_donhang_magiamgia` FOREIGN KEY (`ma_giam_gia_id`) REFERENCES `ma_giam_gia` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_donhang_nguoidung` FOREIGN KEY (`ma_khach_hang`) REFERENCES `nguoi_dung` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `gio_hang`
--
ALTER TABLE `gio_hang`
  ADD CONSTRAINT `fk_giohang_nguoidung` FOREIGN KEY (`ma_khach_hang`) REFERENCES `nguoi_dung` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
