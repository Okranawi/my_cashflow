"use strict";

window.APP_MENU = Object.freeze([
  Object.freeze({ id: "dashboard", label: "Dashboard", title: "Dashboard", section: "WORKSPACE", icon: "layout-dashboard", path: "pages/dashboard.html" }),
  Object.freeze({ id: "transactions", label: "Transaksi", title: "Transaksi", section: "WORKSPACE", icon: "arrow-left-right", path: "pages/transactions.html" }),
  Object.freeze({ id: "income", label: "Pemasukan", title: "Pemasukan", section: "WORKSPACE", icon: "trending-up", path: "pages/income.html" }),
  Object.freeze({ id: "expenses", label: "Pengeluaran", title: "Pengeluaran", section: "WORKSPACE", icon: "trending-down", path: "pages/expenses.html" }),
  Object.freeze({ id: "categories", label: "Kategori", title: "Kategori", section: "PENGELOLAAN", icon: "tags", path: "pages/categories.html" }),
  Object.freeze({ id: "accounts", label: "Akun", title: "Akun", section: "PENGELOLAAN", icon: "landmark", path: "pages/accounts.html" }),
  Object.freeze({ id: "reports", label: "Laporan", title: "Laporan", section: "PENGELOLAAN", icon: "chart-no-axes-combined", path: "pages/reports.html" }),
  Object.freeze({ id: "settings", label: "Pengaturan", title: "Pengaturan", section: "PENGELOLAAN", icon: "settings-2", path: "pages/settings.html" }),
]);
