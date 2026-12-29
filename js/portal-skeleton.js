/**
 * Shri Jagannatha Dham — Universal Independent Per-Element Skeleton System
 * --------------------------------------------------------------------------
 * Every element across the entire website — header, navbar, body cards,
 * photos, icons, popups/modals, and footer — manages its OWN skeleton state
 * independently so one slow resource NEVER freezes the rest of the page:
 *
 * 1. DOM Text & Structure (html[data-sj-dom-state="loading" -> "ready"]):
 *    Active from frame 0 (via <head> bootstrap) across header, nav, main,
 *    sections, popups, and footer; clears IMMEDIATELY on DOMContentLoaded
 *    (zero wait for slow images, CDN fonts, or API calls).
 *
 * 2. Icons / Web Fonts (html[data-sj-fonts-state="loading"|"ready"|"fallback"]):
 *    Tracks Font Awesome independently. Only icon glyphs shimmer while fonts
 *    download (or stay subtle circles if offline instead of broken glyphs);
 *    re-checks automatically on "online".
 *
 * 3. Every <img> Everywhere (data-sj-img-state="loading"|"skeleton"|"loaded"):
 *    Tracks header/nav logos, banner, cards, and popup photos individually.
 *    Failed/offline photos keep clean shimmer placeholders and auto-retry on
 *    "online". Sets decoding="async" on body images for faster paint.
 *
 * 4. Dynamic API Sections ([aria-busy="true"]) & Popups:
 *    Each section keeps its own skeleton until its promise settles. Opening
 *    any modal/popup immediately tracks its images without blocking the page.
 *
 * 5. Slow/Offline Internal Navigation:
 *    Shows a scoped body-only skeleton overlay between header and footer
 *    after 120ms (or immediately if offline) while keeping header/nav/footer
 *    clickable; clears on pageshow, online, Escape, or 10s safety timeout.
 */
