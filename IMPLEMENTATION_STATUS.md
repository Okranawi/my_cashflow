# IMPLEMENTATION STATUS

Tanggal audit: 2026-11-29

## Ringkasan kondisi awal

- Repository berisi `AGENTS.md` dan dokumen `docs/PRD.md`, `docs/implementation-plan.md`, serta `docs/ui-guidelines.md`; belum ada implementasi aplikasi, README, atau status sebelumnya.
- Git belum diinisialisasi pada direktori project, jadi tidak tersedia riwayat/perubahan Git untuk diperiksa.
- Nama plan dan UI guidelines menggunakan huruf kecil; isinya telah dibaca sesuai dokumen yang diminta.
- Plan merujuk `SOURCE_OF_TRUTH.md`, tetapi file tersebut tidak ditemukan. `docs/PRD.md` menyediakan requirement produk yang dibaca untuk Phase 01. Jangan membuat/mengganti dokumen sumber requirement tanpa keputusan pemilik.
- Tidak ditemukan kode lama atau konflik kode-dokumentasi. Status awal sebelum pekerjaan tidak tercatat.

## Status fase

| Phase | Status |
|---|---|
| Phase 01 - Initialization | In Progress |
| Phase 02 - Application Shell | In Progress |
| Phase 03 - Dynamic Routing | In Progress |
| Phase 04 - Design System | In Progress |
| Phase 05 - Dashboard | In Progress |
| Phase 06 - Transactions | In Progress |
| Phase 07 - Categories & Accounts | In Progress |
| Phase 08 - Reports | In Progress |
| Phase 09 - Settings | In Progress |
| Phase 10 - Final QA | Blocked |

## Phase 01 — Project Initialization

**Status:** In Progress.

**Selesai:** entry point HTML, Tailwind CSS 4 Play CDN, Lucide (versi CDN dipatok ke 1.44.0), Chart.js, konfigurasi aplikasi, CSS dasar, formatter mata uang IDR, serta README cara menjalankan server lokal.

**Pemeriksaan terakhir:** `node --check` lulus untuk seluruh tiga file JavaScript. Uji runtime dengan VM Node lulus untuk konfigurasi, formatter IDR, pengaturan judul dokumen, dan pemanggilan Lucide. Smoke test server HTTP lokal lulus untuk root, entry point, stylesheet, kedua modul JS, dan konfigurasi (6 path HTTP 200). Lima file aplikasi diperiksa dan tidak memuat dependency/framework terlarang. Semua referensi file lokal pada HTML ditemukan.

**Diketahui:** CDN membutuhkan koneksi internet. Tidak tersedia browser engine di lingkungan validasi; Tailwind dan rendering ikon dari CDN belum dapat diperiksa langsung. Sesuai acceptance criteria plan, fase tetap In Progress sampai pemeriksaan tersebut dilakukan. `SOURCE_OF_TRUTH.md` yang dirujuk plan belum tersedia dan tetap menjadi catatan dokumentasi.

**Catatan fase:** pemilik project memberi persetujuan eksplisit untuk Phase 02 dan kemudian Phase 03. Pemeriksaan visual CDN Phase 01 masih terbuka.

## Phase 02 — Application Shell & Layout

**Status:** In Progress.

**Selesai:** layout utama dengan slot konten, sidebar berisi menu aplikasi, top header, footer, loading state, dan placeholder konten (tanpa fitur dashboard). Komponen dimuat sebagai HTML partial melalui `components.js`; sidebar desktop dapat diciutkan dan navigasi mobile menggunakan drawer dengan backdrop, tombol tutup, Escape, focus return, serta inert saat ditutup. CSS menetapkan breakpoint mobile/tablet/desktop dan token visual dari UI Guidelines.

**Pemeriksaan:** `node --check` lulus untuk seluruh modul JS. Smoke test server HTTP lokal lulus pada 10 path (entry point, stylesheet, JS, konfigurasi, dan tiga partial komponen). Simulasi runtime memverifikasi pemuatan partial, pembukaan/penutupan drawer, tombol Escape, pengembalian fokus, focus wrap, pergantian breakpoint, dan collapse sidebar. Pemeriksaan CSS statis menemukan breakpoint 640/768/1024 px, state drawer/collapse, focus-visible, reduced motion, dan scroll sidebar.

**Batas scope:** item menu dan hash disiapkan sebagai shell; pemetaan route dan pemuatan halaman menjadi pekerjaan Phase 03. Tidak ada data pengguna yang ditentukan dokumen, sehingga header menggunakan label workspace umum tanpa profil rekaan.

