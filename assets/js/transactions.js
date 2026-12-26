"use strict";

(() => {
  const PAGE_SIZE = 10;
  let activePage = null;

  function localISODate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function isValidISODate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function getControls(wrapper, selector) {
    return wrapper.querySelector(selector);
  }

  function option(value, label) {
    return { value, label };
  }

  function populateSelect(control, options, selectedValue = "", placeholder = null, placeholderDisabled = true) {
    const items = [];
    if (placeholder) items.push(option("", placeholder));
    items.push(...options);
    control.replaceChildren();
    for (const item of items) {
      const node = document.createElement("option");
      node.value = item.value;
      node.textContent = item.label;
      node.selected = item.value === selectedValue;
      if (placeholder && item.value === "") node.disabled = placeholderDisabled;
      control.append(node);
    }
    if (!options.some((item) => item.value === selectedValue)) control.value = "";
  }

  function categoryOptions(snapshot, type = "") {
    return snapshot.categories
      .filter((category) => !type || category.type === type)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "id"))
      .map((category) => ({ value: category.id, label: `${category.name} · ${category.type === "income" ? "Pemasukan" : "Pengeluaran"}` }));
  }

  function accountOptions(snapshot, { includeInactive = true, selectedAccountId = "" } = {}) {
    return snapshot.accounts
      .filter((account) => includeInactive || account.status !== "inactive" || account.id === selectedAccountId)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "id"))
      .map((account) => option(account.id, `${account.name}${account.status === "inactive" ? " (Nonaktif)" : ""}`));
  }

  function syncReferenceFilters(state) {
    const allowedCategories = categoryOptions(state.snapshot, state.filters.type);
    if (!allowedCategories.some((item) => item.value === state.filters.category)) state.filters.category = "";
    populateSelect(state.controls.category, allowedCategories, state.filters.category, "Semua kategori", false);
    const allowedAccounts = accountOptions(state.snapshot);
    if (!allowedAccounts.some((item) => item.value === state.filters.account)) state.filters.account = "";
    populateSelect(state.controls.account, allowedAccounts, state.filters.account, "Semua akun", false);
  }

  function setAlert(element, message) {
    element.textContent = message;
    element.hidden = !message;
  }

  function resetToFirstPage(state) {
    state.page = 1;
    renderTransactions(state);
  }

  function mountFilters(state) {
    const root = state.root;
    const grid = document.createElement("div");
    grid.className = "transactions-filter-grid";
    const search = window.CashflowUI.search({
      id: "transaction-search",
      label: "Cari transaksi",
      placeholder: "ID, deskripsi, catatan",
      onInput(event) {
        state.filters.search = event.currentTarget.value.trim().toLocaleLowerCase("id-ID");
        resetToFirstPage(state);
      },
    });
    grid.append(search);

    const type = state.fixedType ? null : window.CashflowUI.filter({
      id: "transaction-type-filter",
      label: "Jenis transaksi",
      value: "",
      options: [option("", "Semua jenis"), option("income", "Pemasukan"), option("expense", "Pengeluaran")],
      onChange(event) {
        state.filters.type = event.currentTarget.value;
        syncReferenceFilters(state);
        resetToFirstPage(state);
      },
    });
    const category = window.CashflowUI.filter({
      id: "transaction-category-filter",
      label: "Kategori",
      value: "",
      options: [option("", "Semua kategori")],
      onChange(event) {
        state.filters.category = event.currentTarget.value;
        resetToFirstPage(state);
      },
    });
    const account = window.CashflowUI.filter({
      id: "transaction-account-filter",
      label: "Akun",
      value: "",
      options: [option("", "Semua akun")],
      onChange(event) {
        state.filters.account = event.currentTarget.value;
        resetToFirstPage(state);
      },
    });
    const dateFrom = window.CashflowUI.input({ id: "transaction-date-from", label: "Dari tanggal", type: "date" });
    const dateTo = window.CashflowUI.input({ id: "transaction-date-to", label: "Sampai tanggal", type: "date" });
    const sort = window.CashflowUI.filter({
      id: "transaction-sort",
      label: "Urutkan",
      value: "date-desc",
      options: [
        option("date-desc", "Tanggal terbaru"),
        option("date-asc", "Tanggal terlama"),
        option("amount-desc", "Nominal terbesar"),
        option("amount-asc", "Nominal terkecil"),
        option("description-asc", "Deskripsi A–Z"),
      ],
      onChange(event) {
        state.filters.sort = event.currentTarget.value;
        resetToFirstPage(state);
      },
    });

    state.controls = {
      type: type ? getControls(type, "select") : null,
      category: getControls(category, "select"),
      account: getControls(account, "select"),
      dateFrom: getControls(dateFrom, "input"),
      dateTo: getControls(dateTo, "input"),
      sort: getControls(sort, "select"),
    };
    state.controls.dateFrom.addEventListener("change", (event) => {
      state.filters.dateFrom = event.currentTarget.value;
      resetToFirstPage(state);
    });
    state.controls.dateTo.addEventListener("change", (event) => {
      state.filters.dateTo = event.currentTarget.value;
      resetToFirstPage(state);
    });

    if (type) grid.append(type);
    grid.append(category, account, dateFrom, dateTo, sort);
    const reset = window.CashflowUI.button({
      label: "Atur ulang filter",
      variant: "ghost",
      icon: "rotate-ccw",
      className: "transactions-reset-button",
      onClick() {
        state.filters = { search: "", type: state.fixedType || "", category: "", account: "", dateFrom: "", dateTo: "", sort: "date-desc" };
        if (state.controls.type) state.controls.type.value = "";
        state.controls.category.value = "";
        state.controls.account.value = "";
        state.controls.dateFrom.value = "";
        state.controls.dateTo.value = "";
        state.controls.sort.value = "date-desc";
        search.querySelector("input").value = "";
        syncReferenceFilters(state);
        resetToFirstPage(state);
      },
    });
    const content = document.createElement("div");
    content.className = "transactions-filter-content";
    content.append(grid, reset);
    root.querySelector("[data-transaction-filters]").replaceChildren(window.CashflowUI.card({
      title: "Cari dan filter",
      description: state.fixedType
        ? "Persempit riwayat berdasarkan kategori, akun, atau tanggal."
        : "Persempit riwayat transaksi berdasarkan jenis, kategori, akun, atau tanggal.",
      content,
      className: "transactions-filters-card",
    }));
    syncReferenceFilters(state);
  }

  function getFilteredTransactions(state) {
    const start = state.filters.dateFrom;
    const end = state.filters.dateTo;
    const invalidRange = Boolean(start && end && start > end);
    setAlert(state.root.querySelector("[data-transaction-filter-error]"), invalidRange ? "Tanggal mulai harus sama dengan atau sebelum tanggal akhir." : "");
    if (invalidRange) return [];

    const categories = new Map(state.snapshot.categories.map((item) => [item.id, item]));
    const accounts = new Map(state.snapshot.accounts.map((item) => [item.id, item]));
    const query = state.filters.search;
    const filtered = state.snapshot.transactions.filter((transaction) => {
      if (state.filters.type && transaction.type !== state.filters.type) return false;
      if (state.filters.category && transaction.categoryId !== state.filters.category) return false;
      if (state.filters.account && transaction.accountId !== state.filters.account) return false;
      if (start && transaction.date < start) return false;
      if (end && transaction.date > end) return false;
      if (!query) return true;
      const searchable = [
        transaction.id,
        transaction.description,
        transaction.notes,
        transaction.type === "income" ? "pemasukan income" : "pengeluaran expense",
        categories.get(transaction.categoryId)?.name,
        accounts.get(transaction.accountId)?.name,
      ].filter(Boolean).join(" ").toLocaleLowerCase("id-ID");
      return searchable.includes(query);
    });

    const sort = state.filters.sort;
    filtered.sort((a, b) => {
      if (sort === "date-asc") return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
      if (sort === "amount-desc") return b.amount - a.amount || b.date.localeCompare(a.date);
      if (sort === "amount-asc") return a.amount - b.amount || b.date.localeCompare(a.date);
      if (sort === "description-asc") return a.description.localeCompare(b.description, "id") || b.date.localeCompare(a.date);
      return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
    });
    return filtered;
  }

  function transactionDescription(transaction) {
    const wrapper = document.createElement("div");
    wrapper.className = "transaction-description-cell";
    const name = document.createElement("span");
    name.className = "transaction-description-cell__name";
    name.textContent = transaction.description;
    const id = document.createElement("span");
    id.className = "transaction-description-cell__id";
    id.textContent = transaction.id;
    wrapper.append(name, id);
    return wrapper;
  }

  function transactionActions(transaction) {
    const actions = document.createElement("div");
    actions.className = "transaction-row-actions";
    const edit = window.CashflowUI.button({ label: "Edit", variant: "ghost", icon: "pencil", ariaLabel: `Edit transaksi ${transaction.description}`, className: "transaction-row-action" });
    edit.dataset.transactionAction = "edit";
    edit.dataset.transactionId = transaction.id;
    const remove = window.CashflowUI.button({ label: "Hapus", variant: "ghost", icon: "trash-2", ariaLabel: `Hapus transaksi ${transaction.description}`, className: "transaction-row-action transaction-row-action--delete" });
    remove.dataset.transactionAction = "delete";
    remove.dataset.transactionId = transaction.id;
    actions.append(edit, remove);
    return actions;
  }

  function renderPagination(state, totalRows, totalPages) {
    const nav = state.root.querySelector("[data-transaction-pagination]");
    nav.replaceChildren();
    if (totalRows === 0) {
      nav.hidden = true;
      return;
    }
    nav.hidden = false;
    const previous = window.CashflowUI.button({
      label: "Sebelumnya",
      variant: "secondary",
      icon: "chevron-left",
      disabled: state.page <= 1,
      onClick() {
        state.page = Math.max(1, state.page - 1);
        renderTransactions(state);
      },
    });
    previous.setAttribute("aria-label", "Halaman sebelumnya");
    const status = document.createElement("span");
    status.className = "transactions-pagination__status";
    status.textContent = `Halaman ${state.page} dari ${totalPages}`;
    const next = window.CashflowUI.button({
      label: "Berikutnya",
      variant: "secondary",
      icon: "chevron-right",
      disabled: state.page >= totalPages,
      onClick() {
        state.page = Math.min(totalPages, state.page + 1);
        renderTransactions(state);
      },
    });
    next.setAttribute("aria-label", "Halaman berikutnya");
    nav.append(previous, status, next);
  }

  function renderTransactions(state) {
    if (activePage !== state) return;
    syncReferenceFilters(state);
    const rows = getFilteredTransactions(state);
    const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    state.page = Math.min(state.page, totalPages);
    const startIndex = (state.page - 1) * PAGE_SIZE;
    const pageRows = rows.slice(startIndex, startIndex + PAGE_SIZE);
    const categoryMap = new Map(state.snapshot.categories.map((item) => [item.id, item]));
    const accountMap = new Map(state.snapshot.accounts.map((item) => [item.id, item]));
    const pageLabel = state.fixedType === "income" ? "pemasukan" : state.fixedType === "expense" ? "pengeluaran" : "transaksi";
    const table = window.CashflowUI.table({
      caption: `Daftar ${pageLabel} keuangan`,
      emptyMessage: state.snapshot.transactions.length
        ? `Tidak ada ${pageLabel} yang cocok dengan pencarian dan filter ini.`
        : `Belum ada ${pageLabel}. Gunakan tombol tambah untuk mencatat ${pageLabel} pertama.`,
      columns: [
        { key: "date", label: "Tanggal", render: (value) => window.CashflowFormat.date(value) },
        { key: "description", label: "Deskripsi", render: (_, item) => transactionDescription(item) },
        ...(!state.fixedType ? [{
          key: "type",
          label: "Jenis",
          render: (value) => window.CashflowUI.badge({ label: value === "income" ? "Pemasukan" : "Pengeluaran", tone: value === "income" ? "success" : "danger" }),
        }] : []),
        { key: "categoryId", label: "Kategori", render: (value) => categoryMap.get(value)?.name || "Kategori lainnya" },
        { key: "accountId", label: "Akun", render: (value) => accountMap.get(value)?.name || "Akun lainnya" },
        { key: "amount", label: "Nominal", align: "right", render: (value, item) => `${item.type === "income" ? "+" : "−"}${window.CashflowFormat.currency(value)}` },
        { key: "notes", label: "Catatan", render: (value) => value || "—" },
        { key: "actions", label: "Aksi", render: (_, item) => transactionActions(item) },
      ],
      rows: pageRows,
    });
    table.addEventListener("click", (event) => {
      const button = event.target.closest?.("[data-transaction-action]");
      if (!button || !table.contains(button)) return;
      const transaction = state.snapshot.transactions.find((item) => item.id === button.dataset.transactionId);
      if (!transaction) return;
      if (button.dataset.transactionAction === "edit") openTransactionForm(state, transaction);
      else if (button.dataset.transactionAction === "delete") void deleteTransaction(state, transaction);
    });

    const card = window.CashflowUI.card({
      title: `Riwayat ${pageLabel}`,
      description: "Nominal disimpan sebagai angka dan ditampilkan dalam format Rupiah.",
      content: table,
      className: "transactions-table-card",
    });
    state.root.querySelector("[data-transaction-table]").replaceChildren(card);
    const from = rows.length ? startIndex + 1 : 0;
    const to = Math.min(startIndex + pageRows.length, rows.length);
    state.root.querySelector("[data-transaction-count]").textContent = `${from}–${to} dari ${rows.length} ${pageLabel}`;
    renderPeriodSummary(state);
    renderPagination(state, rows.length, totalPages);

    const status = window.CashflowStore.getStatus();
    setAlert(state.root.querySelector("[data-transaction-storage-warning]"), status.warning);
    window.CashflowUI.refreshIcons();
  }

  function renderPeriodSummary(state) {
    const slot = state.root.querySelector("[data-transaction-summary]");
    if (!slot || !state.fixedType) return;

    const { dateFrom, dateTo, category } = state.filters;
    const invalidRange = Boolean(dateFrom && dateTo && dateFrom > dateTo);
    const summaryRows = invalidRange ? [] : state.snapshot.transactions.filter((transaction) => (
      transaction.type === state.fixedType
      && (!dateFrom || transaction.date >= dateFrom)
      && (!dateTo || transaction.date <= dateTo)
      && (!category || transaction.categoryId === category)
    ));
    const total = summaryRows.reduce((sum, transaction) => sum + transaction.amount, 0);
    const periodLabel = dateFrom && dateTo
      ? `${window.CashflowFormat.date(dateFrom)} – ${window.CashflowFormat.date(dateTo)}`
      : dateFrom
        ? `Sejak ${window.CashflowFormat.date(dateFrom)}`
        : dateTo
          ? `Sampai ${window.CashflowFormat.date(dateTo)}`
          : "Semua waktu";
    const isIncome = state.fixedType === "income";
    const label = isIncome ? "Pemasukan" : "Pengeluaran";
    const cards = [window.CashflowUI.statCard({
      label: `Total ${label}`,
      value: window.CashflowFormat.currency(total),
      icon: isIncome ? "trending-up" : "trending-down",
      tone: isIncome ? "success" : "danger",
      detail: `${periodLabel} · ${summaryRows.length} transaksi`,
    })];

    if (isIncome) {
      cards.push(window.CashflowUI.statCard({
        label: "Jumlah transaksi",
        value: String(summaryRows.length),
        icon: "receipt-text",
        tone: "info",
        detail: periodLabel,
      }));
    } else {
      const categoryMap = new Map(state.snapshot.categories.map((item) => [item.id, item]));
      const categoryTotals = new Map();
      for (const transaction of summaryRows) {
        const current = categoryTotals.get(transaction.categoryId) || { amount: 0, count: 0 };
        current.amount += transaction.amount;
        current.count += 1;
        categoryTotals.set(transaction.categoryId, current);
      }
      const categoryRows = [...categoryTotals.entries()]
        .map(([id, summary]) => ({
          categoryName: categoryMap.get(id)?.name || "Kategori lainnya",
          amount: summary.amount,
          count: summary.count,
          share: total > 0 ? `${Math.round((summary.amount / total) * 100)}%` : "0%",
        }))
        .sort((a, b) => b.amount - a.amount || a.categoryName.localeCompare(b.categoryName, "id"));
      const breakdown = window.CashflowUI.table({
        caption: "Ringkasan pengeluaran berdasarkan kategori",
        emptyMessage: "Belum ada pengeluaran pada periode ini.",
        columns: [
          { key: "categoryName", label: "Kategori" },
          { key: "amount", label: "Jumlah", align: "right", render: (value) => window.CashflowFormat.currency(value) },
          { key: "count", label: "Transaksi", align: "right" },
          { key: "share", label: "Bagian", align: "right" },
        ],
        rows: categoryRows,
      });
      cards.push(window.CashflowUI.card({
        title: "Analisis kategori",
        description: `Pengeluaran berdasarkan kategori · ${periodLabel}`,
        content: breakdown,
        className: "transaction-category-summary",
      }));
    }

    slot.replaceChildren(...cards);
  }

  function createId(existingTransactions) {
    const ids = new Set(existingTransactions.map((transaction) => transaction.id));
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const suffix = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const id = `TRX-${suffix}`;
      if (!ids.has(id)) return id;
    }
    throw new Error("ID transaksi tidak dapat dibuat. Coba simpan kembali.");
  }

  function notifySave(message) {
    const available = window.CashflowStore.getStatus().storageAvailable;
    window.CashflowUI.toast({
      message: available ? message : "Perubahan tersedia di tab ini saja karena Local Storage tidak dapat digunakan.",
      tone: available ? "success" : "warning",
    });
  }

  function fieldControl(wrapper, selector) {
    return wrapper.querySelector(selector);
  }

  function makeForm(state, existing) {
    const form = document.createElement("form");
    form.className = "transaction-form";
    const dateField = window.CashflowUI.input({
      id: "transaction-date",
      name: "date",
      label: "Tanggal transaksi",
      type: "date",
      value: existing?.date || localISODate(),
      required: true,
    });
    const typeField = window.CashflowUI.select({
      id: "transaction-type",
      name: "type",
      label: "Jenis transaksi",
      value: state.fixedType || existing?.type || "expense",
      options: [option("income", "Pemasukan"), option("expense", "Pengeluaran")],
      required: true,
      disabled: Boolean(state.fixedType),
      hint: state.fixedType ? "Jenis transaksi mengikuti halaman ini." : undefined,
    });
    const categoryField = window.CashflowUI.select({
      id: "transaction-category",
      name: "categoryId",
      label: "Kategori",
      value: existing?.categoryId || "",
      options: categoryOptions(state.snapshot, state.fixedType || existing?.type || "expense"),
      placeholder: "Pilih kategori",
      required: true,
    });
    const accountField = window.CashflowUI.select({
      id: "transaction-account",
      name: "accountId",
      label: "Akun",
      value: existing?.accountId || "",
      options: accountOptions(state.snapshot, { includeInactive: false, selectedAccountId: existing?.accountId || "" }),
      placeholder: "Pilih akun",
      required: true,
    });
    const descriptionField = window.CashflowUI.input({
      id: "transaction-description",
      name: "description",
      label: "Deskripsi",
      type: "text",
      value: existing?.description || "",
      placeholder: "Contoh: Belanja kebutuhan harian",
      required: true,
    });
    const amountField = window.CashflowUI.input({
      id: "transaction-amount",
      name: "amount",
      label: "Nominal (Rp)",
      type: "number",
      value: existing?.amount ?? "",
      min: "1",
      step: "1",
      required: true,
      hint: "Masukkan angka lebih dari nol tanpa simbol mata uang.",
    });
    const notesField = document.createElement("div");
    notesField.className = "ui-field transaction-form__notes";
    const notesLabel = document.createElement("label");
    notesLabel.className = "ui-field__label";
    notesLabel.htmlFor = "transaction-notes";
    notesLabel.textContent = "Catatan (opsional)";
    const notes = document.createElement("textarea");
    notes.id = "transaction-notes";
    notes.name = "notes";
    notes.className = "ui-input transaction-notes-input";
    notes.rows = 3;
    notes.value = existing?.notes || "";
    notesField.append(notesLabel, notes);

    const typeControl = fieldControl(typeField, "select");
    const categoryControl = fieldControl(categoryField, "select");
    typeControl.addEventListener("change", () => {
      const nextType = typeControl.value;
      const choices = categoryOptions(state.snapshot, nextType);
      const selected = choices.some((item) => item.value === categoryControl.value) ? categoryControl.value : "";
      populateSelect(categoryControl, choices, selected, "Pilih kategori");
    });
    const error = document.createElement("p");
    error.className = "transaction-form__error";
    error.setAttribute("role", "alert");
    error.hidden = true;

    form.append(
      dateField,
      typeField,
      descriptionField,
      categoryField,
      accountField,
      amountField,
      notesField,
      error,
    );
    return { form, error };
  }

  async function commitTransaction(state, form, existing, closeAfterSave) {
    const error = form.querySelector(".transaction-form__error");
    const amountControl = form.querySelector('[name="amount"]');
    amountControl.setCustomValidity("");
    const amount = Number(amountControl.value);
    if (!Number.isFinite(amount) || amount <= 0) amountControl.setCustomValidity("Nominal harus berupa angka lebih besar dari nol.");
    if (!form.reportValidity()) return false;

    const values = {
      date: form.querySelector('[name="date"]').value,
      description: form.querySelector('[name="description"]').value.trim(),
      type: state.fixedType || form.querySelector('[name="type"]').value,
      categoryId: form.querySelector('[name="categoryId"]').value,
      accountId: form.querySelector('[name="accountId"]').value,
      amount,
      notes: form.querySelector('[name="notes"]').value.trim(),
    };
    const category = state.snapshot.categories.find((item) => item.id === values.categoryId);
    const account = state.snapshot.accounts.find((item) => item.id === values.accountId);
    const inactiveAccountAllowedForEdit = existing?.accountId === values.accountId;
    if (!isValidISODate(values.date) || !values.description || !category || category.type !== values.type || !account
      || (account.status === "inactive" && !inactiveAccountAllowedForEdit)
      || (state.fixedType && values.type !== state.fixedType)
      || !Number.isFinite(values.amount) || values.amount <= 0) {
      error.textContent = "Periksa tanggal, deskripsi, jenis, kategori, akun, dan nominal transaksi.";
      error.hidden = false;
      return false;
    }

    try {
      const snapshot = window.CashflowStore.getSnapshot();
      let transactions;
      if (existing) {
        if (!snapshot.transactions.some((item) => item.id === existing.id)) {
          error.textContent = "Transaksi ini sudah tidak tersedia. Muat ulang daftar sebelum mencoba kembali.";
          error.hidden = false;
          return false;
        }
        transactions = snapshot.transactions.map((item) => item.id === existing.id ? { ...item, ...values } : item);
      } else {
        transactions = [{ id: createId(snapshot.transactions), ...values }, ...snapshot.transactions];
      }
      await window.CashflowStore.saveSnapshot({ ...snapshot, transactions });
      state.page = 1;
      notifySave(existing ? "Transaksi berhasil diperbarui." : "Transaksi berhasil ditambahkan.");
      error.hidden = true;
      if (closeAfterSave) state.modalControl?.close("save");
      return true;
    } catch (saveError) {
      console.error("Transaksi tidak dapat disimpan:", saveError);
      error.textContent = "Transaksi tidak dapat disimpan. Periksa data dan coba lagi.";
      error.hidden = false;
      return false;
    }
  }

  async function openTransactionForm(state, existing = null) {
    if (existing) {
      try {
        existing = await window.CashflowAPI.getTransaction(existing.id);
        if (activePage !== state) return;
      } catch (error) {
        window.CashflowUI.toast({ message: error.message || "Detail transaksi tidak dapat dimuat.", tone: "danger" });
        return;
      }
    }
    state.modalControl?.close("replace");
    const returnFocus = document.activeElement;
    const { form } = makeForm(state, existing);
    let modalControl;
    const save = (closeAfterSave) => commitTransaction(state, form, existing, closeAfterSave);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      await save(true);
    });
    modalControl = window.CashflowUI.modal({
      title: existing ? `Edit ${state.fixedType === "income" ? "pemasukan" : state.fixedType === "expense" ? "pengeluaran" : "transaksi"}` : `Tambah ${state.fixedType === "income" ? "pemasukan" : state.fixedType === "expense" ? "pengeluaran" : "transaksi"}`,
      eyebrow: existing ? "PERBARUI CATATAN KEUANGAN" : "CATAT KEUANGAN",
      icon: existing ? "pencil" : "plus",
      content: form,
      closeOnEscape: true,
      closeOnBackdrop: false,
      actions: [
        { label: "Batal", variant: "secondary", value: "cancel" },
        {
          label: existing ? "Simpan perubahan" : `Simpan ${state.fixedType === "income" ? "pemasukan" : state.fixedType === "expense" ? "pengeluaran" : "transaksi"}`,
          variant: "primary",
          value: "save",
          onClick: () => save(false) || false,
        },
      ],
      onClose() {
        if (state.modalControl === modalControl) state.modalControl = null;
        modalControl.element.remove();
        if (returnFocus?.isConnected) returnFocus.focus();
        else state.root.querySelector("[data-transaction-create]")?.querySelector("button")?.focus();
      },
    });
    state.modalControl = modalControl;
    modalControl.open();
    window.CashflowUI.refreshIcons(modalControl.element);
    form.querySelector('[name="date"]')?.focus();
  }

  async function deleteTransaction(state, transaction) {
    try {
      const confirmed = await window.CashflowUI.confirm({
        title: "Hapus transaksi?",
        message: `Transaksi “${transaction.description}” akan dihapus dari daftar dan perhitungan dashboard.`,
        confirmLabel: "Hapus transaksi",
        cancelLabel: "Batal",
        tone: "danger",
      });
      if (!confirmed || activePage !== state) return;
      const snapshot = window.CashflowStore.getSnapshot();
      if (!snapshot.transactions.some((item) => item.id === transaction.id)) {
        window.CashflowUI.toast({ message: "Transaksi sudah tidak ada di daftar.", tone: "info" });
        return;
      }
      await window.CashflowStore.saveSnapshot({
        ...snapshot,
        transactions: snapshot.transactions.filter((item) => item.id !== transaction.id),
      });
      notifySave("Transaksi berhasil dihapus.");
    } catch (error) {
      console.error("Transaksi tidak dapat dihapus:", error);
      window.CashflowUI.toast({ message: "Transaksi tidak dapat dihapus. Coba lagi.", tone: "danger" });
    }
  }

  function activatePage(event) {
    const root = event.detail.outlet.querySelector("[data-transactions]");
    if (!root) return;
    const fixedType = ["income", "expense"].includes(root.dataset.transactionType) ? root.dataset.transactionType : "";
    const state = {
      root,
      snapshot: window.CashflowStore.initialize(),
      page: 1,
      controls: {},
      fixedType,
      filters: { search: "", type: fixedType, category: "", account: "", dateFrom: "", dateTo: "", sort: "date-desc" },
      unsubscribe: null,
      modalControl: null,
    };
    activePage = state;
    const createLabel = state.fixedType === "income" ? "Tambah pemasukan" : state.fixedType === "expense" ? "Tambah pengeluaran" : "Tambah transaksi";
    const createButton = window.CashflowUI.button({ label: createLabel, variant: "primary", icon: "plus", onClick: () => openTransactionForm(state) });
    createButton.dataset.transactionCreate = "";
    root.querySelector("[data-transaction-create]").append(createButton);
    mountFilters(state);
    state.unsubscribe = window.CashflowStore.subscribe((snapshot) => {
      if (activePage !== state) return;
      state.snapshot = snapshot;
      renderTransactions(state);
    });
    renderTransactions(state);
  }

  function deactivatePage(event) {
    if (activePage?.root.getAttribute("data-page") !== event.detail.id) return;
    activePage.unsubscribe?.();
    activePage.modalControl?.close("cancel");
    activePage = null;
  }

  window.addEventListener("cashflow:page-loaded", (event) => {
    if (["transactions", "income", "expenses"].includes(event.detail.id)) activatePage(event);
  });
  window.addEventListener("cashflow:page-unloaded", deactivatePage);
})();
