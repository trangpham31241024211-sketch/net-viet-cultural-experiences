USE cultural_tourism;

ALTER TABLE reviews
    ADD COLUMN guide_rating TINYINT NULL AFTER rating,
    ADD COLUMN culture_rating TINYINT NULL AFTER guide_rating,
    ADD COLUMN organization_rating TINYINT NULL AFTER culture_rating,
    ADD COLUMN value_rating TINYINT NULL AFTER organization_rating,
    ADD COLUMN cultural_moment TEXT NULL AFTER comment,
    ADD COLUMN is_public_name TINYINT(1) NOT NULL DEFAULT 1 AFTER cultural_moment,
    ADD CONSTRAINT chk_review_guide_rating
        CHECK (guide_rating IS NULL OR guide_rating BETWEEN 1 AND 5),
    ADD CONSTRAINT chk_review_culture_rating
        CHECK (culture_rating IS NULL OR culture_rating BETWEEN 1 AND 5),
    ADD CONSTRAINT chk_review_org_rating
        CHECK (organization_rating IS NULL OR organization_rating BETWEEN 1 AND 5),
    ADD CONSTRAINT chk_review_value_rating
        CHECK (value_rating IS NULL OR value_rating BETWEEN 1 AND 5);

CREATE TABLE IF NOT EXISTS review_images (
    image_id INT AUTO_INCREMENT PRIMARY KEY,
    review_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    sort_order TINYINT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_review_images_review (review_id),
    CONSTRAINT fk_review_images_review
        FOREIGN KEY (review_id)
        REFERENCES reviews(review_id)
        ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;