/* ==========================================================================
   Shri Jagannatha Dham — Progressive Navbar & Dropdown Enhancement
   - Marks the current page link with aria-current="page" (skips SPA buttons)
   - Supports future expandable .nav-dropdown & nested .nav-dropdown-sub menus
   - Desktop: hover/focus/click + right-edge auto-flip (.align-left)
   - Mobile (<= 1056px): accessible inline accordion inside #menu-toggle drawer
   - Keyboard: Enter/Space/ArrowDown/ArrowUp/ArrowRight/ArrowLeft/Escape
   - Uses event delegation so newly added menu items work automatically
   ========================================================================== */
(function () {
  "use strict";

  var DESKTOP_BREAKPOINT = 1056;
  var EDGE_PADDING = 12;

  function isDesktop() {
    return window.innerWidth > DESKTOP_BREAKPOINT;
  }

  function getDirectToggle(item) {
    if (!item) return null;
    for (var i = 0; i < item.children.length; i++) {
      var child = item.children[i];
      if (
        child.classList &&
        (child.classList.contains("nav-dropdown-toggle") ||
          child.classList.contains("nav-submenu-toggle"))
      ) {
        return child;
      }
    }
    return null;
  }

  function getDirectMenu(item) {
    if (!item) return null;
    for (var i = 0; i < item.children.length; i++) {
      var child = item.children[i];
      if (child.classList && child.classList.contains("nav-dropdown-menu")) {
        return child;
      }
    }
    return null;
  }

  function getDirectMenuControls(menu) {
    var controls = [];
    if (!menu) return controls;
    for (var i = 0; i < menu.children.length; i++) {
      var li = menu.children[i];
      if (!li || !li.children) continue;
      for (var j = 0; j < li.children.length; j++) {
        var el = li.children[j];
        if (el.tagName === "A" || el.tagName === "BUTTON") {
          controls.push(el);
          break;
        }
      }
    }
    return controls;
  }

  function adjustMenuAlignment(item) {
    if (!isDesktop() || !item) return;
    var menu = getDirectMenu(item);
    if (!menu) return;

    item.classList.remove("align-left");
    var rect = menu.getBoundingClientRect();
    if (rect.width === 0) return;

    if (rect.right > window.innerWidth - EDGE_PADDING) {
      item.classList.add("align-left");
    }
  }

  function closeDescendants(container) {
    if (!container) return;
    var nested = container.querySelectorAll(".nav-dropdown.open, .nav-dropdown-sub.open");
    for (var i = 0; i < nested.length; i++) {
      nested[i].classList.remove("open");
      var t = getDirectToggle(nested[i]);
      if (t) t.setAttribute("aria-expanded", "false");
    }
  }

  function setItemOpen(item, open, dismiss) {
    if (!item) return;
    var toggle = getDirectToggle(item);

    if (open) {
      // Close sibling dropdowns at the same level so panels do not stack
      var parent = item.parentElement;
      if (parent) {
        for (var i = 0; i < parent.children.length; i++) {
          var sibling = parent.children[i];
          if (
            sibling !== item &&
            sibling.classList &&
            (sibling.classList.contains("nav-dropdown") ||
              sibling.classList.contains("nav-dropdown-sub"))
          ) {
            setItemOpen(sibling, false, false);
          }
        }
      }

      item.removeAttribute("data-dismissed");
      item.classList.add("open");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
      adjustMenuAlignment(item);
    } else {
      closeDescendants(item);
      item.classList.remove("open");
      if (dismiss) {
        item.setAttribute("data-dismissed", "true");
      }
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  }

  function closeAllDropdowns(nav, dismiss) {
    if (!nav) return;
    var openItems = nav.querySelectorAll(".nav-dropdown.open, .nav-dropdown-sub.open");
    for (var i = 0; i < openItems.length; i++) {
      openItems[i].classList.remove("open");
      if (dismiss) {
        openItems[i].setAttribute("data-dismissed", "true");
      }
      var t = getDirectToggle(openItems[i]);
      if (t) t.setAttribute("aria-expanded", "false");
    }
  }

  function markCurrentPage(nav) {
    var currentPath;
    try {
      currentPath = decodeURIComponent(window.location.pathname || "").replace(/\/+$/, "");
    } catch (err) {
      currentPath = (window.location.pathname || "").replace(/\/+$/, "");
    }
    if (!currentPath) return;

    var links = nav.querySelectorAll(".right-section a[href]");
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var rawHref = (link.getAttribute("href") || "").trim();
      if (
        !rawHref ||
        rawHref.charAt(0) === "#" ||
        /^javascript:/i.test(rawHref) ||
        /^mailto:/i.test(rawHref) ||
        /^tel:/i.test(rawHref)
      ) {
        continue;
      }

      var resolved;
      try {
        resolved = new URL(rawHref, window.location.href);
      } catch (err) {
        continue;
      }

      if (resolved.origin !== window.location.origin) continue;
      var targetPath;
      try {
        targetPath = decodeURIComponent(resolved.pathname || "").replace(/\/+$/, "");
      } catch (err) {
        targetPath = (resolved.pathname || "").replace(/\/+$/, "");
      }

      if (targetPath && targetPath === currentPath) {
        link.setAttribute("aria-current", "page");

        // Highlight ancestor dropdown toggles if this link sits inside a submenu
        var ancestor = link.closest(".nav-dropdown-sub, .nav-dropdown");
        while (ancestor && nav.contains(ancestor)) {
          var ancestorToggle = getDirectToggle(ancestor);
          if (ancestorToggle) ancestorToggle.classList.add("has-active-child");
          ancestor = ancestor.parentElement
            ? ancestor.parentElement.closest(".nav-dropdown-sub, .nav-dropdown")
            : null;
        }
      }
    }
  }

  function initNavbar(nav) {
    if (!nav || nav.dataset.portalNavReady === "true") return;
    nav.dataset.portalNavReady = "true";

    markCurrentPage(nav);

    var menuToggle = nav.querySelector("#menu-toggle");
    var lastIsDesktop = isDesktop();

    // Ensure every toggle starts with aria-expanded synced
    var toggles = nav.querySelectorAll(".nav-dropdown-toggle, .nav-submenu-toggle");
    for (var i = 0; i < toggles.length; i++) {
      if (!toggles[i].hasAttribute("aria-expanded")) {
        toggles[i].setAttribute("aria-expanded", "false");
      }
    }

    // Delegated click handler for dropdown/submenu toggles & menu links/buttons
    nav.addEventListener("click", function (e) {
      var toggle = e.target.closest(".nav-dropdown-toggle, .nav-submenu-toggle");
      if (toggle && nav.contains(toggle)) {
        var item = toggle.closest(".nav-dropdown-sub, .nav-dropdown");
        if (!item) return;

        var isAnchor = toggle.tagName === "A";
        var rawHref = isAnchor ? (toggle.getAttribute("href") || "").trim() : "";
        var wasOpen = item.classList.contains("open");
        var shouldIntercept = !isAnchor || !rawHref || rawHref === "#" || !wasOpen;

        if (shouldIntercept) {
          e.preventDefault();
          e.stopPropagation();
          if (wasOpen) {
            // Clicking the currently open dropdown closes it (and prevents desktop hover/focus snap-back)
            setItemOpen(item, false, isDesktop());
          } else {
            // Clicking a closed dropdown atomically closes siblings and opens the new one immediately
            setItemOpen(item, true, false);
          }
        }
        return;
      }

      // Close open menus when activating a normal link or action button inside a dropdown
      var menuLink = e.target.closest(".nav-dropdown-menu a[href], .nav-dropdown-menu button.nav-menu-action");
      if (menuLink && nav.contains(menuLink)) {
        closeAllDropdowns(nav, isDesktop());
        if (menuToggle && menuToggle.checked) {
          menuToggle.checked = false;
          menuToggle.dispatchEvent(new Event("change"));
        }
      }
    });

    // Desktop mouse hover: ensure only one main dropdown is open at a time and handle edge alignment
    // Ignores touch/pen pointer events so taps on tablets/touch-laptops switch atomically via click
    nav.addEventListener("pointerenter", function (e) {
      if (!isDesktop() || (e.pointerType && e.pointerType !== "mouse")) return;
      var item = e.target;
      if (!item || !item.classList) return;
      if (item.classList.contains("nav-dropdown") || item.classList.contains("nav-dropdown-sub")) {
        if (!item.hasAttribute("data-dismissed")) {
          var parent = item.parentElement;
          if (parent) {
            for (var i = 0; i < parent.children.length; i++) {
              var sib = parent.children[i];
              if (
                sib !== item &&
                sib.classList &&
                (sib.classList.contains("nav-dropdown") || sib.classList.contains("nav-dropdown-sub")) &&
                sib.classList.contains("open")
              ) {
                setItemOpen(sib, false, false);
              }
            }
          }
          adjustMenuAlignment(item);
        }
      }
    }, true);

    // On desktop mouse exit, clear dismissal and close section/subsection even if opened via click
    nav.addEventListener("pointerleave", function (e) {
      if (!isDesktop() || (e.pointerType && e.pointerType !== "mouse")) return;
      var item = e.target;
      if (!item || !item.classList) return;
      if (item.classList.contains("nav-dropdown") || item.classList.contains("nav-dropdown-sub")) {
        item.removeAttribute("data-dismissed");
        if (item.classList.contains("open")) {
          setItemOpen(item, false, false);
        }
      }
    }, true);

    nav.addEventListener("focusin", function (e) {
      var item = e.target.closest(".nav-dropdown-sub, .nav-dropdown");
      if (!item || !nav.contains(item)) return;
      if (isDesktop()) {
        adjustMenuAlignment(item);
      }
    });

    // Close on keyboard focus exit WITHOUT racing touch taps or clicks switching between dropdown toggles
    nav.addEventListener("focusout", function (e) {
      var fromItem = e.target.closest(".nav-dropdown, .nav-dropdown-sub");
      if (!fromItem || !nav.contains(fromItem)) return;
      var next = e.relatedTarget;
      if (!next) {
        // Ignore null relatedTarget (common during mobile/tablet taps); outside-click handler handles closing
        return;
      }
      if (fromItem.contains(next)) {
        return;
      }
      fromItem.removeAttribute("data-dismissed");
      // If moving to another dropdown toggle inside nav, let its click handler perform the atomic switch
      if (nav.contains(next) && next.closest(".nav-dropdown-toggle, .nav-submenu-toggle")) {
        return;
      }
      if (fromItem.classList.contains("open")) {
        setItemOpen(fromItem, false, false);
      }
    });

    // Keyboard navigation inside navbar and multi-level menus
    nav.addEventListener("keydown", function (e) {
      var key = e.key;
      var target = e.target;

      if (key === "Escape") {
        var openSub = target.closest(".nav-dropdown-sub.open");
        var openTop = target.closest(".nav-dropdown.open");
        var hoveredOrFocused =
          openSub ||
          openTop ||
          target.closest(".nav-dropdown-sub, .nav-dropdown") ||
          nav.querySelector(".nav-dropdown-sub.open, .nav-dropdown.open");

        if (hoveredOrFocused) {
          var hadOpen =
            hoveredOrFocused.classList.contains("open") ||
            (isDesktop() &&
              (hoveredOrFocused.matches(":hover") || hoveredOrFocused.matches(":focus-within")));
          if (hadOpen) {
            e.preventDefault();
            e.stopPropagation();
            setItemOpen(hoveredOrFocused, false, true);
            var backToggle = getDirectToggle(hoveredOrFocused);
            if (backToggle) backToggle.focus();
          }
        }
        return;
      }

      if (target.classList && target.classList.contains("nav-dropdown-toggle")) {
        var topItem = target.closest(".nav-dropdown");
        var topMenu = getDirectMenu(topItem);
        if ((key === "ArrowDown" || key === "ArrowUp") && topItem && topMenu) {
          e.preventDefault();
          setItemOpen(topItem, true, false);
          var topControls = getDirectMenuControls(topMenu);
          if (topControls.length) {
            var idx = key === "ArrowDown" ? 0 : topControls.length - 1;
            topControls[idx].focus();
          }
        }
        return;
      }

      if (target.classList && target.classList.contains("nav-submenu-toggle")) {
        var subItem = target.closest(".nav-dropdown-sub");
        var subMenu = getDirectMenu(subItem);
        var flipped = subItem && subItem.classList.contains("align-left");
        var openKey = flipped ? "ArrowLeft" : "ArrowRight";

        if (key === openKey && subItem && subMenu) {
          e.preventDefault();
          setItemOpen(subItem, true, false);
          var subControls = getDirectMenuControls(subMenu);
          if (subControls.length) subControls[0].focus();
          return;
        }
      }

      // Move between items inside an open dropdown or nested submenu
      var currentMenu = target.closest(".nav-dropdown-menu");
      if (currentMenu && nav.contains(currentMenu)) {
        var siblings = getDirectMenuControls(currentMenu);
        var currentIndex = siblings.indexOf(target);

        if (key === "ArrowDown" && currentIndex !== -1) {
          e.preventDefault();
          siblings[(currentIndex + 1) % siblings.length].focus();
          return;
        }

        if (key === "ArrowUp" && currentIndex !== -1) {
          e.preventDefault();
          siblings[(currentIndex - 1 + siblings.length) % siblings.length].focus();
          return;
        }

        if (currentMenu.classList.contains("nav-submenu")) {
          var parentSub = currentMenu.closest(".nav-dropdown-sub");
          var subFlipped = parentSub && parentSub.classList.contains("align-left");
          var closeKey = subFlipped ? "ArrowRight" : "ArrowLeft";
          if (key === closeKey && parentSub) {
            e.preventDefault();
            setItemOpen(parentSub, false, false);
            var parentSubToggle = getDirectToggle(parentSub);
            if (parentSubToggle) parentSubToggle.focus();
          }
        }
      }
    });

    // Close open drawer & all nested sections/subsections when clicking anywhere outside the menu panel
    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || typeof target.closest !== "function") return;

      if (menuToggle && menuToggle.checked) {
        var inDrawer = !!target.closest(".right-section");
        var inToggle = !!target.closest(".hamburger, #menu-toggle, .nav-drawer-backdrop");
        var inHeader = nav.contains(target) && !inDrawer && !inToggle;

        if (inHeader) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        if (!inDrawer && !inToggle) {
          e.preventDefault();
          e.stopPropagation();
          menuToggle.checked = false;
          menuToggle.dispatchEvent(new Event("change"));
          closeAllDropdowns(nav, false);
          return;
        }
      }

      if (!nav.contains(target)) {
        closeAllDropdowns(nav, false);
      }
    }, true);

    // Close nested dropdowns whenever mobile hamburger drawer is closed
    if (menuToggle) {
      menuToggle.addEventListener("change", function () {
        if (!menuToggle.checked) {
          closeAllDropdowns(nav, false);
        }
      });
    }

    // Handle breakpoint transitions and re-align open desktop menus on resize
    window.addEventListener("resize", function () {
      var nowDesktop = isDesktop();
      if (nowDesktop !== lastIsDesktop) {
        closeAllDropdowns(nav, false);
        lastIsDesktop = nowDesktop;
        return;
      }
      if (nowDesktop) {
        var openItems = nav.querySelectorAll(".nav-dropdown.open, .nav-dropdown-sub.open");
        for (var j = 0; j < openItems.length; j++) {
          adjustMenuAlignment(openItems[j]);
        }
      }
    });
  }

  function boot() {
    var navs = document.querySelectorAll(".golden-navbar");
    for (var i = 0; i < navs.length; i++) {
      initNavbar(navs[i]);
    }
  }

  window.PortalNav = {
    init: initNavbar,
    boot: boot,
    closeAll: closeAllDropdowns,
    markCurrentPage: markCurrentPage
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
