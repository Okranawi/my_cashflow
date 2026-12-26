"use strict";

(() => {
  let activePage = null;

  function getUsageCount(snapshot, categoryId) {
    return snapshot.transactions.filter((transaction) => transaction.categoryId === categoryId).length;
  }

  function makeId(categories) {
    const ids = new Set(categories.map((category) => category.id));
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const suffix = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const id = `CAT-${suffix}`;
      if (!ids.has(id)) return id;
    }
    throw new Error("ID kategori tidak dapat dibuat. Coba kembali.");
  }

  function setStorageWarning(state) {
    const element = state.root.querySelector("[data-category-storage-warning]");
    const status = window.CashflowStore.getStatus();
    element.textContent = status.warning;
    element.hidden = !status.warning;
  }

  function notifySaved(message) {
    const available = window.CashflowStore.getStatus().storageAvailable;
    window.CashflowUI.toast({
      message: available ? message : "Perubahan tersedia di tab ini saja karena Local Storage tidak dapat digunakan.",
      tone: available ? "success" : "warning",
    });
  }

  function categoryRow(state, category) {
    const row = document.createElement("li");
    row.className = "reference-list-row category-list-row";
    const copy = document.createElement("div");
    copy.className = "reference-list-row__copy";
    const name = document.createElement("span");
    name.className = "reference-list-row__name";
    name.textContent = category.name;
    const usageCount = getUsageCount(state.snapshot, category.id);
    const usage = window.CashflowUI.badge({
      label: usageCount ? `${usageCount} transaksi` : "Belum digunakan",
      tone: usageCount ? "info" : "neutral",
    });
    copy.append(name, usage);

    const actions = document.createElement("div");
    actions.className = "reference-row-actions";
    const edit = window.CashflowUI.button({
      label: "Edit",
      icon: "pencil",
      variant: "ghost",
      className: "reference-row-action",
      ariaLabel: `Edit kategori ${category.name}`,
      onClick: () => openCategoryForm(state, category),
    });
    const remove = window.CashflowUI.button({
      label: "Hapus",
      icon: "trash-2",
      variant: "ghost",
      className: "reference-row-action reference-row-action--danger",
      ariaLabel: usageCount ? `Kategori ${category.name} masih digunakan` : `Hapus kategori ${category.name}`,
      disabled: usageCount > 0,
      onClick: () => void deleteCategory(state, category.id),
    });
    if (usageCount) remove.title = "Kategori masih dipakai transaksi dan tidak dapat dihapus.";
    actions.append(edit, remove);
    row.append(copy, actions);
    return row;
  }

  function renderGroup(state, type, slot) {
    const categories = state.snapshot.categories
      .filter((category) => category.type === type)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "id"));
    const list = document.createElement("ul");
    list.className = "reference-list";
    if (categories.length) categories.forEach((category) => list.append(categoryRow(state, category)));
    else list.append(window.CashflowUI.emptyState({
      icon: type === "income" ? "trending-up" : "trending-down",
      title: "Belum ada kategori",
      description: "Tambahkan kategori agar transaksi lebih mudah dikelompokkan.",
      compact: true,
    }));
    slot.replaceChildren(window.CashflowUI.card({
      title: type === "income" ? "Pemasukan" : "Pengeluaran",
      description: `${categories.length} kategori`,
      content: list,
      className: `category-group-card category-group-card--${type}`,
    }));
  }

  function renderCategories(state) {
    if (activePage !== state) return;
    const income = state.snapshot.categories.filter((category) => category.type === "income").length;
    const expense = state.snapshot.categories.filter((category) => category.type === "expense").length;
    state.root.querySelector("[data-category-summary]").replaceChildren(
      window.CashflowUI.statCard({ label: "Kategori pemasukan", value: String(income), icon: "trending-up", tone: "success" }),
      window.CashflowUI.statCard({ label: "Kategori pengeluaran", value: String(expense), icon: "trending-down", tone: "danger" }),
    );
    renderGroup(state, "income", state.root.querySelector("[data-category-income-list]"));
    renderGroup(state, "expense", state.root.querySelector("[data-category-expense-list]"));
    setStorageWarning(state);
    window.CashflowUI.refreshIcons();
  }

  function makeForm(state, existing) {
    const form = document.createElement("form");
    form.className = "reference-form";
    const nameField = window.CashflowUI.input({
      id: "category-name",
      name: "name",
      label: "Nama kategori",
      value: existing?.name || "",
      placeholder: "Contoh: Transportasi",
      required: true,
    });
    const usageCount = existing ? getUsageCount(state.snapshot, existing.id) : 0;
    const typeField = window.CashflowUI.select({
      id: "category-type",
      name: "type",
      label: "Jenis transaksi",
      value: existing?.type || "expense",
      options: [
        { value: "income", label: "Pemasukan" },
        { value: "expense", label: "Pengeluaran" },
      ],
      required: true,
      disabled: usageCount > 0,
      hint: usageCount ? "Jenis dikunci karena kategori ini dipakai transaksi." : "Pilih jenis transaksi untuk kategori ini.",
    });
    const error = document.createElement("p");
    error.className = "reference-form__error";
    error.setAttribute("role", "alert");
    error.hidden = true;
    form.append(nameField, typeField, error);
    return { form, error };
  }

  async function saveCategory(state, form, existing, closeAfterSave) {
    const error = form.querySelector(".reference-form__error");
    if (!form.reportValidity()) return false;
    const name = form.querySelector('[name="name"]').value.trim();
    const type = form.querySelector('[name="type"]').value;
    const snapshot = window.CashflowStore.getSnapshot();
    const current = existing ? snapshot.categories.find((category) => category.id === existing.id) : null;
    if (existing && !current) {
      error.textContent = "Kategori ini sudah tidak tersedia. Muat ulang halaman sebelum mencoba kembali.";
      error.hidden = false;
      return false;
    }
    const used = current ? getUsageCount(snapshot, current.id) > 0 : false;
    if (!name || !["income", "expense"].includes(type) || (used && current.type !== type)) {
      error.textContent = used
        ? "Jenis kategori tidak dapat diubah selama transaksi menggunakannya."
        : "Periksa nama dan jenis kategori.";
      error.hidden = false;
      return false;
    }
    const duplicate = snapshot.categories.some((category) => category.id !== current?.id
      && category.type === type
      && category.name.trim().toLocaleLowerCase("id-ID") === name.toLocaleLowerCase("id-ID"));
    if (duplicate) {
      error.textContent = "Kategori dengan nama tersebut sudah ada untuk jenis transaksi ini.";
      error.hidden = false;
      return false;
    }

    try {
      const categories = current
        ? snapshot.categories.map((category) => category.id === current.id ? { ...category, name, type } : category)
        : [...snapshot.categories, { id: makeId(snapshot.categories), name, type }];
      await window.CashflowStore.saveSnapshot({ ...snapshot, categories });
      notifySaved(current ? "Kategori berhasil diperbarui." : "Kategori berhasil ditambahkan.");
      error.hidden = true;
      if (closeAfterSave) state.modalControl?.close("save");
      return true;
    } catch (saveError) {
      console.error("Kategori tidak dapat disimpan:", saveError);
      error.textContent = "Kategori tidak dapat disimpan. Periksa data dan coba lagi.";
      error.hidden = false;
      return false;
    }
  }

  async function openCategoryForm(state, existing = null) {
    if (existing) {
      try {
        existing = await window.CashflowAPI.getCategory(existing.id);
        if (activePage !== state) return;
      } catch (error) {
        window.CashflowUI.toast({ message: error.message || "Detail kategori tidak dapat dimuat.", tone: "danger" });
        return;
      }
    }
    state.modalControl?.close("replace");
    const returnFocus = document.activeElement;
    const { form } = makeForm(state, existing);
    let modalControl;
    const save = (closeAfterSave) => saveCategory(state, form, existing, closeAfterSave);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      await save(true);
    });
    modalControl = window.CashflowUI.modal({
      title: existing ? "Edit kategori" : "Tambah kategori",
      eyebrow: existing ? "PERBARUI KATEGORI" : "KATEGORI BARU",
      icon: existing ? "pencil" : "tags",
      content: form,
      closeOnEscape: true,
      closeOnBackdrop: false,
      actions: [
        { label: "Batal", variant: "secondary", value: "cancel" },
        { label: existing ? "Simpan perubahan" : "Simpan kategori", variant: "primary", value: "save", onClick: () => save(false) || false },
      ],
      onClose() {
        if (state.modalControl === modalControl) state.modalControl = null;
        modalControl.element.remove();
        if (returnFocus?.isConnected) returnFocus.focus();
        else state.root.querySelector("[data-category-create]")?.querySelector("button")?.focus();
      },
    });
    state.modalControl = modalControl;
    modalControl.open();
    window.CashflowUI.refreshIcons(modalControl.element);
    form.querySelector('[name="name"]')?.focus();
  }

  async function deleteCategory(state, categoryId) {
    const snapshot = window.CashflowStore.getSnapshot();
    const category = snapshot.categories.find((item) => item.id === categoryId);
    if (!category) return;
    if (getUsageCount(snapshot, categoryId)) {
      window.CashflowUI.toast({ message: "Kategori masih digunakan transaksi dan tidak dapat dihapus.", tone: "warning" });
      return;
    }
    try {
      const confirmed = await window.CashflowUI.confirm({
        title: "Hapus kategori?",
        message: `Kategori “${category.name}” akan dihapus. Transaksi yang tersimpan tidak akan berubah.`,
        confirmLabel: "Hapus kategori",
        cancelLabel: "Batal",
        tone: "danger",
      });
      if (!confirmed || activePage !== state) return;
      const latest = window.CashflowStore.getSnapshot();
      if (getUsageCount(latest, categoryId)) {
        window.CashflowUI.toast({ message: "Kategori telah dipakai transaksi dan tidak jadi dihapus.", tone: "warning" });
        return;
      }
      await window.CashflowStore.saveSnapshot({ ...latest, categories: latest.categories.filter((item) => item.id !== categoryId) });
      notifySaved("Kategori berhasil dihapus.");
    } catch (error) {
      console.error("Kategori tidak dapat dihapus:", error);
      window.CashflowUI.toast({ message: "Kategori tidak dapat dihapus. Coba lagi.", tone: "danger" });
    }
  }

  function activatePage(event) {
    const root = event.detail.outlet.querySelector("[data-categories]");
    if (!root) return;
    const state = { root, snapshot: window.CashflowStore.initialize(), unsubscribe: null, modalControl: null };
    activePage = state;
    const createButton = window.CashflowUI.button({ label: "Tambah kategori", variant: "primary", icon: "plus", onClick: () => openCategoryForm(state) });
    root.querySelector("[data-category-create]").append(createButton);
    state.unsubscribe = window.CashflowStore.subscribe((snapshot) => {
      if (activePage !== state) return;
      state.snapshot = snapshot;
      renderCategories(state);
    });
    renderCategories(state);
  }

  function deactivatePage(event) {
    if (activePage?.root.getAttribute("data-page") !== event.detail.id) return;
    activePage.unsubscribe?.();
    activePage.modalControl?.close("cancel");
    activePage = null;
  }

  window.addEventListener("cashflow:page-loaded", (event) => {
    if (event.detail.id === "categories") activatePage(event);
  });
  window.addEventListener("cashflow:page-unloaded", deactivatePage);
})();
