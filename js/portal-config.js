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
})();
