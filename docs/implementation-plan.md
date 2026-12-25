# IMPLEMENTATION PLAN
# DAILY CASHFLOW MANAGEMENT

**Document Version:** 1.0.0  
**Project:** Daily Cashflow Management  
**Development Scope:** Frontend Only  
**Technology:** HTML5 + Tailwind CSS 4 Play CDN + Vanilla JavaScript  
**Execution Agent:** OpenAI Codex

---

# 1. PURPOSE

Dokumen ini merupakan panduan tahapan implementasi aplikasi Daily Cashflow Management.

Codex wajib mengerjakan aplikasi secara bertahap, terstruktur, dan terukur.

Dokumen ini harus dibaca bersama:

1. SOURCE_OF_TRUTH.md
2. IMPLEMENTATION_PLAN.md
3. CODEX_INSTRUCTIONS.md (jika sudah tersedia)

SOURCE_OF_TRUTH.md menentukan requirement aplikasi.

IMPLEMENTATION_PLAN.md menentukan urutan pengerjaan.

CODEX_INSTRUCTIONS.md menentukan aturan kerja Codex.

## 1.1 Main Objective

Membangun frontend aplikasi Cashflow Management yang:

- Memiliki tampilan modern dan profesional.
- Responsive pada desktop, tablet, dan smartphone.
- Menggunakan HTML native.
- Menggunakan Tailwind CSS Play CDN.
- Menggunakan Vanilla JavaScript.
- Memiliki navigasi halaman secara dinamis.
- Memiliki reusable components.
- Memiliki fitur CRUD yang berfungsi.
- Menggunakan Local Storage.
- Memiliki perhitungan keuangan yang konsisten.
- Siap dikembangkan menjadi aplikasi full-stack.

## 1.2 Execution Philosophy

Codex wajib menggunakan pendekatan:

PLAN → IMPLEMENT → TEST → REVIEW → DOCUMENT → NEXT PHASE

Jangan mengerjakan semua tahapan sekaligus.

Setiap tahap harus mempunyai hasil implementasi yang dapat diuji.

---

# 2. GLOBAL DEVELOPMENT RULES

Aturan berikut berlaku untuk seluruh tahapan.

## 2.1 Technology Restrictions

Gunakan:

- HTML5.
- Tailwind CSS 4 Play CDN.
- Vanilla JavaScript ES6+.
- Lucide Icons.
- Chart.js.
- Local Storage.

Dilarang menggunakan:

- React.
- Vue.
- Angular.
- Bootstrap.
- jQuery.
- TypeScript.
- Node.js sebagai runtime aplikasi.
- Build tools.
- Backend API pada fase frontend.

## 2.2 Architecture Rules

1. index.html adalah entry point utama.
2. Menu harus di-render secara dinamis.
3. Halaman harus dimuat menggunakan Fetch API.
4. Gunakan konfigurasi menu terpusat.
5. Gunakan reusable components.
6. Pisahkan business logic dari UI rendering.
7. Gunakan satu sumber data untuk seluruh transaksi.
8. Hindari hardcoded angka finansial pada dashboard.
9. Setiap modul harus dapat dikembangkan secara independen.
10. Jangan menduplikasi fungsi yang sudah tersedia.

## 2.3 Working Rules

Sebelum mengerjakan setiap fase:

1. Baca SOURCE_OF_TRUTH.md.
2. Baca IMPLEMENTATION_PLAN.md.
3. Periksa struktur folder.
4. Periksa implementasi yang sudah ada.
5. Identifikasi dependency.
6. Buat rencana perubahan.

Setelah implementasi:

1. Jalankan aplikasi.
2. Uji fungsi yang dibuat.
3. Periksa console error.
4. Periksa responsive layout.
5. Periksa integrasi dengan modul sebelumnya.
6. Perbarui dokumentasi.
7. Catat status pengerjaan.

Jangan menimpa implementasi yang sudah berfungsi tanpa alasan teknis.

---

# 3. PHASE 01 — PROJECT INITIALIZATION

## Objective

