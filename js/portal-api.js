/**
 * Shri Jagannatha Dham — Shared Spring Boot API & Session/CSRF Client
 * --------------------------------------------------------------------------
 * Connects frontend pages to the existing Spring Boot backend APIs:
 * - Public GET endpoints (no auth required)
 * - Spring Security form login (/login with _csrf), session cookie (JSESSIONID),
 *   CSRF protection (X-CSRF-TOKEN / _csrf), and ADMIN role enforcement
 * - Shared data normalization across home.html, niti.html, mahaprasada.html,
 *   and admin.html so every page uses the same backend contracts.
 */
(function () {
  "use strict";

  var PORTAL = window.PORTAL_CONFIG;
  var csrfTokenCache = "";

  function getUrl(key, suffix) {
    if (PORTAL && typeof PORTAL.buildApiUrl === "function") {
      return PORTAL.buildApiUrl(key, suffix);
    }
    return "";
  }

  function getCredentialsMode() {
    return PORTAL && PORTAL.useSameOriginProxy ? "same-origin" : "include";
  }

  function resolveMediaUrl(rawUrl) {
    if (PORTAL && typeof PORTAL.resolveBackendMediaUrl === "function") {
      return PORTAL.resolveBackendMediaUrl(rawUrl);
    }
    return typeof rawUrl === "string" ? rawUrl.trim() : "";
  }

  function isLoginRedirectResponse(res) {
    if (!res) return false;
    if (res.status === 401) return true;
    if (res.redirected && /\/login(\?|$|#)/i.test(String(res.url || ""))) return true;
    var loc = res.headers && res.headers.get ? String(res.headers.get("location") || "") : "";
    if ((res.status === 301 || res.status === 302 || res.status === 303) && /\/login(\?|$|#)/i.test(loc)) {
      return true;
    }
    return false;
  }

  function extractCsrfFromHtml(htmlText) {
    if (!htmlText || typeof htmlText !== "string") return "";
    try {
      if (typeof DOMParser === "function") {
        var doc = new DOMParser().parseFromString(htmlText, "text/html");
        var input = doc.querySelector('input[name="_csrf"]');
        if (input && input.value) return String(input.value).trim();
      }
    } catch (_err) {
      // Fallback regex if DOMParser is unavailable
    }
    var m1 = htmlText.match(/name=["']_csrf["'][^>]*value=["']([^"']+)["']/i);
    if (m1 && m1[1]) return m1[1].trim();
    var m2 = htmlText.match(/value=["']([^"']+)["'][^>]*name=["']_csrf["']/i);
    return m2 && m2[1] ? m2[1].trim() : "";
  }

  function extractCookie(name) {
    if (typeof document === "undefined" || !document.cookie) return "";
    var target = name + "=";
    var parts = document.cookie.split(";");
    for (var i = 0; i < parts.length; i++) {
      var trimmed = parts[i].trim();
      if (trimmed.indexOf(target) === 0) {
        return decodeURIComponent(trimmed.slice(target.length));
      }
    }
    return "";
  }

  async function fetchCsrfToken(forceRefresh) {
    if (!forceRefresh && csrfTokenCache) return csrfTokenCache;
    var cookieToken = extractCookie("XSRF-TOKEN");
    if (!forceRefresh && cookieToken) {
      csrfTokenCache = cookieToken;
      return csrfTokenCache;
    }
    var res = await fetch(getUrl("login"), {
      method: "GET",
      credentials: getCredentialsMode(),
      headers: { Accept: "text/html" },
      cache: "no-store"
    });
    var html = "";
    try {
      html = await res.text();
    } catch (_err) {
      html = "";
    }
    var token = extractCsrfFromHtml(html) || extractCookie("XSRF-TOKEN");
    if (token) {
      csrfTokenCache = token;
    }
    return csrfTokenCache;
  }

  async function parseResponseBody(res) {
    var contentType = String((res.headers && res.headers.get("content-type")) || "").toLowerCase();
    var rawText = "";
    try {
      rawText = await res.text();
    } catch (_err) {
      rawText = "";
    }
    var data = null;
    if (rawText && rawText.trim() && (contentType.indexOf("json") !== -1 || rawText.trim().charAt(0) === "{" || rawText.trim().charAt(0) === "[")) {
      try {
        data = JSON.parse(rawText);
      } catch (_err) {
        data = null;
      }
    }
    return { contentType: contentType, rawText: rawText, data: data };
  }

  async function request(endpointKey, options) {
    var opts = options || {};
    var method = String(opts.method || "GET").toUpperCase();
    var isMutation = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
    var url = getUrl(endpointKey, opts.suffix);
    if (opts.query && typeof opts.query === "object") {
      var qs = new URLSearchParams();
      Object.keys(opts.query).forEach(function (k) {
        if (opts.query[k] !== undefined && opts.query[k] !== null && String(opts.query[k]) !== "") {
          qs.set(k, String(opts.query[k]));
        }
      });
      var queryStr = qs.toString();
      if (queryStr) url += (url.indexOf("?") === -1 ? "?" : "&") + queryStr;
    }

    var headers = Object.assign({ Accept: "application/json" }, opts.headers || {});
    var body = opts.body;
    if (opts.json !== undefined) {
      headers["Content-Type"] = "application/json; charset=UTF-8";
      body = JSON.stringify(opts.json);
    }

    if (isMutation && opts.csrf !== false) {
      try {
        var token = await fetchCsrfToken(Boolean(opts.forceCsrf));
        if (token) {
          headers["X-CSRF-TOKEN"] = token;
          headers["X-XSRF-TOKEN"] = token;
        }
      } catch (_err) {
        // Proceed; server will respond with 403 if CSRF is missing
      }
    }

    var isAdminEndpoint = /Admin$/.test(endpointKey) || endpointKey === "mediaList" || endpointKey === "mediaUpload";
    var defaultTimeoutMs = (!isMutation && !isAdminEndpoint)
      ? 10000
      : ((PORTAL && PORTAL.timeoutMs) || 30000);
    var timeoutMs = Number(opts.timeoutMs) > 0 ? Number(opts.timeoutMs) : defaultTimeoutMs;
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { controller.abort(); }, timeoutMs) : null;

    try {
      var res = await fetch(url, {
        method: method,
        headers: headers,
        body: body,
        credentials: opts.credentials || getCredentialsMode(),
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });

      if (isLoginRedirectResponse(res)) {
        return {
          ok: false,
          status: res.status,
          unauthenticated: true,
          forbidden: false,
          error: "Authentication required",
          data: null
        };
      }

      var parsed = await parseResponseBody(res);
      var looksLikeLoginHtml = parsed.contentType.indexOf("text/html") !== -1 && /action=["']\/login["']|name=["']username["']/i.test(parsed.rawText);
      if (looksLikeLoginHtml) {
        return {
          ok: false,
          status: 401,
          unauthenticated: true,
          forbidden: false,
          error: "Authentication required",
          data: null
        };
      }

      if (!res.ok) {
        var msg = (parsed.data && (parsed.data.message || parsed.data.error)) || parsed.rawText.slice(0, 200) || ("HTTP " + res.status);
        return {
          ok: false,
          status: res.status,
          unauthenticated: res.status === 401,
          forbidden: res.status === 403,
          error: msg,
          data: parsed.data
        };
      }

      return {
        ok: true,
        status: res.status,
        unauthenticated: false,
        forbidden: false,
        error: "",
        data: parsed.data !== null ? parsed.data : parsed.rawText
      };
    } catch (err) {
      var isTimeout = err && err.name === "AbortError";
      return {
        ok: false,
        status: 0,
        unauthenticated: false,
        forbidden: false,
        error: isTimeout ? "Request timed out" : ((err && err.message) || "Network error"),
        data: null
      };
    } finally {
      if (timer !== null) window.clearTimeout(timer);
    }
  }

  async function login(username, password) {
    var user = String(username || "").trim();
    var pass = String(password || "");
    if (!user || !pass) {
      return { ok: false, error: "Username and password are required." };
    }

    var csrfToken = "";
    try {
      csrfToken = await fetchCsrfToken(true);
    } catch (err) {
      return { ok: false, error: "Could not load CSRF token from /login." };
    }
    if (!csrfToken) {
      return { ok: false, error: "CSRF token missing from /login page." };
    }

    var form = new URLSearchParams();
    form.set("username", user);
    form.set("password", pass);
    form.set("_csrf", csrfToken);

    try {
      var res = await fetch(getUrl("login"), {
        method: "POST",
        credentials: getCredentialsMode(),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "text/html,application/json"
        },
        body: form.toString(),
        cache: "no-store"
      });

      var finalUrl = String(res.url || "");
      var bodyText = "";
      try {
        bodyText = await res.text();
      } catch (_err) {
        bodyText = "";
      }

      var failedUrl = /[?&]error\b/i.test(finalUrl);
      var failedBody = /Invalid credentials|Bad credentials|alert-danger/i.test(bodyText) && /name=["']username["']/i.test(bodyText);
      if (!res.ok || failedUrl || failedBody) {
        csrfTokenCache = extractCsrfFromHtml(bodyText) || "";
        return { ok: false, status: res.status, error: "Invalid username or password." };
      }

      // Refresh CSRF token bound to the newly authenticated session
      var postLoginToken = extractCsrfFromHtml(bodyText);
      csrfTokenCache = postLoginToken || "";
      if (!csrfTokenCache) {
        try {
          await fetchCsrfToken(true);
        } catch (_err) {
          // Will be retried on first mutation
        }
      }

      // Confirm session is actually authorized for ADMIN endpoints
      var probe = await request("noticesAdmin", { method: "GET" });
      if (probe.unauthenticated) {
        csrfTokenCache = "";
        return { ok: false, status: 401, error: "Login did not establish an active session." };
      }
      if (probe.forbidden) {
        return { ok: false, status: 403, forbidden: true, error: "This account does not have ADMIN access." };
      }

      return { ok: true, status: 200 };
    } catch (err) {
      return { ok: false, error: (err && err.message) || "Unable to reach /login." };
    }
  }

  async function logout() {
    var token = "";
    try {
      token = await fetchCsrfToken(false);
    } catch (_err) {
      token = "";
    }
    var form = new URLSearchParams();
    if (token) form.set("_csrf", token);
    try {
      var res = await fetch(getUrl("logout"), {
        method: "POST",
        credentials: getCredentialsMode(),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "text/html"
        },
        body: form.toString(),
        cache: "no-store"
      });
      csrfTokenCache = "";
      return { ok: res.ok || res.redirected, status: res.status };
    } catch (err) {
      csrfTokenCache = "";
      return { ok: false, error: (err && err.message) || "Logout failed" };
    }
  }

  async function checkAdminSession() {
    var probe = await request("noticesAdmin", { method: "GET" });
    if (probe.ok) return { authenticated: true, authorized: true };
    if (probe.forbidden) return { authenticated: true, authorized: false, error: "ADMIN role required." };
    if (probe.unauthenticated) return { authenticated: false, authorized: false };
    return { authenticated: false, authorized: false, error: probe.error };
  }

  // Shared DTO mappers used across home.html, niti.html, mahaprasada.html, and admin.html
  function mapDarshanLabel(rawType) {
    var upper = String(rawType || "").trim().toUpperCase();
    if (upper === "SAHANAMELA") return "ସାହାଣ ମେଳା ଦର୍ଶନ";
    if (upper === "BHITARA" || upper === "BHITARA_KATHA") return "ଭିତର କାଠ";
    if (upper === "BAHARA" || upper === "BAHARA_KATHA") return "ବାହାର କାଠ";
    if (!upper) return "ଦର୍ଶନ";
    return upper.replace(/_/g, " ");
  }

  function mapDarshanFromApi(dto) {
    if (!dto || typeof dto !== "object") return null;
    var rawStatus = String(dto.status || "").trim().toUpperCase();
    var isClosed = rawStatus === "CLOSED" || rawStatus === "CLOSE" || rawStatus === "INACTIVE";
    var rawType = String(dto.darshanType || dto.type || "").trim().toUpperCase();
    return {
      id: dto.id,
      status: isClosed ? "closed" : "open",
      rawStatus: rawStatus || (isClosed ? "CLOSED" : "OPEN"),
      type: rawType || "BAHARA_KATHA",
      rawType: rawType || "BAHARA_KATHA",
      label: mapDarshanLabel(rawType),
      updatedAt: typeof dto.updatedAt === "string" ? dto.updatedAt : ""
    };
  }

  function normalizeTimelineStatus(rawStatus) {
    var s = String(rawStatus || "").trim();
    var upper = s.toUpperCase();
    if (s === "ଚାଲୁଅଛି" || upper === "LIVE" || upper === "ONGOING" || upper === "IN_PROGRESS" || upper === "RUNNING") {
      return { odia: "ଚାଲୁଅଛି", code: "live" };
    }
    if (s === "ଆଗାମୀ" || upper === "UPCOMING" || upper === "NEXT" || upper === "SCHEDULED") {
      return { odia: "ଆଗାମୀ", code: "upcoming" };
    }
    if (s === "ସମ୍ପୂର୍ଣ୍ଣ" || upper === "COMPLETED" || upper === "DONE" || upper === "FINISHED") {
      return { odia: "ସମ୍ପୂର୍ଣ୍ଣ", code: "done" };
    }
    return { odia: "ଅପେକ୍ଷାରତ", code: "pending" };
  }

  function mapNitiItemFromApi(item, idx) {
    if (!item || typeof item !== "object") return null;
    var st = normalizeTimelineStatus(item.status || item.nitiStatus || item.state);
    var photo = resolveMediaUrl(item.imageUrl || item.photoUrl || item.mediaUrl || item.photo || "");
    return {
      id: item.id !== undefined && item.id !== null ? String(item.id) : "niti_" + idx,
      rawId: item.id,
      no: Number(item.displayOrder || item.sortOrder || item.orderIndex || item.sequenceOrder || item.no || (idx + 1)) || (idx + 1),
      title: String(item.title || item.name || item.nitiName || "").trim() || "ନୀତି",
      startTime: String(item.startTime || item.startTimeLabel || "").trim(),
      endTime: String(item.endTime || item.endTimeLabel || "").trim(),
      status: st.odia,
      state: st.code,
      nitiType: String(item.nitiType || item.category || item.type || "DAILY").trim(),
      photo: photo,
      info: String(item.description || item.content || item.info || item.details || "").trim(),
      languageCode: String(item.languageCode || "").trim(),
      isPublished: Boolean(item.isPublished !== false && item.published !== false),
      raw: item
    };
  }

  function mapMahaprasadaItemFromApi(item, idx) {
    if (!item || typeof item !== "object") return null;
    var st = normalizeTimelineStatus(item.status || item.state);
    var photo = resolveMediaUrl(item.imageUrl || item.photoUrl || item.mediaUrl || item.photo || "");
    return {
      id: item.id !== undefined && item.id !== null ? String(item.id) : "maha_" + idx,
      rawId: item.id,
      no: Number(item.displayOrder || item.sortOrder || item.orderIndex || item.no || (idx + 1)) || (idx + 1),
      title: String(item.title || item.name || item.itemName || "").trim() || "ମହାପ୍ରସାଦ",
      startTime: String(item.startTime || item.startTimeLabel || item.servingTime || "").trim(),
      endTime: String(item.endTime || item.endTimeLabel || "").trim(),
      status: st.odia,
      state: st.code,
      photo: photo,
      info: String(item.description || item.content || item.info || item.details || "").trim(),
      languageCode: String(item.languageCode || "").trim(),
      isPublished: Boolean(item.isPublished !== false && item.published !== false),
      raw: item
    };
  }

  function filterByLanguage(list, langCode) {
    if (!Array.isArray(list)) return [];
    var target = String(langCode || "or").trim().toLowerCase();
    var matched = list.filter(function (item) {
      return item && String(item.languageCode || "").trim().toLowerCase() === target;
    });
    return matched.length ? matched : list;
  }

  function uploadMedia(file) {
    var fd = new FormData();
    fd.append("file", file);
    return request("mediaUpload", {
      method: "POST",
      body: fd,
      timeoutMs: 60000
    });
  }

  window.PortalAPI = {
    request: request,
    fetchCsrfToken: fetchCsrfToken,
    login: login,
    logout: logout,
    checkAdminSession: checkAdminSession,
    uploadMedia: uploadMedia,
    resolveMediaUrl: resolveMediaUrl,
    filterByLanguage: filterByLanguage,
    mapDarshanLabel: mapDarshanLabel,
    mapDarshanFromApi: mapDarshanFromApi,
    normalizeTimelineStatus: normalizeTimelineStatus,
    mapNitiItemFromApi: mapNitiItemFromApi,
    mapMahaprasadaItemFromApi: mapMahaprasadaItemFromApi,

    // Public read endpoints
    getLanguages: function () { return request("languages"); },
    getDarshanStatus: function () { return request("darshanStatus"); },
    getPublishedNotices: function () { return request("noticesPublished"); },
    getPublishedNitiItems: function (segment) { return request("nitiPublished", { suffix: segment || "or" }); },
    getPublishedHundi: function () { return request("hundiPublished"); },
    getPublishedMahaprasada: function () { return request("mahaprasadaPublished"); },
    getPublishedMahaprasadaItems: function () { return request("mahaprasadaItemsPublished"); },

    // Admin endpoints (require Spring Security session + ADMIN role + CSRF)
    updateDarshanStatus: function (payload) { return request("darshanStatus", { method: "PUT", json: payload }); },
    listNotices: function () { return request("noticesAdmin"); },
    createNotice: function (payload) { return request("noticesAdmin", { method: "POST", json: payload }); },
    updateNotice: function (id, payload) { return request("noticesAdmin", { method: "PUT", suffix: String(id), json: payload }); },
    deleteNotice: function (id) { return request("noticesAdmin", { method: "DELETE", suffix: String(id) }); },
    listAdminNitiItems: function () { return request("nitiAdmin"); },
    createNitiItem: function (payload) { return request("nitiAdmin", { method: "POST", json: payload }); },
    updateNitiItem: function (id, payload) { return request("nitiAdmin", { method: "PUT", suffix: String(id), json: payload }); },
    deleteNitiItem: function (id) { return request("nitiAdmin", { method: "DELETE", suffix: String(id) }); },
    listAdminHundi: function () { return request("hundiAdmin"); },
    createHundi: function (payload) { return request("hundiAdmin", { method: "POST", json: payload }); },
    updateHundi: function (id, payload) { return request("hundiAdmin", { method: "PUT", suffix: String(id), json: payload }); },
    deleteHundi: function (id) { return request("hundiAdmin", { method: "DELETE", suffix: String(id) }); },
    listAdminMahaprasada: function () { return request("mahaprasadaAdmin"); },
    createMahaprasada: function (payload) { return request("mahaprasadaAdmin", { method: "POST", json: payload }); },
    updateMahaprasada: function (id, payload) { return request("mahaprasadaAdmin", { method: "PUT", suffix: String(id), json: payload }); },
    deleteMahaprasada: function (id) { return request("mahaprasadaAdmin", { method: "DELETE", suffix: String(id) }); },
    listAdminMahaprasadaItems: function () { return request("mahaprasadaItemsAdmin"); },
    createMahaprasadaItem: function (payload) { return request("mahaprasadaItemsAdmin", { method: "POST", json: payload }); },
    updateMahaprasadaItem: function (id, payload) { return request("mahaprasadaItemsAdmin", { method: "PUT", suffix: String(id), json: payload }); },
    deleteMahaprasadaItem: function (id) { return request("mahaprasadaItemsAdmin", { method: "DELETE", suffix: String(id) }); },
    listMedia: function () { return request("mediaList"); }
  };
})();
