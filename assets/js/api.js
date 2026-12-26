"use strict";

(() => {
  const baseUrl = (window.APP_CONFIG?.apiBaseUrl || "http://localhost:3000").replace(/\/$/, "");

  async function request(path, { method = "GET", body, signal } = {}) {
    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method,
        signal,
        headers: body === undefined ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      throw new Error(`API ${method} ${path} gagal dihubungi. Pastikan server ${baseUrl} aktif.`, { cause: error });
    }
    let payload;
    try { payload = await response.json(); } catch { payload = null; }
    if (!response.ok) {
      const detail = payload?.error?.message || payload?.message || `HTTP ${response.status}`;
      throw new Error(detail);
    }
    return payload?.data ?? payload;
  }

  function categoryFromApi(row) {
    return { id: String(row.id), name: String(row.name), type: row.type };
  }

  function accountFromApi(row) {
    return {
      id: String(row.id), name: String(row.name), type: row.type,
      initialBalance: Number(row.initial_balance ?? row.initialBalance ?? 0),
      status: row.status || "active", description: row.description || "",
    };
  }

  function transactionFromApi(row) {
    return {
      id: String(row.id), date: String(row.transaction_date ?? row.date).slice(0, 10),
      description: String(row.description), type: row.type,
      categoryId: String(row.category_id ?? row.categoryId),
      accountId: String(row.account_id ?? row.accountId),
      amount: Number(row.amount), notes: row.notes || "",
    };
  }

  const categoryPayload = ({ name, type }) => ({ name, type });
  const accountPayload = (value) => ({
    name: value.name, type: value.type, initial_balance: value.initialBalance,
    status: value.status || "active", description: value.description || "",
  });
  const transactionPayload = (value) => ({
    transaction_date: value.date, description: value.description, type: value.type,
    category_id: value.categoryId, account_id: value.accountId, amount: value.amount, notes: value.notes || "",
  });

  async function listTransactions() {
    const result = [];
    const limit = 100;
    for (let offset = 0; ; offset += limit) {
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
      const page = await request(`/api/transactions?${params}`);
      const records = Array.isArray(page) ? page : page?.items;
      if (!Array.isArray(records)) throw new Error("Respons daftar transaksi dari API tidak valid.");
      result.push(...records.map(transactionFromApi));
      if (records.length < limit) return result;
    }
  }

  async function loadSnapshot() {
    const [categories, accounts, transactions] = await Promise.all([
      request("/api/categories"), request("/api/accounts"), listTransactions(),
    ]);
    if (!Array.isArray(categories) || !Array.isArray(accounts)) throw new Error("Respons kategori atau akun dari API tidak valid.");
    return {
      version: 2,
      categories: categories.map(categoryFromApi),
      accounts: accounts.map(accountFromApi),
      transactions,
    };
  }

  function same(left, right) { return JSON.stringify(left) === JSON.stringify(right); }

  async function syncRecords(before, after, path, payload, mapRecord) {
    const oldById = new Map(before.map((item) => [item.id, item]));
    const newById = new Map(after.map((item) => [item.id, item]));
    const canonical = new Map(newById);
    const aliases = new Map();
    for (const item of before) {
      if (!newById.has(item.id)) {
        await request(`${path}/${encodeURIComponent(item.id)}`, { method: "DELETE" });
        canonical.delete(item.id);
      }
    }
    for (const item of after) {
      const old = oldById.get(item.id);
      if (!old) {
        const created = await request(path, { method: "POST", body: payload(item) });
        if (!created?.id) throw new Error(`API ${path} tidak mengembalikan ID record baru.`);
        canonical.delete(item.id);
        canonical.set(String(created.id), mapRecord(created));
        aliases.set(item.id, String(created.id));
      } else if (!same(old, item)) {
        const updated = await request(`${path}/${encodeURIComponent(item.id)}`, { method: "PATCH", body: payload(item) });
        canonical.set(item.id, updated?.id ? mapRecord(updated) : item);
      }
    }
    return { records: [...canonical.values()], aliases };
  }

  async function syncSnapshot(before, next) {
    const nextTransactionIds = new Set(next.transactions.map((item) => item.id));
    const retained = before.transactions.filter((item) => nextTransactionIds.has(item.id));
    const deletedFirst = await syncRecords(before.transactions, retained, "/api/transactions", transactionPayload, transactionFromApi);
    // Remove dependent transactions first, then sync references, then write transactions.
    const categoryResult = await syncRecords(before.categories, next.categories, "/api/categories", categoryPayload, categoryFromApi);
    const accountResult = await syncRecords(before.accounts, next.accounts, "/api/accounts", accountPayload, accountFromApi);
    const remappedTransactions = next.transactions.map((item) => ({
      ...item,
      categoryId: categoryResult.aliases.get(item.categoryId) || item.categoryId,
      accountId: accountResult.aliases.get(item.accountId) || item.accountId,
    }));
    const transactionResult = await syncRecords(deletedFirst.records, remappedTransactions, "/api/transactions", transactionPayload, transactionFromApi);
    return {
      version: 2,
      categories: categoryResult.records,
      accounts: accountResult.records,
      transactions: transactionResult.records,
    };
  }

  window.CashflowAPI = Object.freeze({
    baseUrl, request, loadSnapshot, syncSnapshot, categoryFromApi, accountFromApi, transactionFromApi,
    getCategory: async (id) => categoryFromApi(await request(`/api/categories/${encodeURIComponent(id)}`)),
    getAccount: async (id) => accountFromApi(await request(`/api/accounts/${encodeURIComponent(id)}`)),
    getTransaction: async (id) => transactionFromApi(await request(`/api/transactions/${encodeURIComponent(id)}`)),
    loadPreferences: () => request("/api/preferences"),
    savePreferences: (values) => request("/api/preferences", { method: "PATCH", body: {
      app_name: values.appName, currency: values.currency, date_format: values.dateFormat,
      theme: values.theme, density: values.density,
    } }),
  });
})();