**Belum terverifikasi:** tidak ada browser engine dalam lingkungan ini, sehingga render visual aktual desktop/tablet/mobile, overflow aktual, dan console browser belum dapat diperiksa. Phase 02 tetap In Progress sampai pemeriksaan visual dilakukan.

## Phase 03 — Dynamic Routing & Menu

**Status:** In Progress.

**Diimplementasikan:** menu dipusatkan di `config/menu-config.js`; sidebar dirender dari konfigurasi tersebut. Hash router memuat delapan halaman placeholder dengan Fetch API, menyinkronkan active menu dan judul, menangani hash/file yang tidak ditemukan, menampilkan loading/error state, dan mengirim event lifecycle `cashflow:page-unloaded` serta `cashflow:page-loaded` untuk integrasi modul halaman. Navigasi menggunakan native hash anchors sehingga tidak meminta reload penuh; `hashchange` menangani perpindahan termasuk alur Back/Forward.

**Pemeriksaan:** seluruh JavaScript lulus `node --check`. Smoke test server HTTP lokal lulus pada 17 path termasuk semua halaman. Simulasi runtime memverifikasi 8 route, hash perubahan dan alur Back/Forward, active state, not-found state, serta kegagalan HTTP 503. Tidak ada pemanggilan reload halaman dalam router.

**Belum diuji:** alur Back/Forward dan tampilan responsif belum dijalankan di browser nyata; pengujian perilaku memakai simulasi DOM/runtime. Pemeriksaan visual Phase 01/02 yang telah dicatat di atas tetap tertunda. Karena validasi browser dari acceptance criteria belum lengkap, Phase 03 tetap In Progress.

**Catatan fase:** pemilik project kemudian memberikan persetujuan eksplisit untuk Phase 04. Pemeriksaan browser Phase 01–03 tetap belum tersedia dan dicatat terpisah.

## Phase 04 — Design System & Reusable Components

**Status:** In Progress.

**Diimplementasikan:** token warna semantik, skala typography/spacing, radius, shadow, motion, dan breakpoints mobile-first ditambahkan ke `custom.css`. `CashflowUI` menyediakan button, card/stat card, input, select, search, filter, badge, table, modal, dropdown, toast, empty state, loading state, dan confirmation dialog. Template modal/notifikasi berada di `components/modal.html` dan `components/notification.html`; ikon memakai Lucide, field mempunyai label/error state, dan interaksi memakai kontrol native yang keyboard-accessible.

**Pemeriksaan:** `node --check` lulus untuk seluruh tujuh file JavaScript aplikasi. Uji runtime dengan DOM mock memverifikasi factory UI, state disabled/loading/error, callback search/filter, dropdown, modal close, toast dismissal, dan hasil confirmation. Pemeriksaan CSS statis memverifikasi token, focus/disabled/error/loading states, breakpoint, table overflow, dan ukuran modal/toast responsif. Tidak ditemukan referensi dependency framework terlarang pada file aplikasi.

**Belum terverifikasi:** visual browser, focus management native `<dialog>`, serta navigasi keyboard secara langsung belum dapat diuji karena browser engine tidak tersedia. Phase 04 tetap In Progress sampai QA browser dilakukan.

**Catatan:** pemilik project telah memberi persetujuan eksplisit untuk Phase 05. Audit visual/keyboard Phase 04 tetap tercatat sebagai pemeriksaan yang belum tersedia.

## Phase 05 - Dashboard

**Status:** In Progress.

**Diimplementasikan:** halaman dashboard memprioritaskan Current Balance, Total Income, Total Expense, dan Net Cashflow dalam tata letak bento. Filter menyediakan 7 hari, 30 hari, bulan ini, tahun ini, dan semua waktu. Grafik arus kas dan distribusi pengeluaran per kategori memakai Chart.js; ringkasan aktivitas dan delapan transaksi terbaru berasal dari snapshot transaksi yang sama. Data sintetis dengan ID unik dan nominal numerik diinisialisasi ke Local Storage; data kosong yang valid tetap didukung agar empty state dapat ditampilkan. Penyimpanan memvalidasi snapshot, mencoba memulihkan data rusak dengan data demo, menampilkan peringatan bila storage tidak tersedia, dan memperbarui dashboard melalui subscription. Saldo berjalan memakai total saldo awal akun ditambah pemasukan dan dikurangi pengeluaran sepanjang waktu; tiga metrik lainnya mengikuti periode terpilih.

