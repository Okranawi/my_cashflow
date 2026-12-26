-- Skema MySQL untuk CRUD Daily Cashflow Management.
-- Disusun dari struktur data pada CashflowStore dan modul transaksi,
-- kategori, akun, serta preferensi aplikasi yang sudah ada.
-- Target: MySQL 8.0.16+ (CHECK constraints aktif).

CREATE DATABASE IF NOT EXISTS daily_cashflow
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE daily_cashflow;

CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(80) NOT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_type_name (type, name),
  -- Dipakai FK komposit agar jenis transaksi harus sama dengan jenis kategori.
  UNIQUE KEY uq_categories_id_type (id, type)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS accounts (
  id VARCHAR(80) NOT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('cash', 'bank', 'ewallet', 'other') NOT NULL,
  initial_balance DECIMAL(19, 2) NOT NULL DEFAULT 0.00,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  description VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_accounts_name (name),
  CONSTRAINT chk_accounts_initial_balance CHECK (initial_balance >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id VARCHAR(80) NOT NULL,
  transaction_date DATE NOT NULL,
  description VARCHAR(255) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  category_id VARCHAR(80) NOT NULL,
  account_id VARCHAR(80) NOT NULL,
  amount DECIMAL(19, 2) NOT NULL,
  notes TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_transactions_date (transaction_date),
  KEY idx_transactions_type_date (type, transaction_date),
  KEY idx_transactions_category (category_id),
  KEY idx_transactions_account (account_id),
  CONSTRAINT chk_transactions_amount CHECK (amount > 0),
  CONSTRAINT fk_transactions_category_type
    FOREIGN KEY (category_id, type) REFERENCES categories (id, type)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT fk_transactions_account
    FOREIGN KEY (account_id) REFERENCES accounts (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Preferensi lokal di proyek saat ini: satu record untuk satu aplikasi/browser.
CREATE TABLE IF NOT EXISTS app_preferences (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  app_name VARCHAR(48) NOT NULL DEFAULT 'Daily Cashflow Management',
  currency CHAR(3) NOT NULL DEFAULT 'IDR',
  date_format ENUM('short', 'long', 'iso') NOT NULL DEFAULT 'short',
  theme ENUM('light', 'dark') NOT NULL DEFAULT 'light',
  density ENUM('comfortable', 'compact') NOT NULL DEFAULT 'comfortable',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_app_preferences_singleton CHECK (id = 1),
  CONSTRAINT chk_app_preferences_currency CHECK (currency = 'IDR'),
  CONSTRAINT chk_app_preferences_app_name CHECK (CHAR_LENGTH(TRIM(app_name)) >= 2)
) ENGINE=InnoDB;

-- ============================================================
-- TEMPLATE CRUD
-- Ganti tanda ? dengan parameter prepared statement dari aplikasi.
-- ============================================================

-- CATEGORIES: CREATE
-- INSERT INTO categories (id, name, type) VALUES (?, ?, ?);

-- CATEGORIES: READ semua / berdasarkan ID
-- SELECT id, name, type, created_at, updated_at FROM categories ORDER BY type, name;
-- SELECT id, name, type FROM categories WHERE id = ?;

-- CATEGORIES: UPDATE
-- UPDATE categories SET name = ?, type = ? WHERE id = ?;
-- Catatan: kategori terpakai transaksi tidak dapat ganti type karena FK.

-- CATEGORIES: DELETE (hanya bila tidak dipakai transaksi)
-- DELETE FROM categories WHERE id = ?;

-- ACCOUNTS: CREATE
-- INSERT INTO accounts (id, name, type, initial_balance, status, description)
-- VALUES (?, ?, ?, ?, ?, ?);

-- ACCOUNTS: READ, saldo berjalan diturunkan dari saldo awal + transaksi
-- SELECT a.id, a.name, a.type, a.initial_balance, a.status, a.description,
--        a.initial_balance + COALESCE(SUM(
--          CASE WHEN t.type = 'income' THEN t.amount
--               WHEN t.type = 'expense' THEN -t.amount ELSE 0 END
--        ), 0) AS current_balance
-- FROM accounts AS a
-- LEFT JOIN transactions AS t ON t.account_id = a.id
-- GROUP BY a.id, a.name, a.type, a.initial_balance, a.status, a.description
-- ORDER BY a.name;
-- SELECT * FROM accounts WHERE id = ?;

-- ACCOUNTS: UPDATE (termasuk aktif/nonaktif)
-- UPDATE accounts
-- SET name = ?, type = ?, initial_balance = ?, status = ?, description = ?
-- WHERE id = ?;

-- ACCOUNTS: DELETE (FK mencegah penghapusan akun yang masih direferensikan)
-- DELETE FROM accounts WHERE id = ? AND initial_balance = 0.00;

-- TRANSACTIONS: CREATE
-- INSERT INTO transactions
--   (id, transaction_date, description, type, category_id, account_id, amount, notes)
-- VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- TRANSACTIONS: READ dengan nama kategori dan akun
-- SELECT t.id, t.transaction_date, t.description, t.type, t.category_id,
--        c.name AS category_name, t.account_id, a.name AS account_name,
--        t.amount, t.notes
-- FROM transactions AS t
-- JOIN categories AS c ON c.id = t.category_id AND c.type = t.type
-- JOIN accounts AS a ON a.id = t.account_id
-- ORDER BY t.transaction_date DESC, t.id DESC;
-- SELECT * FROM transactions WHERE id = ?;

-- TRANSACTIONS: UPDATE
-- UPDATE transactions
-- SET transaction_date = ?, description = ?, type = ?, category_id = ?,
--     account_id = ?, amount = ?, notes = ?
-- WHERE id = ?;

-- TRANSACTIONS: DELETE
-- DELETE FROM transactions WHERE id = ?;

-- PREFERENCES: CREATE/default row (aman dijalankan berulang kali)
-- INSERT INTO app_preferences (id) VALUES (1)
-- ON DUPLICATE KEY UPDATE id = VALUES(id);

-- PREFERENCES: READ / UPDATE
-- SELECT app_name, currency, date_format, theme, density
-- FROM app_preferences WHERE id = 1;
-- UPDATE app_preferences
-- SET app_name = ?, currency = ?, date_format = ?, theme = ?, density = ?
-- WHERE id = 1;

-- Catatan integrasi:
-- 1. current_balance adalah nilai hasil hitung, bukan kolom tersimpan.
-- 2. FK memakai RESTRICT agar relasi transaksi tidak rusak saat delete.
-- 3. Validasi duplikasi nama kategori tidak sensitif huruf mengikuti perilaku
--    aplikasi; sesuaikan collation/normalisasi bila dibutuhkan pada server.
-- 4. SQL ini hanya menyiapkan skema dan template; frontend masih memakai
--    Local Storage dan belum dihubungkan ke database/API.
