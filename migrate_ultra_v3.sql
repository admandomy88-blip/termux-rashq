-- خذ نسخة احتياطية قبل التنفيذ، وشغّل هذا الملف مرة واحدة على قاعدة البيانات الحالية.
CREATE TABLE IF NOT EXISTS app_settings (
 setting_key VARCHAR(100) PRIMARY KEY, setting_value TEXT NOT NULL,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS login_attempts (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, email VARCHAR(190) NOT NULL,
 ip_address VARCHAR(45) NOT NULL, attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_login_attempts (email, ip_address, attempted_at)
) ENGINE=InnoDB;
ALTER TABLE support_tickets ADD COLUMN admin_reply TEXT NULL, ADD COLUMN replied_at DATETIME NULL;
ALTER TABLE orders ADD COLUMN refunded_at DATETIME NULL;
INSERT IGNORE INTO app_settings(setting_key,setting_value) VALUES ('site_notice','مرحبًا بك في TERMUX RASHQ ULTRA'),('support_email','');
