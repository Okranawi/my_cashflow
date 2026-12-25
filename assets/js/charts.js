"use strict";

(() => {
  const instances = new WeakMap();
  const categoryPalette = ["#6366f1", "#10b981", "#f59e0b", "#3b82f6", "#f43f5e", "#8b5cf6", "#14b8a6", "#64748b"];

  function readToken(name, fallback) {
    const value = window.getComputedStyle?.(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function currency(value) {
    return window.CashflowFormat?.currency(value) || String(value);
  }

  function chartTextColor() {
    return readToken("--color-chart-text", readToken("--color-neutral-600", "#475569"));
  }

  function chartGridColor() {
    return readToken("--color-chart-grid", "#f1f5f9");
  }

  function tooltipTheme() {
    return {
      backgroundColor: readToken("--color-surface", "#ffffff"),
      titleColor: chartTextColor(),
      bodyColor: chartTextColor(),
      borderColor: readToken("--color-border", "#e2e8f0"),
      borderWidth: 1,
    };
  }

  function destroy(canvas) {
    const chart = canvas && instances.get(canvas);
    if (!chart) return;
    chart.destroy();
    instances.delete(canvas);
  }

  function renderCashflow(canvas, series, periodLabel) {
    if (!canvas || !window.Chart) return false;
    try {
      destroy(canvas);
      const chart = new window.Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: series.labels,
          datasets: [
            {
              label: "Pemasukan",
              data: series.income,
              backgroundColor: readToken("--color-success-500", "#10b981"),
              borderRadius: 4,
              maxBarThickness: 28,
            },
            {
              label: "Pengeluaran",
              data: series.expense,
              backgroundColor: readToken("--color-danger-500", "#f43f5e"),
              borderRadius: 4,
              maxBarThickness: 28,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top", align: "end", labels: { color: chartTextColor(), usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 16 } },
            tooltip: { ...tooltipTheme(), callbacks: { label: (context) => `${context.dataset.label}: ${currency(context.parsed.y)}` } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: chartTextColor(), maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
            y: {
              beginAtZero: true,
              grid: { color: chartGridColor() },
              ticks: {
                color: chartTextColor(),
                callback(value) {
                  return new Intl.NumberFormat(window.APP_CONFIG?.locale || "id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(value);
                },
              },
            },
          },
        },
      });
      instances.set(canvas, chart);
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `Grafik pemasukan dan pengeluaran: ${periodLabel}.`);
      return true;
    } catch (error) {
      console.error("Grafik cashflow tidak dapat ditampilkan:", error);
      return false;
    }
  }

  function renderExpenseCategories(canvas, categories, periodLabel) {
    if (!canvas || !window.Chart || !categories.length) return false;
    try {
      destroy(canvas);
      const chart = new window.Chart(canvas.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: categories.map((item) => item.label),
          datasets: [{
            data: categories.map((item) => item.amount),
            backgroundColor: categories.map((_, index) => categoryPalette[index % categoryPalette.length]),
            borderColor: readToken("--color-surface", "#ffffff"),
            borderWidth: 3,
            hoverOffset: 4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: { position: "bottom", labels: { color: chartTextColor(), usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 14 } },
            tooltip: { ...tooltipTheme(), callbacks: { label: (context) => `${context.label}: ${currency(context.parsed)}` } },
          },
        },
      });
      instances.set(canvas, chart);
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `Distribusi pengeluaran berdasarkan kategori: ${periodLabel}.`);
      return true;
    } catch (error) {
      console.error("Grafik kategori pengeluaran tidak dapat ditampilkan:", error);
      return false;
    }
  }

  window.CashflowCharts = Object.freeze({ renderCashflow, renderExpenseCategories, destroy });
})();
