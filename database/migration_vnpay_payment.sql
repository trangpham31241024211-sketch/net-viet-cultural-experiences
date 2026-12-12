USE cultural_tourism;
CREATE TABLE IF NOT EXISTS payment_transactions (
 transaction_id INT NOT NULL AUTO_INCREMENT,
 booking_id INT NOT NULL,
 provider VARCHAR(30) NOT NULL DEFAULT 'vnpay',
 txn_ref VARCHAR(100) NOT NULL,
 amount DECIMAL(12,2) NOT NULL,
 gateway_txn_no VARCHAR(100) DEFAULT NULL,
 bank_code VARCHAR(30) DEFAULT NULL,
 response_code VARCHAR(20) DEFAULT NULL,
 transaction_status VARCHAR(20) NOT NULL DEFAULT 'pending',
 raw_response JSON DEFAULT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY (transaction_id),
 UNIQUE KEY uq_txn_ref (txn_ref),
 KEY idx_pay_booking (booking_id),
 CONSTRAINT fk_pay_booking FOREIGN KEY (booking_id) REFERENCES bookings (booking_id) ON DELETE CASCADE,
 CONSTRAINT chk_pay_tx_status CHECK (transaction_status IN ('pending', 'success', 'failed', 'cancelled'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;