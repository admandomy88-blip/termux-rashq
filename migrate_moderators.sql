-- نفّذ مرة واحدة على قاعدة البيانات الحالية قبل استخدام صلاحيات المشرفين.
ALTER TABLE users MODIFY role ENUM('user','admin','moderator','developer') NOT NULL DEFAULT 'user';
CREATE TABLE IF NOT EXISTS moderator_permissions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 permission_key VARCHAR(80) NOT NULL,
 granted_by BIGINT UNSIGNED NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_user_permission(user_id,permission_key),
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
