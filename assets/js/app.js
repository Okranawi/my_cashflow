"use strict";

(() => {
  const config = window.APP_CONFIG;

  document.addEventListener("DOMContentLoaded", async () => {
    const loading = document.getElementById("shell-loading");
    try {
      await window.CashflowStore.connect();
      await window.CashflowPreferences.connect();
    } catch (error) {
      console.error("API cashflow tidak dapat dimuat:", error);
      if (loading) loading.textContent = `${error.message} Muat ulang halaman setelah API siap.`;
      loading?.setAttribute("role", "alert");
      return;
    }
    document.title = window.CashflowPreferences?.getSnapshot().appName || config?.name || document.title;
    if (window.CashflowComponents?.mount) {
      await window.CashflowComponents.mount();
      if (window.CashflowUI?.initialize) {
        await window.CashflowUI.initialize();
      }
      if (window.CashflowRouter?.init) {
        await window.CashflowRouter.init();
      }
    } else {
      if (loading) loading.textContent = "Workspace tidak dapat dimuat. Muat ulang halaman untuk mencoba lagi.";
      loading?.setAttribute("role", "alert");
    }
  });
})();
