"use strict";

(() => {
  const config = window.APP_CONFIG;

  document.addEventListener("DOMContentLoaded", async () => {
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
      const loading = document.getElementById("shell-loading");
      if (loading) loading.textContent = "Workspace tidak dapat dimuat. Muat ulang halaman untuk mencoba lagi.";
      loading?.setAttribute("role", "alert");
    }
  });
})();
