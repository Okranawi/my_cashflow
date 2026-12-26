"use strict";

(() => {
  let activePage = null;
  const accountTypes = [
    { value: "cash", label: "Tunai" },
    { value: "bank", label: "Bank" },
    { value: "ewallet", label: "E-Wallet" },
    { value: "other", label: "Lainnya" },
  ];

  function getUsageCount(snapshot, accountId) {
    return snapshot.transactions.filter((transaction) => transaction.accountId === accountId).length;
  }

  function formatType(type) {
    return accountTypes.find((item) => item.value === type)?.label || type;
  }

  function makeId(accounts) {
    const ids = new Set(accounts.map((account) => account.id));
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const suffix = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const id = `ACC-${suffix}`;
      if (!ids.has(id)) return id;
    }
    throw new Error("ID akun tidak dapat dibuat. Coba kembali.");
  }

  function notifySaved(message) {
    const available = window.CashflowStore.getStatus().storageAvailable;
    window.CashflowUI.toast({
      message: available ? message : "Perubahan tersedia di tab ini saja karena Local Storage tidak dapat digunakan.",
      tone: available ? "success" : "warning",
    });
  }

  function setStorageWarning(state) {
    const element = state.root.querySelector("[data-account-storage-warning]");
    const status = window.CashflowStore.getStatus();
    element.textContent = status.warning;
    element.hidden = !status.warning;
  }

  function accountActions(state, account, currentBalance) {
    const actions = document.createElement("div");
    actions.className = "reference-row-actions account-row-actions";
    const usageCount = getUsageCount(state.snapshot, account.id);
    const status = account.status || "active";
    const canDelete = usageCount === 0 && account.initialBalance === 0;
    const edit = window.CashflowUI.button({
      label: "Edit",
      icon: "pencil",
      variant: "ghost",
      className: "reference-row-action",
      ariaLabel: `Edit akun ${account.name}`,
      onClick: () => openAccountForm(state, account),
    });
    const action = window.CashflowUI.button({
      label: canDelete ? "Hapus" : status === "active" ? "Nonaktifkan" : "Aktifkan",
      icon: canDelete ? "trash-2" : status === "active" ? "archive" : "archive-restore",
      variant: "ghost",
      className: `reference-row-action${canDelete ? " reference-row-action--danger" : ""}`,
      ariaLabel: canDelete ? `Hapus akun ${account.name}` : `${status === "active" ? "Nonaktifkan" : "Aktifkan kembali"} akun ${account.name}`,
      onClick: () => canDelete ? void deleteAccount(state, account.id) : void toggleAccountStatus(state, account.id),
    });
    if (!canDelete && usageCount) action.title = `${usageCount} transaksi memakai akun ini; status akun dapat diubah tanpa memutus relasi.`;
    if (!canDelete && usageCount === 0 && currentBalance !== 0) action.title = "Akun memiliki saldo; nonaktifkan agar saldo dan riwayat tetap tersimpan.";
    actions.append(edit, action);
    return actions;
  }

  function accountNameCell(account, usageCount) {
    const wrapper = document.createElement("div");
    wrapper.className = "account-name-cell";
    const name = document.createElement("span");
    name.className = "reference-list-row__name";
    name.textContent = account.name;
    const detail = document.createElement("span");
    detail.className = "account-name-cell__detail";
    detail.textContent = account.description || `${usageCount} transaksi terkait`;
    wrapper.append(name, detail);
    return wrapper;
  }

  function renderAccounts(state) {
    if (activePage !== state) return;
    const accountBalances = window.CashflowFinance.calculateAccountBalances(state.snapshot);
    const balancesById = new Map(accountBalances.map((account) => [account.id, account.currentBalance]));
    const activeCount = state.snapshot.accounts.filter((account) => (account.status || "active") === "active").length;
    const combinedBalance = accountBalances.reduce((sum, account) => sum + account.currentBalance, 0);
    state.root.querySelector("[data-account-summary]").replaceChildren(
      window.CashflowUI.statCard({ label: "Akun aktif", value: String(activeCount), icon: "landmark", tone: "info" }),
      window.CashflowUI.statCard({ label: "Saldo seluruh akun", value: window.CashflowFormat.currency(combinedBalance), icon: "wallet", tone: combinedBalance < 0 ? "danger" : "success" }),
    );

    const rows = state.snapshot.accounts
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "id"))
      .map((account) => ({ ...account, currentBalance: balancesById.get(account.id), usageCount: getUsageCount(state.snapshot, account.id) }));
    const table = window.CashflowUI.table({
      caption: "Daftar akun keuangan",
      emptyMessage: "Belum ada akun. Tambahkan akun untuk mencatat sumber keuangan.",
      columns: [
        { key: "name", label: "Akun", render: (_, item) => accountNameCell(item, item.usageCount) },
        { key: "type", label: "Jenis", render: (value) => formatType(value) },
        { key: "initialBalance", label: "Saldo awal", align: "right", render: (value) => window.CashflowFormat.currency(value) },
        { key: "currentBalance", label: "Saldo berjalan", align: "right", render: (value) => window.CashflowFormat.currency(value) },
        { key: "usageCount", label: "Transaksi", render: (value) => `${value} transaksi` },
        { key: "status", label: "Status", render: (value) => window.CashflowUI.badge({ label: value === "inactive" ? "Nonaktif" : "Aktif", tone: value === "inactive" ? "neutral" : "success" }) },
        { key: "actions", label: "Aksi", render: (_, item) => accountActions(state, item, item.currentBalance) },
      ],
      rows,
    });
    state.root.querySelector("[data-account-list]").replaceChildren(window.CashflowUI.card({
      title: "Semua akun",
      description: "Saldo berjalan dihitung dari saldo awal dan transaksi yang terhubung ke setiap akun.",
      content: table,
      className: "accounts-table-card",
    }));
    setStorageWarning(state);
    window.CashflowUI.refreshIcons();
  }

  function makeForm(state, existing) {
    const form = document.createElement("form");
    form.className = "reference-form account-form";
    const nameField = window.CashflowUI.input({
      id: "account-name",
      name: "name",
      label: "Nama akun",
      value: existing?.name || "",
      placeholder: "Contoh: Bank BCA",
      required: true,
    });
    const knownTypes = accountTypes.slice();
    if (existing && !knownTypes.some((item) => item.value === existing.type)) knownTypes.push({ value: existing.type, label: formatType(existing.type) });
    const typeField = window.CashflowUI.select({
      id: "account-type",
      name: "type",
      label: "Jenis akun",
      value: existing?.type || "bank",
      options: knownTypes,
      required: true,
    });
    const balanceField = window.CashflowUI.input({
      id: "account-initial-balance",
      name: "initialBalance",
      label: "Saldo awal (Rp)",
      type: "number",
      value: existing?.initialBalance ?? 0,
      step: "1",
      required: true,
      hint: "Saldo berjalan dihitung dari nominal awal dan transaksi akun ini.",
    });
    const statusField = window.CashflowUI.select({
      id: "account-status",
      name: "status",
      label: "Status akun",
      value: existing?.status || "active",
      options: [
        { value: "active", label: "Aktif" },
        { value: "inactive", label: "Nonaktif" },
      ],
      required: true,
    });
    const descriptionField = document.createElement("div");
    descriptionField.className = "ui-field reference-form__wide-field";
    const descriptionLabel = document.createElement("label");
    descriptionLabel.className = "ui-field__label";
    descriptionLabel.htmlFor = "account-description";
    descriptionLabel.textContent = "Deskripsi (opsional)";
    const description = document.createElement("textarea");
    description.id = "account-description";
    description.name = "description";
    description.className = "ui-input reference-notes-input";
    description.rows = 3;
    description.value = existing?.description || "";
    descriptionField.append(descriptionLabel, description);
    const error = document.createElement("p");
    error.className = "reference-form__error";
    error.setAttribute("role", "alert");
    error.hidden = true;
    form.append(nameField, typeField, balanceField, statusField, descriptionField, error);
    return { form, error };
  }

  async function saveAccount(state, form, existing, closeAfterSave) {
    const error = form.querySelector(".reference-form__error");
    if (!form.reportValidity()) return false;
    const values = {
      name: form.querySelector('[name="name"]').value.trim(),
      type: form.querySelector('[name="type"]').value,
      initialBalance: Number(form.querySelector('[name="initialBalance"]').value),
      status: form.querySelector('[name="status"]').value,
      description: form.querySelector('[name="description"]').value.trim(),
    };
    if (!values.name || !values.type || !["active", "inactive"].includes(values.status) || !Number.isFinite(values.initialBalance)) {
      error.textContent = "Periksa nama, jenis, saldo awal, dan status akun.";
      error.hidden = false;
      return false;
    }
    const snapshot = window.CashflowStore.getSnapshot();
    const current = existing ? snapshot.accounts.find((account) => account.id === existing.id) : null;
    if (existing && !current) {
      error.textContent = "Akun ini sudah tidak tersedia. Muat ulang halaman sebelum mencoba kembali.";
      error.hidden = false;
      return false;
    }
    const duplicate = snapshot.accounts.some((account) => account.id !== current?.id
      && account.name.trim().toLocaleLowerCase("id-ID") === values.name.toLocaleLowerCase("id-ID"));
    if (duplicate) {
      error.textContent = "Akun dengan nama tersebut sudah ada.";
      error.hidden = false;
      return false;
    }

    try {
      const accounts = current
        ? snapshot.accounts.map((account) => account.id === current.id ? { ...account, ...values } : account)
        : [...snapshot.accounts, { id: makeId(snapshot.accounts), ...values }];
      await window.CashflowStore.saveSnapshot({ ...snapshot, accounts });
      notifySaved(current ? "Akun berhasil diperbarui." : "Akun berhasil ditambahkan.");
      error.hidden = true;
      if (closeAfterSave) state.modalControl?.close("save");
      return true;
    } catch (saveError) {
      console.error("Akun tidak dapat disimpan:", saveError);
      error.textContent = "Akun tidak dapat disimpan. Periksa data dan coba lagi.";
      error.hidden = false;
      return false;
    }
  }

  async function openAccountForm(state, existing = null) {
    if (existing) {
      try {
        existing = await window.CashflowAPI.getAccount(existing.id);
        if (activePage !== state) return;
      } catch (error) {
        window.CashflowUI.toast({ message: error.message || "Detail akun tidak dapat dimuat.", tone: "danger" });
        return;
      }
    }
    state.modalControl?.close("replace");
    const returnFocus = document.activeElement;
    const { form } = makeForm(state, existing);
    let modalControl;
    const save = (closeAfterSave) => saveAccount(state, form, existing, closeAfterSave);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      await save(true);
    });
    modalControl = window.CashflowUI.modal({
      title: existing ? "Edit akun" : "Tambah akun",
      eyebrow: existing ? "PERBARUI AKUN" : "SUMBER KEUANGAN BARU",
      icon: existing ? "pencil" : "landmark",
      content: form,
      closeOnEscape: true,
      closeOnBackdrop: false,
      actions: [
        { label: "Batal", variant: "secondary", value: "cancel" },
        { label: existing ? "Simpan perubahan" : "Simpan akun", variant: "primary", value: "save", onClick: () => save(false) || false },
      ],
      onClose() {
        if (state.modalControl === modalControl) state.modalControl = null;
        modalControl.element.remove();
        if (returnFocus?.isConnected) returnFocus.focus();
        else state.root.querySelector("[data-account-create]")?.querySelector("button")?.focus();
      },
    });
    state.modalControl = modalControl;
    modalControl.open();
    window.CashflowUI.refreshIcons(modalControl.element);
    form.querySelector('[name="name"]')?.focus();
  }

  async function deleteAccount(state, accountId) {
    const current = window.CashflowStore.getSnapshot().accounts.find((account) => account.id === accountId);
    if (!current) return;
    if (getUsageCount(window.CashflowStore.getSnapshot(), accountId) || current.initialBalance !== 0) {
      window.CashflowUI.toast({ message: "Akun memiliki riwayat transaksi atau saldo. Nonaktifkan akun untuk mempertahankan datanya.", tone: "warning" });
      return;
    }
    try {
      const confirmed = await window.CashflowUI.confirm({
        title: "Hapus akun?",
        message: `Akun “${current.name}” tidak memiliki transaksi atau saldo awal dan akan dihapus.`,
        confirmLabel: "Hapus akun",
        cancelLabel: "Batal",
        tone: "danger",
      });
      if (!confirmed || activePage !== state) return;
      const snapshot = window.CashflowStore.getSnapshot();
      const latest = snapshot.accounts.find((account) => account.id === accountId);
      if (!latest) return;
      if (getUsageCount(snapshot, accountId) || latest.initialBalance !== 0) {
        window.CashflowUI.toast({ message: "Akun sekarang memiliki riwayat atau saldo dan tidak dapat dihapus.", tone: "warning" });
        return;
      }
      await window.CashflowStore.saveSnapshot({ ...snapshot, accounts: snapshot.accounts.filter((account) => account.id !== accountId) });
      notifySaved("Akun berhasil dihapus.");
    } catch (error) {
      console.error("Akun tidak dapat dihapus:", error);
      window.CashflowUI.toast({ message: "Akun tidak dapat dihapus. Coba lagi.", tone: "danger" });
    }
  }

  async function toggleAccountStatus(state, accountId) {
    try {
      const snapshot = window.CashflowStore.getSnapshot();
      const current = snapshot.accounts.find((account) => account.id === accountId);
      if (!current) return;
      const nextStatus = (current.status || "active") === "active" ? "inactive" : "active";
      if (nextStatus === "inactive") {
        const confirmed = await window.CashflowUI.confirm({
          title: "Nonaktifkan akun?",
          message: `Akun “${current.name}” akan tetap menyimpan saldo dan transaksi, tetapi tidak tersedia untuk transaksi baru.`,
          confirmLabel: "Nonaktifkan akun",
          cancelLabel: "Batal",
          tone: "warning",
        });
        if (!confirmed || activePage !== state) return;
      }
      const latest = window.CashflowStore.getSnapshot();
      if (!latest.accounts.some((account) => account.id === accountId)) return;
      await window.CashflowStore.saveSnapshot({
        ...latest,
        accounts: latest.accounts.map((account) => account.id === accountId ? { ...account, status: nextStatus } : account),
      });
      notifySaved(nextStatus === "inactive" ? "Akun berhasil dinonaktifkan." : "Akun berhasil diaktifkan.");
    } catch (error) {
      console.error("Status akun tidak dapat diperbarui:", error);
      window.CashflowUI.toast({ message: "Status akun tidak dapat diperbarui. Coba lagi.", tone: "danger" });
    }
  }

  function activatePage(event) {
    const root = event.detail.outlet.querySelector("[data-accounts]");
    if (!root) return;
    const state = { root, snapshot: window.CashflowStore.initialize(), unsubscribe: null, modalControl: null };
    activePage = state;
    const createButton = window.CashflowUI.button({ label: "Tambah akun", variant: "primary", icon: "plus", onClick: () => openAccountForm(state) });
    root.querySelector("[data-account-create]").append(createButton);
    state.unsubscribe = window.CashflowStore.subscribe((snapshot) => {
      if (activePage !== state) return;
      state.snapshot = snapshot;
      renderAccounts(state);
    });
    renderAccounts(state);
  }

  function deactivatePage(event) {
    if (activePage?.root.getAttribute("data-page") !== event.detail.id) return;
    activePage.unsubscribe?.();
    activePage.modalControl?.close("cancel");
    activePage = null;
  }

  window.addEventListener("cashflow:page-loaded", (event) => {
    if (event.detail.id === "accounts") activatePage(event);
  });
  window.addEventListener("cashflow:page-unloaded", deactivatePage);
})();