**Pemeriksaan:** `node --check` lulus untuk seluruh JavaScript di `assets/js`, `config`, dan `data`. Uji perhitungan dengan snapshot terkontrol memverifikasi income, expense, net cashflow, saldo awal, current balance, periode 30 hari/semua waktu, agregasi chart, empty data, ID seed unik, dan fallback periode. Simulasi runtime dashboard memverifikasi render metrik, perubahan filter, daftar terbaru, empty state, serta pembersihan subscription saat navigasi. Uji VM storage dan adapter Chart.js memverifikasi persistensi, pemulihan data rusak, subscriber, data chart, dan destroy instance. Smoke test server HTTP lokal lulus pada 9 path; referensi CDN, urutan script, aturan breakpoint responsif, dan larangan framework diperiksa.

**Belum terverifikasi:** rendering Chart.js dan ikon CDN pada browser nyata; tampilan aktual/overflow pada desktop, tablet, dan mobile; serta console browser. Lingkungan ini tidak menyediakan browser engine atau Playwright/Puppeteer. Karena pemeriksaan visual aktual belum dilakukan, fase tetap In Progress.

**Batas scope:** CRUD transaksi menjadi fase tersendiri. Pemilik project memberi persetujuan Phase 06 setelah Phase 05.

**Berikutnya:** QA visual dashboard masih perlu dilakukan. Phase 06 dimulai atas persetujuan pemilik project.

## Phase 06 - Transaction Management

**Status:** In Progress.

**Diimplementasikan:** `pages/transactions.html` menjadi halaman transaksi dinamis dengan tabel responsif, pencarian ID/deskripsi/catatan, filter jenis/kategori/akun/rentang tanggal, sorting tanggal/nominal/deskripsi, dan pagination 10 baris. Form tambah/edit memakai modal reusable, label yang terlihat, validasi tanggal/deskripsi/jenis/kategori/akun/nominal, dan catatan opsional. Hapus memerlukan dialog konfirmasi. Operasi memakai `CashflowStore` yang juga digunakan Dashboard: create menghasilkan ID unik, edit mempertahankan ID dan properti record lain, delete menghapus satu record; seluruh operasi menyimpan snapshot baru dan memicu subscription. Nominal disimpan sebagai number, tanggal sebagai `YYYY-MM-DD`, sedangkan ID kategori dan akun merujuk record pada snapshot.

**Struktur data transaksi:** `{ id, date, description, type, categoryId, accountId, amount, notes }`. Nilai `type` adalah `income` atau `expense`; `amount` berupa number lebih besar dari nol; `notes` berupa string opsional. Sumber kategori dan akun memakai snapshot seed yang sudah ada; pengelolaan kategori/akun tetap berada di Phase 07.

**Pemeriksaan:** `node --check` lulus untuk semua JavaScript aplikasi. Uji runtime DOM/UI mock memverifikasi tambah dengan validasi nominal, edit tanpa duplikasi ID, hapus dengan konfirmasi, data Local Storage, notifikasi, serta konsistensi perhitungan dashboard. Uji tambahan memverifikasi pencarian, filter jenis/kategori/akun/tanggal, rentang tanggal terbalik, sorting nominal naik/turun, dan pagination. Smoke test server HTTP lokal lulus pada halaman transaksi dan modul terkait; urutan script dan referensi lokal diperiksa.

**Belum terverifikasi:** alur modal dan tabel pada browser nyata, penyimpanan setelah refresh browser sesungguhnya, interaksi keyboard/focus langsung, console browser, serta tampilan dan overflow aktual di desktop/tablet/mobile. Lingkungan tidak menyediakan browser engine. Karena validasi browser responsif belum selesai, fase tetap In Progress.

**Batas scope:** pengelolaan kategori dan akun menjadi fase tersendiri. Pemilik project kemudian memberi persetujuan Phase 07.

**Berikutnya:** QA browser Phase 06 masih perlu dilakukan. Phase 07 dimulai atas persetujuan pemilik project.

## Phase 07 - Categories & Accounts

**Status:** In Progress.

**Diimplementasikan:** halaman Categories memisahkan pemasukan dan pengeluaran, mendukung tambah/edit/hapus, mencegah nama duplikat per jenis, menampilkan jumlah pemakaian, dan melindungi relasi transaksi. Kategori yang dipakai transaksi tidak dapat dihapus atau diganti jenisnya; perubahan nama mempertahankan ID relasi. Halaman Accounts mendukung tambah/edit, saldo awal, jenis, deskripsi, status aktif/nonaktif, saldo berjalan, dan hitungan transaksi. Akun hanya dapat dihapus bila tidak direlasikan ke transaksi dan saldo awalnya nol. Akun dengan riwayat atau saldo dapat dinonaktifkan tanpa menghapus record; akun nonaktif tidak tersedia untuk transaksi baru, sementara transaksi edit tetap mempertahankan relasi ke akun nonaktif.

