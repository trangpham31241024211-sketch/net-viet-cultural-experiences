USE cultural_tourism;
-- 1. Bảng danh mục voucher
CREATE TABLE IF NOT EXISTS vouchers (
 voucher_id INT AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(50) NOT NULL UNIQUE,
 eyebrow VARCHAR(100) NOT NULL DEFAULT 'ƯU ĐÃI THÀNH VIÊN',
 title VARCHAR(255) NOT NULL,
 description TEXT,
 discount_type VARCHAR(20) NOT NULL,               -- 'percent' | 'fixed'
 discount_value DECIMAL(12,2) NOT NULL,
 max_discount_amount DECIMAL(12,2) NULL,
 min_order_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
 start_at DATETIME NULL,
 expires_at DATETIME NOT NULL,
 is_active TINYINT(1) NOT NULL DEFAULT 1,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT chk_voucher_discount_type CHECK (discount_type IN ('percent', 'fixed')),
 CONSTRAINT chk_voucher_discount_val CHECK (discount_value > 0),
 CONSTRAINT chk_voucher_min_order CHECK (min_order_amount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- 2. Bảng ví voucher của từng người dùng
CREATE TABLE IF NOT EXISTS user_vouchers (
 user_voucher_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 voucher_id INT NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'available',  -- 'available' | 'used' | 'expired'
 assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 used_at DATETIME NULL,
 booking_id INT NULL,
 UNIQUE KEY uq_user_voucher (user_id, voucher_id),
 KEY idx_uv_user_status (user_id, status),
 CONSTRAINT fk_uv_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
 CONSTRAINT fk_uv_voucher FOREIGN KEY (voucher_id) REFERENCES vouchers(voucher_id) ON DELETE CASCADE,
 CONSTRAINT fk_uv_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE SET NULL,
 CONSTRAINT chk_uv_status CHECK (status IN ('available', 'used', 'expired'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- 3. Bảng danh sách câu đố theo hành trình & voucher thưởng khi giải xong toàn bộ
CREATE TABLE IF NOT EXISTS journey_puzzles (
 puzzle_id INT AUTO_INCREMENT PRIMARY KEY,
 journey_key VARCHAR(50) NOT NULL,                 -- VD: 'bat-trang'
 puzzle_order TINYINT NOT NULL,                    -- 1, 2, 3
 title VARCHAR(255) NOT NULL,
 correct_answer VARCHAR(100) NULL,
 reward_voucher_id INT NULL,
 UNIQUE KEY uq_journey_puzzle_order (journey_key, puzzle_order),
 CONSTRAINT fk_jp_reward_voucher FOREIGN KEY (reward_voucher_id) REFERENCES vouchers(voucher_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- 4. Bảng tiến độ giải câu đố của từng người dùng
CREATE TABLE IF NOT EXISTS user_puzzle_progress (
 progress_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 puzzle_id INT NOT NULL,
 is_solved TINYINT(1) NOT NULL DEFAULT 1,
 solved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_user_puzzle (user_id, puzzle_id),
 CONSTRAINT fk_upp_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
 CONSTRAINT fk_upp_puzzle FOREIGN KEY (puzzle_id) REFERENCES journey_puzzles(puzzle_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- 5. Seed dữ liệu mẫu (4 voucher khớp UI profile.js + 1 voucher thưởng câu đố PUZZLE10)
INSERT IGNORE INTO vouchers
 (code, eyebrow, title, description, discount_type, discount_value, max_discount_amount, min_order_amount, expires_at, is_active)
VALUES
 ('NETVIET20', 'ƯU ĐÃI TRẢI NGHIỆM', 'Giảm 20% cho hành trình khám phá', 'Áp dụng cho các hành trình và trải nghiệm văn hóa được chọn trên Nét Việt.', 'percent', 20.00, 200000.00, 500000.00, '2026-12-31 23:59:59', 1),
 ('CHAOMUNG100', 'ƯU ĐÃI ĐẶC BIỆT', 'Ưu đãi 100.000đ cho đơn hàng', 'Dành cho thành viên khi đặt trải nghiệm hoặc hành trình trên nền tảng.', 'fixed', 100000.00, NULL, 800000.00, '2027-01-15 23:59:59', 1),
 ('FFGIFT15', 'ƯU ĐÃI THÀNH VIÊN', 'Giảm 15% cho trải nghiệm đầu tiên', 'Ưu đãi dành cho lần đặt trải nghiệm đầu tiên của bạn tại Nét Việt.', 'percent', 15.00, 150000.00, 300000.00, '2026-12-31 23:59:59', 1),
 ('UUD15050', 'QUÀ TẶNG THÀNH VIÊN', 'Giảm 50.000đ cho đơn hàng bất kỳ', 'Voucher ưu đãi tích lũy dành cho khách hàng thân thiết.', 'fixed', 50000.00, NULL, 250000.00, '2026-09-30 23:59:59', 1),
 ('PUZZLE10', 'PHẦN THƯỞNG GIẢI MÃ', 'Giảm 10% khi hoàn thành Hành trình Giải Mã', 'Tự động cấp khi bạn giải mã thành công toàn bộ câu đố của hành trình.', 'percent', 10.00, 150000.00, 300000.00, '2026-12-31 23:59:59', 1);
-- 6. Gán sẵn 4 voucher đầu cho user customer để test trang Voucher của tôi (riêng PUZZLE10 để dành tự động cấp khi giải hết câu đố)
INSERT IGNORE INTO user_vouchers (user_id, voucher_id, status, used_at)
SELECT u.user_id, v.voucher_id,
 CASE
   WHEN v.code = 'FFGIFT15' THEN 'used'
   WHEN v.code = 'UUD15050' THEN 'expired'
   ELSE 'available'
 END AS status,
 CASE
   WHEN v.code = 'FFGIFT15' THEN '2026-10-20 14:30:00'
   ELSE NULL
 END AS used_at
FROM users u
INNER JOIN vouchers v ON v.code IN ('NETVIET20', 'CHAOMUNG100', 'FFGIFT15', 'UUD15050')
WHERE u.role = 'customer';
-- 7. Seed 3 câu đố cho hành trình Bát Tràng (khớp ĐẤT - XOAY - LỬA ở js/puzzle.js)
INSERT IGNORE INTO journey_puzzles (journey_key, puzzle_order, title, correct_answer, reward_voucher_id)
SELECT 'bat-trang', t.puzzle_order, t.title, t.correct_answer, v.voucher_id
FROM (
 SELECT 1 AS puzzle_order, 'Manh mối 01: Đất sét Bát Tràng' AS title, 'DAT' AS correct_answer
 UNION ALL
 SELECT 2, 'Manh mối 02: Bàn xoay gốm', 'XOAY'
 UNION ALL
 SELECT 3, 'Manh mối 03: Nhiệt lửa lò gốm', 'LUA'
) t
LEFT JOIN vouchers v ON v.code = 'PUZZLE10';