Membangun fondasi proyek dan menyiapkan struktur direktori.

## Tasks

1. Periksa file SOURCE_OF_TRUTH.md.
2. Periksa IMPLEMENTATION_PLAN.md.
3. Buat struktur direktori.
4. Buat index.html.
5. Integrasikan Tailwind CSS Play CDN versi 4.
6. Integrasikan Lucide Icons.
7. Integrasikan Chart.js.
8. Buat konfigurasi aplikasi.
9. Buat custom.css.
10. Buat README.md.

## Expected Files

- index.html
- README.md
- assets/css/custom.css
- assets/js/app.js
- assets/js/formatter.js
- config/app-config.js

## Acceptance Criteria

- Project dapat dijalankan melalui local web server.
- Tailwind CSS berfungsi.
- JavaScript dapat dijalankan.
- Icon dapat ditampilkan.
- Struktur folder sesuai SOURCE_OF_TRUTH.md.
- Tidak terdapat error konfigurasi.

## Deliverable

Fondasi project siap digunakan.

---

# 4. PHASE 02 — APPLICATION SHELL & LAYOUT

## Objective

Membangun kerangka utama aplikasi.

## Tasks

1. Membuat layout utama.
2. Membuat sidebar.
3. Membuat header.
4. Membuat main content container.
5. Membuat footer.
6. Membuat mobile navigation.
7. Membuat sidebar collapse.
8. Membuat responsive behavior.
9. Membuat loading indicator.

## Expected Files

- components/sidebar.html
- components/header.html
- components/footer.html
- assets/js/components.js
- assets/css/custom.css

## Acceptance Criteria

- Sidebar tampil dengan benar.
- Header tampil dengan benar.
- Main content memiliki area dinamis.
- Sidebar dapat collapse.
- Mobile drawer dapat dibuka dan ditutup.
- Layout tidak mengalami horizontal overflow.
- Layout konsisten pada seluruh ukuran layar.

## Deliverable

Application shell siap digunakan oleh semua halaman.

---

# 5. PHASE 03 — DYNAMIC ROUTING & MENU

## Objective

Membuat sistem navigasi dinamis yang berpusat pada index.html.

## Tasks

1. Buat menu-config.js.
2. Definisikan seluruh menu aplikasi.
3. Buat router.js.
4. Implementasikan dynamic menu rendering.
5. Implementasikan dynamic page loading.
6. Implementasikan active menu state.
7. Implementasikan URL hash routing.
8. Implementasikan browser back dan forward.
9. Implementasikan not found page.
10. Implementasikan error handling.

## Menu Configuration

Menu awal:

- Dashboard.
- Transactions.
- Income.
- Expenses.
- Categories.
- Accounts.
- Reports.
- Settings.

## Expected Files

- config/menu-config.js
- assets/js/router.js
- pages/dashboard.html
- pages/transactions.html
- pages/income.html
- pages/expenses.html
- pages/categories.html
- pages/accounts.html
- pages/reports.html
- pages/settings.html

Buat placeholder sederhana untuk setiap halaman.

## Acceptance Criteria

- Semua menu dihasilkan dari konfigurasi.
- Klik menu memuat halaman yang benar.
- Tidak terjadi full page reload.
- URL hash berubah sesuai halaman.
- Browser back dan forward berfungsi.
- Active menu diperbarui.
- Halaman yang tidak ditemukan menampilkan not found state.
- Error Fetch API ditangani.
- Event listener halaman dapat diinisialisasi ulang dengan benar.

## Deliverable

Dynamic routing berfungsi sepenuhnya.

---

# 6. PHASE 04 — DESIGN SYSTEM & REUSABLE COMPONENTS

## Objective

Membangun standar visual dan komponen UI yang dapat digunakan kembali.

## Tasks

1. Tentukan design tokens.
2. Tentukan typography.
3. Tentukan spacing.
4. Tentukan color system.
5. Buat button components.
6. Buat stat card components.
7. Buat form components.
8. Buat modal components.
9. Buat dropdown components.
10. Buat toast notification.
11. Buat table components.
12. Buat empty state.
13. Buat confirmation dialog.
14. Buat reusable search dan filter.