**Struktur data:** snapshot dinaikkan ke `version: 2`. Kategori `{ id, name, type }` dengan `type` bernilai `income`/`expense`. Akun `{ id, name, type, initialBalance, status, description }`; `initialBalance` berupa number dan `status` bernilai `active`/`inactive`. Transaksi tetap `{ id, date, description, type, categoryId, accountId, amount, notes }`. Migrasi snapshot versi 1 menambah kategori default PRD yang belum tersedia dan melengkapi metadata akun, tanpa mengganti ID atau menghapus transaksi/kategori kustom. Snapshot versi 2 tidak menambahkan ulang kategori yang sengaja dihapus.

**Pemeriksaan:** `node --check` lulus untuk seluruh JavaScript aplikasi. Uji VM memverifikasi migrasi versi 1, pelestarian transaksi dan kategori kustom, penambahan kategori default, validasi relasi, serta saldo akun. Uji DOM/UI mock memverifikasi tambah/edit/hapus kategori, perlindungan kategori yang digunakan, tambah/edit/hapus akun kosong, nonaktif/aktif akun berelasi, perhitungan saldo, opsi akun nonaktif pada form transaksi, serta persistensi Local Storage. Smoke test server HTTP lokal dan pemeriksaan urutan script/referensi lokal lulus.

**Belum terverifikasi:** visual dan overflow aktual, modal/keyboard pada browser nyata, refresh browser sebenarnya, serta console browser. Lingkungan tidak menyediakan browser engine. Karena QA responsif belum dilakukan, fase tetap In Progress.

**Batas scope:** Phase 08 — Financial Reports dimulai setelah persetujuan eksplisit pemilik project.

**Berikutnya:** QA visual kategori dan akun di desktop/tablet/mobile tetap tertunda. Phase 08 dikerjakan terpisah atas persetujuan pemilik project.

## Phase 08 - Financial Reports

**Status:** In Progress.

**Diimplementasikan:** halaman laporan menyediakan preset harian, mingguan (Senin sampai hari ini), bulanan, tahunan, rentang tanggal kustom, dan filter kategori. Ringkasan pemasukan, pengeluaran, dan net cashflow memakai helper perhitungan yang juga digunakan dashboard. Grafik tren otomatis memakai bucket harian untuk rentang sampai 62 hari, bulanan sampai 730 hari, lalu tahunan untuk rentang yang lebih panjang. Tersedia ringkasan pengeluaran per kategori, tabel detail transaksi sesuai filter, empty state, serta ekspor CSV yang mengikuti hasil filter aktif.

**Pemeriksaan:** `node --check` lulus untuk 16 file JavaScript. Uji kalkulasi terkontrol lulus untuk filter tanggal/kategori, pemasukan, pengeluaran, net cashflow, bucket harian/bulanan/tahunan, empty data, tanggal/kategori tidak valid, kesamaan total dashboard dengan laporan, dan kesamaan jumlah seri grafik dengan total laporan terfilter. Uji runtime DOM mock lulus untuk render ringkasan IDR, data tren/kategori/tabel, rentang kustom, filter kategori, ekspor CSV sesuai filter, perlindungan sel CSV dari formula, rentang tanggal terbalik, dan pembersihan subscription saat navigasi. Pemeriksaan statis memvalidasi 17 referensi aset lokal, route, urutan dependency script, CDN dan breakpoint responsif. Smoke test server HTTP lokal lulus pada enam path (200).

**Belum terverifikasi:** tampilan aktual, overflow, interaksi keyboard, unduhan CSV, rendering Chart.js/CDN, dan console browser belum diperiksa di browser nyata. Lingkungan tidak menyediakan browser engine. Status fase akan tetap In Progress sampai pemeriksaan browser dilakukan.

**Batas scope:** Phase 09 — Settings & Preferences dimulai setelah persetujuan eksplisit pemilik project.

**Berikutnya:** QA browser Phase 08 masih tertunda. Phase 09 dikerjakan terpisah atas persetujuan pemilik project.

## Phase 09 - Settings & Preferences

**Status:** In Progress.

