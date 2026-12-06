
-- =====================================================
-- MIGRATION 002: CREATE DISCOUNT CODES
-- Mô tả: Tạo bảng quản lý mã giảm giá
-- =====================================================

CREATE TABLE ma_giam_gia (
    id INT AUTO_INCREMENT PRIMARY KEY,

    ma_code VARCHAR(50) NOT NULL,

    loai_giam_gia VARCHAR(20) NOT NULL,
    gia_tri_giam DECIMAL(18,2) NOT NULL,

    don_hang_toi_thieu DECIMAL(18,2) NOT NULL DEFAULT 0,
    giam_toi_da DECIMAL(18,2) NULL,

    ngay_bat_dau DATETIME NULL,
    ngay_ket_thuc DATETIME NULL,

    so_luong INT NULL,
    da_su_dung INT NOT NULL DEFAULT 0,

    trang_thai TINYINT(1) NOT NULL DEFAULT 1,

    ngay_tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uk_ma_giam_gia_code (ma_code),

    CHECK (loai_giam_gia IN ('fixed', 'percent')),
    CHECK (gia_tri_giam > 0),
    CHECK (don_hang_toi_thieu >= 0),
    CHECK (giam_toi_da IS NULL OR giam_toi_da >= 0),
    CHECK (so_luong IS NULL OR so_luong >= 0),
    CHECK (da_su_dung >= 0),
    CHECK (so_luong IS NULL OR da_su_dung <= so_luong),
    CHECK (trang_thai IN (0, 1)),
    CHECK (loai_giam_gia <> 'percent' OR gia_tri_giam <= 100),
    CHECK (
        ngay_bat_dau IS NULL
        OR ngay_ket_thuc IS NULL
        OR ngay_ket_thuc > ngay_bat_dau
    )
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- BỔ SUNG THÔNG TIN MÃ GIẢM GIÁ VÀO ĐƠN HÀNG
-- =====================================================

ALTER TABLE don_hang
ADD COLUMN ma_giam_gia_id INT NULL
AFTER ma_khach_hang,

ADD COLUMN ma_code_giam_gia VARCHAR(50) NULL
AFTER ma_giam_gia_id,

ADD CONSTRAINT fk_donhang_magiamgia
    FOREIGN KEY (ma_giam_gia_id)
    REFERENCES ma_giam_gia(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL;
