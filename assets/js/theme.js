/* ============================================================
   SIMSARPRAS UNPAM — Pengelola tema terang/gelap bersama.
   Key localStorage: simsarpras.theme.v1 ("light" / "dark").
   Atribut: data-theme pada <html>.
   Diterapkan sejak <head> untuk mengurangi kilatan warna.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "simsarpras.theme.v1";
  var DARK = "dark";
  var LIGHT = "light";
  var root = document.documentElement;
  var ICON_PATHS = {
    school: ["M3 10 12 3l9 7M5 9v12h14V9M9 21v-7h6v7"],
    dashboard: ["M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"],
    apartment: ["M3 21h18M5 21V4h14v17M9 8h2m2 0h2M9 12h2m2 0h2M9 16h2m2 0h2"],
    domain: ["M3 21h18M5 21V4h14v17M9 8h2m2 0h2M9 12h2m2 0h2M9 16h2m2 0h2"],
    warehouse: ["M3 10 12 4l9 6v11H3zM7 21v-7h10v7M8 10h.01M12 10h.01M16 10h.01"],
    meeting_room: ["M5 21V3h14v18M9 21V7h6v14M3 21h18"],
    category: ["M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],
    inventory_2: ["M4 7h16l1 14H3L4 7zM3 3h18v4H3zM10 11h4"],
    science: ["M9 3h6M10 3v6l-6 10a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3L14 9V3M7 16h10"],
    local_library: ["M3 5a2 2 0 0 1 2-2h6v17H5a2 2 0 0 0-2 2zM21 5a2 2 0 0 0-2-2h-6v17h6a2 2 0 0 1 2 2z"],
    fact_check: ["M9 5h11M9 12h11M9 19h11M3 5l1 1 2-2M3 12l1 1 2-2M3 19l1 1 2-2"],
    build: ["M14 7a5 5 0 0 0-6-6l3 3-3 3-3-3a5 5 0 0 0 6 6l8 8a2 2 0 0 0 3-3z"],
    build_circle: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM14 8a3 3 0 0 0-4-4l2 2-2 2-2-2a3 3 0 0 0 4 4l4 4"],
    assessment: ["M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7zM2 20h20"],
    manage_accounts: ["M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6m-3-3h6"],
    settings: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 3.1-.2-.1a1.7 1.7 0 0 0-1.8.1l-.2.1h-3.6l-.1-.2a1.7 1.7 0 0 0-1.5-1l-.2-.1-1.8-3.1.1-.2a1.7 1.7 0 0 0-.5-1.7l-.2-.1v-3.6l.2-.1a1.7 1.7 0 0 0 .5-1.7l-.1-.2 1.8-3.1.2.1a1.7 1.7 0 0 0 1.8-.1l.1-.1h3.6l.2.2a1.7 1.7 0 0 0 1.5 1l.2.1 1.8 3.1-.1.2a1.7 1.7 0 0 0 .5 1.7l.2.1v3.6z"],
    dns: ["M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"],
    chevron_right: ["m9 18 6-6-6-6"],
    chevron_left: ["m15 18-6-6 6-6"],
    expand_more: ["m6 9 6 6 6-6"],
    unfold_more: ["m7 10 5-5 5 5m-10 4 5 5 5-5"],
    search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.4-4.4"],
    search_off: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.4-4.4M3 3l18 18"],
    add: ["M12 5v14M5 12h14"],
    add_circle: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v8m-4-4h8"],
    location_on: ["M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0zM12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
    pin_drop: ["M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0zM12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
    widgets: ["M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"],
    task_alt: ["M22 11.1V12a10 10 0 1 1-5.9-9.2M22 4 12 14l-4-4"],
    check: ["m5 12 4 4L19 6"],
    check_circle: ["M22 11.1V12a10 10 0 1 1-5.9-9.2M22 4 12 14l-4-4"],
    memory: ["M5 5h14v14H5zM9 9h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"],
    pie_chart: ["M11 3a9 9 0 1 0 10 10h-9zM14 3v7h7a9 9 0 0 0-7-7z"],
    arrow_forward: ["M5 12h14m-7-7 7 7-7 7"],
    arrow_back: ["M19 12H5m7 7-7-7 7-7"],
    auto_stories: ["M12 7v14M3 5a2 2 0 0 1 2-2h6a3 3 0 0 1 3 3v15a3 3 0 0 0-3-3H5a2 2 0 0 0-2 2zM21 5a2 2 0 0 0-2-2h-4"],
    admin_panel_settings: ["M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zM9 12l2 2 4-4"],
    schedule: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2"],
    verified: ["M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zM9 12l2 2 4-4"],
    notifications: ["M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"],
    warning: ["M12 3 2 21h20L12 3zM12 9v5m0 3h.01"],
    error: ["M12 3 2 21h20L12 3zM12 9v5m0 3h.01"],
    delete: ["M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m5 4v7m4-7v7"],
    delete_sweep: ["M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m5 4v7m4-7v7M2 3l2 2m18-2-2 2"],
    edit: ["M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"],
    visibility: ["M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
    file_download: ["M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"],
    download: ["M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"],
    print: ["M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z"],
    qr_code_2: ["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2m-7 5v2m5-4v4"],
    qr_code_scanner: ["M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z"],
    restart_alt: ["M4 4v6h6M5 10a8 8 0 1 1 1 8"],
    autorenew: ["M20 7v5h-5M4 17v-5h5M5 12a7 7 0 0 1 12-4l3 4M4 12l3 4a7 7 0 0 0 12-4"],
    sync: ["M20 7v5h-5M4 17v-5h5M5 12a7 7 0 0 1 12-4l3 4M4 12l3 4a7 7 0 0 0 12-4"],
    tune: ["M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 6h4"],
    person: ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
    help: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.5 9a2.5 2.5 0 1 1 4.3 1.8c-1 .9-1.8 1.2-1.8 2.7M12 17h.01"],
    help_outline: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.5 9a2.5 2.5 0 1 1 4.3 1.8c-1 .9-1.8 1.2-1.8 2.7M12 17h.01"],
    info: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6m0-10h.01"],
    hub: ["M12 12 5 5m7 7 7-7m-7 7v8M5 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM21 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM14 21a2 2 0 1 0-4 0 2 2 0 0 0 4 0z"],
    logout: ["M10 17l5-5-5-5m5 5H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"],
    dark_mode: ["M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a8.5 8.5 0 1 0 12 12z"],
    light_mode: ["M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"],
    crop_landscape: ["M3 5h18v14H3z"],
    terminal: ["M4 6l6 6-6 6m8 0h8"],
    touch_app: ["M8 11V5a2 2 0 0 1 4 0v5-1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1c-2 0-3.5-1-5-3l-3-4a2 2 0 0 1 3-3l2 2"],
    trending_up: ["M3 17l6-6 4 4 8-8M14 7h7v7"],
    videocam: ["m15 10 6-4v12l-6-4zM3 6h12v12H3z"],
    monitor: ["M3 4h18v13H3zM8 21h8m-4-4v4"],
    desktop_windows: ["M3 4h18v13H3zM8 21h8m-4-4v4"],
    chair: ["M7 4h10v8H7zM5 12h14v4H5zM7 16v5m10-5v5"],
    chair_alt: ["M7 4h10v8H7zM5 12h14v4H5zM7 16v5m10-5v5"],
    router: ["M3 12h18v8H3zM7 12V8m10 4V8M9 16h.01m3 0h.01m3 0h.01M12 3v2m-4 0a6 6 0 0 1 8 0"],
    shelves: ["M3 4h18v16H3zM3 10h18M3 15h18M8 4v6m8-6v6M7 10v5m10-5v5"],
    mode_fan: ["M12 12 7 3a4 4 0 0 1 7 2l-1 7 8-5a4 4 0 0 1-2 7l-7-1 5 8a4 4 0 0 1-7-2l1-7-8 5a4 4 0 0 1 2-7l7 1z"],
    swap_horiz: ["M3 8h18m-5-5 5 5-5 5M21 16H3m5-5-5 5 5 5"],
    swap_vert: ["M8 3v18m-5-5 5 5 5-5M16 21V3m-5 5 5-5 5 5"],
    close: ["m6 6 12 12M18 6 6 18"]
  };
  ICON_PATHS.engineering = ICON_PATHS.build;

  function replaceMaterialIcons(rootNode) {
    var selector = ".material-symbols-outlined:not([data-icon-rendered])";
    var icons = [];
    if (rootNode.nodeType === 1 && rootNode.matches(selector)) icons.push(rootNode);
    if (rootNode.querySelectorAll) icons = icons.concat(Array.from(rootNode.querySelectorAll(selector)));

    icons.forEach(function (icon) {
      var paths = ICON_PATHS[icon.textContent.trim()] || ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4m0 4h.01"];
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.8");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("class", icon.className);
      svg.setAttribute("data-icon-rendered", "true");
      svg.style.width = "1em";
      svg.style.height = "1em";
      svg.style.flexShrink = "0";
      svg.style.verticalAlign = "middle";

      paths.forEach(function (pathData) {
        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathData);
        svg.appendChild(path);
      });
      icon.replaceWith(svg);
    });
  }

  function bindMaterialIcons() {
    replaceMaterialIcons(document);
    if (typeof MutationObserver === "undefined" || !document.body) return;

    // Keep icons inserted by dynamic tables on the same local SVG fallback.
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(replaceMaterialIcons);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function readStored() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      return (v === LIGHT || v === DARK) ? v : null;
    } catch (e) {
      return null;
    }
  }

  function writeStored(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* storage tidak tersedia — toggle tetap berfungsi (tidak persisten) */
    }
  }

  function systemDark() {
    try {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch (e) {
      return false;
    }
  }

  function current() {
    return root.getAttribute("data-theme") === DARK ? DARK : LIGHT;
  }

  function apply(theme) {
    if (theme !== DARK) theme = LIGHT;
    root.setAttribute("data-theme", theme);
    try { root.style.colorScheme = theme; } catch (e) {}
    try {
      window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
    } catch (e) {}
  }

  function toggle() {
    var next = current() === DARK ? LIGHT : DARK;
    apply(next);
    writeStored(next);
    return next;
  }

  // Terapkan sejak awal (pilihan manual diutamakan, lalu ikut sistem).
  apply(readStored() || (systemDark() ? DARK : LIGHT));

  // Ikuti perubahan sistem hanya bila belum ada pilihan manual.
  var mq = null;
  try { mq = window.matchMedia("(prefers-color-scheme: dark)"); } catch (e) {}
  if (mq && typeof mq.addEventListener === "function") {
    mq.addEventListener("change", function (e) {
      if (readStored() === null) apply(e.matches ? DARK : LIGHT);
    });
  }

  // Auto-bind tombol tema (id="theme-toggle") + label aksesibel.
  function bindToggle() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function sync() {
      var dark = current() === DARK;
      var label = dark ? "Aktifkan mode terang" : "Aktifkan mode gelap";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
    btn.addEventListener("click", function () {
      toggle();
      sync();
    });
    window.addEventListener("themechange", sync);
    sync();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindToggle);
    document.addEventListener("DOMContentLoaded", bindMaterialIcons);
  } else {
    bindToggle();
    bindMaterialIcons();
  }

  window.Theme = {
    STORAGE_KEY: STORAGE_KEY,
    DARK: DARK,
    LIGHT: LIGHT,
    current: current,
    apply: apply,
    toggle: toggle,
    isDark: function () { return current() === DARK; }
  };
})();
