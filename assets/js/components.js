"use strict";

(() => {
  const components = [
    ["sidebar-slot", "components/sidebar.html"],
    ["header-slot", "components/header.html"],
    ["footer-slot", "components/footer.html"],
  ];

  async function mount() {
    const loading = document.getElementById("shell-loading");
    const outlet = document.getElementById("page-outlet");
    const results = await Promise.all(components.map(async ([slotId, url]) => {
      const slot = document.getElementById(slotId);
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        slot.innerHTML = await response.text();
        return null;
      } catch (error) {
        return `${url} gagal dimuat (${error.message}).`;
      }
    }));

    if (loading) loading.hidden = true;
    if (outlet) outlet.hidden = false;
    const errors = results.filter(Boolean);
    if (errors.length && outlet) {
      const message = document.createElement("p");
      message.className = "shell-error";
      message.setAttribute("role", "alert");
      message.textContent = `Sebagian komponen tidak dapat dimuat. ${errors.join(" ")}`;
      outlet.append(message);
    }

    bindInteractions();
    window.CashflowPreferences?.apply();
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  function bindInteractions() {
    const layout = document.getElementById("app-layout");
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("drawer-backdrop");
    const menuButton = document.getElementById("mobile-nav-toggle");
    const closeButton = document.getElementById("drawer-close");
    const collapseButton = document.getElementById("sidebar-collapse-toggle");
    const mobileViewport = window.matchMedia("(max-width: 1023px)");

    function syncNavigationControls(isMobile = mobileViewport.matches) {
      if (menuButton) menuButton.hidden = !isMobile;
      if (closeButton) closeButton.hidden = !isMobile;
      if (collapseButton) collapseButton.hidden = isMobile;
    }

    function setDrawerOpen(isOpen, returnFocus = false) {
      if (!sidebar || !backdrop || !menuButton) return;
      const open = isOpen && mobileViewport.matches;
      sidebar.classList.toggle("is-open", open);
      sidebar.inert = mobileViewport.matches && !open;
      backdrop.hidden = !open;
      document.body.classList.toggle("drawer-is-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");

      if (open) closeButton?.focus();
      else if (returnFocus) menuButton.focus();
    }

    menuButton?.addEventListener("click", () => setDrawerOpen(true));
    closeButton?.addEventListener("click", () => setDrawerOpen(false, true));
    backdrop?.addEventListener("click", () => setDrawerOpen(false, true));

    collapseButton?.addEventListener("click", () => {
      const isCollapsed = layout.classList.toggle("sidebar-collapsed");
      collapseButton.setAttribute("aria-expanded", String(!isCollapsed));
      collapseButton.setAttribute("aria-label", isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar");
      collapseButton.title = isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar";
    });

    sidebar?.addEventListener("click", (event) => {
      if (event.target.closest?.("[data-nav-link]") && mobileViewport.matches) {
        setDrawerOpen(false, true);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!mobileViewport.matches || !sidebar?.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawerOpen(false, true);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [...sidebar.querySelectorAll("a[href], button:not([disabled])")]
        .filter((element) => !element.hidden && element.getAttribute("aria-hidden") !== "true");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    mobileViewport.addEventListener("change", (event) => {
      setDrawerOpen(false);
      syncNavigationControls(event.matches);
      if (sidebar) sidebar.inert = event.matches;
    });

    syncNavigationControls();
    if (sidebar) sidebar.inert = mobileViewport.matches;
  }

  window.CashflowComponents = Object.freeze({ mount });
})();
