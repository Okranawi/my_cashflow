# Daily Cashflow Management

Prototype frontend untuk pengelolaan arus kas harian.

## Teknologi

- HTML5 dan CSS
- Tailwind CSS 4 Play CDN
- Vanilla JavaScript ES6+
- Lucide Icons CDN
- Chart.js CDN untuk grafik dashboard dan laporan
- REST API dari koleksi Postman untuk kategori, akun, transaksi, dan preferensi
- Local Storage hanya sebagai cache kompatibilitas; server API menjadi sumber data aktif

## Menjalankan aplikasi

Aplikasi menggunakan CDN, sehingga koneksi internet diperlukan untuk memuat Tailwind, Lucide, dan Chart.js. API Daily Cashflow harus berjalan di `http://localhost:3000` (konfigurasi pada `config/app-config.js`). Jalankan frontend melalui web server statis lokal (jangan membuka `index.html` dengan `file://`). Contoh dengan Python:

```powershell
python -m http.server 8000
```

Kemudian buka `http://localhost:8000` di browser. Aplikasi memuat data server saat dibuka dan menampilkan pesan jika API tidak dapat dijangkau. API harus mengizinkan origin frontend melalui CORS. Endpoint API dan contoh payload ada di [koleksi Postman](docs/Daily-Cashflow-API.postman_collection.json).

## Struktur saat ini

```text
index.html
assets/
  css/custom.css
  js/app.js
  js/api.js
  js/accounts.js
  js/charts.js
  js/categories.js
  js/components.js
  js/dashboard.js
  js/finance.js
  js/formatter.js
  js/preferences.js
  js/reports.js
  js/router.js
  js/settings.js
  js/storage.js
  js/transactions.js
  js/ui-components.js
  images/
config/app-config.js
config/menu-config.js
components/
  sidebar.html
  header.html
  footer.html
  modal.html
  notification.html
pages/
  dashboard.html
  transactions.html
  income.html
  expenses.html
  categories.html
  accounts.html
  reports.html
  settings.html
data/dummy-data.js
docs/
```

Phase 10 — Integration Testing & Final QA terblokir pada pemeriksaan browser nyata. Halaman Pemasukan dan Pengeluaran memakai modul transaksi serta sumber data yang sama, dengan rekap berdasarkan tanggal dan analisis kategori pengeluaran. Hasil uji dan pekerjaan QA yang masih tertunda ada di [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) dan [laporan final QA](docs/FINAL_QA_REPORT.md).

**Batasan saat ini:** API lokal yang diperiksa belum mengirim header CORS `Access-Control-Allow-Origin` untuk origin frontend lokal, sehingga browser memblokir akses meski endpoint merespons dari command line. Konfigurasi CORS perlu diperbaiki di server API sebelum aplikasi dapat digunakan melalui browser; source backend tidak ada di repository ini. Pemeriksaan visual, keyboard, console, dan pemuatan CDN di browser nyata juga belum dilakukan. Prototipe hanya mendukung IDR tanpa konversi mata uang. Koleksi API tidak menyediakan operasi reset demo sehingga tombol tersebut dinonaktifkan.

## Menggunakan komponen UI

Semua factory mengembalikan elemen DOM native. Panggil dari modul halaman setelah aplikasi siap:

```js
const saveButton = CashflowUI.button({
  label: "Simpan",
  variant: "primary",
  onClick: handleSave,
});
document.querySelector("#form-actions").append(saveButton);

CashflowUI.toast({ message: "Perubahan tersimpan", tone: "success" });
```

Gunakan label yang terlihat pada `input`/`select`; tambahkan `error` untuk state validasi. `modal()` mengembalikan kontrol `{ element, open, close }`, sedangkan `confirm()` mengembalikan `Promise<boolean>`. Gunakan `refreshIcons()` setelah menambahkan elemen yang berisi ikon Lucide.
