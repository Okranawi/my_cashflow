"use strict";

(() => {
  const storageKey = window.APP_CONFIG?.storageKey || "daily-cashflow.data.v1";
  let snapshot = null;
  let storageAvailable = true;
  let warning = "";
  let storageListenerBound = false;
  let apiConnected = false;
  const subscribers = new Set();

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function hasUniqueIds(records) {
    const ids = new Set();
    return records.every((record) => {
      if (!record || typeof record.id !== "string" || !record.id || ids.has(record.id)) return false;
      ids.add(record.id);
      return true;
    });
  }

  function isValidSnapshot(value) {
    if (!value || ![1, 2].includes(value.version) || !Array.isArray(value.categories) || !Array.isArray(value.accounts) || !Array.isArray(value.transactions)) return false;
    if (!hasUniqueIds(value.categories) || !hasUniqueIds(value.accounts) || !hasUniqueIds(value.transactions)) return false;
    if (!value.categories.every((item) => typeof item.name === "string" && item.name.trim() && (item.type === "income" || item.type === "expense"))) return false;
    if (!value.accounts.every((item) => typeof item.name === "string" && item.name.trim() && typeof item.type === "string" && item.type.trim())) return false;

    const categoryMap = new Map(value.categories.map((item) => [item.id, item]));
    const accountIds = new Set(value.accounts.map((item) => item.id));
    if (!value.accounts.every((item) => Number.isFinite(item.initialBalance)
      && (item.status == null || item.status === "active" || item.status === "inactive")
      && (item.description == null || typeof item.description === "string"))) return false;

    return value.transactions.every((item) => {
      const category = categoryMap.get(item.categoryId);
      return isValidDate(item.date)
        && typeof item.description === "string"
        && (item.type === "income" || item.type === "expense")
        && category?.type === item.type
        && accountIds.has(item.accountId)
        && Number.isFinite(item.amount)
        && item.amount > 0;
    });
  }

  function migrateSnapshot(value) {
    if (value.version === 2) return value;
    const migrated = {
      ...value,
      version: 2,
      accounts: value.accounts.map((account) => ({
        ...account,
        description: typeof account.description === "string" ? account.description : "",
        status: account.status === "inactive" ? "inactive" : "active",
      })),
      categories: value.categories.slice(),
    };
    const categoriesByTypeAndName = new Set(migrated.categories.map((item) => `${item.type}:${item.name.trim().toLocaleLowerCase("id-ID")}`));
    const categoryIds = new Set(migrated.categories.map((item) => item.id));
    for (const defaultCategory of window.CASHFLOW_SEED.build().categories) {
      const key = `${defaultCategory.type}:${defaultCategory.name.toLocaleLowerCase("id-ID")}`;
      if (categoriesByTypeAndName.has(key)) continue;
      let id = defaultCategory.id;
      let suffix = 1;
      while (categoryIds.has(id)) id = `${defaultCategory.id}-DEFAULT-${suffix++}`;
      migrated.categories.push({ ...defaultCategory, id });
      categoriesByTypeAndName.add(key);
      categoryIds.add(id);
    }
    return migrated;
  }

  function notifySubscribers() {
    const data = getSnapshot();
    subscribers.forEach((callback) => callback(clone(data), getStatus()));
  }

  function bindStorageEvents() {
    if (storageListenerBound) return;
    storageListenerBound = true;
    window.addEventListener("storage", (event) => {
      if (apiConnected) return;
      if (event.key !== storageKey && event.key !== null) return;
      try {
        const stored = window.localStorage.getItem(storageKey);
        const parsed = stored ? JSON.parse(stored) : null;
        if (isValidSnapshot(parsed)) {
          snapshot = migrateSnapshot(parsed);
          if (snapshot.version === 2 && parsed.version === 1) persist();
        }
        else if (stored) warning = "Data dari tab lain tidak valid. Dashboard tetap memakai salinan data terakhir.";
        notifySubscribers();
      } catch {
        warning = "Data dari tab lain tidak dapat dibaca. Dashboard memakai salinan data terakhir.";
        notifySubscribers();
      }
    });
    window.addEventListener("cashflow:data-changed", notifySubscribers);
  }

  function persist() {
    if (apiConnected) {
      storageAvailable = true;
      warning = "";
      return;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
      warning = "Penyimpanan browser tidak tersedia. Data demo hanya tersimpan sementara di tab ini.";
    }
  }

  function initialize() {
    if (snapshot) return getSnapshot();
    bindStorageEvents();

    let stored = null;
    try {
      stored = window.localStorage.getItem(storageKey);
    } catch {
      storageAvailable = false;
      warning = "Penyimpanan browser tidak dapat dibaca. Data demo hanya tersedia sementara di tab ini.";
    }

    if (stored) {
      let parsed;
      let parsedSuccessfully = true;
      try {
        parsed = JSON.parse(stored);
      } catch {
        parsedSuccessfully = false;
        warning = "Data lokal rusak. Aplikasi memulai ulang dengan data demo.";
      }
      if (parsedSuccessfully && isValidSnapshot(parsed)) {
        snapshot = migrateSnapshot(parsed);
        if (snapshot.version === 2 && parsed.version === 1) persist();
        return getSnapshot();
      }
      if (parsedSuccessfully) warning = "Data lokal tidak valid. Aplikasi memulai ulang dengan data demo.";
    }

    snapshot = window.CASHFLOW_SEED.build();
    if (storageAvailable) persist();
    return getSnapshot();
  }

  async function connect() {
    const loaded = await window.CashflowAPI.loadSnapshot();
    if (!isValidSnapshot(loaded)) throw new Error("Data dari API tidak memenuhi model cashflow aplikasi.");
    snapshot = clone(loaded);
    apiConnected = true;
    storageAvailable = true;
    warning = "";
    bindStorageEvents();
    return getSnapshot();
  }

  function getSnapshot() {
    if (!snapshot) initialize();
    return clone(snapshot);
  }

  async function saveSnapshot(nextSnapshot) {
    if (nextSnapshot?.version !== 2 || !isValidSnapshot(nextSnapshot)) throw new TypeError("Data cashflow tidak valid dan tidak dapat disimpan.");
    if (!apiConnected) throw new Error("API belum tersambung. Muat ulang aplikasi setelah server tersedia.");
    const saved = await window.CashflowAPI.syncSnapshot(getSnapshot(), clone(nextSnapshot));
    if (!isValidSnapshot(saved)) throw new Error("API mengembalikan data cashflow yang tidak valid.");
    snapshot = clone(saved);
    persist();
    notifySubscribers();
    return getSnapshot();
  }

  function subscribe(callback) {
    if (typeof callback !== "function") throw new TypeError("Subscriber harus berupa fungsi.");
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  }

  function getStatus() {
    return { storageAvailable, warning };
  }

  window.CashflowStore = Object.freeze({
    initialize,
    connect,
    getSnapshot,
    saveSnapshot,
    subscribe,
    getStatus,
    getStorageKey: () => storageKey,
  });
})();
