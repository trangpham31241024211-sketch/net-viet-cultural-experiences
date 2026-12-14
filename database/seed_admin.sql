USE cultural_tourism;
INSERT IGNORE INTO users (full_name, email, phone, password_hash, role, account_status)
VALUES ('Admin Nét Việt', 'admin@netviet.vn', '0901234236', '$2b$12$fLpz/n/yUsV1/Eo1kiQ9J.7gkZzBChYy38Wm6XWRGZnMbShlmCwD6', 'admin', 'active');