## Expected Files

- assets/js/components.js
- components/modal.html
- components/notification.html
- assets/css/custom.css

## Acceptance Criteria

- Komponen konsisten.
- Komponen dapat digunakan pada berbagai halaman.
- Form memiliki validasi visual.
- Modal dapat dibuka dan ditutup.
- Toast notification berfungsi.
- Semua komponen responsive.
- Tidak terjadi duplikasi implementasi komponen.

## Deliverable

Reusable UI component library selesai.

---

# 7. PHASE 05 — DASHBOARD DEVELOPMENT

## Objective

Membangun dashboard yang memberikan gambaran kondisi keuangan secara menyeluruh.

## Tasks

1. Buat dashboard layout.
2. Buat total balance card.
3. Buat income card.
4. Buat expense card.
5. Buat net cashflow card.
6. Buat income vs expense chart.
7. Buat expense category chart.
8. Buat recent transactions.
9. Buat filter periode.
10. Integrasikan dummy data.
11. Integrasikan data calculation.
12. Implementasikan dashboard refresh.

## Expected Files

- pages/dashboard.html
- assets/js/charts.js
- assets/js/dashboard.js

## Acceptance Criteria

- Semua statistik ditampilkan.
- Nominal menggunakan format Rupiah.
- Grafik dapat ditampilkan.
- Grafik menggunakan data transaksi.
- Filter periode bekerja.
- Recent transactions ditampilkan.
- Dashboard tidak menggunakan angka hardcoded.
- Dashboard siap dihubungkan dengan data transaksi.

## Deliverable

Dashboard finansial berfungsi dengan data prototype.

---

# 8. PHASE 06 — TRANSACTION MANAGEMENT

## Objective

Membangun pusat pengelolaan seluruh transaksi.

## Tasks

1. Buat halaman transaksi.
2. Buat tabel transaksi.
3. Buat form tambah transaksi.
4. Buat form edit transaksi.
5. Buat fungsi delete.
6. Buat konfirmasi penghapusan.
7. Buat validasi form.
8. Buat search.
9. Buat filter berdasarkan tipe.
10. Buat filter kategori.
11. Buat filter akun.
12. Buat filter tanggal.
13. Buat sorting.
14. Implementasikan pagination jika diperlukan.

## Transaction Data Model

{
  id: "TRX-001",
  date: "2026-11-29",
  description: "Belanja kebutuhan",
  type: "expense",
  categoryId: "CAT-001",
  accountId: "ACC-001",
  amount: 150000,
  notes: ""
}

## Acceptance Criteria

- Create berfungsi.
- Read berfungsi.
- Update berfungsi.
- Delete berfungsi.
- Validasi input berfungsi.
- Nominal harus lebih besar dari nol.
- Tanggal wajib diisi.
- Kategori wajib dipilih.
- Akun wajib dipilih.
- Search dan filter berfungsi.
- Perubahan transaksi tersimpan.
- Dashboard ikut diperbarui.

## Deliverable

Transaction management berfungsi sepenuhnya.

---

# 9. PHASE 07 — CATEGORIES & ACCOUNTS

## Objective

Membangun pengelolaan kategori transaksi dan sumber keuangan.

## PART A — CATEGORIES

Tasks:

1. Membuat daftar kategori.
2. Membuat tambah kategori.
3. Membuat edit kategori.
4. Membuat hapus kategori.
5. Membedakan kategori income dan expense.
6. Mencegah kategori yang masih digunakan transaksi dihapus tanpa penanganan.
7. Menampilkan jumlah transaksi per kategori jika relevan.

Acceptance Criteria:

- CRUD kategori berfungsi.
- Kategori terhubung dengan transaksi.
- Kategori income dan expense tidak tertukar.
- Penghapusan kategori mempertimbangkan transaksi terkait.

## PART B — ACCOUNTS

Tasks:

