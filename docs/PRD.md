# SOURCE OF TRUTH
# DAILY CASHFLOW MANAGEMENT APPLICATION

**Document Type:** Product & Technical Source of Truth  
**Version:** 1.0.0  
**Status:** Initial Specification  
**Development Phase:** Frontend First  
**Primary Development Agent:** OpenAI Codex

---

# 1. PROJECT OVERVIEW

## 1.1 Project Name
Daily Cashflow Management

## 1.2 Project Description
Aplikasi manajemen arus kas harian yang digunakan untuk mencatat, mengelola, memantau, dan menganalisis seluruh aktivitas keuangan secara sistematis.

Aplikasi harus memiliki antarmuka modern, intuitif, responsif, dan mudah digunakan melalui desktop, tablet, maupun smartphone.

## 1.3 Primary Objective

Membangun aplikasi pengelolaan cashflow yang memiliki kemampuan:

- Mencatat pemasukan harian.
- Mencatat pengeluaran harian.
- Mengelola kategori transaksi.
- Mengelola akun atau sumber keuangan.
- Memantau saldo keuangan.
- Melihat ringkasan cashflow.
- Menganalisis tren pemasukan dan pengeluaran.
- Melihat riwayat transaksi.
- Menyajikan laporan keuangan berdasarkan periode.

## 1.4 Development Strategy

Pengembangan dilakukan secara bertahap.

**Phase 1 — Frontend Development**
- Membangun seluruh halaman dan komponen UI.
- Mengimplementasikan responsive layout.
- Mengimplementasikan navigasi dinamis.
- Mengimplementasikan interaksi menggunakan Vanilla JavaScript.
- Menggunakan data dummy untuk simulasi.
- Menggunakan Local Storage untuk persistensi data prototype.
- Memastikan semua fitur frontend dapat didemonstrasikan.

**Phase 2 — Backend Integration**
- Mendesain database.
- Membuat API.
- Mengimplementasikan autentikasi.
- Menghubungkan frontend dengan backend.
- Mengimplementasikan sinkronisasi data.

Codex DILARANG mengimplementasikan backend sebelum ada instruksi khusus.

---

# 2. TECHNOLOGY STACK

Gunakan teknologi berikut:

| Technology | Requirement |
|---|---|
| HTML | HTML5 Native |
| CSS Framework | Tailwind CSS 4 Play CDN |
| JavaScript | Vanilla JavaScript ES6+ |
| Icon | Lucide Icons CDN |
| Charts | Chart.js CDN |
| Storage | Browser Local Storage |
| Architecture | Modular HTML + JS |
| Responsive | Mobile First |

## 2.1 Strict Technology Rules

1. Jangan menggunakan React.
2. Jangan menggunakan Vue.
3. Jangan menggunakan Angular.
4. Jangan menggunakan Bootstrap.
5. Jangan menggunakan jQuery.
6. Jangan menggunakan bundler atau build tools.
7. Jangan menggunakan TypeScript.
8. Jangan membuat aplikasi yang membutuhkan proses compile.
9. Seluruh halaman harus dapat dijalankan melalui web server statis sederhana.
10. Tailwind CSS menggunakan Play CDN resmi yang sesuai dengan versi Tailwind CSS 4.

Gunakan pendekatan native HTML, CSS, dan JavaScript.

---

# 3. APPLICATION ARCHITECTURE

## 3.1 Architecture Principle

Aplikasi menggunakan pendekatan modular frontend.

`index.html` menjadi entry point utama.

Seluruh menu, halaman, dan komponen dipanggil secara dinamis melalui JavaScript.

Jangan membuat seluruh halaman dalam satu file index.html.

## 3.2 Dynamic Menu Architecture

Sistem navigasi harus menggunakan konfigurasi menu terpusat.

Ketentuan:

- Menu didefinisikan dalam satu konfigurasi.
- Sidebar dirender secara dinamis.
- Setiap menu mempunyai identifier unik.
- Setiap menu mempunyai nama, icon, dan path.
- Klik menu memuat halaman yang sesuai.
- Navigasi tidak perlu melakukan full page reload.
- Menu aktif harus memiliki indikator visual.
- Mendukung submenu jika diperlukan.
- Mendukung navigasi mobile.

Gunakan pendekatan HTML partial loading dengan Fetch API.

Contoh alur:

1. Browser membuka index.html.
2. JavaScript menginisialisasi aplikasi.
3. Konfigurasi menu dibaca.
4. Sidebar dirender.
5. Dashboard menjadi halaman default.
6. Ketika menu dipilih, aplikasi memuat HTML halaman terkait.
7. Konten ditampilkan pada main content container.

