CREATE DATABASE IF NOT EXISTS termux_rashq CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE termux_rashq;
CREATE TABLE users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 role ENUM('user','admin','moderator','developer') NOT NULL DEFAULT 'user', status ENUM('active','suspended') NOT NULL DEFAULT 'active',
 balance DECIMAL(12,2) NOT NULL DEFAULT 0.00, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE services (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL, category VARCHAR(100) NOT NULL,
 description TEXT NULL, price_per_unit DECIMAL(12,4) NOT NULL DEFAULT 0, min_quantity INT UNSIGNED NOT NULL DEFAULT 1,
 max_quantity INT UNSIGNED NOT NULL DEFAULT 1000, active TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE orders (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, service_id BIGINT UNSIGNED NOT NULL,
 target_url VARCHAR(500) NOT NULL, quantity INT UNSIGNED NOT NULL, amount DECIMAL(12,2) NOT NULL,
 status ENUM('pending','processing','completed','cancelled','refunded') NOT NULL DEFAULT 'pending',
 note TEXT NULL, refunded_at DATETIME NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(service_id) REFERENCES services(id)
) ENGINE=InnoDB;
CREATE TABLE wallet_transactions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 type ENUM('deposit','purchase','refund','adjustment') NOT NULL, amount DECIMAL(12,2) NOT NULL,
 status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending', reference VARCHAR(190) NULL,
 details TEXT NULL, reviewed_by BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 reviewed_at DATETIME NULL, FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE payment_methods (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, provider VARCHAR(50) NOT NULL,
 instructions TEXT NULL, enabled TINYINT(1) NOT NULL DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE api_keys (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 label VARCHAR(100) NOT NULL, key_prefix VARCHAR(16) NOT NULL, key_hash CHAR(64) NOT NULL UNIQUE,
 last_used_at DATETIME NULL, revoked_at DATETIME NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE api_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NULL, api_key_id BIGINT UNSIGNED NULL,
 endpoint VARCHAR(190) NOT NULL, http_status SMALLINT NOT NULL, ip_address VARCHAR(45) NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE support_tickets (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 subject VARCHAR(190) NOT NULL, message TEXT NOT NULL,
 status ENUM('open','answered','closed') NOT NULL DEFAULT 'open', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE moderator_permissions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 permission_key VARCHAR(80) NOT NULL, granted_by BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_user_permission(user_id,permission_key), FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE audit_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, actor_id BIGINT UNSIGNED NULL,
 action VARCHAR(190) NOT NULL, details TEXT NULL, ip_address VARCHAR(45) NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
INSERT INTO payment_methods(name,provider,instructions,enabled) VALUES
('تحويل يدوي','manual','أرسل إثبات التحويل ورقم العملية إلى الدعم لمراجعتها.',1),
('Paymob','paymob','يتم تفعيلها بعد إدخال بيانات التاجر الرسمية وإعداد Webhook.',0),
('Fawry','fawry','يتم تفعيلها بعد التعاقد وإدخال بيانات التاجر الرسمية.',0);


CREATE TABLE app_settings (
 setting_key VARCHAR(100) PRIMARY KEY, setting_value TEXT NOT NULL,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE login_attempts (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, email VARCHAR(190) NOT NULL,
 ip_address VARCHAR(45) NOT NULL, attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_login_attempts (email, ip_address, attempted_at)
) ENGINE=InnoDB;
ALTER TABLE support_tickets ADD COLUMN admin_reply TEXT NULL, ADD COLUMN replied_at DATETIME NULL;
INSERT INTO app_settings(setting_key,setting_value) VALUES
 ('site_notice','مرحبًا بك في TERMUX RASHQ ULTRA'),
 ('support_email','');