**Diimplementasikan:** Settings menyimpan `{ version, appName, currency, dateFormat, theme, density }` pada key Local Storage terpisah `daily-cashflow.preferences.v1`. Nama aplikasi diterapkan pada judul dokumen, header, dan navigasi; formatter menggunakan preferensi tanggal serta IDR; tema light/dark memakai token semantik dan diterapkan pada komponen lintas halaman; kepadatan tabel nyaman/ringkas berlaku global. Tombol pulihkan data demo meminta konfirmasi, mengganti snapshot finansial melalui `CashflowStore`, dan mempertahankan preferensi. Profil tidak ditambahkan karena tidak tercantum pada PRD. Saldo awal tetap per-akun sesuai model PRD/Phase 07 dan tidak diduplikasi sebagai saldo global di Settings.

**Batas mata uang:** IDR adalah satu-satunya mata uang yang didukung prototipe; kontrolnya dikunci karena dokumen tidak menetapkan mata uang lain atau aturan konversi. Data dan format nominal tetap konsisten sebagai Rupiah.

**Pemeriksaan:** `node --check` lulus untuk 18 file JavaScript. Uji runtime preferensi lulus untuk default IDR/light, penyimpanan/reload, pemulihan dari JSON rusak, validasi nama, format tanggal short/long/ISO, nama aplikasi, tema dan kepadatan global. Uji DOM mock halaman Settings lulus untuk submit, konfirmasi batal/lanjut reset, dan mempertahankan preferensi. Uji integrasi `CashflowStore` memastikan reset demo tersimpan dan key preferensi tetap utuh. Uji formatter/saldo memastikan IDR tetap default dan perubahan saldo awal akun tetap dihitung di dashboard. Uji konfigurasi Chart.js memverifikasi warna token tema gelap pada axis, legend, tooltip, dan chart kategori. Pemeriksaan statis lulus untuk 19 referensi lokal, route, urutan script, token dark mode dan kepadatan tabel; smoke test server HTTP lokal lulus pada sembilan path (200).

**Belum terverifikasi:** kontras dan render visual tema light/dark, overflow responsif, keyboard, pemuatan CDN, dan console browser belum diuji di browser nyata. Lingkungan tidak menyediakan browser engine; Phase 08 juga masih memiliki QA browser tertunda.

**Catatan fase:** pemilik project menyetujui Phase 10. Pengujian integrasi lintas modul dicatat pada bagian Phase 10.

## Phase 10 - Integration Testing & Final QA

**Status:** Blocked.

**Audit dan perbaikan:** ditemukan halaman `income` dan `expenses` masih berupa placeholder walaupun PRD mensyaratkan pengelolaan pemasukan/pengeluaran. Kedua halaman kini memakai modul transaksi dan `CashflowStore` yang sama. Jenis transaksi dikunci sesuai halaman, form tambah/edit tetap memakai validasi serta CRUD bersama, rekap menghormati rentang tanggal dan kategori, dan halaman Pengeluaran menampilkan analisis total per kategori. Tidak dibuat sumber data atau jalur CRUD terpisah.

**Pemeriksaan yang lulus:**

- `node --check` lulus untuk 18 file JavaScript.
- Audit statis memetakan 8 route ke file halaman dengan `data-page` yang cocok; 14 file HTML diperiksa untuk ID duplikat dan 19 referensi lokal yang tersedia. CDN yang diwajibkan ada dan dependency framework terlarang tidak ditemukan.
- Smoke test HTTP lokal via server statis Node lulus untuk 11 path (HTTP 200), termasuk entry point, delapan halaman, CSS, dan modul transaksi.
- Uji VM modul transaksi mencakup halaman pemasukan/pengeluaran, filter tanggal, total periode, analisis kategori pengeluaran, create/edit/delete, jenis halaman yang terkunci, dan penyimpanan pada `CashflowStore`.
- Uji integrasi finansial memastikan total Dashboard dan Laporan cocok, total seri grafik sama dengan laporan, saldo akun/current balance berubah sesuai transaksi, kategori transaksi tervalidasi, serta tema dan kepadatan preferensi diterapkan.
- Uji persistensi VM dalam konteks aplikasi baru memulihkan snapshot transaksi dan preferensi satu kali tanpa duplikasi.
- Audit aksesibilitas/responsif statis menemukan label native, tabel dengan header semantik, dialog native, focus-visible, reduced motion, semantik drawer, dan breakpoint 640/768/1024 px.
- Catatan pengujian Phase 03 dan Phase 06–09 mencakup simulasi route Back/Forward, operasi transaksi serta filter, CRUD kategori/akun, filter/export laporan, dan pengaturan. Pengujian tersebut menggunakan DOM/UI mock, bukan browser nyata.