Gunakan URL hash atau mekanisme navigasi client-side yang sederhana.

Pastikan event listener halaman diinisialisasi kembali setelah halaman dimuat.

## 3.3 Important Loading Rules

- Gunakan loading indicator saat memuat halaman.
- Tampilkan halaman 404 internal jika halaman tidak ditemukan.
- Tangani kegagalan Fetch API.
- Jangan menampilkan halaman kosong ketika terjadi kesalahan.
- Hindari duplikasi event listener.
- Pastikan navigasi browser back dan forward berfungsi.

---

# 4. PROJECT DIRECTORY STRUCTURE

Gunakan struktur folder berikut:

```text
daily-cashflow/
│
├── index.html
├── README.md
├── SOURCE_OF_TRUTH.md
│
├── assets/
│   ├── css/
│   │   └── custom.css
│   │
│   ├── js/
│   │   ├── app.js
│   │   ├── router.js
│   │   ├── menu.js
│   │   ├── components.js
│   │   ├── storage.js
│   │   ├── formatter.js
│   │   └── charts.js
│   │
│   └── images/
│
├── config/
│   ├── menu-config.js
│   └── app-config.js
│
├── components/
│   ├── sidebar.html
│   ├── header.html
│   ├── modal.html
│   ├── notification.html
│   └── footer.html
│
├── pages/
│   ├── dashboard.html
│   ├── transactions.html
│   ├── income.html
│   ├── expenses.html
│   ├── categories.html
│   ├── accounts.html
│   ├── reports.html
│   └── settings.html
│
└── data/
    └── dummy-data.js
```

Codex dapat menambahkan file jika memang dibutuhkan, tetapi harus mempertahankan prinsip modularitas dan tidak mengubah struktur utama tanpa alasan teknis yang jelas.

---

# 5. APPLICATION MODULES

Aplikasi minimal memiliki modul berikut.

## 5.1 Dashboard

Halaman utama yang menampilkan ringkasan kondisi keuangan.

Komponen:

- Total saldo.
- Total pemasukan.
- Total pengeluaran.
- Net cashflow.
- Grafik pemasukan dan pengeluaran.
- Distribusi pengeluaran berdasarkan kategori.
- Transaksi terbaru.
- Ringkasan aktivitas keuangan.
- Filter periode.

## 5.2 Transactions

Halaman untuk mengelola seluruh transaksi.

Fitur:

- Daftar transaksi.
- Tambah transaksi.
- Edit transaksi.
- Hapus transaksi.
- Pencarian transaksi.
- Filter berdasarkan tanggal.
- Filter berdasarkan kategori.
- Filter berdasarkan tipe transaksi.
- Filter berdasarkan akun.
- Sorting.
- Pagination jika diperlukan.

Informasi transaksi:

- Transaction ID.
- Transaction Date.
- Description.
- Type.
- Category.
- Account.
- Amount.
- Notes.

## 5.3 Income Management

Halaman pengelolaan pemasukan.

Fitur:

- Tambah pemasukan.
- Edit pemasukan.
- Hapus pemasukan.
- Riwayat pemasukan.
- Filter berdasarkan tanggal.
- Rekap pemasukan berdasarkan periode.

## 5.4 Expense Management

Halaman pengelolaan pengeluaran.

Fitur:

- Tambah pengeluaran.
- Edit pengeluaran.
- Hapus pengeluaran.
- Riwayat pengeluaran.
- Filter kategori.
- Analisis pengeluaran.
- Rekap pengeluaran berdasarkan periode.

## 5.5 Categories

Pengelolaan kategori transaksi.

Kategori default pemasukan:

- Gaji.
- Bisnis.
- Investasi.
- Bonus.
- Freelance.
- Lainnya.

Kategori default pengeluaran:

- Makanan.
- Transportasi.
- Belanja.
- Tagihan.
- Pendidikan.
- Kesehatan.
- Hiburan.
- Rumah Tangga.
- Lainnya.

Kategori harus dapat ditambah, diedit, dan dihapus.

## 5.6 Accounts

Pengelolaan sumber keuangan.

Contoh:

- Cash.
- Bank BCA.
- Bank Mandiri.
- Bank BRI.
- E-Wallet.
- Other Accounts.

Informasi akun:

- Account Name.
- Account Type.
- Initial Balance.
- Current Balance.
- Description.
- Status.

## 5.7 Reports

