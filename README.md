# TERMUX RASHQ ULTRA PANEL — Enhanced V3
PHP 8.1+ / MySQL 5.7+ / MariaDB 10.4+. The web document root MUST point to `public/`.

## Quick start
1. Copy `config.example.php` to `config.php` and set database credentials.
2. Import `database/schema.sql` into a NEW database.
3. Point the domain document root to this project's `public/` directory.
4. Register your account, then promote it to admin using the SQL in `docs/INSTALL_AR.md`.
5. For an existing installation, back up the database and run `database/migrate_ultra_v3.sql` once.

Netlify does not execute PHP/MySQL applications. Use a PHP/MySQL host or VPS. See `docs/INSTALL_AR.md`.
