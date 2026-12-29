/**
 * GARUDA — Shri Jagannath Dham Virtual Guide (Frontend Module)
 * --------------------------------------------------------------------------
 * Pure vanilla JavaScript with zero external dependencies.
 * Connects to the existing Spring Boot backend via POST /api/garuda/chat:
 *   Request:  { "message": "user question", "language": "or", "history": [{ "role": "user"|"assistant", "content": "..." }] }
 *   Response: { "success": true, "answer": "response text", "source": "...", "sourceUrls": ["https://..."] }
 * Never generates fake AI responses.
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
   * 1. Centralized Language Registry (Odia, Hindi, English — easily extensible)
   *    Detects initial language from window.GARUDA_CONFIG.language or <html lang>.
   * ------------------------------------------------------------------------ */
  const BRAND_NAMES = Object.freeze({
    or: "ଗରୁଡ଼",
    hi: "गरुड़",
    en: "Garuda"
  });

  const LOCALES = Object.freeze({
    or: Object.freeze({
      code: "or",
      brandName: BRAND_NAMES.or,
      title: BRAND_NAMES.or,
      subtitle: "ଆପଣଙ୍କ ଶ୍ରୀଜଗନ୍ନାଥ ଧାମ ଭର୍ଚୁଆଲ୍ ମାର୍ଗଦର୍ଶକ",
      greeting: "ଜୟ ଜଗନ୍ନାଥ 🙏",
      welcomeMessage:
        "ଶ୍ରୀଜଗନ୍ନାଥ ଧାମକୁ ଆପଣଙ୍କୁ ସ୍ୱାଗତ। ମୁଁ ଗରୁଡ଼। ଆପଣ କ'ଣ ଜାଣିବାକୁ ଚାହାଁନ୍ତି?",
      placeholder: "ଗରୁଡ଼ଙ୍କୁ କିଛି ବି ପଚାରନ୍ତୁ...",
      loading: "ଉତ୍ତର ପ୍ରସ୍ତୁତ ହେଉଛି...",
      openLabel: "ଗରୁଡ଼ ମାର୍ଗଦର୍ଶକ ଖୋଲନ୍ତୁ",
      closeLabel: "ବନ୍ଦ କରନ୍ତୁ",
      maximizeLabel: "ବଡ଼ କରନ୍ତୁ",
      minimizeLabel: "ଛୋଟ କରନ୍ତୁ",
      sendLabel: "ପଠାନ୍ତୁ",
      retryLabel: "ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ",
      chooseOptionLabel: "ବିକଳ୍ପ ଚୟନ କରନ୍ତୁ",
      sourcesLabel: "ଉତ୍ସ:",
      dialogLabel: "ଗରୁଡ଼ ମାର୍ଗଦର୍ଶକ",
      digits: Object.freeze(["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"]),
      suggestions: Object.freeze([
        "ଦର୍ଶନ ସ୍ଥିତି",
        "ଆଜିର ନୀତି",
        "ଆଜିର ହୁଣ୍ଡି ସଂଗ୍ରହ",
        "ମହାପ୍ରସାଦ"
      ]),
      errors: Object.freeze({
        NETWORK_OFFLINE: "ଇଣ୍ଟରନେଟ୍ ସଂଯୋଗ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
        DATABASE_UNAVAILABLE: "ବର୍ତ୍ତମାନ ଏହି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।",
        API_FAILURE: "ବର୍ତ୍ତମାନ ଉତ୍ତର ଦେବାରେ ସମସ୍ୟା ହେଉଅଛି। କିଛି ସମୟ ପରେ ଚେଷ୍ଟା କରନ୍ତୁ।",
        NO_SEARCH_RESULT: "ଏହି ବିଷୟରେ ନିର୍ଦ୍ଧିଷ୍ଟ ତଥ୍ୟ ମିଳିଲା ନାହିଁ।"
      })
    }),

    hi: Object.freeze({
      code: "hi",
      brandName: BRAND_NAMES.hi,
      title: BRAND_NAMES.hi,
      subtitle: "आपका श्रीजगन्नाथ धाम वर्चुअल मार्गदर्शक",
      greeting: "जय जगन्नाथ 🙏",
      welcomeMessage:
        "श्रीजगन्नाथ धाम में आपका स्वागत है। मैं गरुड़ हूँ। आप क्या जानना चाहते हैं?",
      placeholder: "गरुड़ से कुछ भी पूछें...",
      loading: "उत्तर तैयार हो रहा है...",
      openLabel: "गरुड़ मार्गदर्शक खोलें",
      closeLabel: "बंद करें",
      maximizeLabel: "बड़ा करें",
      minimizeLabel: "छोटा करें",
      sendLabel: "भेजें",
      retryLabel: "पुनः प्रयास करें",
      chooseOptionLabel: "विकल्प चुनें",
      sourcesLabel: "स्रोत:",
      dialogLabel: "गरुड़ मार्गदर्शक",
      digits: null,
      suggestions: Object.freeze([
        "दर्शन स्थिति",
        "आज की नीति",
        "आज का हुंडी संग्रह",
        "महाप्रसाद"
      ]),
      errors: Object.freeze({
        NETWORK_OFFLINE: "कृपया इंटरनेट कनेक्शन जाँचकर पुनः प्रयास करें।",
        DATABASE_UNAVAILABLE: "वर्तमान में यह जानकारी उपलब्ध नहीं है।",
        API_FAILURE: "अभी उत्तर देने में समस्या आ रही है। कृपया कुछ समय बाद प्रयास करें।",
        NO_SEARCH_RESULT: "इस विषय में सटीक जानकारी नहीं मिली।"
      })
    }),

    en: Object.freeze({
      code: "en",
      brandName: BRAND_NAMES.en,
      title: BRAND_NAMES.en,
      subtitle: "Your Shri Jagannath Dham Virtual Guide",
      greeting: "Jay Jagannath 🙏",
      welcomeMessage:
        "Welcome to Shri Jagannath Dham. I am GARUDA. What would you like to know?",
      placeholder: "Ask Garuda anything...",
      loading: "Preparing answer...",
      openLabel: "Open Garuda guide",
      closeLabel: "Close",
      maximizeLabel: "Maximize",
      minimizeLabel: "Restore",
      sendLabel: "Send",
      retryLabel: "Try again",
      chooseOptionLabel: "Choose an option",
      sourcesLabel: "Sources:",
      dialogLabel: "Garuda virtual guide",
      digits: null,
      suggestions: Object.freeze([
        "Darshan Status",
        "Today's Niti",
        "Today's Hundi Collection",
        "Mahaprasad"
      ]),
      errors: Object.freeze({
        NETWORK_OFFLINE: "Please check your internet connection and try again.",
        DATABASE_UNAVAILABLE: "This information is currently unavailable.",
        API_FAILURE: "Unable to respond right now. Please try again shortly.",
        NO_SEARCH_RESULT: "No specific information was found for this query."
      })
    })
  });

  const LANGUAGE_ALIASES = Object.freeze({
    or: "or",
    od: "or",
    ory: "or",
    hi: "hi",
    hin: "hi",
    en: "en",
    eng: "en"
  });

  function normalizeLanguageCode(raw) {
    if (typeof raw !== "string") return "";
    const base = raw.trim().toLowerCase().split(/[-_]/)[0];
    return LANGUAGE_ALIASES[base] || (LOCALES[base] ? base : "");
  }

  function getLocale(code) {
    const normalized = normalizeLanguageCode(code);
    return LOCALES[normalized] || LOCALES.or;
  }

  function detectPageLanguage() {
    const configured = window.GARUDA_CONFIG && normalizeLanguageCode(window.GARUDA_CONFIG.language);
    if (configured) return configured;
    const htmlLang = normalizeLanguageCode(document.documentElement.getAttribute("lang"));
    if (htmlLang) return htmlLang;
    return "or";
  }

  let activeLanguage = detectPageLanguage();
  let uiRefs = null; // Populated after initGaruda() so setLanguage() updates live DOM

  function getActiveText() {
    return getLocale(activeLanguage);
  }

  /* ------------------------------------------------------------------------
   * 2. Configuration & Spring Boot Backend Integration (Single Config Place)
   *    Usage:
   *      window.GARUDA_CONFIG = { apiBaseUrl: "https://your-spring-boot-host" };
   *    or:
   *      window.GarudaAPI.configure({ apiBaseUrl: "https://your-spring-boot-host" });
   * ------------------------------------------------------------------------ */
  const SHARED_PORTAL = window.PORTAL_CONFIG && typeof window.PORTAL_CONFIG === "object"
    ? window.PORTAL_CONFIG
    : null;

  const DEFAULT_CONFIG = Object.freeze({
    apiBaseUrl: (SHARED_PORTAL && typeof SHARED_PORTAL.apiBaseUrl === "string")
      ? SHARED_PORTAL.apiBaseUrl
      : "https://shri-jagannatha-backend.onrender.com",
    chatEndpoint: (SHARED_PORTAL && SHARED_PORTAL.endpoints && typeof SHARED_PORTAL.endpoints.garudaChat === "string")
      ? SHARED_PORTAL.endpoints.garudaChat
      : "/api/garuda/chat",
    timeoutMs: (SHARED_PORTAL && Number(SHARED_PORTAL.timeoutMs) > 0)
      ? Math.max(Number(SHARED_PORTAL.timeoutMs), 60000)
      : 60000,
    language: activeLanguage
  });

  function mapErrorMessage(errorCode, httpStatus) {
    const errors = getActiveText().errors;
    if (errorCode === "NETWORK_OFFLINE") return errors.NETWORK_OFFLINE;
    if (errorCode === "DATABASE_UNAVAILABLE" || errorCode === "DATA_UNAVAILABLE" || httpStatus === 204) {
      return errors.DATABASE_UNAVAILABLE;
    }
    if (errorCode === "NO_SEARCH_RESULT" || errorCode === "NOT_FOUND_IN_SEARCH") {
      return errors.NO_SEARCH_RESULT;
    }
    return errors.API_FAILURE;
  }

  const BLOCKED_SOURCE_PATH_RE = /\/(?:admin(?:\/|\.html|$)|login(?:\/|\?|$)|logout(?:\/|\?|$)|api(?:\/|$)|internal(?:\/|$)|private(?:\/|$))|\.(?:env|json|xml|properties|yml|yaml|java|class|sql|key|pem)(?:$|\?)/i;

  function isSafeInlineUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return "";
    try {
      const parsed = new URL(rawUrl.trim(), window.location.href);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
      if (BLOCKED_SOURCE_PATH_RE.test(parsed.pathname || "/")) return "";
      return parsed.href;
    } catch (_err) {
      return "";
    }
  }

  function isPermittedSourceUrl(parsedUrl, allowExternal) {
    if (!parsedUrl) return false;
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") return false;
    const host = (parsedUrl.hostname || "").toLowerCase();
    const path = parsedUrl.pathname || "/";
    if (BLOCKED_SOURCE_PATH_RE.test(path)) return false;

    /* 1. Official Shri Jagannath Temple website */
    if (host === "shreejagannatha.in" || host.endsWith(".shreejagannatha.in")) return true;

    /* 2. Public pages on this same Shri Jagannatha Dham website */
    try {
      const pageHost = new URL(window.location.href).hostname.toLowerCase();
      if (host === pageHost) return true;
    } catch (_err) {
      // Fall through
    }
    if (host === "srimanpradhan.github.io" && /^\/Shri-Jagannatha(\/|$)/i.test(path)) return true;

    /* 3. Creator portfolio returned by the backend */
    if (host === "shrimanpradhan.com.np" || host.endsWith(".shrimanpradhan.com.np")) return true;

    if (allowExternal && parsedUrl.protocol === "https:" && host && host !== "localhost" && host !== "127.0.0.1"
      && host !== "::1" && !host.endsWith(".local") && !host.endsWith(".internal")) return true;

    return false;
  }

  function sanitizeSources(rawSources, allowExternal) {
    if (!Array.isArray(rawSources)) return [];
    const safe = [];
    const seen = new Set();
    for (let i = 0; i < rawSources.length; i++) {
      const item = rawSources[i];
      const rawUrl = typeof item === "string"
        ? item
        : (item && typeof item.url === "string" ? item.url : "");
      if (!rawUrl.trim()) continue;
      let parsedUrl = null;
      try {
        parsedUrl = new URL(rawUrl.trim(), window.location.href);
      } catch (_err) {
        continue;
      }
      if (!isPermittedSourceUrl(parsedUrl, Boolean(allowExternal))) continue;
      if (seen.has(parsedUrl.href)) continue;
      seen.add(parsedUrl.href);
      const rawTitle = (item && typeof item === "object" && typeof item.title === "string")
        ? item.title.trim()
        : "";
      let title = rawTitle;
      if (!title) {
        const cleanPath = (parsedUrl.pathname || "").replace(/\/+$/, "");
        const lastSegment = cleanPath ? cleanPath.split("/").pop() : "";
        title = lastSegment || parsedUrl.hostname;
      }
      safe.push({ title, url: parsedUrl.href });
    }
    return safe;
  }

  /* Live-verified backend limits: <= 600 chars per history message, <= 16 total turns */
  const MAX_HISTORY_MESSAGES = 12;
  const MAX_HISTORY_CONTENT_CHARS = 580;
  const LINK_REQUEST_RE = /\b(?:link|links|url|website|webpage|page|pages|source|sources|site|portfolio)\b|ଲିଙ୍କ|ୱେବସାଇଟ|ପୃଷ୍ଠା|ଉତ୍ସ|लिंक|वेबसाइट|स्रोत|पृष्ठ/i;
  const PAGE_LANGUAGE_NAMES = Object.freeze({ or: "Odia", hi: "Hindi", en: "English" });
  let conversationHistory = [];

  function buildBehaviorRuleHistory(languageCode) {
    const langName = PAGE_LANGUAGE_NAMES[languageCode] || "Odia";
    return [
      {
        role: "user",
        content:
          "Accuracy rules: Put truth over fluency. Clearly separate: (1) Verified facts (reliable history, official docs, science, primary texts), (2) Traditional beliefs, (3) Folklore/legends (not proven history), (4) Interpretations/opinions (differing views), (5) Unverified claims. Never treat these as equal. Never invent quotes, dates, stats, citations, or sources. Cite scripture, chapter, verse, or tradition only if verified; explain disagreements fairly; prefer primary/reputable sources; say clearly when unverified."
      },
      {
        role: "assistant",
        content:
          "Understood. In " +
          langName +
          ", I will distinguish verified facts, traditional beliefs, folklore/legends, interpretations, and unverified claims fairly, prefer primary/reputable sources, explain disagreements, never invent citations or dates, and state clearly when something cannot be verified."
      },
      {
        role: "user",
        content:
          "Clarification rule: If my message is unclear, incomplete, gibberish, or hard to understand, do NOT list topics you can answer, do NOT repeat any introduction or welcome message, and do NOT use emojis. Ask ONLY one short, polite, humble clarification question in " +
          langName +
          " (if only one part is unclear, ask only about that part). If my message is understandable, answer it directly without asking for clarification."
      },
      {
        role: "assistant",
        content:
          "Understood. When a message is unclear or incomplete, I will ask only one short, natural clarification question in " +
          langName +
          " with no topic list, no repeated welcome, and no emojis. When it is clear, I will answer directly."
      }
    ];
  }

  function truncateHistoryContent(text) {
    if (text.length <= MAX_HISTORY_CONTENT_CHARS) return text;
    const sliced = text.slice(0, MAX_HISTORY_CONTENT_CHARS - 1);
    const lastSpace = sliced.lastIndexOf(" ");
    const safeEnd = lastSpace > MAX_HISTORY_CONTENT_CHARS * 0.6 ? lastSpace : sliced.length;
    return sliced.slice(0, safeEnd).trimEnd() + "…";
  }

  function sanitizeHistory(rawHistory) {
    if (!Array.isArray(rawHistory)) return [];
    const cleaned = [];
    for (let i = 0; i < rawHistory.length; i++) {
      const turn = rawHistory[i];
      if (!turn || typeof turn !== "object") continue;
      const role = turn.role === "assistant" ? "assistant" : (turn.role === "user" ? "user" : "");
      const rawContent = typeof turn.content === "string" ? turn.content.trim() : "";
      if (!role || !rawContent) continue;
      cleaned.push({ role, content: truncateHistoryContent(rawContent) });
    }
    return cleaned.slice(-MAX_HISTORY_MESSAGES);
  }

  const GarudaAPI = {
    config: Object.assign({}, DEFAULT_CONFIG, window.GARUDA_CONFIG || {}),
    BRAND_NAMES,
    LOCALES,

    configure(overrides) {
      if (!overrides || typeof overrides !== "object") return;
      const next = Object.assign({}, this.config, overrides);
      if (typeof overrides.language === "string") {
        const normalized = normalizeLanguageCode(overrides.language);
        if (normalized) {
          activeLanguage = normalized;
          next.language = normalized;
        }
      }
      this.config = next;
      if (uiRefs) applyLocaleToUI();
    },

    setLanguage(langCode) {
      const normalized = normalizeLanguageCode(langCode);
      if (!normalized) return false;
      activeLanguage = normalized;
      this.config.language = normalized;
      if (uiRefs) applyLocaleToUI();
      return true;
    },

    getLanguage() {
      return activeLanguage;
    },

    buildUrl() {
      const hasCustomOverride = Boolean(
        window.GARUDA_CONFIG &&
        typeof window.GARUDA_CONFIG.apiBaseUrl === "string" &&
        window.GARUDA_CONFIG.apiBaseUrl.trim()
      ) || (
        typeof this.config.apiBaseUrl === "string" &&
        this.config.apiBaseUrl.trim() &&
        SHARED_PORTAL &&
        this.config.apiBaseUrl !== SHARED_PORTAL.apiBaseUrl
      );
      if (!hasCustomOverride && SHARED_PORTAL && typeof SHARED_PORTAL.buildApiUrl === "function") {
        return SHARED_PORTAL.buildApiUrl("garudaChat");
      }
      const base = String(this.config.apiBaseUrl || "").trim().replace(/\/+$/, "");
      if (!base) return "";
      const rawPath = String(this.config.chatEndpoint || DEFAULT_CONFIG.chatEndpoint).trim();
      const path = rawPath.startsWith("/") ? rawPath : "/" + rawPath;
      return base + path;
    },

    getHistory() {
      return conversationHistory.slice();
    },

    clearHistory() {
      conversationHistory = [];
    },

    /**
     * Sends a message to POST /api/garuda/chat.
     * Request:  { "message": "user question", "language": "or"|"hi"|"en", "history": [{ "role", "content" }] }
     * Response: { "success": true, "answer": "response text", "source": "...", "sourceUrls": ["..."] }
     */
    async sendMessage(userMessage, historyOverride) {
      const message = String(userMessage == null ? "" : userMessage).trim();
      if (!message) {
        return { success: false, errorCode: "NO_SEARCH_RESULT", errorMessage: mapErrorMessage("NO_SEARCH_RESULT", 0) };
      }

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return { success: false, errorCode: "NETWORK_OFFLINE", errorMessage: mapErrorMessage("NETWORK_OFFLINE", 0) };
      }

      const url = this.buildUrl();
      if (!url) {
        // Backend URL not yet configured: avoid a guaranteed 404 console error and never fake an answer.
        await delay(prefersReducedMotion() ? 120 : 320);
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          return { success: false, errorCode: "NETWORK_OFFLINE", errorMessage: mapErrorMessage("NETWORK_OFFLINE", 0) };
        }
        return { success: false, errorCode: "API_FAILURE", errorMessage: mapErrorMessage("API_FAILURE", 0) };
      }

      const timeoutMs = Number(this.config.timeoutMs) > 0 ? Number(this.config.timeoutMs) : DEFAULT_CONFIG.timeoutMs;
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timerId = controller
        ? window.setTimeout(() => controller.abort(), timeoutMs)
        : null;

      try {
        const language = normalizeLanguageCode(this.config.language) || activeLanguage;
        const userHistory = sanitizeHistory(historyOverride !== undefined ? historyOverride : conversationHistory);
        const history = buildBehaviorRuleHistory(language).concat(userHistory);
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ message, language, history }),
          signal: controller ? controller.signal : undefined
        });

        let rawText = "";
        try {
          rawText = await response.text();
        } catch (_readErr) {
          rawText = "";
        }

        let data = null;
        if (rawText && rawText.trim()) {
          try {
            const parsed = JSON.parse(rawText);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              data = parsed;
            }
          } catch (_parseErr) {
            data = null;
          }
        }

        if (!response.ok) {
          const code = (data && typeof data.errorCode === "string" && data.errorCode) || "API_FAILURE";
          return { success: false, errorCode: code, errorMessage: mapErrorMessage(code, response.status) };
        }

        if (!data) {
          return { success: false, errorCode: "API_FAILURE", errorMessage: mapErrorMessage("API_FAILURE", response.status) };
        }

        if (data.success !== true) {
          const code = (typeof data.errorCode === "string" && data.errorCode) || "API_FAILURE";
          return { success: false, errorCode: code, errorMessage: mapErrorMessage(code, response.status) };
        }

        if (typeof data.answer === "string" && data.answer.trim()) {
          const answer = data.answer.trim();
          const combinedSources = []
            .concat(Array.isArray(data.sourceUrls) ? data.sourceUrls : [])
            .concat(Array.isArray(data.sources) ? data.sources : []);
          const sourceLabel = typeof data.source === "string" ? data.source.trim() : "";
          const hasExternalSearchSources = /Google Search/i.test(sourceLabel);
          const sanitizedSources = sanitizeSources(combinedSources, hasExternalSearchSources);
          const userAskedForLinks = LINK_REQUEST_RE.test(message);
          const sources = (userAskedForLinks || hasExternalSearchSources) ? sanitizedSources : [];
          return {
            success: true,
            answer,
            source: typeof data.source === "string" ? data.source.trim() : "",
            sources
          };
        }

        return { success: false, errorCode: "NO_SEARCH_RESULT", errorMessage: mapErrorMessage("NO_SEARCH_RESULT", response.status) };
      } catch (_err) {
        const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
        const code = isOffline ? "NETWORK_OFFLINE" : "API_FAILURE";
        return { success: false, errorCode: code, errorMessage: mapErrorMessage(code, 0) };
      } finally {
        if (timerId !== null) window.clearTimeout(timerId);
      }
    }
  };

  window.GarudaAPI = GarudaAPI;

  /* ------------------------------------------------------------------------
   * 3. Utilities & GitHub Pages–Compatible Asset Resolution
   * ------------------------------------------------------------------------ */
  function delay(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMessageTime(date) {
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    const raw = h + ":" + m;
    const digits = getActiveText().digits;
    if (!digits) return raw;
    return raw.replace(/\d/g, (d) => digits[Number(d)]);
  }

  /**
   * Resolves the original Garuda brass emblem relative to garuda.js so it works
   * on local servers AND GitHub Pages project subdirectories (no leading "/").
   */
  const CURRENT_SCRIPT_SRC = (function () {
    if (document.currentScript && document.currentScript.src) {
      return document.currentScript.src;
    }
    const scripts = document.querySelectorAll('script[src*="garuda.js"]');
    if (scripts.length) {
      return scripts[scripts.length - 1].src;
    }
    return "";
  })();

  function resolveGarudaEmblemSrc() {
    const relativeFromScript = "../images/logo/garuda-logo.jpg";
    if (CURRENT_SCRIPT_SRC) {
      try {
        return new URL(relativeFromScript, CURRENT_SCRIPT_SRC).href;
      } catch (_err) {
        // Fall through to relative page path
      }
    }
    return "../../../images/logo/garuda-logo.jpg";
  }

  const GARUDA_EMBLEM_SRC = resolveGarudaEmblemSrc();

  function createGarudaEmblemMarkup(contextClass) {
    const cls = contextClass ? "garuda-emblem-img " + contextClass : "garuda-emblem-img";
    return `<img class="${escapeHtml(cls)}" src="${escapeHtml(GARUDA_EMBLEM_SRC)}" alt="" aria-hidden="true" decoding="async" draggable="false" referrerpolicy="no-referrer" />`;
  }

  function createMaximizeIconSvg() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
  }

  function createMinimizeIconSvg() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
  }

  function createSendIconSvg() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
  }

  /* ------------------------------------------------------------------------
   * 4. DOM Construction & Localized UI Updates
   * ------------------------------------------------------------------------ */
  function renderSuggestions(container, items) {
    if (!container) return;
    container.textContent = "";
    items.forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "garuda-suggestion-btn";
      btn.textContent = label;
      btn.dataset.query = label;
      container.appendChild(btn);
    });
  }

  function buildGarudaDOM() {
    const existing = document.getElementById("garudaRoot");
    if (existing) return existing;

    const text = getActiveText();
    const root = document.createElement("div");
    root.id = "garudaRoot";
    root.innerHTML = `
      <div class="garuda-page-scrim" id="garudaPageScrim" aria-hidden="true"></div>

      <button type="button" class="garuda-launcher" id="garudaLauncher" aria-label="${escapeHtml(text.openLabel)}" title="${escapeHtml(text.openLabel)}" aria-expanded="false" aria-controls="garudaWindow">
        <span class="garuda-wave-ring" aria-hidden="true"></span>
        <span class="garuda-emblem-clip" aria-hidden="true">${createGarudaEmblemMarkup("is-launcher")}</span>
      </button>

      <section class="garuda-window" id="garudaWindow" role="dialog" aria-modal="false" aria-label="${escapeHtml(text.dialogLabel)}" aria-hidden="true">
        <header class="garuda-header">
          <div class="garuda-brand">
            <div class="garuda-header-emblem" id="garudaHeaderEmblem">
              ${createGarudaEmblemMarkup("is-header")}
            </div>
            <div class="garuda-title-group">
              <h2 class="garuda-title" id="garudaTitle">${escapeHtml(text.title)}</h2>
              <p class="garuda-subtitle" id="garudaSubtitle">${escapeHtml(text.subtitle)}</p>
            </div>
          </div>
          <div class="garuda-header-actions">
            <button type="button" class="garuda-icon-btn" id="garudaSizeToggle" aria-label="${escapeHtml(text.maximizeLabel)}" title="${escapeHtml(text.maximizeLabel)}">
              ${createMaximizeIconSvg()}
            </button>
            <button type="button" class="garuda-close-btn" id="garudaCloseBtn" aria-label="${escapeHtml(text.closeLabel)}" title="${escapeHtml(text.closeLabel)}">&times;</button>
          </div>
        </header>

        <div class="garuda-body" id="garudaBody">
          <div class="garuda-welcome" id="garudaWelcome">
            <div class="garuda-welcome-emblem">
              ${createGarudaEmblemMarkup("is-welcome")}
            </div>
            <h3 class="garuda-greeting" id="garudaGreeting">${escapeHtml(text.greeting)}</h3>
            <p class="garuda-welcome-text" id="garudaWelcomeText">${escapeHtml(text.welcomeMessage)}</p>
            <div class="garuda-suggestions-grid" id="garudaSuggestions"></div>
          </div>

          <div class="garuda-messages" id="garudaMessages" role="log" aria-live="polite" aria-relevant="additions text"></div>
        </div>

        <form class="garuda-composer" id="garudaComposer" novalidate>
          <textarea
            class="garuda-input"
            id="garudaInput"
            rows="1"
            placeholder="${escapeHtml(text.placeholder)}"
            aria-label="${escapeHtml(text.placeholder)}"
            autocomplete="off"
            enterkeyhint="send"
          ></textarea>
          <button type="submit" class="garuda-send-btn" id="garudaSendBtn" aria-label="${escapeHtml(text.sendLabel)}" title="${escapeHtml(text.sendLabel)}" disabled>
            ${createSendIconSvg()}
          </button>
        </form>
      </section>
    `;

    document.body.appendChild(root);
    renderSuggestions(root.querySelector("#garudaSuggestions"), text.suggestions);
    return root;
  }

  function applyLocaleToUI() {
    if (!uiRefs) return;
    const text = getActiveText();
    uiRefs.launcher.setAttribute("aria-label", text.openLabel);
    uiRefs.launcher.setAttribute("title", text.openLabel);
    uiRefs.win.setAttribute("aria-label", text.dialogLabel);
    uiRefs.title.textContent = text.title;
    uiRefs.subtitle.textContent = text.subtitle;
    uiRefs.closeBtn.setAttribute("aria-label", text.closeLabel);
    uiRefs.closeBtn.setAttribute("title", text.closeLabel);
    uiRefs.greeting.textContent = text.greeting;
    uiRefs.welcomeText.textContent = text.welcomeMessage;
    uiRefs.input.setAttribute("placeholder", text.placeholder);
    uiRefs.input.setAttribute("aria-label", text.placeholder);
    uiRefs.sendBtn.setAttribute("aria-label", text.sendLabel);
    uiRefs.sendBtn.setAttribute("title", text.sendLabel);
    renderSuggestions(uiRefs.suggestions, text.suggestions);
    const sizeLabel = uiRefs.state.isMaximized ? text.minimizeLabel : text.maximizeLabel;
    uiRefs.sizeToggle.setAttribute("aria-label", sizeLabel);
    uiRefs.sizeToggle.setAttribute("title", sizeLabel);
  }

  /* ------------------------------------------------------------------------
   * 5. Controller Initialization (Idempotent — zero duplicate listeners)
   * ------------------------------------------------------------------------ */
  function initGaruda() {
    if (window.__GARUDA_INITIALIZED__) return;

    const root = buildGarudaDOM();
    if (!root || root.dataset.garudaBound === "true") return;

    const scrim = root.querySelector("#garudaPageScrim");
    const launcher = root.querySelector("#garudaLauncher");
    const win = root.querySelector("#garudaWindow");
    const title = root.querySelector("#garudaTitle");
    const subtitle = root.querySelector("#garudaSubtitle");
    const sizeToggle = root.querySelector("#garudaSizeToggle");
    const closeBtn = root.querySelector("#garudaCloseBtn");
    const body = root.querySelector("#garudaBody");
    const welcome = root.querySelector("#garudaWelcome");
    const greeting = root.querySelector("#garudaGreeting");
    const welcomeText = root.querySelector("#garudaWelcomeText");
    const suggestions = root.querySelector("#garudaSuggestions");
    const messagesEl = root.querySelector("#garudaMessages");
    const composer = root.querySelector("#garudaComposer");
    const input = root.querySelector("#garudaInput");
    const sendBtn = root.querySelector("#garudaSendBtn");

    if (
      !scrim || !launcher || !win || !title || !subtitle ||
      !sizeToggle || !closeBtn || !body || !welcome ||
      !greeting || !welcomeText || !suggestions || !messagesEl ||
      !composer || !input || !sendBtn
    ) {
      return;
    }

    root.dataset.garudaBound = "true";
    window.__GARUDA_INITIALIZED__ = true;

    const state = {
      isOpen: false,
      isMaximized: false,
      isBusy: false
    };

    uiRefs = {
      root, scrim, launcher, win, title, subtitle,
      sizeToggle, closeBtn, body, welcome, greeting,
      welcomeText, suggestions, messagesEl, composer,
      input, sendBtn, state
    };

    // Sync locale in case window.GARUDA_CONFIG was set before DOMContentLoaded
    activeLanguage = detectPageLanguage();
    GarudaAPI.config.language = activeLanguage;
    applyLocaleToUI();

    let viewportRaf = 0;
    let baselineInnerHeight = window.innerHeight;
    let lastViewportWidth = window.innerWidth;
    let lastKeyboardVpHeight = window.innerHeight;
    let lastInnerHeight = window.innerHeight;
    let wasKeyboardOpen = false;
    let keyboardTimers = [];
    let scrollRestoreTimers = [];
    let shouldStickToBottom = true;
    let savedDistanceFromBottom = 0;
    let lastLayoutChangeAt = 0;
    let userTouchingBody = false;

    function isMobileViewport() {
      return window.innerWidth <= 600;
    }

    function isCoarsePointer() {
      return Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    }

    function syncEnterKeyHint() {
      input.setAttribute("enterkeyhint", isCoarsePointer() ? "enter" : "send");
    }

    syncEnterKeyHint();

    function isCompactLandscape() {
      return window.innerHeight <= 500 && window.innerWidth <= 960 && isCoarsePointer();
    }

    function getSafeAreaInsets() {
      const cs = window.getComputedStyle(root);
      return {
        top: Math.max(0, Math.round(parseFloat(cs.getPropertyValue("--garuda-safe-top")) || 0)),
        right: Math.max(0, Math.round(parseFloat(cs.getPropertyValue("--garuda-safe-right")) || 0)),
        bottom: Math.max(0, Math.round(parseFloat(cs.getPropertyValue("--garuda-safe-bottom")) || 0)),
        left: Math.max(0, Math.round(parseFloat(cs.getPropertyValue("--garuda-safe-left")) || 0))
      };
    }

    function clearViewportTimers() {
      while (keyboardTimers.length) {
        window.clearTimeout(keyboardTimers.pop());
      }
    }

    function clearScrollRestoreTimers() {
      while (scrollRestoreTimers.length) {
        window.clearTimeout(scrollRestoreTimers.pop());
      }
    }

    function captureBodyScrollState() {
      if (!state.isOpen || messagesEl.children.length === 0) return;
      const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
      if (maxScroll <= 0) {
        shouldStickToBottom = true;
        savedDistanceFromBottom = 0;
        return;
      }
      const dist = Math.max(0, maxScroll - body.scrollTop);
      savedDistanceFromBottom = dist;
      shouldStickToBottom = dist <= 120;
    }

    function restoreBodyScrollPosition() {
      if (!state.isOpen) return;
      if (messagesEl.children.length === 0) {
        body.scrollTop = 0;
        return;
      }
      if (shouldStickToBottom) {
        body.scrollTop = body.scrollHeight;
      } else {
        const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
        body.scrollTop = Math.max(0, maxScroll - savedDistanceFromBottom);
      }
    }

    function scheduleScrollRestore() {
      clearScrollRestoreTimers();
      window.requestAnimationFrame(restoreBodyScrollPosition);
      [80, 220, 380, 540].forEach((delay) => {
        scrollRestoreTimers.push(window.setTimeout(restoreBodyScrollPosition, delay));
      });
    }

    function clearViewportInlineStyles() {
      win.style.top = "";
      win.style.right = "";
      win.style.bottom = "";
      win.style.left = "";
      win.style.width = "";
      win.style.height = "";
      win.style.maxHeight = "";
      win.classList.remove("is-keyboard-open", "is-viewport-clamped");
      wasKeyboardOpen = false;
    }

    function getEffectiveViewport() {
      const vv = window.visualViewport;
      const innerH = Math.round(window.innerHeight || 0);
      const innerW = Math.round(window.innerWidth || 0);
      const isPinchZoomed = Boolean(vv && typeof vv.scale === "number" && vv.scale > 1.02);
      if (vv && !isPinchZoomed) {
        return {
          vv,
          isPinchZoomed: false,
          innerH,
          innerW,
          vpHeight: Math.round(vv.height),
          vpWidth: Math.round(vv.width),
          vpTop: Math.round(vv.offsetTop),
          vpLeft: Math.round(vv.offsetLeft)
        };
      }
      return {
        vv,
        isPinchZoomed,
        innerH,
        innerW,
        vpHeight: innerH,
        vpWidth: innerW,
        vpTop: 0,
        vpLeft: 0
      };
    }

    function applyViewportLayout() {
      if (!state.isOpen) {
        clearViewportInlineStyles();
        return;
      }

      const vp = getEffectiveViewport();
      const vv = vp.vv;
      const isPinchZoomed = vp.isPinchZoomed;
      const vpHeight = vp.vpHeight;
      const vpTop = vp.vpTop;
      const vpLeft = vp.vpLeft;
      const vpWidth = vp.vpWidth;
      const inputFocused = document.activeElement === input;

      if (Math.abs(vpWidth - lastViewportWidth) > 80) {
        lastViewportWidth = vpWidth;
        baselineInnerHeight = vpHeight;
      }

      if (!inputFocused && vpHeight > baselineInnerHeight) {
        baselineInnerHeight = vpHeight;
      }

      const KEYBOARD_THRESHOLD = 100;
      const innerH = vp.innerH;
      const layoutHeight = Math.max(innerH, (document.documentElement && document.documentElement.clientHeight) || 0);
      const heightDelta = Math.max(0, layoutHeight - vpHeight);
      const shrinkFromBaseline = Math.max(0, baselineInnerHeight - vpHeight);
      const layoutShrank = Math.max(0, baselineInnerHeight - innerH) > KEYBOARD_THRESHOLD;
      const vvBottomInset = (vv && !isPinchZoomed) ? Math.max(0, Math.round(innerH - (vpTop + vpHeight))) : 0;
      /* When resizes-content shrinks window.innerHeight, ignore small toolbar/nav-bar mismatches in visualViewport */
      const effectiveBottomInset = layoutShrank
        ? (vvBottomInset > 150 ? vvBottomInset : 0)
        : vvBottomInset;
      const keyboardLikelyOpen =
        (heightDelta > KEYBOARD_THRESHOLD) ||
        layoutShrank ||
        (isCoarsePointer() && inputFocused && shrinkFromBaseline > 80);
      const justOpenedKeyboard = keyboardLikelyOpen && !wasKeyboardOpen;
      const justClosedKeyboard = !keyboardLikelyOpen && wasKeyboardOpen;
      const viewportShrankWhileOpen = keyboardLikelyOpen && vpHeight < lastKeyboardVpHeight - 4;
      const viewportGrew = vpHeight > lastKeyboardVpHeight + 4;
      const innerHeightGrew = innerH > lastInnerHeight + 4;
      const layoutChanged = justOpenedKeyboard || justClosedKeyboard || viewportShrankWhileOpen || viewportGrew || Math.abs(innerH - lastInnerHeight) > 4;
      const shouldRestoreOnExpand = messagesEl.children.length > 0 && (justClosedKeyboard || viewportGrew || innerHeightGrew);
      if (layoutChanged) {
        lastLayoutChangeAt = Date.now();
      }
      wasKeyboardOpen = keyboardLikelyOpen;
      lastKeyboardVpHeight = vpHeight;
      lastInnerHeight = innerH;

      const safe = getSafeAreaInsets();
      const mobileMode = isMobileViewport();
      const landscapeMode = !mobileMode && isCompactLandscape();

      if (mobileMode || landscapeMode) {
        win.classList.toggle("is-keyboard-open", keyboardLikelyOpen);
        win.classList.remove("is-viewport-clamped");

        if (state.isMaximized) {
          if (keyboardLikelyOpen) {
            win.style.top = (layoutShrank ? 0 : vpTop) + "px";
            win.style.bottom = effectiveBottomInset + "px";
            win.style.left = (layoutShrank ? 0 : vpLeft) + "px";
            win.style.right = "0px";
            win.style.width = "auto";
            win.style.height = "auto";
            win.style.maxHeight = "none";
            if (justOpenedKeyboard || viewportShrankWhileOpen) scrollToBottom();
            else if (shouldRestoreOnExpand) scheduleScrollRestore();
            return;
          }
          win.style.right = "auto";
          win.style.bottom = "auto";
          win.style.top = vpTop + "px";
          win.style.left = vpLeft + "px";
          win.style.width = vpWidth + "px";
          win.style.height = vpHeight + "px";
          win.style.maxHeight = vpHeight + "px";
          if (justOpenedKeyboard || viewportShrankWhileOpen) scrollToBottom();
          else if (shouldRestoreOnExpand) scheduleScrollRestore();
          return;
        }

        if (keyboardLikelyOpen) {
          const topPad = 6;
          /* 2px outer offset + 8px composer bottom padding = 10px input-to-keyboard gap */
          const bottomGap = 2;
          const sidePad = 6;
          const leftPad = Math.max(sidePad, safe.left);
          const rightPad = Math.max(sidePad, safe.right);

          win.style.top = ((layoutShrank ? 0 : vpTop) + topPad) + "px";
          win.style.bottom = (bottomGap + effectiveBottomInset) + "px";
          win.style.height = "auto";
          win.style.maxHeight = "none";

          if (landscapeMode) {
            const availW = Math.max(220, vpWidth - leftPad - rightPad);
            const panelW = Math.min(420, availW);
            win.style.right = rightPad + "px";
            win.style.left = "auto";
            win.style.width = panelW + "px";
          } else {
            win.style.left = ((layoutShrank ? 0 : vpLeft) + leftPad) + "px";
            win.style.right = rightPad + "px";
            win.style.width = "auto";
          }

          if (justOpenedKeyboard || viewportShrankWhileOpen) scrollToBottom();
          else if (shouldRestoreOnExpand) scheduleScrollRestore();
          return;
        }

        win.style.right = "auto";
        win.style.bottom = "auto";

        const sideBase = 8;
        const leftPad = sideBase + safe.left;
        const rightPad = sideBase + safe.right;
        const bottomPad = sideBase + safe.bottom;
        const topSafe = Math.max(8, safe.top + 8);

        if (landscapeMode) {
          const availW = Math.max(240, vpWidth - leftPad - rightPad);
          const panelW = Math.min(392, availW);
          const availH = Math.max(180, vpHeight - topSafe - bottomPad);
          win.style.top = (vpTop + topSafe) + "px";
          win.style.left = (vpLeft + vpWidth - rightPad - panelW) + "px";
          win.style.width = panelW + "px";
          win.style.height = availH + "px";
          win.style.maxHeight = availH + "px";
          return;
        }

        const navEl = document.querySelector(".golden-navbar");
        const navBottom = navEl ? Math.max(0, Math.round(navEl.getBoundingClientRect().bottom)) : 66;
        const topFloor = vpTop + Math.max(topSafe, Math.min(navBottom + 8, vpHeight - 240));
        const maxH = Math.max(200, vpTop + vpHeight - bottomPad - topFloor);
        const targetH = Math.min(520, Math.round(vpHeight * 0.74), maxH);
        const topPos = Math.max(vpTop + topSafe, vpTop + vpHeight - bottomPad - targetH);

        win.style.top = Math.round(topPos) + "px";
        win.style.left = (vpLeft + leftPad) + "px";
        win.style.width = Math.max(220, vpWidth - leftPad - rightPad) + "px";
        win.style.height = Math.round(targetH) + "px";
        win.style.maxHeight = maxH + "px";
        if (shouldRestoreOnExpand) scheduleScrollRestore();
        return;
      }

      if (keyboardLikelyOpen) {
        win.classList.toggle("is-keyboard-open", keyboardLikelyOpen);
        if (state.isMaximized) {
          win.classList.add("is-viewport-clamped");
          win.style.top = vpTop + "px";
          win.style.bottom = "auto";
          win.style.left = vpLeft + "px";
          win.style.right = "auto";
          win.style.width = vpWidth + "px";
          win.style.height = vpHeight + "px";
          win.style.maxHeight = vpHeight + "px";
          if (justOpenedKeyboard) scrollToBottom();
          return;
        }
        const pad = 10;
        const availH = Math.max(140, vpHeight - pad * 2);
        win.classList.add("is-viewport-clamped");
        win.style.top = (vpTop + pad) + "px";
        win.style.bottom = "auto";
        win.style.left = "";
        win.style.right = "";
        win.style.width = "";
        win.style.height = availH + "px";
        win.style.maxHeight = availH + "px";
        if (justOpenedKeyboard) scrollToBottom();
        else if (shouldRestoreOnExpand) scheduleScrollRestore();
      } else {
        clearViewportInlineStyles();
        if (shouldRestoreOnExpand) scheduleScrollRestore();
      }
    }

    function scheduleViewportSync() {
      if (viewportRaf) return;
      viewportRaf = window.requestAnimationFrame(() => {
        viewportRaf = 0;
        applyViewportLayout();
      });
    }

    function updateSendState() {
      sendBtn.disabled = state.isBusy || input.value.trim().length === 0;
    }

    function autoResizeInput() {
      const prevScrollTop = input.scrollTop;
      const wasAtBottom = input.scrollHeight - input.scrollTop - input.clientHeight <= 4;
      input.style.height = "auto";
      const vpHeight = getEffectiveViewport().vpHeight;
      const compactLandscape = isCompactLandscape();
      const mobile = isMobileViewport();
      const baseMax = compactLandscape ? 76 : (mobile ? 92 : 108);
      const minH = compactLandscape ? 40 : (mobile ? 42 : 44);
      const maxH = Math.min(baseMax, Math.max(minH, Math.floor(vpHeight * 0.25)));
      const nextHeight = Math.min(maxH, Math.max(minH, input.scrollHeight));
      input.style.height = nextHeight + "px";
      if (input.scrollHeight > nextHeight) {
        const atEnd = typeof input.selectionEnd === "number" && input.selectionEnd === input.value.length;
        if (wasAtBottom && atEnd && document.activeElement === input) {
          input.scrollTop = input.scrollHeight;
        } else if (prevScrollTop > 0) {
          input.scrollTop = prevScrollTop;
        }
      }
    }

    function scrollToBottom() {
      shouldStickToBottom = true;
      savedDistanceFromBottom = 0;
      clearScrollRestoreTimers();
      window.requestAnimationFrame(() => {
        if (messagesEl.children.length === 0) {
          body.scrollTop = 0;
        } else {
          body.scrollTop = body.scrollHeight;
        }
      });
    }

    function appendOptionsListMessage() {
      const text = getActiveText();
      const row = document.createElement("div");
      row.className = "garuda-msg-row is-bot garuda-options-row";

      const avatar = document.createElement("div");
      avatar.className = "garuda-msg-avatar";
      avatar.innerHTML = createGarudaEmblemMarkup("is-avatar");
      row.appendChild(avatar);

      const stack = document.createElement("div");
      stack.className = "garuda-msg-stack garuda-options-stack";

      const bubble = document.createElement("div");
      bubble.className = "garuda-bubble";
      bubble.textContent = text.chooseOptionLabel;
      stack.appendChild(bubble);

      const meta = document.createElement("span");
      meta.className = "garuda-msg-meta";
      meta.textContent = formatMessageTime(new Date());
      stack.appendChild(meta);

      const listCard = document.createElement("div");
      listCard.className = "garuda-options-card";
      listCard.setAttribute("role", "list");

      text.suggestions.forEach((label) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "garuda-option-item";
        item.setAttribute("role", "listitem");
        item.dataset.query = label;

        const textSpan = document.createElement("span");
        textSpan.className = "garuda-option-text";
        textSpan.textContent = label;

        const arrowSpan = document.createElement("span");
        arrowSpan.className = "garuda-option-arrow";
        arrowSpan.setAttribute("aria-hidden", "true");
        arrowSpan.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 3 11 8 6 13"/></svg>`;

        item.appendChild(textSpan);
        item.appendChild(arrowSpan);
        item.addEventListener("click", () => {
          if (state.isBusy) return;
          sendUserMessage(label, false);
        });
        listCard.appendChild(item);
      });

      stack.appendChild(listCard);
      row.appendChild(stack);
      messagesEl.appendChild(row);
      welcome.classList.add("has-messages");
      scrollToBottom();
      return row;
    }

    function updateSizeToggleUI() {
      const text = getActiveText();
      const lockScroll = state.isOpen && state.isMaximized;
      win.classList.toggle("is-maximized", state.isMaximized);
      document.body.classList.toggle("garuda-maximized", lockScroll);
      document.documentElement.classList.toggle("garuda-maximized", lockScroll);
      win.setAttribute("aria-modal", state.isMaximized ? "true" : "false");
      if (state.isMaximized) {
        sizeToggle.innerHTML = createMinimizeIconSvg();
        sizeToggle.setAttribute("aria-label", text.minimizeLabel);
        sizeToggle.setAttribute("title", text.minimizeLabel);
      } else {
        sizeToggle.innerHTML = createMaximizeIconSvg();
        sizeToggle.setAttribute("aria-label", text.maximizeLabel);
        sizeToggle.setAttribute("title", text.maximizeLabel);
      }
    }

    function appendInlineMarkdown(parent, rawText) {
      const text = String(rawText || "");
      const tokenRe = /(`[^`\n]+`)|(\[([^\]\n]+)\]\(([^)\s]+)\))|(\*\*([^*\n]+?)\*\*)|((?<![\w*])\*(?!\s|\*)([^*\n]+?)(?<!\s|\*)\*(?![\w*]))/g;
      let lastIndex = 0;
      let match;

      while ((match = tokenRe.exec(text)) !== null) {
        if (match.index > lastIndex) {
          parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
        }

        if (match[1]) {
          const code = document.createElement("code");
          code.className = "garuda-inline-code";
          code.textContent = match[1].slice(1, -1);
          parent.appendChild(code);
        } else if (match[2]) {
          const label = match[3];
          const safeHref = isSafeInlineUrl(match[4]);
          if (safeHref) {
            const link = document.createElement("a");
            link.className = "garuda-inline-link";
            link.href = safeHref;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = label;
            parent.appendChild(link);
          } else {
            parent.appendChild(document.createTextNode(label));
          }
        } else if (match[5]) {
          const strong = document.createElement("strong");
          appendInlineMarkdown(strong, match[6]);
          parent.appendChild(strong);
        } else if (match[7]) {
          const em = document.createElement("em");
          em.textContent = match[8];
          parent.appendChild(em);
        }

        lastIndex = tokenRe.lastIndex;
      }

      if (lastIndex < text.length) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex)));
      }
    }

    function splitTableRow(line) {
      const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
      return trimmed.split("|").map((cell) => cell.trim());
    }

    function isTableSeparatorLine(line) {
      const trimmed = line.trim();
      return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(trimmed);
    }

    function renderFormattedBubbleContent(bubble, messageText, sources) {
      const lines = String(messageText || "").split(/\r?\n/);
      let currentList = null;
      let currentListType = "";
      let paragraphLines = [];

      function resetList() {
        currentList = null;
        currentListType = "";
      }

      function flushParagraph() {
        if (!paragraphLines.length) return;
        const p = document.createElement("p");
        paragraphLines.forEach((line, idx) => {
          if (idx > 0) p.appendChild(document.createElement("br"));
          appendInlineMarkdown(p, line);
        });
        bubble.appendChild(p);
        paragraphLines = [];
      }

      let i = 0;
      while (i < lines.length) {
        const rawLine = lines[i];
        const trimmed = rawLine.trim();

        // Fenced code blocks (```lang ... ```)
        if (/^```/.test(trimmed)) {
          flushParagraph();
          resetList();
          const codeLines = [];
          i += 1;
          while (i < lines.length && !/^```/.test(lines[i].trim())) {
            codeLines.push(lines[i]);
            i += 1;
          }
          if (i < lines.length) i += 1;
          const pre = document.createElement("pre");
          pre.className = "garuda-code-block";
          const codeEl = document.createElement("code");
          codeEl.textContent = codeLines.join("\n");
          pre.appendChild(codeEl);
          bubble.appendChild(pre);
          continue;
        }

        // Blank line
        if (!trimmed) {
          flushParagraph();
          resetList();
          i += 1;
          continue;
        }

        // Markdown table
        if (trimmed.indexOf("|") !== -1 && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
          flushParagraph();
          resetList();
          const headers = splitTableRow(rawLine);
          i += 2;
          const bodyRows = [];
          while (i < lines.length && lines[i].trim().indexOf("|") !== -1) {
            bodyRows.push(splitTableRow(lines[i]));
            i += 1;
          }
          const wrap = document.createElement("div");
          wrap.className = "garuda-table-wrap";
          const table = document.createElement("table");
          table.className = "garuda-table";
          const thead = document.createElement("thead");
          const headTr = document.createElement("tr");
          headers.forEach((cell) => {
            const th = document.createElement("th");
            appendInlineMarkdown(th, cell);
            headTr.appendChild(th);
          });
          thead.appendChild(headTr);
          table.appendChild(thead);

          if (bodyRows.length) {
            const tbody = document.createElement("tbody");
            bodyRows.forEach((rowCells) => {
              const tr = document.createElement("tr");
              rowCells.forEach((cell) => {
                const td = document.createElement("td");
                appendInlineMarkdown(td, cell);
                tr.appendChild(td);
              });
              tbody.appendChild(tr);
            });
            table.appendChild(tbody);
          }

          wrap.appendChild(table);
          bubble.appendChild(wrap);
          continue;
        }

        // Markdown headings (# to ####)
        const headingMatch = trimmed.match(/^#{1,4}\s+(.*)$/);
        if (headingMatch) {
          flushParagraph();
          resetList();
          const h = document.createElement("p");
          h.className = "garuda-md-heading";
          appendInlineMarkdown(h, headingMatch[1]);
          bubble.appendChild(h);
          i += 1;
          continue;
        }

        // Bullet or numbered lists
        const ulMatch = trimmed.match(/^[-•*]\s+(.*)$/);
        const olMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);
        if (ulMatch || olMatch) {
          flushParagraph();
          const targetType = olMatch ? "ol" : "ul";
          if (!currentList || currentListType !== targetType) {
            currentList = document.createElement(targetType);
            currentListType = targetType;
            bubble.appendChild(currentList);
          }
          const li = document.createElement("li");
          appendInlineMarkdown(li, (ulMatch || olMatch)[1]);
          currentList.appendChild(li);
          i += 1;
          continue;
        }

        resetList();
        paragraphLines.push(trimmed);
        i += 1;
      }
      flushParagraph();

      const safeSources = sanitizeSources(sources);
      if (safeSources.length) {
        const wrap = document.createElement("div");
        wrap.className = "garuda-sources";
        const heading = document.createElement("span");
        heading.className = "garuda-sources-label";
        heading.textContent = getActiveText().sourcesLabel;
        wrap.appendChild(heading);

        safeSources.forEach((src) => {
          const link = document.createElement("a");
          link.className = "garuda-source-link";
          link.href = src.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = src.title;
          wrap.appendChild(link);
        });
        bubble.appendChild(wrap);
      }
    }

    function appendMessageBubble(role, messageText, options) {
      const opts = options || {};
      const row = document.createElement("div");
      row.className = "garuda-msg-row " + (role === "user" ? "is-user" : "is-bot");
      if (opts.isError) row.classList.add("is-error");

      if (role !== "user") {
        const avatar = document.createElement("div");
        avatar.className = "garuda-msg-avatar";
        avatar.innerHTML = createGarudaEmblemMarkup("is-avatar");
        row.appendChild(avatar);
      }

      const stack = document.createElement("div");
      stack.className = "garuda-msg-stack";

      const bubble = document.createElement("div");
      bubble.className = "garuda-bubble";
      if (role === "user" || opts.isError) {
        bubble.textContent = messageText;
      } else {
        renderFormattedBubbleContent(bubble, messageText, opts.sources);
      }
      stack.appendChild(bubble);

      if (opts.isError && opts.retryText) {
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "garuda-retry-btn";
        retryBtn.textContent = getActiveText().retryLabel;
        retryBtn.addEventListener("click", () => {
          if (state.isBusy) return;
          sendUserMessage(opts.retryText, true);
        });
        stack.appendChild(retryBtn);
      }

      const meta = document.createElement("span");
      meta.className = "garuda-msg-meta";
      meta.textContent = formatMessageTime(opts.timestamp || new Date());
      stack.appendChild(meta);

      row.appendChild(stack);
      messagesEl.appendChild(row);
      welcome.classList.add("has-messages");
      scrollToBottom();
      return row;
    }

    function showTypingIndicator() {
      const loadingText = getActiveText().loading;
      const row = document.createElement("div");
      row.className = "garuda-msg-row is-bot garuda-typing-row";
      row.setAttribute("aria-label", loadingText);

      const avatar = document.createElement("div");
      avatar.className = "garuda-msg-avatar";
      avatar.innerHTML = createGarudaEmblemMarkup("is-avatar");

      const stack = document.createElement("div");
      stack.className = "garuda-msg-stack";

      const bubble = document.createElement("div");
      bubble.className = "garuda-bubble garuda-typing-bubble";
      bubble.setAttribute("role", "status");
      bubble.setAttribute("aria-label", loadingText);
      bubble.innerHTML =
        '<span class="garuda-typing-dots" aria-hidden="true">' +
        '<span></span><span></span><span></span>' +
        '</span>';

      stack.appendChild(bubble);
      row.appendChild(avatar);
      row.appendChild(stack);

      messagesEl.appendChild(row);
      scrollToBottom();
      return row;
    }

    async function sendUserMessage(rawText, isRetry) {
      const userQuestion = String(rawText == null ? "" : rawText).trim();
      if (!userQuestion || state.isBusy) return;

      if (!isRetry) {
        appendMessageBubble("user", userQuestion, { timestamp: new Date() });
      }

      input.value = "";
      autoResizeInput();
      state.isBusy = true;
      updateSendState();

      const typingRow = showTypingIndicator();

      try {
        const result = await GarudaAPI.sendMessage(userQuestion, conversationHistory);

        if (typingRow && typingRow.parentNode) {
          typingRow.parentNode.removeChild(typingRow);
        }

        const replyTime = new Date();
        if (result && result.success === true && result.answer) {
          conversationHistory.push({ role: "user", content: userQuestion });
          conversationHistory.push({ role: "assistant", content: result.answer });
          if (conversationHistory.length > MAX_HISTORY_MESSAGES) {
            conversationHistory = conversationHistory.slice(-MAX_HISTORY_MESSAGES);
          }
          appendMessageBubble("assistant", result.answer, {
            timestamp: replyTime,
            sources: result.sources
          });
        } else {
          const msg = (result && result.errorMessage) || getActiveText().errors.API_FAILURE;
          appendMessageBubble("assistant", msg, {
            timestamp: replyTime,
            isError: true,
            retryText: userQuestion
          });
        }
      } catch (_err) {
        if (typingRow && typingRow.parentNode) {
          typingRow.parentNode.removeChild(typingRow);
        }
        appendMessageBubble("assistant", getActiveText().errors.API_FAILURE, {
          timestamp: new Date(),
          isError: true,
          retryText: userQuestion
        });
      } finally {
        state.isBusy = false;
        updateSendState();
        applyViewportLayout();
        scrollToBottom();
        if (state.isOpen && !isCoarsePointer()) {
          input.focus({ preventScroll: true });
        }
      }
    }

    function openChat() {
      if (state.isOpen) return;

      const menuToggle = document.getElementById("menu-toggle");
      if (menuToggle && menuToggle.checked) {
        menuToggle.checked = false;
        menuToggle.dispatchEvent(new Event("change"));
      }

      baselineInnerHeight = window.innerHeight;
      lastViewportWidth = window.innerWidth;
      lastKeyboardVpHeight = getEffectiveViewport().vpHeight;
      lastInnerHeight = window.innerHeight;
      wasKeyboardOpen = false;
      state.isOpen = true;
      updateSizeToggleUI();
      syncEnterKeyHint();
      document.body.classList.add("garuda-open");
      launcher.setAttribute("aria-expanded", "true");
      if (navChatbotBtn) navChatbotBtn.setAttribute("aria-expanded", "true");
      win.setAttribute("aria-hidden", "false");
      win.classList.add("is-open");
      applyViewportLayout();
      scrollToBottom();
      if (!isCoarsePointer()) {
        input.focus({ preventScroll: true });
      }
    }

    function closeChat() {
      if (!state.isOpen) return;
      clearViewportTimers();
      clearScrollRestoreTimers();
      if (document.activeElement === input) {
        input.blur();
      }
      state.isOpen = false;
      document.body.classList.remove("garuda-open");
      document.body.classList.remove("garuda-maximized");
      document.documentElement.classList.remove("garuda-maximized");
      launcher.setAttribute("aria-expanded", "false");
      if (navChatbotBtn) navChatbotBtn.setAttribute("aria-expanded", "false");
      win.setAttribute("aria-hidden", "true");
      win.classList.remove("is-open");
      win.setAttribute("aria-modal", "false");
      clearViewportInlineStyles();
      if (!isCoarsePointer()) {
        launcher.focus({ preventScroll: true });
      }
    }

    function toggleSize() {
      state.isMaximized = !state.isMaximized;
      updateSizeToggleUI();
      applyViewportLayout();
      scrollToBottom();
      if (!isCoarsePointer()) {
        input.focus({ preventScroll: true });
      }
    }

    // Event wiring (attached once per page lifecycle)
    const navChatbotBtn = document.getElementById("nav-chatbot-btn");
    launcher.addEventListener("click", openChat);
    if (navChatbotBtn) {
      navChatbotBtn.addEventListener("click", openChat);
    }
    closeBtn.addEventListener("click", closeChat);
    scrim.addEventListener("click", closeChat);
    sizeToggle.addEventListener("click", toggleSize);

    suggestions.addEventListener("click", (e) => {
      const btn = e.target.closest(".garuda-suggestion-btn");
      if (!btn || state.isBusy) return;
      sendUserMessage(btn.dataset.query || btn.textContent, false);
    });

    input.addEventListener("input", () => {
      autoResizeInput();
      updateSendState();
      applyViewportLayout();
    });

    input.addEventListener("focus", () => {
      clearViewportTimers();
      scheduleViewportSync();
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 60));
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 180));
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 340));
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 520));
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 720));
    });

    body.addEventListener("touchstart", () => {
      userTouchingBody = true;
      clearScrollRestoreTimers();
    }, { passive: true });
    body.addEventListener("touchend", () => { userTouchingBody = false; }, { passive: true });
    body.addEventListener("touchcancel", () => { userTouchingBody = false; }, { passive: true });
    body.addEventListener("wheel", () => {
      clearScrollRestoreTimers();
    }, { passive: true });
    body.addEventListener("scroll", () => {
      if (userTouchingBody || (Date.now() - lastLayoutChangeAt > 180)) {
        captureBodyScrollState();
      }
    }, { passive: true });

    input.addEventListener("blur", () => {
      clearViewportTimers();
      if (!state.isOpen) return;
      lastLayoutChangeAt = Date.now();
      if (messagesEl.children.length > 0) {
        scheduleScrollRestore();
      }
      keyboardTimers.push(window.setTimeout(applyViewportLayout, 120));
      keyboardTimers.push(window.setTimeout(applyViewportLayout, 300));
      keyboardTimers.push(window.setTimeout(applyViewportLayout, 500));
    });

    input.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" && !e.shiftKey && !isCoarsePointer()) {
        e.preventDefault();
        if (!sendBtn.disabled) {
          sendUserMessage(input.value, false);
        }
      }
    });

    composer.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!sendBtn.disabled) {
        sendUserMessage(input.value, false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.isOpen) {
        e.preventDefault();
        closeChat();
      }
    });

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) {
      menuToggle.addEventListener("change", () => {
        if (menuToggle.checked && state.isOpen) {
          closeChat();
        }
      });
    }

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleViewportSync);
      window.visualViewport.addEventListener("scroll", scheduleViewportSync);
    }

    window.addEventListener("resize", () => {
      syncEnterKeyHint();
      if (state.isOpen) {
        updateSizeToggleUI();
        if (input.value.length > 0) autoResizeInput();
        scheduleViewportSync();
      }
    });

    window.addEventListener("orientationchange", () => {
      baselineInnerHeight = window.innerHeight;
      lastViewportWidth = window.innerWidth;
      lastInnerHeight = window.innerHeight;
      clearViewportTimers();
      window.setTimeout(() => {
        baselineInnerHeight = window.innerHeight;
        lastViewportWidth = window.innerWidth;
        lastInnerHeight = window.innerHeight;
        if (state.isOpen) {
          updateSizeToggleUI();
          autoResizeInput();
          applyViewportLayout();
          if (messagesEl.children.length > 0) scheduleScrollRestore();
          else scrollToBottom();
        }
      }, 220);
    });

    window.GarudaUI = { open: openChat, close: closeChat, toggleSize };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGaruda);
  } else {
    initGaruda();
  }
})();
