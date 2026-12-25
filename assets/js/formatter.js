"use strict";

(() => {
  const config = window.APP_CONFIG || {};
  const currencyFormatters = new Map();
  const dateFormatters = new Map();
  const monthFormatter = new Intl.DateTimeFormat(config.locale || "id-ID", {
    month: "short",
    year: "2-digit",
  });

  function parseISODate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }

  function getCurrencyFormatter(currency) {
    if (!currencyFormatters.has(currency)) {
      currencyFormatters.set(currency, new Intl.NumberFormat(config.locale || "id-ID", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }));
    }
    return currencyFormatters.get(currency);
  }

  function getDateFormatter(format) {
    if (!dateFormatters.has(format)) {
      const options = format === "long"
        ? { day: "numeric", month: "short", year: "numeric" }
        : { day: "numeric", month: "short" };
      dateFormatters.set(format, new Intl.DateTimeFormat(config.locale || "id-ID", options));
    }
    return dateFormatters.get(format);
  }

  window.CashflowFormat = Object.freeze({
    currency(amount) {
      const numericAmount = Number(amount);
      const currency = window.CashflowPreferences?.getSnapshot().currency || config.currency || "IDR";
      return getCurrencyFormatter(currency).format(Number.isFinite(numericAmount) ? numericAmount : 0);
    },
    date(value) {
      const date = parseISODate(value);
      if (!date) return "—";
      const format = window.CashflowPreferences?.getSnapshot().dateFormat || "short";
      return format === "iso" ? value : getDateFormatter(format).format(date);
    },
    monthShort(value) {
      if (typeof value !== "string" || !/^\d{4}-\d{2}$/.test(value)) return "—";
      const [year, month] = value.split("-").map(Number);
      return monthFormatter.format(new Date(year, month - 1, 1));
    },
  });
})();
