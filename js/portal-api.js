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
    var res = await fetch(getUrl("csrf"), {
      method: "GET",
      credentials: getCredentialsMode(),
      headers: { Accept: "application/json" },
      cache: "no-store"
    });
    if (!res.ok) {
      throw new Error("Could not load CSRF token (HTTP " + res.status + ").");
    }
    var payload = await res.json();
    var token = payload && typeof payload.token === "string" ? payload.token.trim() : "";
    if (!token) throw new Error("CSRF token missing from /api/csrf.");
    csrfTokenCache = token;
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
        return {
          ok: false,
          status: 0,
          forbidden: true,
          error: "Could not load a fresh CSRF token. Please retry the action."
        };
      }
    }

    var isAdminEndpoint = /Admin$/.test(endpointKey) || endpointKey === "mediaList" || endpointKey === "mediaUpload" || endpointKey === "musicAdminSongs";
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
        if (isMutation && opts.csrf !== false && !opts._retriedCsrf && res.status === 403 && endpointKey !== "login" && endpointKey !== "logout") {
          try {
            csrfTokenCache = "";
            await fetchCsrfToken(true);
            return await request(endpointKey, Object.assign({}, opts, { forceCsrf: false, _retriedCsrf: true }));
          } catch (_retryErr) {
            // Fall through to standard 403 error return
          }
        }
        var msg = (parsed.data && (parsed.data.message || parsed.data.error)) || parsed.rawText.slice(0, 200) || ("HTTP " + res.status);
        return {
          ok: false,
          status: res.status,
          unauthenticated: res.status === 401,
          forbidden: res.status === 403,
          error: msg,
          data: parsed.data,
          rawText: parsed.rawText
        };
      }

      return {
        ok: true,
        status: res.status,
        unauthenticated: false,
        forbidden: false,
        error: "",
        data: parsed.data !== null ? parsed.data : parsed.rawText,
        rawText: parsed.rawText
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
      return { ok: false, error: "Could not load CSRF token from /api/csrf." };
    }
    if (!csrfToken) {
      return { ok: false, error: "CSRF token missing from /api/csrf." };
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

      // Confirm session is actually authorized for ADMIN endpoints and keep probe data for instant boot
      var probe = await request("noticesAdmin", { method: "GET" });
      if (probe.unauthenticated) {
        csrfTokenCache = "";
        return { ok: false, status: 401, error: "Login did not establish an active session." };
      }
      if (probe.forbidden) {
        return { ok: false, status: 403, forbidden: true, error: "This account does not have ADMIN access." };
      }

      return { ok: true, status: 200, noticesRes: probe };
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
    var probe = await request("noticesAdmin", { method: "GET", timeoutMs: 15000 });
    if (!probe.ok && !probe.unauthenticated && !probe.forbidden && (probe.status === 502 || probe.status === 503 || probe.status === 504)) {
      await new Promise(function (resolve) { window.setTimeout(resolve, 600); });
      probe = await request("noticesAdmin", { method: "GET", timeoutMs: 15000 });
    }
    if (probe.ok) return { authenticated: true, authorized: true, noticesRes: probe };
    if (probe.forbidden) return { authenticated: true, authorized: false, error: "ADMIN role required." };
    if (probe.unauthenticated) return { authenticated: false, authorized: false, unauthenticated: true };
    return { authenticated: false, authorized: false, transient: true, error: probe.error };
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
    if (s === "ସମ୍ପୂର୍ଣ୍ଣ" || upper === "COMPLETED" || upper === "DONE" || upper === "FINISHED") {
      return { odia: "ସମ୍ପୂର୍ଣ୍ଣ", code: "done" };
    }
    if (s === "ଅପେକ୍ଷାରତ" || upper === "PENDING" || upper === "WAITING") {
      return { odia: "ଅପେକ୍ଷାରତ", code: "pending" };
    }
    return { odia: "ଆଗାମୀ", code: "upcoming" };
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

  async function uploadMedia(file) {
    var attempts = 3;
    var lastResult = null;
    for (var attempt = 1; attempt <= attempts; attempt += 1) {
      var fd = new FormData();
      fd.append("file", file);
      lastResult = await request("mediaUpload", {
        method: "POST",
        body: fd,
        timeoutMs: 180000,
        forceCsrf: attempt > 1
      });
      if (lastResult && lastResult.ok) return lastResult;
      var retryable = lastResult && (
        lastResult.status === 0 || lastResult.status === 408 ||
        lastResult.status === 429 || lastResult.status >= 500
      );
      if (!retryable || attempt === attempts) return lastResult;
      await new Promise(function (resolve) {
        window.setTimeout(resolve, 1200 * attempt);
      });
    }
    return lastResult;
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
    getPublishedGallery: function () { return request("galleryPublished"); },

    // Bhakta account and Quiz endpoints
    getBhaktaProfile: function () { return request("bhaktaAuth", { suffix: "me" }); },
    registerBhakta: function (payload) { return request("bhaktaAuth", { suffix: "register", method: "POST", json: payload }); },
    loginBhakta: function (payload) { return request("bhaktaAuth", { suffix: "login", method: "POST", json: payload }); },
    logoutBhakta: function () { return request("bhaktaAuth", { suffix: "logout", method: "POST" }); },
    getQuizTopics: function (language) { return request("quiz", { suffix: "topics", query: { language: language || "or" } }); },
    getQuizCompetitions: function (language) { return request("quiz", { suffix: "competitions", query: { language: language || "or" } }); },
    getQuizLeaderboard: function () { return request("quiz", { suffix: "leaderboard/daily" }); },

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
    listAdminGallery: function () { return request("galleryAdmin"); },
    createGalleryItem: function (payload) { return request("galleryAdmin", { method: "POST", json: payload }); },
    updateGalleryItem: function (id, payload) { return request("galleryAdmin", { method: "PUT", suffix: encodeURIComponent(String(id)), json: payload }); },
    publishGalleryItem: function (id) { return request("galleryAdmin", { method: "POST", suffix: encodeURIComponent(String(id)) + "/publish" }); },
    unpublishGalleryItem: function (id) { return request("galleryAdmin", { method: "POST", suffix: encodeURIComponent(String(id)) + "/unpublish" }); },
    deleteGalleryItem: function (id) { return request("galleryAdmin", { method: "DELETE", suffix: encodeURIComponent(String(id)) }); },
    listMedia: function () { return request("mediaList"); },
    deleteMedia: function (id) { return request("mediaList", { method: "DELETE", suffix: String(id) }); },
    listAdminMusicSongs: function () { return request("musicAdminSongs"); },
    createMusicSong: function (payload) { return request("musicAdminSongs", { method: "POST", json: payload, timeoutMs: 30000 }); },
    updateMusicSong: function (id, payload) { return request("musicAdminSongs", { method: "PUT", suffix: String(id), json: payload }); },
    publishMusicSong: function (id) { return request("musicAdminSongs", { method: "POST", suffix: String(id) + "/publish" }); },
    unpublishMusicSong: function (id) { return request("musicAdminSongs", { method: "POST", suffix: String(id) + "/unpublish" }); },
    deleteMusicSong: function (id) { return request("musicAdminSongs", { method: "DELETE", suffix: String(id) }); }
  };

  /*
   * Verified Shri Jagannatha Gallery Backend Contract
   * --------------------------------------------------------------------------
   * Request fields (POST /api/gallery/admin & PUT /api/gallery/admin/{id}):
   *   title (required string), description (optional string),
   *   mediaType (PHOTO | VIDEO), mediaId (required numeric ID),
   *   posterMediaId (optional numeric ID), videoGroup (DAILY | SPECIAL, video only),
   *   videoCategory (DAILY: DWARA_PHITA | MANGALA_ALATI | SRIKSHETRA_DARSHANA | DHWAJA_BANDHA; SPECIAL: SPECIAL),
   *   eventDate (YYYY-MM-DD), durationSeconds (non-negative int), sortOrder (non-negative int, default 0).
   *   NOTE: mediaUrl is intentionally omitted. Create & update both reset status to DRAFT.
   * Response fields:
   *   id, title, description, mediaType, mediaId, posterMediaId, url, poster,
   *   eventDate, durationSeconds, videoGroup, videoCategory, sortOrder, status,
   *   createdAt, updatedAt.
   */
  var GALLERY_DAILY_CATEGORIES = Object.freeze([
    "DWARA_PHITA",
    "MANGALA_ALATI",
    "SRIKSHETRA_DARSHANA",
    "DHWAJA_BANDHA"
  ]);
  var GALLERY_DAILY_CATEGORY_SET = new Set(GALLERY_DAILY_CATEGORIES);

  function toPositiveNumericId(val) {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "number") {
      return Number.isSafeInteger(val) && val > 0 ? val : null;
    }
    var s = String(val).trim();
    if (!/^\d+$/.test(s)) return null;
    var n = Number(s);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }

  function toNonNegativeInt(val, defaultVal) {
    if (val === null || val === undefined || val === "") return defaultVal;
    if (typeof val === "number") {
      return Number.isFinite(val) && Math.floor(val) === val && val >= 0 ? val : null;
    }
    var s = String(val).trim();
    if (!/^\d+$/.test(s)) return null;
    var n = Number(s);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }

  function isValidEventDate(val) {
    var s = String(val || "").trim();
    if (!s) return false;
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return false;
    var year = Number(m[1]);
    var month = Number(m[2]);
    var day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    var dt = new Date(Date.UTC(year, month - 1, day));
    return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
  }

  function detectMediaKind(entry) {
    if (!entry || typeof entry !== "object") return "";
    var rawType = String(entry.mediaType || entry.resourceType || entry.type || entry.kind || "").trim().toUpperCase();
    var mime = String(entry.contentType || entry.mimeType || "").trim().toLowerCase();
    if (rawType === "VIDEO" || mime.indexOf("video/") === 0) return "VIDEO";
    if (rawType === "PHOTO" || rawType === "IMAGE" || mime.indexOf("image/") === 0) return "PHOTO";
    var url = String(entry.url || entry.fileUrl || entry.mediaUrl || entry.secureUrl || "").trim();
    if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) || /\/video\/upload\//i.test(url)) return "VIDEO";
    if (/\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(url) || /\/image\/upload\//i.test(url)) return "PHOTO";
    return "";
  }

  function formatDurationSeconds(seconds) {
    var n = toNonNegativeInt(seconds, null);
    if (n === null || n === 0) return "";
    var hrs = Math.floor(n / 3600);
    var mins = Math.floor((n % 3600) / 60);
    var secs = n % 60;
    var mm = String(mins).padStart(hrs > 0 ? 2 : 1, "0");
    var ss = String(secs).padStart(2, "0");
    return hrs > 0 ? (hrs + ":" + mm + ":" + ss) : (mm + ":" + ss);
  }

  function validateAndBuildWritePayload(kindHint, model) {
    if (!model || typeof model !== "object") {
      return { ok: false, error: "ଗ୍ୟାଲେରୀ ତଥ୍ୟ ଖାଲି ଅଛି।" };
    }

    var hint = String(kindHint || model.mediaType || "").trim().toUpperCase();
    var mediaType = (hint === "VIDEO" || hint === "DAILY" || hint === "SPECIAL")
      ? "VIDEO"
      : (hint === "PHOTO" || hint === "IMAGE" ? "PHOTO" : "");
    if (!mediaType) {
      return { ok: false, error: "ମିଡିଆ ପ୍ରକାର ବୈଧ ନୁହେଁ।" };
    }

    var title = String(model.title || "").trim();
    if (!title) {
      return { ok: false, error: "ଦୟାକରି ଶୀର୍ଷକ ଲେଖନ୍ତୁ।" };
    }

    var mediaId = toPositiveNumericId(model.mediaId);
    if (mediaId === null) {
      return {
        ok: false,
        error: mediaType === "VIDEO"
          ? "ଦୟାକରି ମିଡିଆ ଲାଇବ୍ରେରୀରୁ ଏକ ବୈଧ ଭିଡିଓ ବାଛନ୍ତୁ।"
          : "ଦୟାକରି ମିଡିଆ ଲାଇବ୍ରେରୀରୁ ଏକ ବୈଧ ଫଟୋ ବାଛନ୍ତୁ।"
      };
    }

    if (model.mediaKind) {
      var expectedKind = String(model.mediaKind).trim().toUpperCase();
      if (mediaType === "PHOTO" && expectedKind === "VIDEO") {
        return { ok: false, error: "ଫଟୋ ପାଇଁ ଭିଡିଓ ଫାଇଲ୍ ବ୍ୟବହାର କରାଯାଇପାରିବ ନାହିଁ।" };
      }
      if (mediaType === "VIDEO" && (expectedKind === "PHOTO" || expectedKind === "IMAGE")) {
        return { ok: false, error: "ଭିଡିଓ ପାଇଁ ଫଟୋ ଫାଇଲ୍ ବ୍ୟବହାର କରାଯାଇପାରିବ ନାହିଁ।" };
      }
    }

    var sortOrder = toNonNegativeInt(model.sortOrder, 0);
    if (sortOrder === null) {
      return { ok: false, error: "କ୍ରମ ସଂଖ୍ୟା ୦ କିମ୍ବା ଅଧିକ ପୂର୍ଣ୍ଣସଂଖ୍ୟା ହେବା ଆବଶ୍ୟକ।" };
    }

    var payload = {
      title: title,
      mediaType: mediaType,
      mediaId: mediaId,
      sortOrder: sortOrder
    };

    if (model.description !== undefined && model.description !== null) {
      var desc = String(model.description).trim();
      if (desc) payload.description = desc;
    }

    var hasPosterInput = model.posterMediaId !== undefined && model.posterMediaId !== null && String(model.posterMediaId).trim() !== "";
    if (hasPosterInput) {
      var posterMediaId = toPositiveNumericId(model.posterMediaId);
      if (posterMediaId === null) {
        return { ok: false, error: "ଥମ୍ବନେଲ୍ ପାଇଁ ଏକ ବୈଧ ଫଟୋ ବାଛନ୍ତୁ।" };
      }
      if (model.posterMediaKind && String(model.posterMediaKind).trim().toUpperCase() === "VIDEO") {
        return { ok: false, error: "ଥମ୍ବନେଲ୍ ପାଇଁ ଏକ ଫଟୋ ବାଛନ୍ତୁ।" };
      }
      payload.posterMediaId = posterMediaId;
    }

    var hasEventDate = model.eventDate !== undefined && model.eventDate !== null && String(model.eventDate).trim() !== "";
    if (hasEventDate) {
      var eventDate = String(model.eventDate).trim();
      if (!isValidEventDate(eventDate)) {
        return { ok: false, error: "ଦୟାକରି ଏକ ସଠିକ୍ ତାରିଖ ବାଛନ୍ତୁ।" };
      }
      payload.eventDate = eventDate;
    }

    var hasDuration = model.durationSeconds !== undefined && model.durationSeconds !== null && String(model.durationSeconds).trim() !== "";
    if (hasDuration) {
      var durationSeconds = toNonNegativeInt(model.durationSeconds, null);
      if (durationSeconds === null) {
        return { ok: false, error: "ଭିଡିଓ ଅବଧି ୦ କିମ୍ବା ଅଧିକ ପୂର୍ଣ୍ଣସଂଖ୍ୟା ହେବା ଆବଶ୍ୟକ।" };
      }
      payload.durationSeconds = durationSeconds;
    }

    if (mediaType === "VIDEO") {
      var rawGroup = String(
        model.videoGroup || (hint === "DAILY" ? "DAILY" : (hint === "SPECIAL" ? "SPECIAL" : ""))
      ).trim().toUpperCase();
      if (rawGroup !== "DAILY" && rawGroup !== "SPECIAL") {
        return { ok: false, error: "ଭିଡିଓ ପାଇଁ ବୈଧ ବର୍ଗ ବାଛନ୍ତୁ।" };
      }
      payload.videoGroup = rawGroup;

      if (rawGroup === "DAILY") {
        var cat = String(model.videoCategory || model.category || "").trim().toUpperCase();
        if (!GALLERY_DAILY_CATEGORY_SET.has(cat)) {
          return { ok: false, error: "ଦୈନିକ ଭିଡିଓ ପାଇଁ ବୈଧ ବର୍ଗ ବାଛନ୍ତୁ।" };
        }
        payload.videoCategory = cat;
      } else {
        // Backend normalizes SPECIAL category to "SPECIAL"
        payload.videoCategory = "SPECIAL";
      }
    }

    return { ok: true, payload: payload };
  }

  function buildWritePayload(kindHint, model) {
    var result = validateAndBuildWritePayload(kindHint, model);
    if (!result.ok) {
      throw new Error(result.error);
    }
    return result.payload;
  }

  function mapResponseItem(entry) {
    if (!entry || typeof entry !== "object") return null;
    var mediaType = String(entry.mediaType || "").trim().toUpperCase();
    var url = resolveMediaUrl(entry.url || "");
    if (!url) return null;
    if (mediaType !== "PHOTO" && mediaType !== "VIDEO") return null;

    var status = String(entry.status || "").trim().toUpperCase();
    var isPublished = status === "PUBLISHED";
    var sortOrder = toNonNegativeInt(entry.sortOrder, 0);
    var durationSeconds = toNonNegativeInt(entry.durationSeconds, null);
    var mediaId = toPositiveNumericId(entry.mediaId);
    var posterMediaId = toPositiveNumericId(entry.posterMediaId);
    var poster = resolveMediaUrl(entry.poster || "");
    var eventDate = entry.eventDate ? String(entry.eventDate).trim() : "";
    var title = String(entry.title || "").trim();
    var description = entry.description !== undefined && entry.description !== null ? String(entry.description).trim() : "";

    if (mediaType === "PHOTO") {
      return {
        kind: "photo",
        id: entry.id,
        title: title,
        description: description,
        mediaType: "PHOTO",
        mediaId: mediaId,
        posterMediaId: posterMediaId,
        url: url,
        poster: poster,
        eventDate: eventDate,
        durationSeconds: durationSeconds,
        sortOrder: sortOrder === null ? 0 : sortOrder,
        status: status || "DRAFT",
        isPublished: isPublished,
        createdAt: entry.createdAt ? String(entry.createdAt) : "",
        updatedAt: entry.updatedAt ? String(entry.updatedAt) : ""
      };
    }

    var videoGroup = String(entry.videoGroup || "").trim().toUpperCase() === "DAILY" ? "DAILY" : "SPECIAL";
    var rawCategory = String(entry.videoCategory || "").trim().toUpperCase();
    var videoCategory = videoGroup === "DAILY" && GALLERY_DAILY_CATEGORY_SET.has(rawCategory)
      ? rawCategory
      : "SPECIAL";

    return {
      kind: videoGroup === "DAILY" && videoCategory !== "SPECIAL" ? "daily" : "special",
      id: entry.id,
      title: title,
      description: description,
      mediaType: "VIDEO",
      mediaId: mediaId,
      posterMediaId: posterMediaId,
      url: url,
      poster: poster,
      eventDate: eventDate,
      durationSeconds: durationSeconds,
      videoGroup: videoGroup,
      videoCategory: videoCategory,
      category: videoCategory,
      sortOrder: sortOrder === null ? 0 : sortOrder,
      status: status || "DRAFT",
      isPublished: isPublished,
      createdAt: entry.createdAt ? String(entry.createdAt) : "",
      updatedAt: entry.updatedAt ? String(entry.updatedAt) : ""
    };
  }

  window.PORTAL_GALLERY_CONTRACT = {
    DAILY_CATEGORIES: GALLERY_DAILY_CATEGORIES,
    SPECIAL_CATEGORY: "SPECIAL",
    toPositiveNumericId: toPositiveNumericId,
    toNonNegativeInt: toNonNegativeInt,
    isValidEventDate: isValidEventDate,
    detectMediaKind: detectMediaKind,
    formatDurationSeconds: formatDurationSeconds,
    validateAndBuildWritePayload: validateAndBuildWritePayload,
    buildWritePayload: buildWritePayload,
    mapResponseItem: mapResponseItem
  };
})();
