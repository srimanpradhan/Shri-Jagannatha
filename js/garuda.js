/**
 * GARUDA — Shri Jagannath Dham Virtual Guide (Frontend Module)
 * --------------------------------------------------------------------------
 * Pure vanilla JavaScript with zero external dependencies.
 * Connects to the existing Spring Boot backend via POST /api/garuda/chat:
 *   Request:  { "message": "user question", "language": "or" }
 *   Response: { "success": true, "answer": "response text" }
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
    en: "GARUDA"
  });

  const LOCALES = Object.freeze({
    or: Object.freeze({
      code: "or",
      brandName: BRAND_NAMES.or,
      title: BRAND_NAMES.or,
      subtitle: "ଆପଣଙ୍କ ଶ୍ରୀଜଗନ୍ନାଥ ଧାମ ଭର୍ଚୁଆଲ୍ ଗାଇଡ୍",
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
      subtitle: "आपका श्रीजगन्नाथ धाम वर्चुअल गाइड",
      greeting: "जय जगन्नाथ 🙏",
      welcomeMessage:
        "श्रीजगन्नाथ धाम में आपका स्वागत है। मैं गरुड़ हूँ। आप क्या जानना चाहते हैं?",
      placeholder: "गरुड़ से कुछ भी पूछें...",
      loading: "उत्तर तैयार हो रहा है...",
      openLabel: "गरुड़ गाइड खोलें",
      closeLabel: "बंद करें",
      maximizeLabel: "बड़ा करें",
      minimizeLabel: "छोटा करें",
      sendLabel: "भेजें",
      retryLabel: "पुनः प्रयास करें",
      chooseOptionLabel: "विकल्प चुनें",
      sourcesLabel: "स्रोत:",
      dialogLabel: "गरुड़ गाइड",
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
      placeholder: "Ask GARUDA anything...",
      loading: "Preparing answer...",
      openLabel: "Open GARUDA guide",
      closeLabel: "Close",
      maximizeLabel: "Maximize",
      minimizeLabel: "Restore",
      sendLabel: "Send",
      retryLabel: "Try again",
      chooseOptionLabel: "Choose an option",
      sourcesLabel: "Sources:",
      dialogLabel: "GARUDA virtual guide",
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
  const DEFAULT_CONFIG = Object.freeze({
    apiBaseUrl: "",
    chatEndpoint: "/api/garuda/chat",
    timeoutMs: 70000,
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

  function sanitizeSources(rawSources) {
    if (!Array.isArray(rawSources)) return [];
    const safe = [];
    for (let i = 0; i < rawSources.length; i++) {
      const item = rawSources[i];
      const rawUrl = typeof item === "string" ? item : item && item.url;
      if (typeof rawUrl !== "string" || !rawUrl.trim()) continue;
      let parsedUrl = null;
      try {
        parsedUrl = new URL(rawUrl.trim(), window.location.href);
      } catch (_err) {
        continue;
      }
      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") continue;
      const title = item && typeof item === "object" &&
        typeof item.title === "string" && item.title.trim()
        ? item.title.trim()
        : parsedUrl.hostname;
      safe.push({ title, url: parsedUrl.href });
    }
    return safe;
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
      const base = String(this.config.apiBaseUrl || "").trim().replace(/\/+$/, "");
      if (!base) return "";
      const rawPath = String(this.config.chatEndpoint || DEFAULT_CONFIG.chatEndpoint).trim();
      const path = rawPath.startsWith("/") ? rawPath : "/" + rawPath;
      return base + path;
    },

    /**
     * Sends a message to POST /api/garuda/chat.
     * Request:  { "message": "user question", "language": "or" | "hi" | "en" }
     * Response: { "success": true, "answer": "response text" }
     */
    async sendMessage(userMessage, history, externalSignal) {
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
      const abortFromSession = () => {
        if (controller && !controller.signal.aborted) controller.abort();
      };
      if (externalSignal) {
        if (externalSignal.aborted) abortFromSession();
        else externalSignal.addEventListener("abort", abortFromSession, { once: true });
      }
      const timerId = controller
        ? window.setTimeout(() => controller.abort(), timeoutMs)
        : null;

      try {
        const language = normalizeLanguageCode(this.config.language) || activeLanguage;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ message, language, history: Array.isArray(history) ? history.slice(-19) : [] }),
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
          return {
            success: true,
            answer: data.answer.trim(),
            sources: sanitizeSources(data.sourceUrls || data.sources)
          };
        }

        return { success: false, errorCode: "NO_SEARCH_RESULT", errorMessage: mapErrorMessage("NO_SEARCH_RESULT", response.status) };
      } catch (_err) {
        if (externalSignal && externalSignal.aborted) {
          return { success: false, errorCode: "REQUEST_ABORTED", errorMessage: "" };
        }
        const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
        const code = isOffline ? "NETWORK_OFFLINE" : "API_FAILURE";
        return { success: false, errorCode: code, errorMessage: mapErrorMessage(code, 0) };
      } finally {
        if (timerId !== null) window.clearTimeout(timerId);
        if (externalSignal) externalSignal.removeEventListener("abort", abortFromSession);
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
    const relativeFromScript = "../src/assets/images/garuda_dev_emblem_1797943491941.jpg";
    if (CURRENT_SCRIPT_SRC) {
      try {
        return new URL(relativeFromScript, CURRENT_SCRIPT_SRC).href;
      } catch (_err) {
        // Fall through to relative page path
      }
    }
    return "../../src/assets/images/garuda_dev_emblem_1797943491941.jpg";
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
        ${createGarudaEmblemMarkup("is-launcher")}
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

    // Temporary in-memory conversation; never persisted.
    const conversationHistory = [];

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
    let wasKeyboardOpen = false;
    let keyboardTimers = [];

    function isMobileViewport() {
      return window.innerWidth <= 600;
    }

    function isCoarsePointer() {
      return Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    }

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

    function applyViewportLayout() {
      if (!state.isOpen) {
        clearViewportInlineStyles();
        return;
      }

      const vv = window.visualViewport;
      const vpHeight = Math.round(vv ? vv.height : window.innerHeight);
      const vpTop = Math.round(vv ? vv.offsetTop : 0);
      const vpLeft = Math.round(vv ? vv.offsetLeft : 0);
      const vpWidth = Math.round(vv ? vv.width : window.innerWidth);
      const inputFocused = document.activeElement === input;

      if (Math.abs(vpWidth - lastViewportWidth) > 80) {
        lastViewportWidth = vpWidth;
        baselineInnerHeight = vpHeight;
      }

      if (!inputFocused && vpHeight > baselineInnerHeight) {
        baselineInnerHeight = vpHeight;
      }

      const KEYBOARD_THRESHOLD = 140;
      const heightDelta = Math.max(0, window.innerHeight - vpHeight);
      const shrinkFromBaseline = Math.max(0, baselineInnerHeight - vpHeight);
      const keyboardLikelyOpen =
        (heightDelta > KEYBOARD_THRESHOLD) ||
        (isCoarsePointer() && inputFocused && shrinkFromBaseline > KEYBOARD_THRESHOLD);
      const justOpenedKeyboard = keyboardLikelyOpen && !wasKeyboardOpen;
      wasKeyboardOpen = keyboardLikelyOpen;

      const safe = getSafeAreaInsets();
      const mobileMode = isMobileViewport();
      const landscapeMode = !mobileMode && isCompactLandscape();

      if (mobileMode || landscapeMode) {
        win.classList.toggle("is-keyboard-open", keyboardLikelyOpen);
        win.classList.remove("is-viewport-clamped");
        win.style.right = "auto";
        win.style.bottom = "auto";

        if (state.isMaximized) {
          win.style.top = vpTop + "px";
          win.style.left = vpLeft + "px";
          win.style.width = vpWidth + "px";
          win.style.height = vpHeight + "px";
          win.style.maxHeight = vpHeight + "px";
          if (justOpenedKeyboard) scrollToBottom();
          return;
        }

        if (keyboardLikelyOpen) {
          const pad = 6;
          const leftPad = Math.max(pad, safe.left);
          const rightPad = Math.max(pad, safe.right);
          const availW = Math.max(220, vpWidth - leftPad - rightPad);
          const availH = Math.max(120, vpHeight - pad * 2);
          const panelW = landscapeMode ? Math.min(420, availW) : availW;
          const leftPos = landscapeMode ? (vpLeft + vpWidth - rightPad - panelW) : (vpLeft + leftPad);

          win.style.top = (vpTop + pad) + "px";
          win.style.left = leftPos + "px";
          win.style.width = panelW + "px";
          win.style.height = availH + "px";
          win.style.maxHeight = availH + "px";
          if (justOpenedKeyboard) scrollToBottom();
          return;
        }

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
      } else {
        clearViewportInlineStyles();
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
      input.style.height = "auto";
      const vv = window.visualViewport;
      const vpHeight = Math.round(vv ? vv.height : window.innerHeight);
      const compact = isMobileViewport() || isCompactLandscape();
      const baseMax = compact ? 92 : 108;
      const maxH = Math.min(baseMax, Math.max(42, Math.floor(vpHeight * 0.25)));
      const minH = compact ? 42 : 44;
      const nextHeight = Math.min(maxH, Math.max(minH, input.scrollHeight));
      input.style.height = nextHeight + "px";
    }

    function scrollToBottom() {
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

    function renderFormattedBubbleContent(bubble, messageText, sources) {
      const lines = String(messageText || "").split(/\r?\n/);
      let currentList = null;
      let paragraphLines = [];

      function flushParagraph() {
        if (!paragraphLines.length) return;
        const p = document.createElement("p");
        p.textContent = paragraphLines.join("\n");
        bubble.appendChild(p);
        paragraphLines = [];
      }

      for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();
        if (!trimmed) {
          flushParagraph();
          currentList = null;
          continue;
        }
        const bulletMatch = trimmed.match(/^(?:[-•*]|\d+[.)])\s+(.*)$/);
        if (bulletMatch) {
          flushParagraph();
          if (!currentList) {
            currentList = document.createElement("ul");
            bubble.appendChild(currentList);
          }
          const li = document.createElement("li");
          li.textContent = bulletMatch[1];
          currentList.appendChild(li);
        } else {
          currentList = null;
          paragraphLines.push(trimmed);
        }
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
          if (state.isBusy || !state.isOpen) return;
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

      const label = document.createElement("span");
      label.textContent = loadingText;

      const dots = document.createElement("span");
      dots.className = "garuda-typing-dots";
      dots.setAttribute("aria-hidden", "true");
      dots.innerHTML = "<span></span><span></span><span></span>";

      bubble.appendChild(label);
      bubble.appendChild(dots);
      stack.appendChild(bubble);
      row.appendChild(avatar);
      row.appendChild(stack);

      messagesEl.appendChild(row);
      scrollToBottom();
      return row;
    }

    async function sendUserMessage(rawText, isRetry) {
      const userQuestion = String(rawText == null ? "" : rawText).trim();
      if (!userQuestion || state.isBusy || !state.isOpen) return;

      if (!isRetry) {
        appendMessageBubble("user", userQuestion, { timestamp: new Date() });
      }

      input.value = "";
      autoResizeInput();
      state.isBusy = true;
      updateSendState();

      const requestController = new AbortController();
      const requestHistory = conversationHistory.slice(-19);
      const typingRow = showTypingIndicator();

      try {
        const result = await GarudaAPI.sendMessage(
          userQuestion,
          requestHistory,
          requestController.signal
        );


        if (typingRow && typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);

        if (result && result.success === true && result.answer) {
          appendMessageBubble("assistant", result.answer, {
            timestamp: new Date(),
            sources: result.sources
          });

          conversationHistory.push(
            { role: "user", content: userQuestion },
            { role: "assistant", content: result.answer }
          );
          if (conversationHistory.length > 20) {
            conversationHistory.splice(0, conversationHistory.length - 20);
          }
        } else if (!result || result.errorCode !== "REQUEST_ABORTED") {
          const msg = (result && result.errorMessage) || getActiveText().errors.API_FAILURE;
          appendMessageBubble("assistant", msg, {
            timestamp: new Date(),
            isError: true,
            retryText: userQuestion
          });
        }
      } catch (_err) {
        if (typingRow && typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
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
        if (state.isOpen && !isCoarsePointer()) input.focus({ preventScroll: true });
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
      wasKeyboardOpen = false;
      state.isOpen = true;
      updateSizeToggleUI();
      document.body.classList.add("garuda-open");
      launcher.setAttribute("aria-expanded", "true");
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
      if (document.activeElement === input) {
        input.blur();
      }

      // Hide the chat without clearing the current conversation.
      // Pending requests continue and their replies remain in the chat.
      state.isOpen = false;
      document.body.classList.remove("garuda-open");
      document.body.classList.remove("garuda-maximized");
      document.documentElement.classList.remove("garuda-maximized");
      launcher.setAttribute("aria-expanded", "false");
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
    launcher.addEventListener("click", openChat);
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
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 100));
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 260));
      keyboardTimers.push(window.setTimeout(() => { applyViewportLayout(); scrollToBottom(); }, 450));
    });

    input.addEventListener("blur", () => {
      clearViewportTimers();
      keyboardTimers.push(window.setTimeout(applyViewportLayout, 120));
      keyboardTimers.push(window.setTimeout(applyViewportLayout, 300));
      keyboardTimers.push(window.setTimeout(applyViewportLayout, 500));
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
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
      if (state.isOpen) {
        updateSizeToggleUI();
        scheduleViewportSync();
      }
    });

    window.addEventListener("orientationchange", () => {
      baselineInnerHeight = window.innerHeight;
      lastViewportWidth = window.innerWidth;
      clearViewportTimers();
      window.setTimeout(() => {
        baselineInnerHeight = window.innerHeight;
        lastViewportWidth = window.innerWidth;
        if (state.isOpen) {
          updateSizeToggleUI();
          autoResizeInput();
          applyViewportLayout();
          scrollToBottom();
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
