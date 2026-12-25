"use strict";

(() => {
  let activeDashboard = null;

  function currency(value) {
    return window.CashflowFormat.currency(value);
  }

  function setVisible(element, visible) {
    element.hidden = !visible;
  }

  function buildChartCard(title, description, canvasLabel) {
    const wrapper = document.createElement("div");
    wrapper.className = "dashboard-chart-area";
    const canvas = document.createElement("canvas");
    canvas.className = "dashboard-chart-canvas";
    canvas.setAttribute("aria-label", canvasLabel);
    canvas.setAttribute("role", "img");
    wrapper.append(canvas);
    return {
      card: window.CashflowUI.card({ title, description, content: wrapper, className: "dashboard-chart-card" }),
      canvas,
    };
  }

  function renderChartState(slot, title, description, hasData, renderChart, emptyTitle, emptyDescription) {
    slot.querySelectorAll("canvas").forEach((existingCanvas) => window.CashflowCharts.destroy(existingCanvas));
    const { card, canvas } = buildChartCard(title, description, title);
    slot.replaceChildren(card);
    if (!hasData) {
      window.CashflowCharts.destroy(canvas);
      canvas.remove();
      card.querySelector(".ui-card__body").append(window.CashflowUI.emptyState({
        icon: "chart-pie",
        title: emptyTitle,
        description: emptyDescription,
        compact: true,
      }));
      return;
    }

    if (!renderChart(canvas)) {
      canvas.remove();
      const fallback = document.createElement("p");
      fallback.className = "dashboard-chart-fallback";
      fallback.setAttribute("role", "status");
      fallback.textContent = "Grafik belum dapat dimuat. Ringkasan dan daftar transaksi tetap tersedia.";
      card.querySelector(".ui-card__body").append(fallback);
    }
  }

  function transactionDescription(transaction) {
    const wrapper = document.createElement("div");
    wrapper.className = "dashboard-transaction-description";
    const title = document.createElement("span");
    title.className = "dashboard-transaction-title";
    title.textContent = transaction.description;
    const detail = document.createElement("span");
    detail.className = "dashboard-transaction-detail";
    detail.textContent = `${transaction.categoryName} · ${transaction.accountName}`;
    wrapper.append(title, detail);
    return wrapper;
  }

  function renderRecentTransactions(slot, transactions) {
    const rows = transactions.map((transaction) => ({
      ...transaction,
      signedAmount: `${transaction.type === "income" ? "+" : "−"}${currency(transaction.amount)}`,
    }));
    const table = window.CashflowUI.table({
      caption: "Transaksi terbaru",
      emptyMessage: "Belum ada transaksi pada periode yang dipilih.",
      columns: [
        { key: "date", label: "Tanggal", render: (value) => window.CashflowFormat.date(value) },
        { key: "description", label: "Transaksi", render: (_, item) => transactionDescription(item) },
        {
          key: "type",
          label: "Jenis",
          render: (value) => window.CashflowUI.badge({
            label: value === "income" ? "Pemasukan" : "Pengeluaran",
            tone: value === "income" ? "success" : "danger",
          }),
        },
        { key: "signedAmount", label: "Jumlah", align: "right" },
      ],
      rows,
    });
    slot.replaceChildren(window.CashflowUI.card({
      title: "Transaksi terbaru",
      description: "Aktivitas pada periode yang dipilih, diurutkan dari yang terbaru.",
      content: table,
      className: "dashboard-transactions-card",
    }));
  }

  function renderDashboard(root, snapshot, periodId) {
    const result = window.CashflowFinance.calculateDashboard(snapshot, periodId);
    const stats = root.querySelector("[data-dashboard-stats]");
    const content = root.querySelector("[data-dashboard-content]");
    const activity = root.querySelector("[data-dashboard-activity]");
    const warning = root.querySelector("[data-dashboard-warning]");
    const error = root.querySelector("[data-dashboard-error]");
    const loading = root.querySelector("[data-dashboard-loading]");

    const netTone = result.netCashflow > 0 ? "success" : result.netCashflow < 0 ? "danger" : "neutral";
    stats.replaceChildren(
      window.CashflowUI.statCard({
        label: "Current Balance",
        value: currency(result.currentBalance),
        icon: "wallet",
        tone: "info",
        detail: "Saldo awal seluruh akun + arus kas sepanjang waktu",
        className: "dashboard-stat-card--balance",
      }),
      window.CashflowUI.statCard({
        label: "Total Income",
        value: currency(result.totalIncome),
        icon: "trending-up",
        tone: "success",
        detail: result.period.label,
      }),
      window.CashflowUI.statCard({
        label: "Total Expense",
        value: currency(result.totalExpense),
        icon: "trending-down",
        tone: "danger",
        detail: result.period.label,
      }),
      window.CashflowUI.statCard({
        label: "Net Cashflow",
        value: currency(result.netCashflow),
        icon: "arrow-left-right",
        tone: netTone,
        detail: result.period.label,
      }),
    );

    const activityContent = document.createElement("div");
    activityContent.className = "dashboard-activity-copy";
    const activityLabel = document.createElement("p");
    activityLabel.className = "dashboard-activity-label";
    activityLabel.textContent = "Aktivitas keuangan";
    const activityValue = document.createElement("p");
    activityValue.className = "dashboard-activity-value";
    activityValue.textContent = `${result.activityCount} transaksi`;
    const activityDetail = document.createElement("p");
    activityDetail.className = "dashboard-activity-detail";
    activityDetail.textContent = `${result.period.label} · ${window.CashflowFormat.date(result.period.start)} – ${window.CashflowFormat.date(result.period.end)}`;
    activityContent.append(activityLabel, activityValue, activityDetail);
    activity.replaceChildren(window.CashflowUI.card({
      content: activityContent,
      className: "dashboard-activity-card",
    }));

    const cashflowSlot = root.querySelector("[data-dashboard-cashflow-chart]");
    const categorySlot = root.querySelector("[data-dashboard-category-chart]");
    renderChartState(
      cashflowSlot,
      "Pemasukan & pengeluaran",
      `Pergerakan arus kas · ${result.period.label}`,
      result.hasPeriodTransactions,
      (canvas) => window.CashflowCharts.renderCashflow(canvas, result.chart, result.period.label),
      "Belum ada aktivitas pada periode ini",
      "Grafik akan terisi setelah ada transaksi pada periode yang dipilih.",
    );
    renderChartState(
      categorySlot,
      "Pengeluaran per kategori",
      `Distribusi pengeluaran · ${result.period.label}`,
      result.expenseCategories.length > 0,
      (canvas) => window.CashflowCharts.renderExpenseCategories(canvas, result.expenseCategories, result.period.label),
      "Belum ada pengeluaran pada periode ini",
      "Distribusi kategori akan muncul setelah ada transaksi pengeluaran pada periode yang dipilih.",
    );
    renderRecentTransactions(root.querySelector("[data-dashboard-recent]"), result.recentTransactions);

    const storageStatus = window.CashflowStore.getStatus();
    warning.textContent = storageStatus.warning;
    setVisible(warning, Boolean(storageStatus.warning));
    setVisible(error, false);
    setVisible(loading, false);
    setVisible(content, true);
    window.CashflowUI.refreshIcons();
  }

  async function activateDashboard(event) {
    const root = event.detail.outlet.querySelector("[data-dashboard]");
    if (!root) return;
    const state = { root, unsubscribe: null, periodId: "30d" };
    activeDashboard = state;

    const filter = window.CashflowUI.filter({
      id: "dashboard-period",
      label: "Periode laporan",
      value: state.periodId,
      options: window.CashflowFinance.periodOptions,
      onChange(event) {
        state.periodId = event.currentTarget.value;
        try {
          renderDashboard(root, window.CashflowStore.getSnapshot(), state.periodId);
        } catch (error) {
          showDashboardError(root, error);
        }
      },
    });
    root.querySelector("[data-dashboard-filter]").append(filter);

    try {
      const snapshot = window.CashflowStore.initialize();
      state.unsubscribe = window.CashflowStore.subscribe((nextSnapshot) => {
        if (activeDashboard !== state) return;
        try {
          renderDashboard(root, nextSnapshot, state.periodId);
        } catch (error) {
          showDashboardError(root, error);
        }
      });
      renderDashboard(root, snapshot, state.periodId);
    } catch (error) {
      showDashboardError(root, error);
    }
  }

  function showDashboardError(root, error) {
    console.error("Dashboard gagal menampilkan ringkasan:", error);
    const message = root.querySelector("[data-dashboard-error]");
    message.textContent = "Ringkasan keuangan tidak dapat dimuat. Muat ulang halaman atau periksa data lokal.";
    setVisible(message, true);
    setVisible(root.querySelector("[data-dashboard-loading]"), false);
    setVisible(root.querySelector("[data-dashboard-content]"), false);
  }

  function deactivateDashboard(event) {
    if (activeDashboard?.root.getAttribute("data-page") !== event.detail.id) return;
    activeDashboard.unsubscribe?.();
    activeDashboard.root.querySelectorAll("canvas").forEach((canvas) => window.CashflowCharts.destroy(canvas));
    activeDashboard = null;
  }

  window.addEventListener("cashflow:page-loaded", (event) => {
    if (event.detail.id === "dashboard") void activateDashboard(event);
  });
  window.addEventListener("cashflow:page-unloaded", deactivateDashboard);
})();
