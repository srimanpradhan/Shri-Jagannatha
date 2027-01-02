/**
 * Shri Jagannatha Dham — Centralized Portal Configuration & Path Helpers
 * --------------------------------------------------------------------------
 * Single source of truth for existing Spring Boot backend endpoints,
 * supported languages, and GitHub Pages–compatible asset/page resolution.
 * Zero dependencies.
 */
(function () {
  "use strict";

  var EXISTING = window.PORTAL_CONFIG && typeof window.PORTAL_CONFIG === "object"
    ? window.PORTAL_CONFIG
    : {};

  var BACKEND_ORIGIN = "https://shri-jagannatha-backend.onrender.com";

  var LANGUAGE_ALIASES = Object.freeze({
    or: "or",
    od: "or",
    ory: "or",
    hi: "hi",
    hin: "hi",
    en: "en",
    eng: "en"
  });

  var LANGUAGES = Object.freeze({
    or: Object.freeze({ code: "or", label: "ଓଡ଼ିଆ", dir: "webpages/odia/html", homeFile: "home.html", available: true }),
    hi: Object.freeze({ code: "hi", label: "हिन्दी", dir: "webpages/hindi", homeFile: "home.html", available: false }),
    en: Object.freeze({ code: "en", label: "English", dir: "webpages/english", homeFile: "home.html", available: false })
  });

  // Exact existing Spring Boot REST endpoints and Spring Security form login/logout routes
  var ENDPOINTS = Object.freeze({
    garudaChat: "/api/garuda/chat",
    languages: "/api/languages",
    darshanStatus: "/api/darshan/status",
    noticesPublished: "/api/notices/published",
    noticesAdmin: "/api/notices",
    nitiPublished: "/api/niti-items/published",
    nitiAdmin: "/api/niti-items/admin",
    hundiPublished: "/api/hundi/published",
    hundiAdmin: "/api/hundi/admin",
    mahaprasadaPublished: "/api/mahaprasada/published",
    mahaprasadaAdmin: "/api/mahaprasada/admin",
    mahaprasadaItemsPublished: "/api/mahaprasada-items/published",
    mahaprasadaItemsAdmin: "/api/mahaprasada-items/admin",
    galleryPublished: "/api/gallery/published",
    galleryAdmin: "/api/gallery/admin",
    csrf: "/api/csrf",
    bhaktaAuth: "/api/bhakta/auth",
    quiz: "/api/quiz",
    mediaList: "/api/media",
    mediaUpload: "/api/media/upload",
    sangeetPublished: "/api/music/songs",
    musicAdminSongs: "/api/music/admin/songs",
    login: "/login",
    logout: "/logout"
  });

  var CURRENT_SCRIPT_SRC = (function () {
    if (document.currentScript && document.currentScript.src) {
      return document.currentScript.src;
    }
    var scripts = document.querySelectorAll('script[src*="portal-config.js"]');
    return scripts.length ? scripts[scripts.length - 1].src : "";
  })();

  function normalizeLanguage(raw) {
    if (typeof raw !== "string") return "";
    var base = raw.trim().toLowerCase().split(/[-_]/)[0];
    return LANGUAGE_ALIASES[base] || (LANGUAGES[base] ? base : "");
  }

  function getCurrentLanguage() {
    var htmlLang = normalizeLanguage(document.documentElement.getAttribute("lang"));
    return htmlLang || "or";
  }

  function getRootBaseUrl() {
    if (CURRENT_SCRIPT_SRC) {
      try {
        // portal-config.js lives at <site-root>/js/portal-config.js
        return new URL("../", CURRENT_SCRIPT_SRC).href;
      } catch (_err) {
        // Fall through
      }
    }
    return "";
  }

  function resolveFromRoot(relativePath) {
    var clean = String(relativePath || "").replace(/^\/+/, "");
    var rootBase = getRootBaseUrl();
    if (rootBase) {
      try {
        return new URL(clean, rootBase).href;
      } catch (_err) {
        // Fall through
      }
    }
    return clean;
  }

  function shouldUseSameOriginProxy() {
    if (typeof window === "undefined" || !window.location) return false;
    var protocol = String(window.location.protocol || "").toLowerCase();
    var hostname = String(window.location.hostname || "").toLowerCase();
    if (protocol !== "http:" && protocol !== "https:") return false;
    // Static hosts like GitHub Pages have no Express reverse proxy
    if (/\.github\.io$/i.test(hostname)) return false;
    return true;
  }

  var hasExplicitApiBase = typeof EXISTING.apiBaseUrl === "string";
  var apiBaseUrl = hasExplicitApiBase ? EXISTING.apiBaseUrl : BACKEND_ORIGIN;
  var useProxy = !hasExplicitApiBase && shouldUseSameOriginProxy();

  var endpoints = Object.freeze(
    Object.assign({}, ENDPOINTS, EXISTING.endpoints && typeof EXISTING.endpoints === "object" ? EXISTING.endpoints : {})
  );

  function getRequestBaseUrl() {
    if (typeof window.PORTAL_CONFIG === "object" && window.PORTAL_CONFIG.apiBaseUrl !== BACKEND_ORIGIN && window.PORTAL_CONFIG.apiBaseUrl !== apiBaseUrl) {
      return String(window.PORTAL_CONFIG.apiBaseUrl || "").trim().replace(/\/+$/, "");
    }
    if (useProxy) {
      return "";
    }
    return String((window.PORTAL_CONFIG && window.PORTAL_CONFIG.apiBaseUrl) || apiBaseUrl || "").trim().replace(/\/+$/, "");
  }

  function buildApiUrl(endpointKey, suffix) {
    var rawPath = String(endpoints[endpointKey] || endpointKey || "").trim();
    if (!rawPath) return "";
    var pathPart = rawPath.charAt(0) === "/" ? rawPath : "/" + rawPath;
    if (suffix !== undefined && suffix !== null && String(suffix).trim() !== "") {
      var cleanSuffix = String(suffix).trim();
      pathPart += cleanSuffix.charAt(0) === "/" ? cleanSuffix : "/" + cleanSuffix;
    }
    var base = getRequestBaseUrl();
    return base ? base + pathPart : pathPart;
  }

  function resolveBackendMediaUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    var clean = rawUrl.trim();
    if (!clean) return "";
    if (/^(https?:|data:|blob:)/i.test(clean)) return clean;
    if (clean.charAt(0) === "/") {
      return BACKEND_ORIGIN + clean;
    }
    return clean;
  }

  var config = {
    apiBaseUrl: apiBaseUrl,
    backendOrigin: BACKEND_ORIGIN,
    useSameOriginProxy: useProxy,
    endpoints: endpoints,
    timeoutMs: Number(EXISTING.timeoutMs) > 0 ? Number(EXISTING.timeoutMs) : 45000,
    languages: LANGUAGES,
    languageAliases: LANGUAGE_ALIASES,
    normalizeLanguage: normalizeLanguage,
    getCurrentLanguage: getCurrentLanguage,
    getRequestBaseUrl: getRequestBaseUrl,
    resolveFromRoot: resolveFromRoot,
    resolveBackendMediaUrl: resolveBackendMediaUrl,
    buildApiUrl: buildApiUrl
  };

  window.PORTAL_CONFIG = config;

  // Keep focused inputs balanced right above the mobile soft keyboard (never hidden underneath, never shoved too high)
  (function initKeyboardBalancer() {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (!window.visualViewport) return;

    var NON_TEXT_TYPES = /^(checkbox|radio|file|range|hidden|button|submit|reset|image|color)$/i;
    var activeInput = null;
    var adjustTimer = null;

    function isEditableControl(el) {
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toUpperCase();
      if (tag === "TEXTAREA" || tag === "SELECT") return !el.disabled;
      if (tag === "INPUT") {
        if (el.disabled || el.readOnly) return false;
        return !NON_TEXT_TYPES.test(String(el.type || "text"));
      }
      return Boolean(el.isContentEditable);
    }

    function getFixedTopOffset() {
      var header = document.querySelector(".top-header-bar:not([hidden]), .golden-navbar");
      if (!header) return 16;
      var style = window.getComputedStyle(header);
      if (style.display === "none" || style.visibility === "hidden") return 16;
      var rect = header.getBoundingClientRect();
      return (rect.height > 0 ? Math.min(rect.height, 140) : 0) + 14;
    }

    function findScrollableModalBody(el) {
      var modal = el && el.closest ? el.closest(".modal-backdrop.show, .sangeet-modal-backdrop:not([hidden])") : null;
      if (!modal) return null;
      var node = el.parentElement;
      while (node && node !== modal) {
        var st = window.getComputedStyle(node);
        if ((st.overflowY === "auto" || st.overflowY === "scroll") && node.scrollHeight > node.clientHeight + 2) {
          return node;
        }
        node = node.parentElement;
      }
      return modal.querySelector(".modal-body, .sangeet-modal-body") || null;
    }

    function syncKeyboardStateAndPosition(shouldScroll) {
      var vv = window.visualViewport;
      if (!vv) return;
      var kbHeight = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
      var keyboardOpen = kbHeight > 120;
      var root = document.documentElement;

      if (keyboardOpen) {
        root.classList.add("sj-keyboard-open");
        root.style.setProperty("--kb-offset", Math.round(kbHeight) + "px");
        root.style.setProperty("--vv-height", Math.round(vv.height) + "px");
      } else {
        root.classList.remove("sj-keyboard-open");
        root.style.removeProperty("--kb-offset");
        root.style.removeProperty("--vv-height");
        if (!shouldScroll) return;
      }

      if (!shouldScroll || !activeInput || !document.contains(activeInput)) return;

      var rect = activeInput.getBoundingClientRect();
      var modalBackdrop = activeInput.closest ? activeInput.closest(".modal-backdrop.show, .sangeet-modal-backdrop:not([hidden])") : null;

      if (modalBackdrop) {
        var scroller = findScrollableModalBody(activeInput);
        if (!scroller) return;
        var sRect = scroller.getBoundingClientRect();
        var mTopSafe = sRect.top + 12;
        var mBottomSafe = Math.min(sRect.bottom, vv.offsetTop + vv.height) - 16;
        var mAvailH = Math.max(60, mBottomSafe - mTopSafe);
        if (rect.top >= mTopSafe && rect.bottom <= mBottomSafe) return;

        var mDelta = 0;
        if (rect.bottom > mBottomSafe) {
          var mCushion = Math.min(44, Math.max(18, Math.round(mAvailH * 0.2)));
          mDelta = rect.bottom - (mBottomSafe - mCushion);
          var mMaxUp = rect.top - mTopSafe;
          if (mDelta > mMaxUp) mDelta = mMaxUp;
        } else if (rect.top < mTopSafe) {
          mDelta = rect.top - mTopSafe - 10;
        }
        if (Math.abs(mDelta) > 4) {
          scroller.scrollBy({ top: mDelta, behavior: "smooth" });
        }
        return;
      }

      // Only run outer-page scroll when keyboard is open or viewport is mobile/tablet compact
      if (!keyboardOpen && window.innerWidth > 1024) return;

      var topSafe = getFixedTopOffset();
      var visibleBottom = vv.offsetTop + vv.height;
      var bottomSafe = visibleBottom - 20;
      var availH = Math.max(80, bottomSafe - topSafe);

      // Already comfortably visible above keyboard and below header — don't jump!
      if (rect.top >= topSafe && rect.bottom <= bottomSafe) {
        return;
      }

      var delta = 0;
      if (rect.bottom > bottomSafe) {
        // Place the input nicely ~22% above the keyboard top edge (balanced, not glued or too high)
        var cushion = Math.min(54, Math.max(22, Math.round(availH * 0.22)));
        delta = rect.bottom - (bottomSafe - cushion);
        // Never push the input up behind the fixed top header
        var maxUp = rect.top - topSafe;
        if (delta > maxUp) delta = maxUp;
      } else if (rect.top < topSafe) {
        delta = rect.top - topSafe - 12;
      }

      if (Math.abs(delta) > 4) {
        window.scrollBy({ top: delta, behavior: "smooth" });
      }
    }

    function scheduleSync(delayMs, shouldScroll) {
      if (adjustTimer !== null) window.clearTimeout(adjustTimer);
      adjustTimer = window.setTimeout(function () {
        adjustTimer = null;
        syncKeyboardStateAndPosition(shouldScroll);
      }, delayMs);
    }

    document.addEventListener("focusin", function (e) {
      if (isEditableControl(e.target)) {
        activeInput = e.target;
        scheduleSync(180, true);
      }
    }, true);

    document.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (!isEditableControl(document.activeElement)) {
          activeInput = null;
          syncKeyboardStateAndPosition(false);
        }
      }, 120);
    }, true);

    window.visualViewport.addEventListener("resize", function () {
      scheduleSync(80, Boolean(activeInput));
    });
  })();
})();