1. Membuat daftar akun.
2. Membuat tambah akun.
3. Membuat edit akun.
4. Membuat hapus akun.
5. Mengelola saldo awal.
6. Menghitung saldo berjalan.
7. Menghubungkan akun dengan transaksi.

Acceptance Criteria:

- CRUD akun berfungsi.
- Saldo dihitung secara konsisten.
- Perubahan transaksi memperbarui saldo.
- Akun yang masih digunakan transaksi tidak dapat dihapus sembarangan.

## Expected Files

- assets/js/categories.js
- assets/js/accounts.js
- pages/categories.html
- pages/accounts.html

## Deliverable

Category dan Account Management selesai.

---

# 10. PHASE 08 — FINANCIAL REPORTS

## Objective

Membangun laporan keuangan berdasarkan transaksi.

## Tasks

1. Membuat laporan harian.
2. Membuat laporan mingguan.
3. Membuat laporan bulanan.
4. Membuat laporan tahunan.
5. Membuat filter tanggal custom.
6. Membuat income summary.
7. Membuat expense summary.
8. Membuat net cashflow summary.
9. Membuat grafik tren keuangan.
10. Membuat analisis pengeluaran berdasarkan kategori.
11. Membuat tabel laporan.
12. Membuat export CSV.

## Acceptance Criteria

- Laporan menggunakan data transaksi aktual.
- Filter periode berfungsi.
- Total pemasukan benar.
- Total pengeluaran benar.
- Net cashflow benar.
- Grafik mengikuti periode.
- Export CSV menghasilkan data yang sesuai filter.
- Tidak ada perbedaan perhitungan antara dashboard dan laporan.

## Deliverable

Financial reporting selesai.

---

# 11. PHASE 09 — SETTINGS & PREFERENCES

## Objective

Membangun pengaturan aplikasi.

## Tasks

1. Membuat halaman settings.
2. Membuat pengaturan nama aplikasi.
3. Membuat pengaturan mata uang.
4. Membuat pengaturan format tanggal.
5. Membuat theme preference.
6. Membuat penyimpanan konfigurasi.
7. Membuat fungsi reset data dengan konfirmasi.

## Acceptance Criteria

- Pengaturan dapat diubah.
- Pengaturan tersimpan di Local Storage.
- Pengaturan bertahan setelah refresh.
- Format nominal mengikuti preferensi.
- Theme preference berfungsi jika fitur tema diimplementasikan.
- Reset data meminta konfirmasi.

## Deliverable

Application settings selesai.

---

# 12. PHASE 10 — INTEGRATION TESTING & FINAL QA

## Objective

Memastikan seluruh aplikasi berjalan dengan baik dan terintegrasi.

## Testing Checklist

### A. Navigation

- [ ] Dashboard dapat dibuka.
- [ ] Transactions dapat dibuka.
- [ ] Income dapat dibuka.
- [ ] Expenses dapat dibuka.
- [ ] Categories dapat dibuka.
- [ ] Accounts dapat dibuka.
- [ ] Reports dapat dibuka.
- [ ] Settings dapat dibuka.
- [ ] Browser back dan forward berfungsi.

### B. Transaction

- [ ] Tambah transaksi.
- [ ] Edit transaksi.
- [ ] Hapus transaksi.
- [ ] Search transaksi.
- [ ] Filter transaksi.
- [ ] Validasi form.

### C. Financial Calculation

- [ ] Total income benar.
- [ ] Total expense benar.
- [ ] Net cashflow benar.
- [ ] Account balance benar.
- [ ] Saldo berubah setelah edit.
- [ ] Saldo berubah setelah delete.
- [ ] Dashboard dan report konsisten.

### D. Data Persistence

- [ ] Data tersimpan.
- [ ] Data tetap tersedia setelah refresh.
- [ ] Tidak ada duplikasi transaksi.
- [ ] Data dapat dibaca kembali.

### E. Responsive Testing

- [ ] Desktop.
- [ ] Tablet.
- [ ] Mobile.
- [ ] Sidebar mobile.
- [ ] Modal mobile.
- [ ] Form mobile.
- [ ] Table mobile.

