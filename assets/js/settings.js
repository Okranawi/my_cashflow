"use strict";

(() => {
  let activeSettings = null;

  function setMessage(root, type, message) {
    const error = root.querySelector("[data-settings-error]");
    const warning = root.querySelector("[data-settings-warning]");
    error.textContent = type === "error" ? message : "";
    error.hidden = type !== "error";
    warning.textContent = type === "warning" ? message : "";
    warning.hidden = type !== "warning";
  }

  function updateStorageWarning(root) {
    const status = window.CashflowPreferences.getStatus();
    if (status.warning) setMessage(root, "warning", status.warning);
    else if (root.querySelector("[data-settings-warning]").textContent) setMessage(root, "", "");
  }

  function populateForm(state, preferences) {
    state.appName.value = preferences.appName;
    state.dateFormat.value = preferences.dateFormat;
    state.theme.value = preferences.theme;
    state.density.value = preferences.density;
  }

  function mountSettings(event) {
    const root = event.detail.outlet.querySelector("[data-settings]");
    if (!root) return;

    const identityFields = root.querySelector("[data-settings-identity]");
    const displayFields = root.querySelector("[data-settings-display]");
    const state = { root, unsubscribe: null };
    activeSettings = state;
    const preferences = window.CashflowPreferences.initialize();

    const appNameField = window.CashflowUI.input({
      id: "setting-app-name",
      name: "appName",
      label: "Nama aplikasi",
      value: preferences.appName,
      required: true,
      hint: "Ditampilkan pada judul browser dan navigasi aplikasi.",
      autocomplete: "organization",
    });
    state.appName = appNameField.querySelector("input");
    state.appName.maxLength = 48;
    state.appName.minLength = 2;

    const currencyField = window.CashflowUI.select({
      id: "setting-currency",
      name: "currency",
      label: "Mata uang",
      value: preferences.currency,
      options: [{ value: "IDR", label: "Rupiah Indonesia (IDR)" }],
      disabled: true,
      hint: "Prototype ini menggunakan nominal IDR dan belum menyediakan konversi mata uang.",
    });
    const dateFormatField = window.CashflowUI.select({
      id: "setting-date-format",
      name: "dateFormat",
      label: "Format tanggal",
      value: preferences.dateFormat,
      options: [
        { value: "short", label: "Ringkas · 5 Nov" },
        { value: "long", label: "Lengkap · 5 Nov 2026" },
        { value: "iso", label: "ISO · 2026-11-05" },
      ],
    });
    const themeField = window.CashflowUI.select({
      id: "setting-theme",
      name: "theme",
      label: "Tema aplikasi",
      value: preferences.theme,
      options: [
        { value: "light", label: "Terang" },
        { value: "dark", label: "Gelap" },
      ],
    });
    const densityField = window.CashflowUI.select({
      id: "setting-density",
      name: "density",
      label: "Kepadatan tabel",
      value: preferences.density,
      options: [
        { value: "comfortable", label: "Nyaman" },
        { value: "compact", label: "Ringkas" },
      ],
      hint: "Mengatur tinggi baris tabel di seluruh halaman.",
    });
    state.dateFormat = dateFormatField.querySelector("select");
    state.theme = themeField.querySelector("select");
    state.density = densityField.querySelector("select");
    identityFields.append(appNameField, currencyField, dateFormatField);
    displayFields.append(themeField, densityField);

    const saveButton = window.CashflowUI.button({ label: "Simpan pengaturan", icon: "save", variant: "primary", type: "submit" });
    root.querySelector("[data-settings-actions]").append(saveButton);
    const resetButton = window.CashflowUI.button({ label: "Pulihkan data demo", icon: "rotate-ccw", variant: "danger" });
    root.querySelector("[data-settings-reset]").append(resetButton);

    root.querySelector("[data-settings-form]").addEventListener("submit", (submitEvent) => {
      submitEvent.preventDefault();
      const nextValues = {
        appName: state.appName.value,
        currency: "IDR",
        dateFormat: state.dateFormat.value,
        theme: state.theme.value,
        density: state.density.value,
      };
      try {
        const saved = window.CashflowPreferences.save(nextValues);
        populateForm(state, saved);
        setMessage(root, "", "");
        updateStorageWarning(root);
        const storageStatus = window.CashflowPreferences.getStatus();
        window.CashflowUI.toast({
          message: storageStatus.storageAvailable ? "Pengaturan berhasil disimpan." : "Pengaturan diterapkan sementara, tetapi tidak tersimpan setelah tab ditutup.",
          tone: storageStatus.storageAvailable ? "success" : "warning",
        });
      } catch (error) {
        setMessage(root, "error", error.message || "Pengaturan tidak dapat disimpan.");
      }
    });

    resetButton.addEventListener("click", async () => {
      const confirmed = await window.CashflowUI.confirm({
        title: "Pulihkan data demo?",
        message: "Semua transaksi, kategori, dan akun saat ini akan diganti dengan data demo. Preferensi aplikasi tidak berubah.",
        confirmLabel: "Pulihkan data",
        cancelLabel: "Batal",
        tone: "danger",
      });
      if (!confirmed || activeSettings !== state) return;
      try {
        window.CashflowStore.saveSnapshot(window.CASHFLOW_SEED.build());
        setMessage(root, "", "");
        const storageStatus = window.CashflowStore.getStatus();
        window.CashflowUI.toast({
          message: storageStatus.storageAvailable ? "Data demo berhasil dipulihkan." : "Data demo dipulihkan sementara di tab ini.",
          tone: storageStatus.storageAvailable ? "success" : "warning",
        });
      } catch (error) {
        console.error("Data demo tidak dapat dipulihkan:", error);
        setMessage(root, "error", "Data tidak dapat dipulihkan. Muat ulang halaman dan coba lagi.");
      }
    });

    state.unsubscribe = window.CashflowPreferences.subscribe((nextPreferences, status) => {
      if (activeSettings !== state) return;
      populateForm(state, nextPreferences);
      if (status.warning) setMessage(root, "warning", status.warning);
    });
    updateStorageWarning(root);
    window.CashflowUI.refreshIcons();
  }

  function unmountSettings(event) {
    if (activeSettings?.root.getAttribute("data-page") !== event.detail.id) return;
    activeSettings.unsubscribe?.();
    activeSettings = null;
  }

  window.addEventListener("cashflow:page-loaded", (event) => {
    if (event.detail.id === "settings") mountSettings(event);
  });
  window.addEventListener("cashflow:page-unloaded", unmountSettings);
})();