**Bug ditemukan dan status:**

- **Diperbaiki:** route Pemasukan dan Pengeluaran menampilkan placeholder. Kini keduanya fungsional lewat sumber data dan CRUD transaksi yang sama, dengan ringkasan periode dan analisis kategori pengeluaran.
- **Belum dapat diverifikasi:** browser console/network, render CDN, visual dan overflow desktop/tablet/mobile, keyboard/focus langsung, Back/Forward di browser nyata, dan reload Local Storage di browser nyata. Tidak tersedia executable browser atau tool browser pada lingkungan audit. Pengujian VM dan server HTTP tidak menggantikan pemeriksaan ini.
- **Catatan dokumentasi:** `SOURCE_OF_TRUTH.md` yang dirujuk Implementation Plan belum tersedia. Dokumen pengganti tidak dibuat; `docs/PRD.md` tetap menjadi requirement yang dipakai sesuai prioritas dokumentasi di `AGENTS.md`.

**Acceptance criteria Phase 10:** pemeriksaan source, static route, integrasi data, transaksi CRUD, kalkulasi, persistensi simulasi, local HTTP, dan audit statis lulus. Kriteria visual/responsif/console browser masih tertunda, sehingga fase belum dapat ditandai Completed. Tidak ada bug kritis yang ditemukan pada pengujian yang berhasil dijalankan.

**Berikutnya:** jalankan QA browser nyata pada desktop, tablet, dan mobile, termasuk console, CDN, keyboard/modal, history navigasi, serta persistensi setelah reload. Setelah bukti itu tersedia, evaluasi ulang status Phase 10. Tidak ada fase lanjutan di Implementation Plan; tunggu arahan pemilik untuk roadmap berikutnya.

## Integrasi API Daily Cashflow (instruksi pemilik, 2026-12-26)

**Status:** Blocked untuk runtime browser. Adapter frontend sudah terimplementasi, tetapi API lokal yang berjalan tidak mengirim `Access-Control-Allow-Origin` untuk origin frontend (`http://localhost:8000`), sehingga browser akan memblokir semua request lintas origin. Source backend tidak tersedia di repository ini. Phase 10 tetap Blocked.

**Diimplementasikan:** klien REST terpusat memakai `http://localhost:3000` dari `APP_CONFIG`; startup memuat kategori, akun, seluruh halaman transaksi ber-paginasi, serta preferensi server. Data snake_case API dinormalisasi ke model UI. Operasi CRUD halaman transaksi, kategori, dan akun memakai POST/PATCH/DELETE API; edit memakai endpoint GET detail. Preferensi memakai GET/PATCH. ID yang dibuat API dipakai kembali di UI dan relasi transaksi dipetakan ke ID server. Error koneksi/API ditampilkan tanpa menampilkan perubahan sebagai berhasil. Local Storage tidak menjadi sumber data aktif saat koneksi API sudah terbentuk.

**Batasan:** koleksi menyediakan read/update preferensi, bukan CRUD penuh preferensi. Koleksi tidak menyediakan reset data demo; tombol pemulihan dinonaktifkan. Frontend memerlukan API di `http://localhost:3000`. Backend tidak dibuat atau diubah dalam pekerjaan ini.

**Pemeriksaan:** `node --check` lulus untuk 19 file JavaScript; smoke test HTTP statis lulus pada 13 path. Health check API lokal lulus. Uji API dari Node lulus untuk list/detail dan CRUD kategori, akun, transaksi, pemetaan ID server, relasi foreign key, serta GET/PATCH preferensi; semua record uji sementara dibersihkan. Uji VM `CashflowStore` lulus untuk connect dan siklus create/update/delete melalui bridge API. Pemeriksaan header API menemukan CORS tidak mengizinkan origin frontend. Karena itu CRUD di browser belum dapat diverifikasi dan belum bisa dipakai sampai CORS backend disesuaikan. Tampilan/console browser nyata juga belum diperiksa.

**Files:** dibuat `assets/js/api.js`; diperbarui `index.html`, `config/app-config.js`, `assets/js/app.js`, `assets/js/storage.js`, `assets/js/preferences.js`, `assets/js/transactions.js`, `assets/js/categories.js`, `assets/js/accounts.js`, `assets/js/settings.js`, `pages/settings.html`, dan `README.md`.
