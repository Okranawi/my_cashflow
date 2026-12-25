"use strict";

(() => {
  const periodChoices = [
    { value: "daily", label: "Harian" },
    { value: "weekly", label: "Mingguan" },
    { value: "monthly", label: "Bulanan" },
    { value: "yearly", label: "Tahunan" },
    { value: "custom", label: "Rentang kustom" },
  ];
  const percentFormatter = new Intl.NumberFormat("id-ID", { style: "percent", maximumFractionDigits: 1 });
  let activeReport = null;

  function localISODate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function getPresetRange(periodId, referenceDate = new Date()) {
    const end = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
    let start = new Date(end);
    if (periodId === "weekly") {
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    } else if (periodId === "monthly") {
      start = new Date(end.getFullYear(), end.getMonth(), 1);
    } else if (periodId === "yearly") {
      start = new Date(end.getFullYear(), 0, 1);
    }
    return { startDate: localISODate(start), endDate: localISODate(end) };
  }

  function destroyCharts(root) {
    root.querySelectorAll("canvas").forEach((canvas) => window.CashflowCharts?.destroy(canvas));
  }

  function setError(root, message) {
    const error = root.querySelector("[data-report-error]");
    error.textContent = message;
    error.hidden = !message;
    const exportButton = root.querySelector("[data-report-export] button");
    if (exportButton) exportButton.disabled = true;
    if (message) {
      destroyCharts(root);
      root.querySelector("[data-report-content]").hidden = true;
    }
  }

  function syncCategoryOptions(select, categories, selectedId) {
    const validSelection = selectedId === "all" || categories.some((category) => category.id === selectedId);
    const nextSelection = validSelection ? selectedId : "all";
    select.replaceChildren();
    const choices = [
      { value: "all", label: "Semua kategori" },
      ...categories
        .slice()
        .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name, "id"))
        .map((category) => ({
          value: category.id,
          label: `${category.type === "income" ? "Pemasukan" : "Pengeluaran"} · ${category.name}`,
        })),
    ];
    for (const choice of choices) {
      const option = document.createElement("option");
      option.value = choice.value;
      option.textContent = choice.label;
      option.selected = choice.value === nextSelection;
      select.append(option);
    }
    return nextSelection;
  }

  function buildTrendCard(slot, result) {
    const area = document.createElement("div");
    area.className = "reports-chart-area";
    const card = window.CashflowUI.card({
      title: "Tren pemasukan dan pengeluaran",
      description: `${window.CashflowFormat.date(result.period.start)} – ${window.CashflowFormat.date(result.period.end)} · Ringkasan ${result.chart.bucketType === "day" ? "harian" : result.chart.bucketType === "month" ? "bulanan" : "tahunan"}`,
      content: area,
      className: "reports-chart-card",
    });
    slot.replaceChildren(card);

    if (!result.hasTransactions) {
      area.append(window.CashflowUI.emptyState({
        icon: "chart-no-axes-combined",
        title: "Belum ada transaksi pada periode ini",
        description: "Grafik akan terisi saat transaksi yang sesuai filter tersedia.",
        compact: true,
      }));
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.className = "reports-chart-canvas";
    area.append(canvas);
    const periodLabel = `${window.CashflowFormat.date(result.period.start)} sampai ${window.CashflowFormat.date(result.period.end)}`;
    if (!window.CashflowCharts?.renderCashflow(canvas, result.chart, periodLabel)) {
      canvas.remove();
      const fallback = document.createElement("p");
      fallback.className = "dashboard-chart-fallback";
      fallback.setAttribute("role", "status");
      fallback.textContent = "Grafik belum dapat dimuat. Ringkasan dan detail transaksi tetap tersedia.";
      area.append(fallback);
    }
  }

  function renderCategorySummary(slot, categories) {
    const table = window.CashflowUI.table({
      caption: "Pengeluaran berdasarkan kategori",
      emptyMessage: "Belum ada transaksi pengeluaran untuk kombinasi filter ini.",
      columns: [
        { key: "label", label: "Kategori" },
        { key: "count", label: "Transaksi", align: "right" },
        { key: "amount", label: "Total pengeluaran", align: "right", render: (value) => window.CashflowFormat.currency(value) },
        { key: "percentage", label: "Porsi", align: "right", render: (value) => percentFormatter.format(value) },
      ],
      rows: categories,
    });
    slot.replaceChildren(window.CashflowUI.card({
      title: "Pengeluaran per kategori",
      description: "Kategori diurutkan dari nominal pengeluaran terbesar.",
      content: table,
      className: "reports-table-card",
    }));
  }

  function renderTransactionTable(slot, transactions) {
    const table = window.CashflowUI.table({
      caption: "Detail transaksi dalam laporan",
      emptyMessage: "Tidak ada transaksi pada periode dan kategori yang dipilih.",
      columns: [
        { key: "date", label: "Tanggal", render: (value) => window.CashflowFormat.date(value) },
        { key: "description", label: "Transaksi" },
        {
          key: "type",
          label: "Jenis",
          render: (value) => window.CashflowUI.badge({
            label: value === "income" ? "Pemasukan" : "Pengeluaran",
            tone: value === "income" ? "success" : "danger",
          }),
        },
        { key: "categoryName", label: "Kategori" },
        { key: "accountName", label: "Akun" },
        { key: "amount", label: "Nominal (IDR)", align: "right", render: (value) => window.CashflowFormat.currency(value) },
      ],
      rows: transactions,
    });
    slot.replaceChildren(window.CashflowUI.card({
      title: "Detail transaksi",
      description: "Daftar transaksi sesuai filter, dari tanggal terbaru ke terlama.",
      content: table,
      className: "reports-table-card",
    }));
  }

  function renderReport(root, state, snapshot) {
    state.categoryId = syncCategoryOptions(
      root.querySelector("[data-report-category]"),
      snapshot.categories || [],
      state.categoryId,
    );
    const result = window.CashflowFinance.calculateReport(snapshot, {
      startDate: state.startDate,
      endDate: state.endDate,
      categoryId: state.categoryId,
    });
    state.result = result;
    setError(root, "");
    destroyCharts(root);

    const netTone = result.netCashflow > 0 ? "success" : result.netCashflow < 0 ? "danger" : "neutral";
    root.querySelector("[data-report-stats]").replaceChildren(
      window.CashflowUI.statCard({
        label: "Total pemasukan",
        value: window.CashflowFormat.currency(result.totalIncome),
        icon: "trending-up",
        tone: "success",
        detail: "Berdasarkan transaksi dalam periode",
      }),
      window.CashflowUI.statCard({
        label: "Total pengeluaran",
        value: window.CashflowFormat.currency(result.totalExpense),
        icon: "trending-down",
        tone: "danger",
        detail: "Berdasarkan transaksi dalam periode",
      }),
      window.CashflowUI.statCard({
        label: "Net cashflow",
        value: window.CashflowFormat.currency(result.netCashflow),
        icon: "arrow-left-right",
        tone: netTone,
        detail: "Pemasukan dikurangi pengeluaran",
      }),
    );
    root.querySelector("[data-report-count]").textContent = `${result.transactionCount} transaksi · ${window.CashflowFormat.date(result.period.start)} – ${window.CashflowFormat.date(result.period.end)}`;
    buildTrendCard(root.querySelector("[data-report-trend]"), result);
    renderCategorySummary(root.querySelector("[data-report-categories]"), result.expenseCategories);
    renderTransactionTable(root.querySelector("[data-report-transactions]"), result.transactions);
    root.querySelector("[data-report-export]").querySelector("button").disabled = !result.hasTransactions;

    const warning = window.CashflowStore.getStatus().warning;
    const warningSlot = root.querySelector("[data-report-warning]");
    warningSlot.textContent = warning || "";
    warningSlot.hidden = !warning;
    root.querySelector("[data-report-content]").hidden = false;
    window.CashflowUI.refreshIcons();
    return result;
  }

  function csvCell(value) {
    let text = String(value ?? "");
    if (/^\s*[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  }

  function buildCsv(result) {
    const rows = [["Tanggal", "Deskripsi", "Jenis", "Kategori", "Akun", "Nominal (IDR)", "Catatan"]];
    for (const transaction of result.transactions) {
      rows.push([
        transaction.date,
        transaction.description,
        transaction.type === "income" ? "Pemasukan" : "Pengeluaran",
        transaction.categoryName,
        transaction.accountName,
        transaction.amount,
        transaction.notes || "",
      ]);
    }
    return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
  }

  function exportCsv(state) {
    if (!state.result?.hasTransactions) return;
    try {
      const blob = new Blob([buildCsv(state.result)], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `laporan-cashflow-${state.startDate}_${state.endDate}.csv`;
      anchor.hidden = true;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      window.CashflowUI.toast({ message: "Laporan CSV berhasil disiapkan.", tone: "success" });
    } catch (error) {
      console.error("Ekspor laporan CSV gagal:", error);
      window.CashflowUI.toast({ message: "Laporan tidak dapat diekspor. Coba lagi.", tone: "danger" });
    }
  }

  function activateReport(event) {
    const root = event.detail.outlet.querySelector("[data-reports]");
    if (!root) return;

    const now = new Date();
    const defaultRange = getPresetRange("monthly", now);
    const state = {
      root,
      periodId: "monthly",
      categoryId: "all",
      ...defaultRange,
      result: null,
      unsubscribe: null,
    };
    activeReport = state;

    const filterForm = root.querySelector("[data-report-filters]");
    const filterFields = root.querySelector("[data-report-filter-fields]");
    const periodField = window.CashflowUI.filter({
      id: "report-period",
      name: "period",
      label: "Periode laporan",
      value: state.periodId,
      options: periodChoices,
    });
    const customRange = document.createElement("div");
    customRange.className = "reports-custom-range";
    customRange.hidden = true;
    const startField = window.CashflowUI.input({ id: "report-start", name: "startDate", type: "date", label: "Dari tanggal", value: state.startDate });
    const endField = window.CashflowUI.input({ id: "report-end", name: "endDate", type: "date", label: "Sampai tanggal", value: state.endDate });
    const startInput = startField.querySelector("input");
    const endInput = endField.querySelector("input");
    startInput.setAttribute("data-report-start", "");
    endInput.setAttribute("data-report-end", "");
    customRange.append(startField, endField);

    const categoryOptions = [
      { value: "all", label: "Semua kategori" },
      ...window.CashflowStore.getSnapshot().categories
        .slice()
        .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name, "id"))
        .map((category) => ({
          value: category.id,
          label: `${category.type === "income" ? "Pemasukan" : "Pengeluaran"} · ${category.name}`,
        })),
    ];
    const categoryField = window.CashflowUI.filter({
      id: "report-category",
      name: "categoryId",
      label: "Kategori",
      value: state.categoryId,
      options: categoryOptions,
    });
    const periodControl = periodField.querySelector("select");
    const categoryControl = categoryField.querySelector("select");
    periodControl.setAttribute("data-report-period", "");
    categoryControl.setAttribute("data-report-category", "");
    syncCategoryOptions(categoryControl, window.CashflowStore.getSnapshot().categories, state.categoryId);
    filterFields.append(periodField, customRange, categoryField);

    const applyButton = window.CashflowUI.button({ label: "Terapkan filter", icon: "sliders-horizontal", variant: "primary", type: "submit" });
    root.querySelector("[data-report-filter-actions]").append(applyButton);
    const exportButton = window.CashflowUI.button({
      label: "Ekspor CSV",
      icon: "download",
      variant: "secondary",
      disabled: true,
      className: "reports-export-button",
      onClick: () => exportCsv(state),
    });
    exportButton.setAttribute("data-report-export-button", "");
    root.querySelector("[data-report-export]").append(exportButton);

    periodControl.addEventListener("change", () => {
      state.periodId = periodControl.value;
      const isCustom = state.periodId === "custom";
      customRange.hidden = !isCustom;
      if (!isCustom) {
        const range = getPresetRange(state.periodId);
        startInput.value = range.startDate;
        endInput.value = range.endDate;
      }
    });

    filterForm.addEventListener("submit", (submitEvent) => {
      submitEvent.preventDefault();
      state.periodId = periodControl.value;
      state.categoryId = categoryControl.value;
      if (state.periodId === "custom") {
        state.startDate = startInput.value;
        state.endDate = endInput.value;
      } else {
        Object.assign(state, getPresetRange(state.periodId));
        startInput.value = state.startDate;
        endInput.value = state.endDate;
      }
      try {
        renderReport(root, state, window.CashflowStore.getSnapshot());
      } catch (error) {
        state.result = null;
        setError(root, error.message || "Laporan tidak dapat dimuat. Periksa filter dan coba lagi.");
      }
    });

    try {
      const snapshot = window.CashflowStore.initialize();
      state.unsubscribe = window.CashflowStore.subscribe((nextSnapshot) => {
        if (activeReport !== state) return;
        try {
          renderReport(root, state, nextSnapshot);
        } catch (error) {
          state.result = null;
          setError(root, error.message || "Laporan tidak dapat diperbarui.");
        }
      });
      renderReport(root, state, snapshot);
    } catch (error) {
      setError(root, "Data laporan tidak dapat dimuat dari penyimpanan lokal. Muat ulang halaman untuk mencoba kembali.");
      console.error("Laporan gagal dimuat:", error);
    }
  }

  function deactivateReport(event) {
    if (activeReport?.root.getAttribute("data-page") !== event.detail.id) return;
    activeReport.unsubscribe?.();
    destroyCharts(activeReport.root);
    activeReport = null;
  }

  window.addEventListener("cashflow:page-loaded", (event) => {
    if (event.detail.id === "reports") activateReport(event);
  });
  window.addEventListener("cashflow:page-unloaded", deactivateReport);
})();
