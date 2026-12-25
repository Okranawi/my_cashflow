# Daily Cashflow Management

Prototype frontend untuk pengelolaan arus kas harian.

## Teknologi

- HTML5 dan CSS
- Tailwind CSS 4 Play CDN
- Vanilla JavaScript ES6+
- Lucide Icons CDN
- Chart.js CDN untuk grafik dashboard dan laporan
- Local Storage untuk data prototype, akun, dan preferensi aplikasi

## Menjalankan aplikasi

Aplikasi menggunakan CDN, sehingga koneksi internet diperlukan untuk memuat Tailwind, Lucide, dan Chart.js. Jalankan dari web server statis lokal (jangan membuka `index.html` dengan `file://`). Contoh dengan Python:

```powershell
python -m http.server 8000
```

Kemudian buka `http://localhost:8000` di browser.

## Struktur saat ini

```text
index.html
assets/
  css/custom.css
  js/app.js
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

**Batasan saat ini:** pemeriksaan visual, keyboard, console, dan pemuatan CDN di browser nyata belum dapat dilakukan di lingkungan audit. Prototipe hanya mendukung IDR tanpa konversi mata uang; data disimpan di Local Storage untuk keperluan prototype, bukan sebagai penyimpanan finansial produksi.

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