Halaman laporan keuangan.

Fitur:

- Laporan harian.
- Laporan mingguan.
- Laporan bulanan.
- Laporan tahunan.
- Grafik income vs expense.
- Ringkasan net cashflow.
- Analisis kategori pengeluaran.
- Tabel transaksi berdasarkan periode.
- Export CSV.

## 5.8 Settings

Pengaturan aplikasi.

Fitur:

- Nama aplikasi.
- Preferensi mata uang.
- Format tanggal.
- Tema aplikasi.
- Pengaturan tampilan.

Default mata uang adalah IDR (Rupiah).

---

# 6. UI/UX DESIGN SYSTEM

## 6.1 Design Direction

Gunakan pendekatan modern SaaS Dashboard dengan karakteristik:

- Clean.
- Minimalist.
- Professional.
- Elegant.
- Modern.
- Data-focused.
- Easy to navigate.

Hindari tampilan yang terlalu ramai, penggunaan warna berlebihan, dan dekorasi yang tidak memiliki fungsi.

## 6.2 Layout

Desktop:
- Sidebar di sebelah kiri.
- Header di bagian atas.
- Main content di sebelah kanan.
- Sidebar dapat collapse.
- Konten memiliki spacing yang konsisten.

Tablet:
- Sidebar dapat disembunyikan.
- Gunakan navigasi yang adaptif.

Mobile:
- Sidebar berubah menjadi drawer.
- Header tetap mudah diakses.
- Card tersusun vertikal.
- Tabel dapat menggunakan horizontal scrolling atau tampilan list responsif.
- Tombol aksi mudah dijangkau.

## 6.3 Color System

Gunakan warna berikut sebagai baseline:

- Primary: Indigo / Blue.
- Success: Emerald.
- Danger: Rose.
- Warning: Amber.
- Background: Slate 50.
- Surface: White.
- Text Primary: Slate 900.
- Text Secondary: Slate 500.
- Border: Slate 200.

Warna memiliki makna konsisten:

- Hijau untuk pemasukan.
- Merah untuk pengeluaran.
- Biru untuk informasi utama.
- Abu-abu untuk informasi sekunder.

## 6.4 Component Standards

Buat reusable components:

- Sidebar.
- Header.
- Stat Cards.
- Buttons.
- Form Inputs.
- Select Inputs.
- Date Picker.
- Data Tables.
- Search Bar.
- Filter.
- Modal.
- Dropdown.
- Toast Notification.
- Empty State.
- Loading State.
- Confirmation Dialog.

Semua komponen harus memiliki tampilan konsisten.

---

# 7. FUNCTIONAL REQUIREMENTS

Frontend bukan sekadar mockup statis.

Setiap fitur utama harus memiliki interaksi yang berfungsi.

Ketentuan:

1. Form transaksi dapat disubmit.
2. Validasi input harus berjalan.
3. Data baru muncul pada tabel.
4. Data dapat diedit.
5. Data dapat dihapus dengan konfirmasi.
6. Saldo berubah sesuai transaksi.
7. Dashboard diperbarui setelah perubahan data.
8. Filter dan pencarian berfungsi.
9. Grafik menggunakan data aktual dari prototype.
10. Data tetap tersedia setelah browser direfresh menggunakan Local Storage.

## 7.1 Cashflow Calculation

Gunakan rumus:

Total Income = Sum seluruh transaksi pemasukan.

Total Expense = Sum seluruh transaksi pengeluaran.

Net Cashflow = Total Income - Total Expense.

Current Balance = Initial Balance + Total Income - Total Expense.

Semua perhitungan harus berasal dari sumber data yang sama.

Jangan membuat angka dashboard yang hardcoded ketika data transaksi sudah tersedia.

## 7.2 Data Consistency

Gunakan satu sumber data transaksi.

Setiap perubahan transaksi harus memperbarui:

- Dashboard.
- Income.
- Expense.
- Transactions.
- Reports.
- Account Balance.

Pastikan transaksi yang diedit atau dihapus tidak menyebabkan saldo dihitung dua kali.

---

# 8. DATA MANAGEMENT

Untuk tahap frontend:

- Gunakan Local Storage.
- Buat data dummy sebagai initial seed.
- Gunakan ID unik untuk setiap record.
- Pisahkan fungsi penyimpanan dari komponen UI.
- Gunakan format nominal berupa angka.
- Format Rupiah hanya ketika ditampilkan.

Contoh struktur transaksi:

```javascript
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
```

Jangan menyimpan nominal transaksi sebagai string berformat Rupiah.

