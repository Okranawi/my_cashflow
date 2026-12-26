"use strict";

(() => {
  const storageKey = "daily-cashflow.preferences.v1";
  const allowedDateFormats = new Set(["short", "long", "iso"]);
  const allowedThemes = new Set(["light", "dark"]);
  const allowedDensities = new Set(["comfortable", "compact"]);
  const defaults = Object.freeze({
    appName: window.APP_CONFIG?.name || "Daily Cashflow Management",
    currency: "IDR",
    dateFormat: "short",
    theme: "light",
    density: "comfortable",
  });
  const subscribers = new Set();
  let preferences = null;
  let storageAvailable = true;
  let warning = "";
  let storageListenerBound = false;
  let apiConnected = false;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalize(value) {
    if (!value || typeof value !== "object") return null;
    if (typeof value.appName !== "string") return null;
    const appName = value.appName.trim();
    if (appName.length < 2 || appName.length > 48) return null;
    if (value.currency !== "IDR" || !allowedDateFormats.has(value.dateFormat)
      || !allowedThemes.has(value.theme) || !allowedDensities.has(value.density)) return null;
    return { appName, currency: value.currency, dateFormat: value.dateFormat, theme: value.theme, density: value.density };
  }

  function apply() {
    const current = preferences || defaults;
    const root = document.documentElement;
    root.dataset.theme = current.theme;
    root.dataset.density = current.density;
    root.style.colorScheme = current.theme;
    for (const element of document.querySelectorAll("[data-app-name]")) element.textContent = current.appName;
    const pageTitle = document.getElementById("page-title")?.textContent?.trim();
    document.title = pageTitle && pageTitle !== "Workspace"
      ? `${pageTitle} · ${current.appName}`
      : current.appName;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", current.theme === "dark" ? "#020617" : "#f8fafc");
  }

  function getSnapshot() {
    if (!preferences) initialize();
    return clone(preferences);
  }

  function getStatus() {
    return { storageAvailable, warning };
  }

  function notify() {
    const current = getSnapshot();
    subscribers.forEach((callback) => callback(clone(current), getStatus()));
  }

  function persist() {
    if (apiConnected) {
      storageAvailable = true;
      warning = "";
      return;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, ...preferences }));
      storageAvailable = true;
      warning = "";
    } catch {
      storageAvailable = false;
      warning = "Penyimpanan preferensi browser tidak tersedia. Perubahan hanya berlaku sementara di tab ini.";
    }
  }

  function bindStorageEvents() {
    if (storageListenerBound) return;
    storageListenerBound = true;
    window.addEventListener("storage", (event) => {
      if (event.key !== storageKey && event.key !== null) return;
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw === null) {
          preferences = { ...defaults };
          warning = "";
        } else {
          const parsed = JSON.parse(raw);
          const normalized = parsed?.version === 1 ? normalize(parsed) : null;
          if (!normalized) throw new TypeError("Preferensi tidak valid.");
          preferences = normalized;
          warning = "";
        }
        storageAvailable = true;
        apply();
      } catch {
        warning = "Preferensi dari tab lain tidak valid. Pengaturan terakhir tetap digunakan.";
      }
      notify();
    });
  }

  function initialize() {
    if (preferences) return getSnapshot();
    bindStorageEvents();
    let recoveryWarning = "";
    let raw = null;
    try {
      raw = window.localStorage.getItem(storageKey);
    } catch {
      storageAvailable = false;
      recoveryWarning = "Preferensi browser tidak dapat dibaca. Pengaturan default digunakan sementara.";
    }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const normalized = parsed?.version === 1 ? normalize(parsed) : null;
        if (normalized) preferences = normalized;
        else recoveryWarning = "Preferensi lokal tidak valid. Pengaturan default digunakan.";
      } catch {
        recoveryWarning = "Preferensi lokal rusak. Pengaturan default digunakan.";
      }
    }
    if (!preferences) {
      preferences = { ...defaults };
      if (storageAvailable) persist();
    }
    if (recoveryWarning) warning = recoveryWarning;
    apply();
    return getSnapshot();
  }

  async function connect() {
    const remote = await window.CashflowAPI.loadPreferences();
    const normalized = normalize({
      appName: remote.app_name ?? remote.appName,
      currency: remote.currency,
      dateFormat: remote.date_format ?? remote.dateFormat,
      theme: remote.theme,
      density: remote.density,
    });
    if (!normalized) throw new Error("Preferensi dari API tidak valid.");
    preferences = normalized;
    apiConnected = true;
    storageAvailable = true;
    warning = "";
    persist();
    apply();
    notify();
    return getSnapshot();
  }

  async function save(nextValues) {
    if (!preferences) initialize();
    const nextPreferences = normalize({ ...preferences, ...nextValues });
    if (!nextPreferences) throw new TypeError("Periksa nama aplikasi dan nilai preferensi sebelum menyimpan.");
    await window.CashflowAPI.savePreferences(nextPreferences);
    preferences = nextPreferences;
    persist();
    apply();
    notify();
    return getSnapshot();
  }

  function subscribe(callback) {
    if (typeof callback !== "function") throw new TypeError("Subscriber preferensi harus berupa fungsi.");
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  }

  window.CashflowPreferences = Object.freeze({ initialize, connect, getSnapshot, getStatus, save, subscribe, apply, getStorageKey: () => storageKey });
})();
