"use strict";

(() => {
  const periodOptions = Object.freeze([
    { value: "7d", label: "7 hari terakhir" },
    { value: "30d", label: "30 hari terakhir" },
    { value: "month", label: "Bulan ini" },
    { value: "year", label: "Tahun ini" },
    { value: "all", label: "Semua waktu" },
  ]);

  function dayStart(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function monthStart(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function isoDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function parseISODate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  function isValidISODate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = parseISODate(value);
    return isoDate(date) === value;
  }

  function calculateTotals(transactions) {
    return transactions.reduce((totals, transaction) => {
      if (transaction.type === "income") totals.totalIncome += transaction.amount;
      else if (transaction.type === "expense") totals.totalExpense += transaction.amount;
      return totals;
    }, { totalIncome: 0, totalExpense: 0 });
  }

  function getPeriod(periodId, transactions = [], referenceDate = new Date()) {
    const today = dayStart(referenceDate);
    let start = new Date(today);
    let bucket = "day";
    const option = periodOptions.find((item) => item.value === periodId) || periodOptions[1];
    const normalizedId = option.value;

    if (normalizedId === "7d") start.setDate(start.getDate() - 6);
    else if (normalizedId === "30d") start.setDate(start.getDate() - 29);
    else if (normalizedId === "month") start = monthStart(today);
    else if (normalizedId === "year") {
      start = new Date(today.getFullYear(), 0, 1);
      bucket = "month";
    } else if (normalizedId === "all") {
      bucket = "month";
      const earliestDate = transactions.reduce((earliest, item) => item.date < earliest ? item.date : earliest, "9999-12-31");
      start = earliestDate === "9999-12-31" ? new Date(today.getFullYear(), today.getMonth() - 11, 1) : monthStart(parseISODate(earliestDate));
    }

    return { id: option.value, label: option.label, start, end: today, bucket };
  }

  function buildBuckets(period, transactions) {
    const buckets = [];
    const indexByDate = new Map();
    let cursor = period.bucket === "month" ? monthStart(period.start) : dayStart(period.start);
    const end = period.bucket === "month" ? monthStart(period.end) : dayStart(period.end);

    while (cursor <= end) {
      const key = period.bucket === "month" ? `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}` : isoDate(cursor);
      const label = period.bucket === "month"
        ? (window.CashflowFormat?.monthShort ? window.CashflowFormat.monthShort(key) : key)
        : (window.CashflowFormat?.date ? window.CashflowFormat.date(key) : key);
      indexByDate.set(key, buckets.length);
      buckets.push({ key, label, income: 0, expense: 0 });
      cursor = period.bucket === "month"
        ? new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
        : new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
    }

    for (const transaction of transactions) {
      const date = transaction.date.slice(0, 7);
      const key = period.bucket === "month" ? date : transaction.date;
      const bucket = buckets[indexByDate.get(key)];
      if (!bucket) continue;
      if (transaction.type === "income") bucket.income += transaction.amount;
      else bucket.expense += transaction.amount;
    }

    return buckets;
  }

  function calculateAccountBalances(snapshot) {
    const balances = new Map((snapshot.accounts || []).map((account) => [account.id, account.initialBalance]));
    for (const transaction of snapshot.transactions || []) {
      if (!balances.has(transaction.accountId)) continue;
      const amount = transaction.type === "income" ? transaction.amount : -transaction.amount;
      balances.set(transaction.accountId, balances.get(transaction.accountId) + amount);
    }
    return (snapshot.accounts || []).map((account) => ({
      ...account,
      status: account.status || "active",
      currentBalance: balances.get(account.id),
    }));
  }

  function buildReportBuckets(startDate, endDate, transactions) {
    const start = parseISODate(startDate);
    const end = parseISODate(endDate);
    const dayCount = Math.floor((end - start) / 86400000) + 1;
    const bucketType = dayCount <= 62 ? "day" : dayCount <= 730 ? "month" : "year";
    const buckets = [];
    const indexByKey = new Map();
    let cursor = bucketType === "day"
      ? dayStart(start)
      : bucketType === "month"
        ? monthStart(start)
        : new Date(start.getFullYear(), 0, 1);
    const finalBucket = bucketType === "day"
      ? dayStart(end)
      : bucketType === "month"
        ? monthStart(end)
        : new Date(end.getFullYear(), 0, 1);

    while (cursor <= finalBucket) {
      const key = bucketType === "day"
        ? isoDate(cursor)
        : bucketType === "month"
          ? `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`
          : String(cursor.getFullYear());
      const label = bucketType === "day"
        ? (window.CashflowFormat?.date ? window.CashflowFormat.date(key) : key)
        : bucketType === "month"
          ? (window.CashflowFormat?.monthShort ? window.CashflowFormat.monthShort(key) : key)
          : key;
      indexByKey.set(key, buckets.length);
      buckets.push({ key, label, income: 0, expense: 0 });
      cursor = bucketType === "day"
        ? new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1)
        : bucketType === "month"
          ? new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
          : new Date(cursor.getFullYear() + 1, 0, 1);
    }

    for (const transaction of transactions) {
      const key = bucketType === "day"
        ? transaction.date
        : bucketType === "month"
          ? transaction.date.slice(0, 7)
          : transaction.date.slice(0, 4);
      const bucket = buckets[indexByKey.get(key)];
      if (!bucket) continue;
      if (transaction.type === "income") bucket.income += transaction.amount;
      else if (transaction.type === "expense") bucket.expense += transaction.amount;
    }

    return { bucketType, buckets };
  }

  function calculateReport(snapshot, options = {}) {
    const { startDate, endDate, categoryId = "all" } = options;
    if (!isValidISODate(startDate) || !isValidISODate(endDate)) {
      throw new TypeError("Pilih tanggal mulai dan tanggal akhir yang valid.");
    }
    if (startDate > endDate) throw new RangeError("Tanggal mulai tidak boleh melewati tanggal akhir.");

    const categories = snapshot.categories || [];
    const accounts = snapshot.accounts || [];
    const categoriesById = new Map(categories.map((category) => [category.id, category]));
    const accountsById = new Map(accounts.map((account) => [account.id, account]));
    if (categoryId !== "all" && !categoriesById.has(categoryId)) {
      throw new TypeError("Kategori laporan tidak ditemukan. Perbarui filter kategori.");
    }

    const filteredTransactions = (snapshot.transactions || [])
      .filter((transaction) => transaction.date >= startDate && transaction.date <= endDate)
      .filter((transaction) => categoryId === "all" || transaction.categoryId === categoryId);
    const totals = calculateTotals(filteredTransactions);
    const categoryTotals = new Map();

    for (const transaction of filteredTransactions) {
      if (transaction.type !== "expense") continue;
      const current = categoryTotals.get(transaction.categoryId) || { amount: 0, count: 0 };
      current.amount += transaction.amount;
      current.count += 1;
      categoryTotals.set(transaction.categoryId, current);
    }

    const expenseCategories = [...categoryTotals.entries()]
      .map(([id, summary]) => ({
        id,
        label: categoriesById.get(id)?.name || "Kategori lainnya",
        amount: summary.amount,
        count: summary.count,
        percentage: totals.totalExpense > 0 ? summary.amount / totals.totalExpense : 0,
      }))
      .sort((a, b) => b.amount - a.amount || a.label.localeCompare(b.label, "id"));

    const transactions = filteredTransactions
      .map((transaction) => ({
        ...transaction,
        categoryName: categoriesById.get(transaction.categoryId)?.name || "Kategori lainnya",
        accountName: accountsById.get(transaction.accountId)?.name || "Akun lainnya",
      }))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    const { bucketType, buckets } = buildReportBuckets(startDate, endDate, filteredTransactions);

    return {
      period: { start: startDate, end: endDate },
      categoryId,
      totalIncome: totals.totalIncome,
      totalExpense: totals.totalExpense,
      netCashflow: totals.totalIncome - totals.totalExpense,
      transactionCount: transactions.length,
      hasTransactions: transactions.length > 0,
      transactions,
      expenseCategories,
      chart: {
        bucketType,
        labels: buckets.map((bucket) => bucket.label),
        income: buckets.map((bucket) => bucket.income),
        expense: buckets.map((bucket) => bucket.expense),
      },
    };
  }

  function calculateDashboard(snapshot, periodId = "30d", referenceDate = new Date()) {
    const transactions = snapshot.transactions || [];
    const accounts = snapshot.accounts || [];
    const categoriesById = new Map((snapshot.categories || []).map((item) => [item.id, item]));
    const accountsById = new Map(accounts.map((item) => [item.id, item]));
    const period = getPeriod(periodId, transactions, referenceDate);
    const start = isoDate(period.start);
    const end = isoDate(period.end);
    const periodTransactions = transactions.filter((item) => item.date >= start && item.date <= end);
    const { totalIncome, totalExpense } = calculateTotals(periodTransactions);
    const accountBalances = calculateAccountBalances(snapshot);
    const initialBalance = accountBalances.reduce((sum, account) => sum + account.initialBalance, 0);
    const currentBalance = accountBalances.reduce((sum, account) => sum + account.currentBalance, 0);
    const expenseByCategory = new Map();

    for (const transaction of periodTransactions) {
      if (transaction.type !== "expense") continue;
      expenseByCategory.set(transaction.categoryId, (expenseByCategory.get(transaction.categoryId) || 0) + transaction.amount);
    }

    const expenseCategories = [...expenseByCategory.entries()]
      .map(([categoryId, amount]) => ({
        id: categoryId,
        label: categoriesById.get(categoryId)?.name || "Kategori lainnya",
        amount,
        percentage: totalExpense > 0 ? amount / totalExpense : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const enrichedTransactions = periodTransactions
      .map((item) => ({
        ...item,
        categoryName: categoriesById.get(item.categoryId)?.name || "Kategori lainnya",
        accountName: accountsById.get(item.accountId)?.name || "Akun lainnya",
      }))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

    const buckets = buildBuckets(period, periodTransactions);
    return {
      period: { ...period, start: start, end },
      initialBalance,
      currentBalance,
      totalIncome,
      totalExpense,
      netCashflow: totalIncome - totalExpense,
      activityCount: periodTransactions.length,
      hasPeriodTransactions: periodTransactions.length > 0,
      transactions: enrichedTransactions,
      recentTransactions: enrichedTransactions.slice(0, 8),
      chart: {
        labels: buckets.map((item) => item.label),
        income: buckets.map((item) => item.income),
        expense: buckets.map((item) => item.expense),
      },
      expenseCategories,
    };
  }

  window.CashflowFinance = Object.freeze({ periodOptions, calculateDashboard, calculateAccountBalances, calculateReport, getPeriod });
})();
