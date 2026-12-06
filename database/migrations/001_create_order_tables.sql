
-- =====================================================
-- MIGRATION 001: CREATE ORDER TABLES
-- Mô tả: Tạo bảng đơn hàng và chi tiết đơn hàng
-- =====================================================

-- 1. Tạo bảng đơn hàng
CREATE TABLE don_hang (
    ma_don_hang INT AUTO_INCREMENT PRIMARY KEY,
    ma_khach_hang INT NOT NULL,

    ten_nguoi_nhan VARCHAR(100) NOT NULL,
    so_dien_thoai VARCHAR(15) NOT NULL,
    dia_chi_giao_hang VARCHAR(255) NOT NULL,

    ghi_chu TEXT NULL,

    phuong_thuc_thanh_toan VARCHAR(20) NOT NULL,

    tong_tien DECIMAL(18,2) NOT NULL DEFAULT 0,
    giam_gia DECIMAL(18,2) NOT NULL DEFAULT 0,
    thanh_tien DECIMAL(18,2) NOT NULL DEFAULT 0,

    trang_thai VARCHAR(30) NOT NULL DEFAULT 'cho_xac_nhan',

    trang_thai_thanh_toan VARCHAR(30) NOT NULL DEFAULT 'chua_thanh_toan',
    thoi_gian_thanh_toan DATETIME NULL,

    ngay_dat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_donhang_nguoidung
        FOREIGN KEY (ma_khach_hang)
        REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CHECK (tong_tien >= 0),
    CHECK (giam_gia >= 0),
    CHECK (thanh_tien >= 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- 2. Tạo bảng chi tiết đơn hàng
CREATE TABLE chi_tiet_don_hang (
    ma_chi_tiet_don_hang INT AUTO_INCREMENT PRIMARY KEY,

    ma_don_hang INT NOT NULL,
    ma_chi_tiet VARCHAR(20) NOT NULL,

    ten_san_pham VARCHAR(100) NOT NULL,
    mau_sac VARCHAR(50) NOT NULL,
    dung_luong VARCHAR(20) NOT NULL,

    don_gia DECIMAL(18,2) NOT NULL,
    so_luong INT NOT NULL,
    thanh_tien DECIMAL(18,2) NOT NULL,

    CONSTRAINT fk_ctdh_donhang
        FOREIGN KEY (ma_don_hang)
        REFERENCES don_hang(ma_don_hang)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_ctdh_chitietsanpham
        FOREIGN KEY (ma_chi_tiet)
        REFERENCES chi_tiet_san_pham(ma_chi_tiet)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CHECK (don_gia >= 0),
    CHECK (so_luong > 0),
    CHECK (thanh_tien >= 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
