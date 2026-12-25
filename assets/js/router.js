"use strict";

(() => {
  let started = false;
  let requestId = 0;
  let activeRequest = null;
  let activePageId = null;
  let menu = [];

  function validateMenu(items) {
    if (!Array.isArray(items) || items.length === 0) throw new Error("Konfigurasi menu kosong atau tidak valid.");
    const ids = new Set();
    for (const item of items) {
      if (!item.id || !item.label || !item.title || !item.path || !item.icon || !item.section || ids.has(item.id)) {
        throw new Error("Konfigurasi menu memiliki item yang tidak lengkap atau ID duplikat.");
      }
      ids.add(item.id);
    }
  }

  function renderMenu() {
    const container = document.getElementById("menu-items");
    if (!container) throw new Error("Area navigasi sidebar tidak ditemukan.");

    const fragment = document.createDocumentFragment();
    let currentSection = null;
    for (const item of menu) {
      if (item.section !== currentSection) {
        const heading = document.createElement("p");
        heading.className = `nav-section-label${currentSection ? " nav-section-spaced" : ""}`;
        heading.textContent = item.section;
        fragment.append(heading);
        currentSection = item.section;
      }

      const link = document.createElement("a");
      link.className = "nav-link";
      link.href = `#${item.id}`;
      link.title = item.label;
      link.setAttribute("aria-label", item.label);
      link.setAttribute("data-route", item.id);
      link.setAttribute("data-nav-link", "");

      const icon = document.createElement("i");
      icon.setAttribute("data-lucide", item.icon);
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = item.label;
      link.append(icon, label);
      fragment.append(link);
    }

    container.replaceChildren(fragment);
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  function setActiveMenu(routeId) {
    for (const link of document.querySelectorAll("[data-route]")) {
      const active = link.getAttribute("data-route") === routeId;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function setPageTitle(title) {
    const heading = document.getElementById("page-title");
    if (heading) heading.textContent = title;
    const appName = window.CashflowPreferences?.getSnapshot().appName || window.APP_CONFIG?.name || "Daily Cashflow Management";
    document.title = `${title} · ${appName}`;
  }

  function dispatchPageEvent(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }

  function prepareOutlet(title) {
    const outlet = document.getElementById("page-outlet");
    if (!outlet) throw new Error("Area konten halaman tidak ditemukan.");
    outlet.setAttribute("aria-busy", "true");
    setPageTitle(title);
    return outlet;
  }

  function finishOutlet(outlet) {
    outlet.setAttribute("aria-busy", "false");
  }

  function showLoading(outlet) {
    outlet.innerHTML = "<div class=\"page-loading\" role=\"status\" aria-live=\"polite\"><span class=\"loading-spinner\" aria-hidden=\"true\"></span><span>Memuat halaman…</span></div>";
  }

  function showState(outlet, { title, message, icon, actionLabel, action }) {
    const section = document.createElement("section");
    section.className = "route-state";
    section.setAttribute("role", "alert");

    const iconElement = document.createElement("i");
    iconElement.setAttribute("data-lucide", icon);
    iconElement.setAttribute("aria-hidden", "true");
    const heading = document.createElement("h2");
    heading.textContent = title;
    const description = document.createElement("p");
    description.textContent = message;
    section.append(iconElement, heading, description);

    if (actionLabel && action) {
      const button = document.createElement("button");
      button.className = "route-action";
      button.type = "button";
      button.textContent = actionLabel;
      button.addEventListener("click", action);
      section.append(button);
    }

    outlet.replaceChildren(section);
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  function getRouteIdFromHash() {
    try {
      return decodeURIComponent(window.location.hash.slice(1)).replace(/^\/+/, "");
    } catch {
      return "";
    }
  }

  function navigateTo(routeId) {
    const targetHash = `#${routeId}`;
    if (window.location.hash === targetHash) {
      loadCurrentRoute();
      return;
    }
    window.location.hash = targetHash;
  }

  async function loadCurrentRoute() {
    const currentRequestId = ++requestId;
    activeRequest?.abort();
    activeRequest = new AbortController();

    if (activePageId) dispatchPageEvent("cashflow:page-unloaded", { id: activePageId });
    activePageId = null;

    const routeId = getRouteIdFromHash();
    const route = menu.find((item) => item.id === routeId);
    if (!route) {
      setActiveMenu(null);
      const outlet = prepareOutlet("Halaman tidak ditemukan");
      showState(outlet, {
        title: "Halaman tidak ditemukan",
        message: "Alamat halaman tidak tersedia. Pilih salah satu menu untuk melanjutkan.",
        icon: "file-question",
        actionLabel: "Kembali ke Dashboard",
        action: () => navigateTo("dashboard"),
      });
      finishOutlet(outlet);
      return;
    }

    setActiveMenu(route.id);
    let outlet;
    try {
      outlet = prepareOutlet(route.title);
      showLoading(outlet);
      const response = await fetch(route.path, { signal: activeRequest.signal });
      if (currentRequestId !== requestId) return;
      if (response.status === 404) {
        setActiveMenu(null);
        setPageTitle("Halaman tidak ditemukan");
        showState(outlet, {
          title: "Halaman tidak ditemukan",
          message: "File halaman ini belum tersedia. Pilih menu lain untuk melanjutkan.",
          icon: "file-question",
          actionLabel: "Kembali ke Dashboard",
          action: () => navigateTo("dashboard"),
        });
        finishOutlet(outlet);
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const markup = await response.text();
      if (currentRequestId !== requestId) return;
      const parsedPage = new DOMParser().parseFromString(markup, "text/html").querySelector("[data-page]");
      if (!parsedPage || parsedPage.getAttribute("data-page") !== route.id) {
        throw new Error("Struktur konten halaman tidak sesuai dengan konfigurasi route.");
      }

      outlet.replaceChildren(document.importNode(parsedPage, true));
      finishOutlet(outlet);
      activePageId = route.id;
      dispatchPageEvent("cashflow:page-loaded", { id: route.id, title: route.title, outlet });
      if (window.lucide?.createIcons) window.lucide.createIcons();
    } catch (error) {
      if (currentRequestId !== requestId || error.name === "AbortError") return;
      console.warn("Page load failed:", error);
      outlet = outlet || document.getElementById("page-outlet");
      if (!outlet) return;
      showState(outlet, {
        title: "Halaman gagal dimuat",
        message: "Periksa server lokal, lalu coba muat ulang halaman ini.",
        icon: "triangle-alert",
        actionLabel: "Coba lagi",
        action: loadCurrentRoute,
      });
      finishOutlet(outlet);
    }
  }

  function init() {
    if (started) return Promise.resolve();
    started = true;

    try {
      menu = window.APP_MENU;
      validateMenu(menu);
      renderMenu();
    } catch (error) {
      console.error("Navigation setup failed:", error);
      const outlet = document.getElementById("page-outlet");
      if (outlet) {
        showState(outlet, {
          title: "Navigasi tidak dapat disiapkan",
          message: "Konfigurasi menu tidak tersedia. Periksa konfigurasi aplikasi lalu muat ulang.",
          icon: "triangle-alert",
        });
        finishOutlet(outlet);
      }
      return Promise.resolve();
    }

    window.addEventListener("hashchange", loadCurrentRoute);
    if (!window.location.hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${window.APP_CONFIG?.defaultPage || "dashboard"}`);
    }
    return loadCurrentRoute();
  }

  window.CashflowRouter = Object.freeze({ init, loadCurrentRoute });
})();
