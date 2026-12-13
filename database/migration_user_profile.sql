USE cultural_tourism;

-- Run once to add the optional fields used by the profile API.
ALTER TABLE `users`
    ADD COLUMN `date_of_birth` DATE NULL AFTER `phone`,
    ADD COLUMN `gender` VARCHAR(20) NULL AFTER `date_of_birth`,
    ADD COLUMN `address` VARCHAR(255) NULL AFTER `gender`,
    ADD COLUMN `bio` VARCHAR(200) NULL AFTER `address`,
    ADD COLUMN `avatar_url` VARCHAR(255) NULL AFTER `bio`,
    ADD COLUMN `google_linked` TINYINT(1) NOT NULL DEFAULT 0 AFTER `avatar_url`,
    ADD COLUMN `facebook_linked` TINYINT(1) NOT NULL DEFAULT 0 AFTER `google_linked`;
