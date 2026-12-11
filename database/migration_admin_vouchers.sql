
USE cultural_tourism;

ALTER TABLE vouchers
    ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active' AFTER is_active,
    ADD COLUMN max_uses INT NULL AFTER min_order_amount,
    ADD COLUMN used_count INT NOT NULL DEFAULT 0 AFTER max_uses,
    ADD COLUMN audience VARCHAR(150) NOT NULL DEFAULT 'Tất cả khách hàng' AFTER status,
    ADD COLUMN apply_experiences TINYINT(1) NOT NULL DEFAULT 1 AFTER audience,
    ADD COLUMN apply_journeys TINYINT(1) NOT NULL DEFAULT 1 AFTER apply_experiences,
    ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
    ADD CONSTRAINT chk_admin_voucher_status
        CHECK (status IN ('active', 'upcoming', 'paused', 'expired')),
    ADD CONSTRAINT chk_admin_voucher_max_uses
        CHECK (max_uses IS NULL OR max_uses >= 1),
    ADD CONSTRAINT chk_admin_voucher_used_count
        CHECK (used_count >= 0);

-- Đồng bộ trạng thái và số lượt đã sử dụng từ dữ liệu hiện tại.
UPDATE vouchers v
LEFT JOIN (
    SELECT
        voucher_id,
        SUM(CASE
            WHEN used_at IS NOT NULL OR status = 'used' THEN 1
            ELSE 0
        END) AS actual_used_count
    FROM user_vouchers
    GROUP BY voucher_id
) uv ON uv.voucher_id = v.voucher_id
SET
    v.used_count = COALESCE(uv.actual_used_count, 0),
    v.status = CASE
        WHEN v.expires_at < NOW() THEN 'expired'
        WHEN v.is_active = 0 THEN 'paused'
        WHEN v.start_at IS NOT NULL AND v.start_at > NOW() THEN 'upcoming'
        ELSE 'active'
    END;
