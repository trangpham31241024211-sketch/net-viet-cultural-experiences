
USE cultural_tourism;

-- Thông tin quản trị bổ sung cho booking
CREATE TABLE IF NOT EXISTS booking_admin_meta (
    booking_id INT NOT NULL,
    source VARCHAR(100) NOT NULL DEFAULT 'Website Nét Việt',
    payment_method VARCHAR(50) NOT NULL DEFAULT 'Chuyển khoản',
    transaction_code VARCHAR(100) DEFAULT NULL,
    discount_code VARCHAR(50) DEFAULT NULL,
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    change_request TEXT DEFAULT NULL,
    internal_note TEXT DEFAULT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (booking_id),
    CONSTRAINT fk_bk_meta_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings (booking_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- Theo dõi trạng thái từng booking detail
CREATE TABLE IF NOT EXISTS booking_detail_tracking (
    booking_detail_id INT NOT NULL,
    item_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    attended TINYINT(1) NOT NULL DEFAULT 0,
    slot_label VARCHAR(50) DEFAULT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (booking_detail_id),
    CONSTRAINT fk_bdt_detail
        FOREIGN KEY (booking_detail_id)
        REFERENCES booking_details (booking_detail_id)
        ON DELETE CASCADE,
    CONSTRAINT chk_bdt_status
        CHECK (item_status IN (
            'pending', 'confirmed', 'completed', 'cancelled'
        ))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- Lịch sử thao tác quản trị
CREATE TABLE IF NOT EXISTS booking_logs (
    log_id INT NOT NULL AUTO_INCREMENT,
    booking_id INT NOT NULL,
    action_title VARCHAR(255) NOT NULL,
    actor_name VARCHAR(100) NOT NULL DEFAULT 'Admin',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (log_id),
    KEY idx_bk_logs_booking (booking_id),
    CONSTRAINT fk_bk_logs_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings (booking_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
