"use strict";

(() => {
  const templates = new Map();
  let initialization;
  let generatedId = 0;
  let toastRegion;

  const toneIcons = Object.freeze({
    success: "circle-check",
    danger: "circle-alert",
    warning: "triangle-alert",
    info: "info",
    neutral: "info",
  });

  function nextId(prefix) {
    generatedId += 1;
    return `${prefix}-${generatedId}`;
  }

  function appendContent(container, content) {
    if (content == null) return;
    if (typeof content === "string" || typeof content === "number") {
      container.append(document.createTextNode(String(content)));
    } else if (typeof content.nodeType === "number") {
      container.append(content);
    }
  }

  function addIcon(container, name, className = "") {
    if (!name) return null;
    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", name);
    icon.setAttribute("aria-hidden", "true");
    if (className) icon.className = className;
    container.append(icon);
    return icon;
  }

  function refreshIcons() {
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  function button(options = {}) {
    const {
      label = "",
      variant = "secondary",
      icon,
      type = "button",
      disabled = false,
      loading = false,
      loadingLabel,
      ariaLabel,
      className = "",
      onClick,
    } = options;
    const allowedVariants = ["primary", "secondary", "danger", "ghost"];
    const safeVariant = allowedVariants.includes(variant) ? variant : "secondary";
    const element = document.createElement("button");
    element.type = type;
    element.className = `ui-button ui-button--${safeVariant}${loading ? " ui-button--loading" : ""}${className ? ` ${className}` : ""}`;
    element.disabled = disabled || loading;
    element.setAttribute("aria-busy", String(loading));
    if (ariaLabel) element.setAttribute("aria-label", ariaLabel);

    if (loading) {
      const spinner = document.createElement("span");
      spinner.className = "ui-spinner ui-spinner--small";
      spinner.setAttribute("aria-hidden", "true");
      element.append(spinner);
    } else {
      addIcon(element, icon);
    }
    const text = document.createElement("span");
    text.textContent = loading && loadingLabel ? loadingLabel : label;
    element.append(text);
    if (typeof onClick === "function") element.addEventListener("click", onClick);
    return element;
  }

  function card(options = {}) {
    const { title, description, content, footer, className = "" } = options;
    const element = document.createElement("article");
    element.className = `ui-card${className ? ` ${className}` : ""}`;
    if (title || description) {
      const heading = document.createElement("header");
      heading.className = "ui-card__header";
      if (title) {
        const titleElement = document.createElement("h2");
        titleElement.className = "ui-card__title";
        titleElement.textContent = title;
        heading.append(titleElement);
      }
      if (description) {
        const descriptionElement = document.createElement("p");
        descriptionElement.className = "ui-card__description";
        descriptionElement.textContent = description;
        heading.append(descriptionElement);
      }
      element.append(heading);
    }
    const body = document.createElement("div");
    body.className = "ui-card__body";
    appendContent(body, content);
    element.append(body);
    if (footer != null) {
      const footerElement = document.createElement("footer");
      footerElement.className = "ui-card__footer";
      appendContent(footerElement, footer);
      element.append(footerElement);
    }
    return element;
  }

  function statCard(options = {}) {
    const { label = "", value = "", icon, tone = "neutral", detail, className = "" } = options;
    const safeTone = ["neutral", "success", "danger", "info"].includes(tone) ? tone : "neutral";
    const content = document.createElement("div");
    content.className = `ui-stat ui-stat--${safeTone}`;
    const copy = document.createElement("div");
    copy.className = "ui-stat__copy";
    const labelElement = document.createElement("p");
    labelElement.className = "ui-stat__label";
    labelElement.textContent = label;
    const valueElement = document.createElement("p");
    valueElement.className = "ui-stat__value";
    valueElement.textContent = String(value);
    copy.append(labelElement, valueElement);
    if (detail) {
      const detailElement = document.createElement("p");
      detailElement.className = "ui-stat__detail";
      detailElement.textContent = detail;
      copy.append(detailElement);
    }
    content.append(copy);
    if (icon) {
      const iconWrap = document.createElement("span");
      iconWrap.className = "ui-stat__icon";
      addIcon(iconWrap, icon);
      content.append(iconWrap);
    }
    return card({ content, className: `ui-stat-card${className ? ` ${className}` : ""}` });
  }

  function fieldShell({ id, label, hint, error, required }) {
    if (!label || !label.trim()) throw new TypeError("Field UI harus memiliki label yang terlihat.");
    const wrapper = document.createElement("div");
    wrapper.className = `ui-field${error ? " ui-field--error" : ""}`;
    const labelElement = document.createElement("label");
    labelElement.className = "ui-field__label";
    labelElement.htmlFor = id;
    labelElement.append(document.createTextNode(label || ""));
    if (required) {
      const mark = document.createElement("span");
      mark.className = "ui-required-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = " *";
      labelElement.append(mark);
      const requiredText = document.createElement("span");
      requiredText.className = "ui-visually-hidden";
      requiredText.textContent = " wajib diisi";
      labelElement.append(requiredText);
    }
    wrapper.append(labelElement);
    return { wrapper, hint, error };
  }

  function appendFieldHelp(wrapper, control, { id, hint, error }) {
    const describedBy = [];
    if (hint) {
      const hintElement = document.createElement("span");
      hintElement.className = "ui-field__hint";
      hintElement.id = `${id}-hint`;
      hintElement.textContent = hint;
      wrapper.append(hintElement);
      describedBy.push(hintElement.id);
    }
    if (error) {
      const errorElement = document.createElement("span");
      errorElement.className = "ui-field__error";
      errorElement.id = `${id}-error`;
      errorElement.setAttribute("role", "alert");
      errorElement.textContent = error;
      wrapper.append(errorElement);
      describedBy.push(errorElement.id);
      control.setAttribute("aria-invalid", "true");
    }
    if (describedBy.length) control.setAttribute("aria-describedby", describedBy.join(" "));
  }

  function input(options = {}) {
    const { id = nextId("input"), label = "", name, type = "text", value, placeholder = "", hint, error, required = false, disabled = false, autocomplete, min, max, step } = options;
    const shell = fieldShell({ id, label, hint, error, required });
    const control = document.createElement("input");
    control.className = "ui-input";
    control.id = id;
    control.type = type;
    if (name) control.name = name;
    if (value != null) control.value = value;
    if (placeholder) control.placeholder = placeholder;
    if (required) control.required = true;
    if (disabled) control.disabled = true;
    if (autocomplete) control.autocomplete = autocomplete;
    if (min != null) control.min = min;
    if (max != null) control.max = max;
    if (step != null) control.step = step;
    appendFieldHelp(shell.wrapper, control, { id, hint, error });
    shell.wrapper.insertBefore(control, shell.wrapper.children[1] || null);
    return shell.wrapper;
  }

  function select(options = {}) {
    const { id = nextId("select"), label = "", name, value, placeholder, options: choices = [], hint, error, required = false, disabled = false } = options;
    const shell = fieldShell({ id, label, hint, error, required });
    const control = document.createElement("select");
    control.className = "ui-select";
    control.id = id;
    if (name) control.name = name;
    if (required) control.required = true;
    if (disabled) control.disabled = true;
    if (placeholder) {
      const placeholderOption = document.createElement("option");
      placeholderOption.value = "";
      placeholderOption.textContent = placeholder;
      placeholderOption.disabled = required;
      placeholderOption.selected = value == null || value === "";
      control.append(placeholderOption);
    }
    for (const choice of choices) {
      const option = document.createElement("option");
      option.value = String(choice.value ?? "");
      option.textContent = String(choice.label ?? choice.value ?? "");
      if (choice.disabled) option.disabled = true;
      if (choice.value === value) option.selected = true;
      control.append(option);
    }
    appendFieldHelp(shell.wrapper, control, { id, hint, error });
    shell.wrapper.insertBefore(control, shell.wrapper.children[1] || null);
    return shell.wrapper;
  }

  function search(options = {}) {
    const { onInput, ...fieldOptions } = options;
    const wrapper = input({ type: "search", label: "Cari", placeholder: "Cari…", ...fieldOptions });
    const control = wrapper.querySelector("input");
    if (typeof onInput === "function") control.addEventListener("input", onInput);
    return wrapper;
  }

  function filter(options = {}) {
    const { onChange, ...fieldOptions } = options;
    const wrapper = select(fieldOptions);
    const control = wrapper.querySelector("select");
    if (typeof onChange === "function") control.addEventListener("change", onChange);
    return wrapper;
  }

  function badge(options = {}) {
    const { label = "", tone = "neutral", icon } = options;
    const allowedTones = ["neutral", "success", "danger", "warning", "info"];
    const element = document.createElement("span");
    element.className = `ui-badge ui-badge--${allowedTones.includes(tone) ? tone : "neutral"}`;
    if (icon) addIcon(element, icon);
    const text = document.createElement("span");
    text.textContent = label;
    element.append(text);
    return element;
  }

  function table(options = {}) {
    const { caption = "Tabel data", columns = [], rows = [], emptyMessage = "Belum ada data untuk ditampilkan." } = options;
    const wrapper = document.createElement("div");
    wrapper.className = "ui-table-wrap";
    const element = document.createElement("table");
    element.className = "ui-table";
    const captionElement = document.createElement("caption");
    captionElement.className = "ui-visually-hidden";
    captionElement.textContent = caption;
    element.append(captionElement);

    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    for (const column of columns) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = column.label || "";
      if (column.align === "right") cell.className = "ui-table__numeric";
      headRow.append(cell);
    }
    head.append(headRow);
    element.append(head);

    const body = document.createElement("tbody");
    if (rows.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = Math.max(columns.length, 1);
      const empty = emptyState({ icon: "inbox", title: "Belum ada data", description: emptyMessage, compact: true });
      cell.append(empty);
      row.append(cell);
      body.append(row);
    } else {
      for (const item of rows) {
        const row = document.createElement("tr");
        for (const column of columns) {
          const cell = document.createElement("td");
          if (column.align === "right") cell.className = "ui-table__numeric";
          appendContent(cell, typeof column.render === "function" ? column.render(item[column.key], item) : String(item[column.key] ?? ""));
          row.append(cell);
        }
        body.append(row);
      }
    }
    element.append(body);
    wrapper.append(element);
    return wrapper;
  }

  function emptyState(options = {}) {
    const { icon = "inbox", title = "Belum ada data", description = "Data akan muncul di sini.", action, compact = false } = options;
    const element = document.createElement("section");
    element.className = `ui-empty-state${compact ? " ui-empty-state--compact" : ""}`;
    element.setAttribute("aria-labelledby", nextId("empty-title"));
    const titleId = element.getAttribute("aria-labelledby");
    const iconWrap = document.createElement("span");
    iconWrap.className = "ui-empty-state__icon";
    addIcon(iconWrap, icon);
    const heading = document.createElement("h3");
    heading.className = "ui-empty-state__title";
    heading.id = titleId;
    heading.textContent = title;
    const message = document.createElement("p");
    message.className = "ui-empty-state__description";
    message.textContent = description;
    element.append(iconWrap, heading, message);
    if (action) element.append(button(action));
    return element;
  }

  function loadingState(options = {}) {
    const { label = "Memuat…", className = "" } = options;
    const element = document.createElement("div");
    element.className = `ui-loading-state${className ? ` ${className}` : ""}`;
    element.setAttribute("role", "status");
    element.setAttribute("aria-live", "polite");
    element.setAttribute("aria-busy", "true");
    const spinner = document.createElement("span");
    spinner.className = "ui-spinner";
    spinner.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = label;
    element.append(spinner, text);
    return element;
  }

  function getTemplate(templateId) {
    const template = templates.get(templateId);
    return template ? template.cloneNode(true) : null;
  }

  function fallbackModalElement() {
    const dialog = document.createElement("dialog");
    dialog.className = "ui-modal";
    const titleId = nextId("modal-title");
    dialog.setAttribute("aria-labelledby", titleId);
    const panel = document.createElement("div");
    panel.className = "ui-modal__panel";
    const header = document.createElement("header");
    header.className = "ui-modal__header";
    const title = document.createElement("h2");
    title.className = "ui-modal__title";
    title.id = titleId;
    title.setAttribute("data-ui-title", "");
    const closeButton = button({ label: "Tutup", variant: "ghost", className: "ui-modal__close" });
    closeButton.setAttribute("data-modal-close", "");
    header.append(title, closeButton);
    const body = document.createElement("div");
    body.className = "ui-modal__body";
    body.setAttribute("data-ui-body", "");
    const actions = document.createElement("footer");
    actions.className = "ui-modal__actions";
    actions.setAttribute("data-ui-actions", "");
    panel.append(header, body, actions);
    dialog.append(panel);
    return dialog;
  }

  function modal(options = {}) {
    const { title = "Dialog", eyebrow = "", icon = "circle-help", content, actions = [], closeOnEscape = true, closeOnBackdrop = true, showCloseButton = true, onClose } = options;
    const element = getTemplate("ui-modal-template") || fallbackModalElement();
    const titleElement = element.querySelector("[data-ui-title]");
    const eyebrowElement = element.querySelector("[data-ui-eyebrow]");
    const iconWrap = element.querySelector("[data-ui-icon]");
    const body = element.querySelector("[data-ui-body]");
    const actionBar = element.querySelector("[data-ui-actions]");
    const closeButton = element.querySelector("[data-modal-close]");
    if (titleElement) {
      titleElement.id = nextId("ui-modal-title");
      titleElement.textContent = title;
      element.setAttribute("aria-labelledby", titleElement.id);
    }
    if (eyebrowElement) {
      eyebrowElement.textContent = eyebrow;
      eyebrowElement.hidden = !eyebrow;
    }
    if (iconWrap && icon) {
      iconWrap.replaceChildren();
      addIcon(iconWrap, icon);
    }
    appendContent(body, content);
    if (closeButton) {
      closeButton.hidden = !showCloseButton;
      closeButton.addEventListener("click", () => element.close("cancel"));
    }
    for (const action of actions) {
      const actionButton = button(action);
      actionButton.addEventListener("click", async () => {
        try {
          const result = await action.onClick?.();
          if (result === false || action.closeOnClick === false) return;
          element.close(String(action.value ?? ""));
        } catch {
          let errorMessage = element.querySelector(".ui-modal__error");
          if (!errorMessage) {
            errorMessage = document.createElement("p");
            errorMessage.className = "ui-modal__error";
            errorMessage.setAttribute("role", "alert");
            actionBar?.before(errorMessage);
          }
          errorMessage.textContent = "Tindakan tidak berhasil. Periksa data lalu coba lagi.";
        }
      });
      actionBar?.append(actionButton);
    }

    element.addEventListener("cancel", (event) => {
      if (!closeOnEscape) event.preventDefault();
    });
    element.addEventListener("click", (event) => {
      if (closeOnBackdrop && event.target === element) element.close("cancel");
    });
    if (typeof onClose === "function") element.addEventListener("close", () => onClose(element.returnValue));
    if (!element.isConnected) document.body.append(element);
    refreshIcons(element);

    return {
      element,
      open() {
        if (typeof element.showModal === "function" && !element.open) element.showModal();
        else if (!element.open) element.setAttribute("open", "");
      },
      close(value = "") {
        if (typeof element.close === "function" && element.open) element.close(value);
        else element.removeAttribute("open");
      },
    };
  }

  function dropdown(options = {}) {
    const { label = "Pilihan", icon = "chevron-down", items = [], className = "" } = options;
    const element = document.createElement("details");
    element.className = `ui-dropdown${className ? ` ${className}` : ""}`;
    const trigger = document.createElement("summary");
    trigger.className = "ui-dropdown__trigger";
    const triggerLabel = document.createElement("span");
    triggerLabel.textContent = label;
    trigger.append(triggerLabel);
    addIcon(trigger, icon);
    const menu = document.createElement("div");
    menu.className = "ui-dropdown__menu";
    for (const item of items) {
      const option = button({ label: item.label, variant: "ghost", className: "ui-dropdown__item", disabled: item.disabled });
      option.addEventListener("click", async () => {
        try {
          await item.onSelect?.(item.value);
        } catch {
          toast({ message: "Pilihan tidak dapat diterapkan. Coba lagi.", tone: "danger" });
        } finally {
          element.open = false;
          trigger.focus();
        }
      });
      menu.append(option);
    }
    element.append(trigger, menu);
    element.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && element.open) {
        element.open = false;
        trigger.focus();
      }
    });
    return element;
  }

  function getToastRegion() {
    if (toastRegion?.isConnected) return toastRegion;
    toastRegion = document.getElementById("ui-toast-region");
    if (!toastRegion) {
      toastRegion = document.createElement("div");
      toastRegion.className = "ui-toast-region";
      toastRegion.id = "ui-toast-region";
      toastRegion.setAttribute("aria-label", "Notifikasi");
      document.body.append(toastRegion);
    }
    return toastRegion;
  }

  function fallbackToastElement() {
    const element = document.createElement("div");
    const iconWrap = document.createElement("span");
    iconWrap.className = "ui-toast__icon";
    iconWrap.setAttribute("data-ui-icon", "");
    const message = document.createElement("p");
    message.className = "ui-toast__message";
    message.setAttribute("data-ui-message", "");
    const dismiss = button({ label: "Tutup", variant: "ghost", className: "ui-toast__dismiss" });
    dismiss.setAttribute("data-toast-dismiss", "");
    dismiss.setAttribute("aria-label", "Tutup notifikasi");
    addIcon(iconWrap, "info");
    addIcon(dismiss, "x");
    element.append(iconWrap, message, dismiss);
    return element;
  }

  function toast(options = {}) {
    const { message = "", tone = "success", duration = 4200 } = options;
    const allowedTones = ["success", "danger", "warning", "info"];
    const safeTone = allowedTones.includes(tone) ? tone : "info";
    const element = getTemplate("ui-toast-template") || fallbackToastElement();
    element.className = `ui-toast ui-toast--${safeTone}`;
    element.setAttribute("role", safeTone === "danger" ? "alert" : "status");
    element.setAttribute("aria-live", safeTone === "danger" ? "assertive" : "polite");
    const iconWrap = element.querySelector("[data-ui-icon]");
    const messageElement = element.querySelector("[data-ui-message]");
    const dismissButton = element.querySelector("[data-toast-dismiss]");
    if (iconWrap) {
      iconWrap.replaceChildren();
      addIcon(iconWrap, toneIcons[safeTone]);
    }
    if (messageElement) messageElement.textContent = message;
    if (dismissButton) dismissButton.setAttribute("aria-label", "Tutup notifikasi");
    getToastRegion().append(element);
    refreshIcons(element);

    let dismissed = false;
    let timeoutId;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      if (timeoutId) window.clearTimeout(timeoutId);
      element.classList.add("is-leaving");
      window.setTimeout(() => element.remove(), 160);
    };
    dismissButton?.addEventListener("click", dismiss);
    const timeout = Number(duration);
    if (Number.isFinite(timeout) && timeout > 0) timeoutId = window.setTimeout(dismiss, timeout);
    return { element, dismiss };
  }

  function confirm(options = {}) {
    const { title = "Konfirmasi", message = "Lanjutkan tindakan ini?", confirmLabel = "Konfirmasi", cancelLabel = "Batal", tone = "danger" } = options;
    return new Promise((resolve) => {
      const dialog = modal({
        title,
        icon: "triangle-alert",
        content: message,
        closeOnEscape: true,
        closeOnBackdrop: false,
        actions: [
          { label: cancelLabel, variant: "secondary", value: "cancel" },
          { label: confirmLabel, variant: tone === "danger" ? "danger" : "primary", value: "confirm" },
        ],
        onClose: (value) => resolve(value === "confirm"),
      });
      dialog.open();
    });
  }

  async function initialize() {
    if (initialization) return initialization;
    initialization = Promise.all([
      ["ui-modal-template", "components/modal.html"],
      ["ui-toast-template", "components/notification.html"],
    ].map(async ([templateId, url]) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
        const template = parsed.getElementById(templateId);
        const root = template?.content?.firstElementChild;
        if (!root) throw new Error("Template tidak memiliki elemen root.");
        templates.set(templateId, root);
      } catch (error) {
        console.warn(`UI template fallback active for ${url}:`, error);
      }
    }));
    return initialization;
  }

  window.CashflowUI = Object.freeze({
    initialize,
    refreshIcons,
    button,
    card,
    statCard,
    input,
    select,
    search,
    filter,
    badge,
    table,
    modal,
    dropdown,
    toast,
    emptyState,
    loadingState,
    confirm,
  });
})();