---

# 9. PERFORMANCE & ACCESSIBILITY

Ketentuan:

- Gunakan semantic HTML.
- Gunakan lazy loading jika diperlukan.
- Hindari JavaScript yang berlebihan.
- Gunakan event delegation jika sesuai.
- Gunakan label pada seluruh form.
- Pastikan kontras warna terbaca.
- Pastikan navigasi dapat digunakan melalui keyboard.
- Hindari horizontal overflow pada viewport mobile.
- Optimalkan rendering tabel dan grafik.

---

# 10. IMPLEMENTATION PRIORITY

Codex harus mengembangkan aplikasi dengan urutan berikut:

**Stage 1 — Foundation**
- Membuat index.html.
- Mengintegrasikan Tailwind Play CDN.
- Membuat konfigurasi global.
- Membuat struktur folder.
- Membuat dynamic sidebar.
- Membuat router.
- Membuat header dan layout utama.

**Stage 2 — Dashboard**
- Membuat dashboard.
- Membuat stat cards.
- Membuat grafik.
- Membuat transaksi terbaru.
- Menghubungkan dashboard dengan dummy data.

**Stage 3 — Transaction Management**
- Membuat halaman transaksi.
- Membuat form tambah transaksi.
- Membuat edit dan delete.
- Membuat pencarian dan filter.

**Stage 4 — Financial Modules**
- Income.
- Expense.
- Categories.
- Accounts.

**Stage 5 — Reports & Settings**
- Laporan keuangan.
- Export CSV.
- Pengaturan aplikasi.

**Stage 6 — Quality Assurance**
- Testing seluruh menu.
- Testing seluruh interaksi.
- Testing responsive.
- Testing Local Storage.
- Testing konsistensi saldo.
- Testing navigasi browser.

---

# 11. DEFINITION OF DONE

Tahap frontend dianggap selesai apabila:

- Semua halaman utama tersedia.
- Semua menu dapat diakses.
- Menu dimuat secara dinamis.
- Tidak terjadi full page reload ketika berpindah halaman.
- Responsive pada desktop, tablet, dan mobile.
- Form transaksi berfungsi.
- CRUD transaksi berfungsi.
- Dashboard menggunakan data aktual.
- Grafik menampilkan data aktual.
- Local Storage berfungsi.
- Perhitungan saldo konsisten.
- Tidak ada error JavaScript yang belum ditangani.
- Tidak ada tombol utama yang hanya menjadi dekorasi.
- Aplikasi dapat dijalankan melalui local web server tanpa build process.

---

# 12. CODEX DEVELOPMENT RULES

Dokumen ini merupakan Single Source of Truth untuk proyek.

Codex WAJIB:

1. Membaca SOURCE_OF_TRUTH.md sebelum melakukan perubahan kode.
2. Memahami struktur folder yang sudah ada.
3. Memeriksa file yang sudah dibuat sebelum membuat file baru.
4. Tidak menghapus kode yang masih digunakan tanpa alasan.
5. Tidak mengganti teknologi yang sudah ditentukan.
6. Tidak mengimplementasikan backend pada tahap frontend.
7. Tidak mengubah requirement utama secara sepihak.
8. Memastikan setiap fitur memiliki implementasi yang berfungsi.
9. Memastikan tampilan responsive.
10. Memperbarui README.md jika ada perubahan cara menjalankan aplikasi.

Jika menemukan requirement yang ambigu, gunakan asumsi yang paling sederhana dan konsisten dengan dokumen ini. Catat asumsi tersebut sebelum mengambil keputusan arsitektur yang berdampak besar.

Jika terdapat konflik antara instruksi pengembangan biasa dan dokumen ini, SOURCE_OF_TRUTH.md menjadi acuan requirement proyek, kecuali pemilik proyek memberikan instruksi perubahan secara eksplisit.

---

# 13. FINAL DEVELOPMENT PRINCIPLE

Bangun aplikasi secara modular, maintainable, scalable, dan mudah dikembangkan menuju integrasi backend.

Prioritaskan:

1. Functional UI.
2. Consistent User Experience.
3. Clean Architecture.
4. Data Consistency.
5. Responsive Design.
6. Maintainability.

Jangan hanya menghasilkan tampilan dashboard yang menarik secara visual.

Hasil akhir harus berupa frontend aplikasi Cashflow Management yang dapat digunakan untuk melakukan simulasi pengelolaan keuangan harian secara nyata di browser.

**END OF SOURCE OF TRUTH**