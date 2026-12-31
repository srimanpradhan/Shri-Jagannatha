/**
 * Shri Jagannatha Dham — Shared Language Switcher Modal
 * Mirrors home.html language button & modal behavior across all webpages.
 * Hindi/English remain disabled until their dedicated pages are added.
 */
(function () {
  "use strict";

  function getCurrentPageFile() {
    var path = String(window.location.pathname || "");
    var parts = path.split("/");
    var file = parts[parts.length - 1] || "home.html";
    return file;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var dynamicLangOptions = null;

  function getLanguageOptions() {
    if (Array.isArray(window.PORTAL_LANG_OPTIONS) && window.PORTAL_LANG_OPTIONS.length) {
      return window.PORTAL_LANG_OPTIONS;
    }
    if (Array.isArray(dynamicLangOptions) && dynamicLangOptions.length) {
      return dynamicLangOptions;
    }
    var currentFile = getCurrentPageFile();
    return [
      { label: "ଓଡ଼ିଆ", lang: "or", url: currentFile, available: true },
      { label: "हिन्दी", lang: "hi", url: "", available: false },
      { label: "English", lang: "en", url: "", available: false }
    ];
  }

  function refreshLanguagesFromBackend() {
    var api = window.PortalAPI;
    if (!api || typeof api.getLanguages !== "function") return;
    api.getLanguages().then(function (res) {
      if (!res || !res.ok || !Array.isArray(res.data) || !res.data.length) return;
      var currentFile = getCurrentPageFile();
      var langRegistry = (window.PORTAL_CONFIG && window.PORTAL_CONFIG.languages) || {};
      var nextList = [];
      res.data.forEach(function (item) {
        if (!item || item.isActive === false || !item.languageCode) return;
        var code = String(item.languageCode).trim().toLowerCase();
        var localInfo = langRegistry[code];
        var available = Boolean((localInfo && localInfo.available && code === "or") || code === "or");
        nextList.push({
          label: item.nativeName || item.languageName || code.toUpperCase(),
          lang: code,
          url: available ? currentFile : "",
          available: available
        });
      });
      if (nextList.length) {
        dynamicLangOptions = nextList;
        var modal = document.getElementById("langModal");
        if (modal && modal.classList.contains("show")) renderLangOptions();
      }
    }).catch(function () {
      // Keep built-in fallback language options
    });
  }

  var activeLang = String(document.documentElement.getAttribute("lang") || "or").toLowerCase();
  var selectedLangCode = activeLang || "or";
  var selectedLangUrl = getCurrentPageFile();
  var lastFocusedEl = null;

  function renderLangOptions() {
    var listEl = document.getElementById("langOptionsList");
    if (!listEl) return;
    var options = getLanguageOptions();
    var currentLang = String(document.documentElement.getAttribute("lang") || "or").toLowerCase();

    listEl.innerHTML = options.map(function (opt) {
      var isAvailable = opt.available !== false && Boolean(opt.url);
      var isSelected = isAvailable && (opt.lang === selectedLangCode || (opt.lang === currentLang && !selectedLangCode));
      var titleAttr = opt.lang === "en"
        ? "English page is not available yet"
        : (opt.lang === "hi" ? "ହିନ୍ଦୀ ପୃଷ୍ଠା ବର୍ତ୍ତମାନ ଉପଲବ୍ଧ ନାହିଁ" : "ଏହି ଭାଷାର ପୃଷ୍ଠା ବର୍ତ୍ତମାନ ଉପଲବ୍ଧ ନାହିଁ");
      var unavailableAttr = isAvailable
        ? ""
        : ' disabled aria-disabled="true" title="' + escapeHtml(titleAttr) + '"';
      var rightHtml = isAvailable
        ? '<span class="lang-check" aria-hidden="true">✓</span>'
        : '<span class="lang-unavailable-tag">ଉପଲବ୍ଧ ନାହିଁ</span>';

      return (
        '<button type="button" class="lang-option-btn' + (isSelected ? " selected" : "") + '"' +
        ' lang="' + escapeHtml(opt.lang) + '"' +
        ' data-lang="' + escapeHtml(opt.lang) + '"' +
        ' data-url="' + escapeHtml(opt.url || "") + '"' +
        unavailableAttr +
        ' onclick="pickLangOption(this)">' +
        '<span>' + escapeHtml(opt.label) + "</span>" +
        rightHtml +
        "</button>"
      );
    }).join("");
  }

  function restoreFocus() {
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      try {
        lastFocusedEl.focus();
      } catch (_err) {
        // Ignore focus restoration errors
      }
    }
    lastFocusedEl = null;
  }

  function openLangModal() {
    var modal = document.getElementById("langModal");
    if (!modal) return;
    lastFocusedEl = document.activeElement || document.getElementById("lang-btn");
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    var menuToggle = document.getElementById("menu-toggle");
    if (menuToggle && menuToggle.checked) {
      menuToggle.checked = false;
      menuToggle.dispatchEvent(new Event("change"));
    }
    var options = getLanguageOptions();
    var currentOpt = options.find(function (opt) { return opt.lang === selectedLangCode && opt.available !== false && opt.url; })
      || options.find(function (opt) { return opt.available !== false && opt.url; });
    if (currentOpt) {
      selectedLangCode = currentOpt.lang;
      selectedLangUrl = currentOpt.url;
    }
    renderLangOptions();
    modal.classList.add("show");
  }

  function pickLangOption(btn) {
    if (!btn || btn.disabled || btn.getAttribute("aria-disabled") === "true") return;
    var nextUrl = btn.getAttribute("data-url") || "";
    if (!nextUrl) return;
    var buttons = document.querySelectorAll("#langModal .lang-option-btn");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle("selected", buttons[i] === btn);
    }
    selectedLangUrl = nextUrl;
    selectedLangCode = btn.getAttribute("data-lang") || "or";
  }

  function closeLangModal(ev) {
    var modal = document.getElementById("langModal");
    if (!modal) return;
    if (!ev || ev.target.id === "langModal") {
      modal.classList.remove("show");
      restoreFocus();
    }
  }

  function applyLangModal() {
    var modal = document.getElementById("langModal");
    var targetUrl = selectedLangUrl;
    var currentFile = getCurrentPageFile();
    if (modal) modal.classList.remove("show");
    if (targetUrl && targetUrl !== currentFile) {
      window.location.href = targetUrl;
      return;
    }
    restoreFocus();
  }

  if (typeof window.openLangModal !== "function") {
    window.openLangModal = openLangModal;
    window.pickLangOption = pickLangOption;
    window.closeLangModal = closeLangModal;
    window.applyLangModal = applyLangModal;
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      var modal = document.getElementById("langModal");
      if (modal && modal.classList.contains("show")) {
        modal.classList.remove("show");
        restoreFocus();
      }
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refreshLanguagesFromBackend);
  } else {
    refreshLanguagesFromBackend();
  }
})();
