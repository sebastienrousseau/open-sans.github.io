/*!
 * Prism behaviour: a navigation disclosure, a mega-menu of disclosure
 * panels, and a theme toggle.
 *
 * Every control is present and usable in the markup before this file
 * runs; this only upgrades them. The top-level menu items are links, so
 * the site navigates without any of it.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var wide = window.matchMedia("(min-width: 64em)");
  var hoverable = window.matchMedia("(hover: hover)");

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  }

  function isExpanded(el) {
    return el.getAttribute("aria-expanded") === "true";
  }

  function canHover() {
    return wide.matches && hoverable.matches;
  }

  /* ssg 0.0.62 replaces the slot in-place. The published 0.0.56 search
     plugin appends its trigger at the end of <body> instead. Normalise the
     older output before interaction so the same header geometry is used by
     both generator versions. */
  function placeSearch() {
    var searchSlot = document.querySelector("[data-ssg-search]");
    var searchButton = document.getElementById("ssg-search-btn");
    if (searchSlot && searchButton) {
      searchSlot.replaceWith(searchButton);
    }
  }

  /* ---------------- navigation disclosure ---------------- */
  /* Returns the function that opens or closes the drawer; a no-op when the
     page has no drawer. */
  function initNav() {
    var navToggle = document.getElementById("navToggle");
    var navMenu = document.getElementById("navMenu");
    if (!navToggle || !navMenu) {
      return function () {};
    }

    var setNav = function (open) {
      navToggle.setAttribute("aria-expanded", String(open));
      navMenu.setAttribute("data-open", String(open));
    };

    setNav(false);

    navToggle.addEventListener("click", function () {
      setNav(!isExpanded(navToggle));
    });

    /* Escape closes the menu and returns focus to the control that
       opened it, so keyboard users are never stranded inside it. */
    navMenu.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        setNav(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      var outside = !navMenu.contains(event.target) && !navToggle.contains(event.target);
      if (outside && isExpanded(navToggle)) {
        setNav(false);
      }
    });

    return setNav;
  }

  /* ---------------- mega-menu panels ---------------- */
  /* Each `.has-panel` item holds a link, a disclosure button and a panel.
     The button owns the state; the panel is `hidden` until opened, so
     its links are neither visible nor focusable while it is closed. */
  function partsOf(item) {
    return {
      button: item.querySelector(".nav-disclosure"),
      panel: item.querySelector(".nav-panel")
    };
  }

  function hasParts(item) {
    var p = partsOf(item);
    return Boolean(p.button && p.panel);
  }

  /* On the wide layout the panel is positioned under its item. An item
     near the right edge would push it off-screen, so it is measured and
     pulled back inside the viewport. Set through the CSSOM, which the
     page's `style-src 'self'` policy permits; an inline attribute would
     not be. */
  function fitPanel(panel) {
    var margin = 16;
    panel.style.left = "";
    var overflow = panel.getBoundingClientRect().right - (window.innerWidth - margin);
    if (overflow > 0) {
      panel.style.left = String(-Math.ceil(overflow)) + "px";
    }
  }

  /* Returns the function that closes every panel. */
  function initPanels() {
    var items = Array.prototype.slice.call(
      document.querySelectorAll(".nav-item.has-panel")
    ).filter(hasParts);
    var state = { openItem: null };

    var closePanel = function (item, restoreFocus) {
      var p = partsOf(item);
      p.button.setAttribute("aria-expanded", "false");
      p.panel.hidden = true;
      p.panel.style.left = "";
      item.classList.remove("is-open");
      if (state.openItem === item) {
        state.openItem = null;
      }
      if (restoreFocus) {
        p.button.focus();
      }
    };

    var closeAll = function () {
      items.forEach(function (item) {
        closePanel(item, false);
      });
    };

    var openPanel = function (item) {
      var p = partsOf(item);
      items.forEach(function (other) {
        if (other !== item) {
          closePanel(other, false);
        }
      });
      p.button.setAttribute("aria-expanded", "true");
      p.panel.hidden = false;
      item.classList.add("is-open");
      state.openItem = item;
      if (wide.matches) {
        fitPanel(p.panel);
      }
    };

    items.forEach(function (item) {
      bindPanel(item, openPanel, closePanel);
    });

    document.addEventListener("click", function (event) {
      if (state.openItem && !state.openItem.contains(event.target)) {
        closeAll();
      }
    });

    return closeAll;
  }

  function bindPanel(item, openPanel, closePanel) {
    var button = partsOf(item).button;
    /* A panel the pointer opened is "pinned" by a click on its button
       rather than closed by it: the visitor's intent was to keep what
       hover had already shown, not to dismiss it. */
    var hover = { timer: null, opened: false };

    closePanel(item, false);

    button.addEventListener("click", function () {
      if (!isExpanded(button)) {
        hover.opened = false;
        openPanel(item);
      } else if (hover.opened) {
        hover.opened = false;
      } else {
        closePanel(item, false);
      }
    });

    /* Escape closes only this panel and hands focus back to its button;
       the outer drawer's own Escape handler is not triggered as well. */
    item.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isExpanded(button)) {
        event.preventDefault();
        event.stopPropagation();
        closePanel(item, true);
      }
    });

    /* Tabbing out of the item closes its panel, so focus never lands on
       a control that is visually behind the next item's panel. */
    item.addEventListener("focusout", function (event) {
      if (!item.contains(event.relatedTarget)) {
        closePanel(item, false);
      }
    });

    bindHover(item, button, hover, openPanel, closePanel);
  }

  function bindHover(item, button, hover, openPanel, closePanel) {
    /* Pointer users get the panel on hover as well. Only where hover is
       a real capability and only on the wide layout: on touch, "hover"
       is the first tap, and the drawer already exposes every panel. The
       close is delayed so crossing the gap between button and panel does
       not dismiss it (WCAG 1.4.13 hoverable). */
    item.addEventListener("mouseenter", function () {
      if (!canHover()) {
        return;
      }
      window.clearTimeout(hover.timer);
      if (!isExpanded(button)) {
        hover.opened = true;
        openPanel(item);
      }
    });
    item.addEventListener("mouseleave", function () {
      if (!canHover()) {
        return;
      }
      hover.timer = window.setTimeout(function () {
        hover.opened = false;
        closePanel(item, false);
      }, 200);
    });
  }

  /* Re-opening the desktop layout must not leave the drawer or a panel
     in the state the small-screen rules depend on. */
  function initWidthSync(setNav, closeAll) {
    if (typeof wide.addEventListener === "function") {
      wide.addEventListener("change", function () {
        setNav(false);
        closeAll();
      });
    }
  }

  /* ---------------- theme mode (system / light / dark) ---------------- */
  /* Three states, not two. A two-way switch gives no way back to following
     the operating system once it has been touched: the first click stamps
     `data-theme` and nothing ever removes it. "system" is therefore part of
     the cycle, represented by the *absence* of the attribute and of the
     stored value -- exactly what theme-init.js already expects. */
  function currentMode() {
    var set = root.getAttribute("data-theme");
    return set === "light" || set === "dark" ? set : "system";
  }

  function storeMode(next) {
    try {
      if (next === "system") {
        localStorage.removeItem("theme");
      } else {
        localStorage.setItem("theme", next);
      }
    } catch (e) {
      /* Storage unavailable: the choice applies for this page only. */
    }
  }

  function applyMode(next) {
    if (next === "system") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", next);
    }
    storeMode(next);
  }

  function modeLabels(mode, modeState) {
    return new Map([
      ["system", modeState.textContent.trim()],
      ["light", mode.getAttribute("data-label-light") || "Light"],
      ["dark", mode.getAttribute("data-label-dark") || "Dark"]
    ]);
  }

  function initTheme() {
    var mode = document.getElementById("mode-toggle");
    var modeState = document.getElementById("mode-state");
    if (!mode || !modeState) {
      return;
    }
    var order = ["system", "light", "dark"];
    var labels = modeLabels(mode, modeState);
    var show = function (value) {
      modeState.textContent = labels.get(value);
    };

    show(currentMode());

    mode.addEventListener("click", function () {
      var next = order[(order.indexOf(currentMode()) + 1) % order.length];
      applyMode(next);
      show(next);
    });

    /* While the visitor is following the OS, reflect its changes. */
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
    if (typeof prefersDark.addEventListener === "function") {
      prefersDark.addEventListener("change", function () {
        if (!root.hasAttribute("data-theme")) {
          show("system");
        }
      });
    }
  }

  ready(function () {
    placeSearch();
    var setNav = initNav();
    var closeAll = initPanels();
    initWidthSync(setNav, closeAll);
    initTheme();
  });
}());