### F. Error Handling

- [ ] Tidak ada uncaught JavaScript errors.
- [ ] Fetch failure ditangani.
- [ ] Empty state tersedia.
- [ ] Invalid input ditangani.
- [ ] Local Storage failure ditangani.

## Deliverable

Frontend aplikasi siap digunakan untuk demonstrasi dan pengembangan berikutnya.

---

# 13. PHASE COMPLETION PROTOCOL

Setiap fase wajib mengikuti protokol berikut.

## Step 1 — Inspect

Baca dokumen dan periksa implementasi saat ini.

## Step 2 — Plan

Tentukan file yang akan dibuat atau diubah.

## Step 3 — Implement

Kerjakan hanya scope fase aktif.

## Step 4 — Test

Jalankan aplikasi dan uji seluruh fungsi yang baru dibuat.

## Step 5 — Review

Periksa kualitas kode, responsive, dan integrasi.

## Step 6 — Document

Perbarui README.md dan catatan progres.

## Step 7 — Report

Berikan laporan kepada pemilik proyek dengan format:

PHASE:
STATUS:
FILES CREATED:
FILES MODIFIED:
FEATURES COMPLETED:
TEST RESULTS:
KNOWN ISSUES:
NEXT PHASE:

## Step 8 — Stop

Setelah fase selesai, hentikan pengerjaan.

Jangan otomatis melanjutkan ke fase berikutnya.

Tunggu instruksi eksplisit dari pemilik proyek.

---

# 14. PROGRESS TRACKING

Codex wajib membuat dan memelihara file:

IMPLEMENTATION_STATUS.md

Format:

# IMPLEMENTATION STATUS

| Phase | Status |
|---|---|
| Phase 01 - Initialization | Pending |
| Phase 02 - Application Shell | Pending |
| Phase 03 - Dynamic Routing | Pending |
| Phase 04 - Design System | Pending |
| Phase 05 - Dashboard | Pending |
| Phase 06 - Transactions | Pending |
| Phase 07 - Categories & Accounts | Pending |
| Phase 08 - Reports | Pending |
| Phase 09 - Settings | Pending |
| Phase 10 - Final QA | Pending |

Status yang diperbolehkan:

- Pending
- In Progress
- Completed
- Blocked

Jangan mengubah status menjadi Completed sebelum seluruh acceptance criteria fase tersebut terpenuhi.

---

# 15. CODEX EXECUTION COMMANDS

Gunakan perintah berikut untuk mengendalikan pengerjaan.

**Initial command:**

Baca SOURCE_OF_TRUTH.md dan IMPLEMENTATION_PLAN.md. Analisis requirement, periksa struktur project, kemudian kerjakan PHASE 01 saja.

**Continue command:**

Lanjutkan ke fase berikutnya yang belum selesai berdasarkan IMPLEMENTATION_PLAN.md. Periksa hasil fase sebelumnya sebelum mulai bekerja.

**Fix command:**

Audit implementasi fase yang sedang dikerjakan. Identifikasi seluruh bug dan perbaiki tanpa mengubah arsitektur utama.

**Review command:**

Lakukan review terhadap implementasi fase aktif. Periksa seluruh acceptance criteria dan laporkan hasilnya.

**Status command:**

Baca IMPLEMENTATION_STATUS.md dan laporkan progres project, fase terakhir yang selesai, kendala, dan fase berikutnya.

---

# 16. FINAL RULE

Codex harus selalu menjadikan SOURCE_OF_TRUTH.md sebagai acuan utama requirement.

IMPLEMENTATION_PLAN.md merupakan urutan pengerjaan yang wajib diikuti.

Jangan melewati fase.

Jangan mengerjakan fase berikutnya sebelum fase aktif dinyatakan selesai dan mendapatkan persetujuan pemilik proyek.

Prioritaskan kualitas implementasi daripada kecepatan menghasilkan banyak file.

**END OF IMPLEMENTATION PLAN**