(function () {
  "use strict";

  var OVERLAY_ID = "sjNavSkeletonOverlay";
  var DOM_STATE_ATTR = "data-sj-dom-state";
  var FONTS_STATE_ATTR = "data-sj-fonts-state";
  var SKEL_ATTR = "data-sj-skel";
  var navShowTimer = null;
  var navSafetyTimer = null;
  var fontSafetyTimer = null;
  var userHasInteractedScroll = false;

  try {
    if (window.history && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  } catch (_err) {
    // Ignore restricted history API contexts
  }

  function markUserScrollInteraction() {
    userHasInteractedScroll = true;
  }

  window.addEventListener("touchstart", markUserScrollInteraction, { passive: true, once: true });
  window.addEventListener("wheel", markUserScrollInteraction, { passive: true, once: true });
  window.addEventListener("keydown", markUserScrollInteraction, { passive: true, once: true });

  function hasValidHashTarget() {
    var hash = window.location && window.location.hash ? window.location.hash : "";
    if (!hash || hash === "#") return false;
    var rawId = hash.charAt(0) === "#" ? hash.slice(1) : hash;
    try {
      rawId = decodeURIComponent(rawId);
    } catch (_err) {
      // Keep rawId as-is for malformed percent-encoding
    }
    if (!rawId) return false;
    return Boolean(document.getElementById(rawId));
  }

  function hasLiveTimelineItem() {
    return Boolean(document.querySelector && document.querySelector(".timeline-row.is-live"));
  }

  function scrollToTopInstant() {
    var html = document.documentElement;
    var body = document.body;
    var prevHtmlBehavior = html ? html.style.scrollBehavior : "";
    var prevBodyBehavior = body ? body.style.scrollBehavior : "";
    try {
      if (html) html.style.scrollBehavior = "auto";
      if (body) body.style.scrollBehavior = "auto";
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } catch (_err) {
        window.scrollTo(0, 0);
      }
      if (html) html.scrollTop = 0;
      if (body) body.scrollTop = 0;
    } finally {
      if (html) html.style.scrollBehavior = prevHtmlBehavior;
      if (body) body.style.scrollBehavior = prevBodyBehavior;
    }
  }

  if (!hasValidHashTarget() && !hasLiveTimelineItem()) {
    scrollToTopInstant();
  }

  var EXCLUDED_SELECTOR =
    "script, style, noscript, template, #sjNavSkeletonOverlay";

  var BLOCK_CHILDREN_SELECTOR =
    "div, section, article, main, ul, ol, table, thead, tbody, tr, " +
    "form, fieldset, h1, h2, h3, h4, h5, h6, p, img, picture, video, canvas, iframe";

  var TEXT_LEAF_TAGS = {
    H1: true, H2: true, H3: true, H4: true, H5: true, H6: true,
    P: true, LI: true, DT: true, DD: true, TH: true, TD: true,
    LABEL: true, SPAN: true, A: true, BUTTON: true, STRONG: true,
    B: true, EM: true, SMALL: true, TIME: true, CODE: true, SUMMARY: true
  };

  function isExcludedElement(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest && el.closest(EXCLUDED_SELECTOR)) return true;
    if (el.classList && el.classList.contains("sj-skeleton-block")) return true;
    if (el.closest && el.closest("[class*='sj-skeleton-']")) return true;
    return false;
  }

  function isChromeElement(el) {
    return Boolean(el && el.closest && el.closest("header, nav, footer"));
  }

  function hasDirectNonEmptyText(el) {
    var nodes = el.childNodes;
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].nodeType === 3 && nodes[i].nodeValue && nodes[i].nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function hasElementChild(el) {
    var nodes = el.childNodes;
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].nodeType === 1) return true;
    }
    return false;
  }

  function hasBlockChild(el) {
    return Boolean(el.querySelector && el.querySelector(BLOCK_CHILDREN_SELECTOR));
  }

  function classifyElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (isExcludedElement(el)) return;
    if (el.hasAttribute(SKEL_ATTR)) return;

    var tag = el.tagName;
    if (tag === "IMG" || tag === "PICTURE" || tag === "VIDEO" || tag === "CANVAS") {
      el.setAttribute(SKEL_ATTR, "media");
      return;
    }
    if (tag === "I" || tag === "SVG") {
      el.setAttribute(SKEL_ATTR, "icon");
      return;
    }

    if (
      el.classList &&
      (el.classList.contains("square-icon-box") ||
        el.classList.contains("rect-icon-badge") ||
        el.classList.contains("bubble-icon") ||
        el.classList.contains("station-map-badge") ||
        el.classList.contains("atm-icon") ||
        el.classList.contains("toilet-icon") ||
        el.classList.contains("water-icon") ||
        el.classList.contains("pump-icon") ||
        el.classList.contains("booth-icon") ||
        el.classList.contains("center-icon") ||
        el.classList.contains("node-circle"))
    ) {
      el.setAttribute(SKEL_ATTR, "icon-box");
      return;
    }

    if (!TEXT_LEAF_TAGS[tag]) return;
    if (!hasDirectNonEmptyText(el)) return;
    if (hasBlockChild(el)) return;

    if (hasElementChild(el)) {
      el.setAttribute(SKEL_ATTR, "text-block");
    } else {
      el.setAttribute(SKEL_ATTR, "bar");
    }
  }

  function markSkeletonTargets(root) {
    var scope = root && root.querySelectorAll ? root : document.body;
    if (!scope) return;
    if (scope.nodeType === 1) classifyElement(scope);
    if (!scope.querySelectorAll) return;
    var all = scope.querySelectorAll(
      "img, picture, video, canvas, i, svg, " +
      "h1, h2, h3, h4, h5, h6, p, li, dt, dd, th, td, label, span, a, button, strong, b, em, small, time, code, summary, " +
      ".square-icon-box, .rect-icon-badge, .bubble-icon, .station-map-badge, " +
      ".atm-icon, .toilet-icon, .water-icon, .pump-icon, .booth-icon, .center-icon, .node-circle"
    );
    for (var i = 0; i < all.length; i++) {
      classifyElement(all[i]);
    }
  }

  function setDomReady() {
    if (!document.documentElement) return;
    document.documentElement.setAttribute(DOM_STATE_ATTR, "ready");
    // Remove legacy whole-page blocking state if present
    document.documentElement.removeAttribute("data-sj-page-state");
  }

  function setDomLoading() {
    if (!document.documentElement) return;
    document.documentElement.setAttribute(DOM_STATE_ATTR, "loading");
    markSkeletonTargets(document.body);
  }

  function hasLoadedFontAwesome() {
    if (!document.fonts || typeof document.fonts.forEach !== "function") return true;
    var sawFa = false;
    var loadedFa = false;
    document.fonts.forEach(function (face) {
      var fam = (face.family || "").toLowerCase();
      if (fam.indexOf("font awesome") !== -1 || fam.indexOf("fontawesome") !== -1) {
        sawFa = true;
        if (face.status === "loaded") loadedFa = true;
      }
    });
    if (!sawFa) return document.fonts.status !== "loading";
    return loadedFa;
  }

  function checkFontsState() {
    var html = document.documentElement;
    if (!html) return;

    if (!document.querySelector('i[class*="fa-"]')) {
      html.setAttribute(FONTS_STATE_ATTR, "ready");
      return;
    }

    if (!document.fonts || typeof document.fonts.ready === "undefined") {
      html.setAttribute(FONTS_STATE_ATTR, "ready");
      return;
    }

    if (hasLoadedFontAwesome()) {
      html.setAttribute(FONTS_STATE_ATTR, "ready");
      return;
    }

    html.setAttribute(FONTS_STATE_ATTR, "loading");
    window.clearTimeout(fontSafetyTimer);
    fontSafetyTimer = window.setTimeout(function () {
      if (hasLoadedFontAwesome()) {
        html.setAttribute(FONTS_STATE_ATTR, "ready");
      } else {
        // Keep clean icon shimmer dots instead of ugly broken glyphs offline
        html.setAttribute(FONTS_STATE_ATTR, "fallback");
      }
    }, 2500);

    if (document.fonts.ready && typeof document.fonts.ready.then === "function") {
      document.fonts.ready.then(
        function () {
          window.clearTimeout(fontSafetyTimer);
          html.setAttribute(FONTS_STATE_ATTR, hasLoadedFontAwesome() ? "ready" : "fallback");
        },
        function () {
          window.clearTimeout(fontSafetyTimer);
          html.setAttribute(FONTS_STATE_ATTR, hasLoadedFontAwesome() ? "ready" : "fallback");
        }
      );
    }
  }

  function markImageLoaded(img) {
    img.setAttribute("data-sj-img-state", "loaded");
    img.removeAttribute("data-sj-retry-src");
  }

  function markImageSkeleton(img, originalSrc) {
    if (originalSrc && !img.getAttribute("data-sj-retry-src")) {
      img.setAttribute("data-sj-retry-src", originalSrc);
    }
    img.setAttribute("data-sj-img-state", "skeleton");
  }

  function trackImage(img) {
    if (!img || img.tagName !== "IMG") return;

    // Async decode for body/popup images so image decoding never blocks paint
    if (!isChromeElement(img) && !img.hasAttribute("decoding")) {
      img.setAttribute("decoding", "async");
    }

    if (img.getAttribute("data-sj-tracked") === "1") {
      // Re-check if src changed dynamically (e.g. popup reused for another card)
      var currentSrc = img.getAttribute("src") || "";
      if (currentSrc && !img.complete) {
        img.setAttribute("data-sj-img-state", "loading");
      }
      return;
    }
    img.setAttribute("data-sj-tracked", "1");

    var initialSrc = img.getAttribute("src") || "";

    if (img.complete) {
      if (img.naturalWidth > 0) {
        markImageLoaded(img);
      } else if (initialSrc) {
        markImageSkeleton(img, initialSrc);
      }
    } else if (initialSrc) {
      img.setAttribute("data-sj-img-state", "loading");
    }

    img.addEventListener("load", function () {
      if (img.naturalWidth > 0) {
        markImageLoaded(img);
      }
    });

    img.addEventListener("error", function () {
      // Allow inline onerror fallback (e.g. srimandir.jpg) a chance to run first
      var failedSrc = img.getAttribute("src") || initialSrc;
      window.setTimeout(function () {
        if (!img.complete || img.naturalWidth === 0) {
          markImageSkeleton(img, failedSrc);
        }
      }, 60);
    });
  }

  function trackImages(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var imgs = scope.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      trackImage(imgs[i]);
    }
  }

  function retryOfflineImages() {
    var imgs = document.querySelectorAll('img[data-sj-img-state="skeleton"][data-sj-retry-src]');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var src = img.getAttribute("data-sj-retry-src");
      if (!src) continue;
      img.setAttribute("data-sj-img-state", "loading");
      img.removeAttribute("data-sj-retry-src");
      img.setAttribute("src", src);
    }
  }

  function getHeaderOffsetPx() {
    var header = document.querySelector("header, .top-header-bar, .golden-navbar");
    if (!header || typeof header.getBoundingClientRect !== "function") return 0;
    var rect = header.getBoundingClientRect();
    if (rect.height <= 0) return 0;
    return Math.max(0, Math.round(rect.bottom));
  }

  function getFooterOffsetPx() {
    var footer = document.querySelector("footer");
    if (!footer || typeof footer.getBoundingClientRect !== "function") return 0;
    var rect = footer.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      return Math.max(0, Math.round(window.innerHeight - rect.top));
    }
    return 0;
  }

  function ensureOverlay() {
    var existing = document.getElementById(OVERLAY_ID);
    if (existing) return existing;

    var el = document.createElement("div");
    el.id = OVERLAY_ID;
    el.className = "sj-nav-skeleton-overlay";
    el.setAttribute("role", "status");
    el.setAttribute("aria-busy", "true");
    el.setAttribute("aria-label", "ପୃଷ୍ଠା ଲୋଡ୍ ହେଉଛି...");
    el.innerHTML =
      '<div class="sj-nav-skeleton-inner">' +
        '<div class="sj-nav-skeleton-head">' +
          '<span class="sj-skeleton-block sj-nav-skel-title"></span>' +
          '<span class="sj-skeleton-block sj-nav-skel-sub"></span>' +
        '</div>' +
        '<div class="sj-nav-skeleton-grid">' +
          '<div class="sj-nav-skel-card">' +
            '<span class="sj-skeleton-block sj-nav-skel-media"></span>' +
            '<span class="sj-skeleton-block sj-nav-skel-line"></span>' +
            '<span class="sj-skeleton-block sj-nav-skel-line is-short"></span>' +
          '</div>' +
          '<div class="sj-nav-skel-card">' +
            '<span class="sj-skeleton-block sj-nav-skel-media"></span>' +
            '<span class="sj-skeleton-block sj-nav-skel-line"></span>' +
            '<span class="sj-skeleton-block sj-nav-skel-line is-short"></span>' +
          '</div>' +
          '<div class="sj-nav-skel-card">' +
            '<span class="sj-skeleton-block sj-nav-skel-media"></span>' +
            '<span class="sj-skeleton-block sj-nav-skel-line"></span>' +
            '<span class="sj-skeleton-block sj-nav-skel-line is-short"></span>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    return el;
  }

  function showOverlay() {
    if (!document.body) return;
    var el = ensureOverlay();
    el.style.top = getHeaderOffsetPx() + "px";
    el.style.bottom = getFooterOffsetPx() + "px";
    el.classList.add("is-visible");
    window.clearTimeout(navSafetyTimer);
    navSafetyTimer = window.setTimeout(hideOverlay, 10000);
  }

  function hideOverlay() {
    window.clearTimeout(navShowTimer);
    window.clearTimeout(navSafetyTimer);
    navShowTimer = null;
    navSafetyTimer = null;
    var el = document.getElementById(OVERLAY_ID);
    if (el) el.classList.remove("is-visible");
  }

  function shouldShowNavSkeleton(link, event) {
    if (!link || event.defaultPrevented) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return false;
    if (link.hasAttribute("download") || link.hasAttribute("data-popup") || link.hasAttribute("data-no-skeleton")) return false;
    var target = (link.getAttribute("target") || "").toLowerCase();
    if (target && target !== "_self") return false;
    var href = (link.getAttribute("href") || "").trim();
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return false;
    try {
      var nextUrl = new URL(href, window.location.href);
      if (nextUrl.origin !== window.location.origin) return false;
      if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search && nextUrl.hash) {
        return false;
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  function showCards(container, count) {
    if (!container) return;
    var n = Math.max(1, Number(count) || 3);
    var html = "";
    for (var i = 0; i < n; i++) {
      html +=
        '<div class="sj-nav-skel-card" aria-hidden="true">' +
          '<span class="sj-skeleton-block sj-nav-skel-media"></span>' +
          '<span class="sj-skeleton-block sj-nav-skel-line"></span>' +
          '<span class="sj-skeleton-block sj-nav-skel-line is-short"></span>' +
        '</div>';
    }
    container.setAttribute("aria-busy", "true");
    container.innerHTML = html;
  }

  function showTimeline(container, count) {
    if (!container) return;
    var n = Math.max(1, Number(count) || 4);
    var html = "";
    for (var i = 0; i < n; i++) {
      html +=
        '<div class="timeline-row sj-skeleton-row" aria-hidden="true">' +
          '<div class="node-col"><span class="sj-skeleton-block sj-skeleton-circle"></span></div>' +
          '<div class="niti-item-box sj-skeleton-card">' +
            '<div class="niti-item-top"><span class="sj-skeleton-block sj-skeleton-title"></span><span class="sj-skeleton-block sj-skeleton-pill"></span></div>' +
            '<div class="niti-time-line"><span class="sj-skeleton-block sj-skeleton-line"></span><span class="sj-skeleton-block sj-skeleton-line is-short"></span></div>' +
          '</div>' +
          '<div class="right-mark-col"><span class="sj-skeleton-block sj-skeleton-circle is-sm"></span></div>' +
        '</div>';
    }
    container.setAttribute("aria-busy", "true");
    container.innerHTML = html;
  }

  function clear(container) {
    if (!container) return;
    container.removeAttribute("aria-busy");
  }

  function trackPromise(promise, container) {
    if (container && container.setAttribute) {
      container.setAttribute("aria-busy", "true");
    }
    if (!promise || typeof promise.then !== "function") {
      if (container) clear(container);
      return promise;
    }
    return promise.then(
      function (res) {
        if (container) clear(container);
        return res;
      },
      function (err) {
        if (container) clear(container);
        throw err;
      }
    );
  }

  function init() {
    // 1. Mark & reveal DOM immediately on DOMContentLoaded — never blocked by
    //    slow photos, external CDN fonts, or backend API requests.
    markSkeletonTargets(document.body);
    setDomReady();
    if (!userHasInteractedScroll && !hasValidHashTarget() && !hasLiveTimelineItem()) {
      scrollToTopInstant();
    }

    // 2. Track EVERY image independently (header/nav logos, body, popups)
    trackImages(document);

    // 3. Track web fonts / Font Awesome icons independently
    checkFontsState();

    // 4. Observe dynamic DOM nodes & popup/modal openings
    if (typeof MutationObserver === "function" && document.body) {
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === "childList") {
            var added = m.addedNodes;
            for (var j = 0; j < added.length; j++) {
              var node = added[j];
              if (!node || node.nodeType !== 1) continue;
              if (node.tagName === "IMG") {
                trackImage(node);
              } else if (node.querySelectorAll) {
                trackImages(node);
              }
            }
          } else if (m.type === "attributes") {
            var t = m.target;
            if (!t || t.nodeType !== 1) continue;
            if (t.tagName === "IMG" && m.attributeName === "src") {
              var nextSrc = t.getAttribute("src") || "";
              if (nextSrc && (!t.complete || t.naturalWidth === 0)) {
                t.setAttribute("data-sj-img-state", "loading");
              }
              trackImage(t);
            } else if (
              m.attributeName === "class" &&
              t.classList &&
              (t.classList.contains("modal-backdrop") || t.classList.contains("card-popup-backdrop")) &&
              (t.classList.contains("show") || t.classList.contains("open") || t.classList.contains("active"))
            ) {
              trackImages(t);
            }
          }
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["src", "class"]
      });
    }

    // 5. Scoped body-only skeleton overlay on slow (>120ms) or offline internal nav
    //    (header, nav, and footer stay 100% crisp & clickable!)
    document.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!shouldShowNavSkeleton(link, event)) return;
      window.clearTimeout(navShowTimer);
      var isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
      if (isOffline) {
        showOverlay();
      } else {
        navShowTimer = window.setTimeout(showOverlay, 120);
      }
    });

    window.addEventListener("pageshow", function (event) {
      hideOverlay();
      if (
        !hasValidHashTarget() &&
        !hasLiveTimelineItem() &&
        ((event && event.persisted) || !userHasInteractedScroll)
      ) {
        scrollToTopInstant();
      }
    });
    window.addEventListener("online", function () {
      hideOverlay();
      retryOfflineImages();
      checkFontsState();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") hideOverlay();
    });
  }

  window.PortalSkeleton = {
    setLoading: setDomLoading,
    setReady: setDomReady,
    refresh: markSkeletonTargets,
    checkFonts: checkFontsState,
    trackPromise: trackPromise,
    trackImages: trackImages,
    showCards: showCards,
    showTimeline: showTimeline,
    showOverlay: showOverlay,
    hideOverlay: hideOverlay,
    clear: clear
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
