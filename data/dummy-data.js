"use strict";

(() => {
  function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function buildSeedData(referenceDate = new Date()) {
    const categories = [
      { id: "CAT-SALARY", name: "Gaji", type: "income" },
      { id: "CAT-BUSINESS", name: "Bisnis", type: "income" },
      { id: "CAT-INVESTMENT", name: "Investasi", type: "income" },
      { id: "CAT-BONUS", name: "Bonus", type: "income" },
      { id: "CAT-FREELANCE", name: "Freelance", type: "income" },
      { id: "CAT-OTHER-INCOME", name: "Lainnya", type: "income" },
      { id: "CAT-FOOD", name: "Makanan", type: "expense" },
      { id: "CAT-TRANSPORT", name: "Transportasi", type: "expense" },
      { id: "CAT-SHOPPING", name: "Belanja", type: "expense" },
      { id: "CAT-BILLS", name: "Tagihan", type: "expense" },
      { id: "CAT-EDUCATION", name: "Pendidikan", type: "expense" },
      { id: "CAT-HEALTH", name: "Kesehatan", type: "expense" },
      { id: "CAT-ENTERTAINMENT", name: "Hiburan", type: "expense" },
      { id: "CAT-HOUSEHOLD", name: "Rumah Tangga", type: "expense" },
      { id: "CAT-OTHER-EXPENSE", name: "Lainnya", type: "expense" },
    ];
    const accounts = [
      { id: "ACC-BCA", name: "Bank BCA", type: "bank", initialBalance: 8200000, status: "active", description: "Rekening utama" },
      { id: "ACC-CASH", name: "Tunai", type: "cash", initialBalance: 1250000, status: "active", description: "Uang tunai" },
      { id: "ACC-WALLET", name: "E-Wallet", type: "ewallet", initialBalance: 650000, status: "active", description: "Dompet digital" },
    ];
    const transactions = [];

    function dateForMonth(monthOffset, day) {
      const monthStart = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - monthOffset, 1);
      const lastDay = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
      const currentMonthDay = monthOffset === 0 ? referenceDate.getDate() : lastDay;
      const safeDay = Math.min(day, lastDay, currentMonthDay);
      return toISODate(new Date(monthStart.getFullYear(), monthStart.getMonth(), safeDay));
    }

    function addTransaction(monthOffset, code, day, description, type, categoryId, accountId, amount) {
      transactions.push({
        id: `TRX-DEMO-${String(monthOffset).padStart(2, "0")}-${code}`,
        date: dateForMonth(monthOffset, day),
        description,
        type,
        categoryId,
        accountId,
        amount,
        notes: "Data demo untuk prototype",
      });
    }

    for (let monthOffset = 11; monthOffset >= 0; monthOffset -= 1) {
      const variation = monthOffset % 4;
      addTransaction(monthOffset, "SALARY", 5, "Gaji bulanan", "income", "CAT-SALARY", "ACC-BCA", 7350000 + variation * 125000);
      addTransaction(monthOffset, "FOOD", 8, "Belanja kebutuhan harian", "expense", "CAT-FOOD", "ACC-WALLET", 385000 + variation * 18000);
      addTransaction(monthOffset, "BILLS", 14, "Tagihan rumah dan internet", "expense", "CAT-BILLS", "ACC-BCA", 1180000 + variation * 45000);
      addTransaction(monthOffset, "TRANSPORT", 21, "Transportasi bulanan", "expense", "CAT-TRANSPORT", "ACC-CASH", 275000 + variation * 15000);
      if (monthOffset % 2 === 0) {
        addTransaction(monthOffset, "FREELANCE", 25, "Proyek freelance", "income", "CAT-FREELANCE", "ACC-BCA", 950000 + variation * 110000);
      }
      if (monthOffset % 3 === 0) {
        addTransaction(monthOffset, "BUSINESS", 18, "Pendapatan usaha", "income", "CAT-BUSINESS", "ACC-CASH", 620000 + variation * 80000);
      }
    }

    return { version: 2, categories, accounts, transactions };
  }

  window.CASHFLOW_SEED = Object.freeze({ build: buildSeedData });
})();
