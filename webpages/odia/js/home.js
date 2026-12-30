const PORTAL_STORAGE_KEY = "sri_mandira_portal_data_v1";
const NITI_TARGET_PAGE = "niti.html";
const DEFAULT_INITIAL_TIMER_MS = (33 * 60 + 32) * 1000;
const pageBootMs = Date.now();

const ODIA_DIGITS = ["୦","୧","୨","୩","୪","୫","୬","୭","୮","୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const liveNitiConfig = {
  current: {
    badge: "ଚାଲୁଅଛି",
    badgeType: "live",
    title: "",
    startTimeLabel: "",
    startedAtMs: null,
    baseElapsedMs: null,
    updatedAtMs: null,
    link: NITI_TARGET_PAGE
  },
  next: {
    badge: "ଆଗାମୀ",
    badgeType: "upcoming",
    title: "",
    dateLabel: "_",
    statusText: "",
    link: NITI_TARGET_PAGE
  },
  special: {
    enabled: false,
    badge: "ବିଶେଷ ନୀତି",
    badgeType: "upcoming",
    title: "",
    dateLabel: "_",
    statusText: "",
    link: NITI_TARGET_PAGE
  },
  complete: {
    title: "ସମ୍ପୂର୍ଣ୍ଣ ନୀତିକାନ୍ତି",
    link: NITI_TARGET_PAGE
  }
};

let darshanaState = {
  status: "open",
  type: "BAHARA_KATHA",
  label: "ବାହାର କାଠ",
  updatedAt: "",
  loadedFromApi: false
};

let hundiState = {
  date: "",
  cash: 0,
  gold: { grams: 0, mg: 0 },
  silver: { grams: 0, mg: 0 },
  title: "",
  content: "",
  updatedAt: "",
  hasData: false,
  loadedFromApi: false
};

let publishedNotices = [];
let backendSyncState = {
  nitiLoaded: false,
  nitiLoading: false,
  nitiSettled: false,
  nitiEmpty: false,
  nitiFailed: false,
  nitiSyncInFlight: false,
  darshanLoaded: false,
  darshanLoading: false,
  darshanSettled: false,
  darshanFailed: false,
  darshanSyncInFlight: false,
  hundiLoaded: false,
  hundiLoading: false,
  hundiSettled: false,
  hundiFailed: false,
  hundiSyncInFlight: false,
  noticesLoaded: false,
  noticesSyncInFlight: false,
  languagesLoaded: false,
  languagesSyncInFlight: false
};
let noticePhotoUrl = "";
let lastShownNoticePhotoUrl = "";
let selectedLangUrl = "home.html";
let selectedLangCode = "or";

function parseDurationStringToMs(val) {
  if (typeof val !== "string") return null;
  const parts = val.trim().split(":").map((n) => Number(n));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 3) {
    return ((parts[0] * 3600) + (parts[1] * 60) + parts[2]) * 1000;
  }
  if (parts.length === 2) {
    return ((parts[0] * 60) + parts[1]) * 1000;
  }
  return null;
}

function normalizeWeight(w) {
  const grams = Math.max(0, Math.floor(Number(w?.grams) || 0));
  const mg = Math.min(999, Math.max(0, Math.floor(Number(w?.mg) || 0)));
  return { grams, mg };
}

function formatOdiaCash(amount) {
  const num = Math.max(0, Number(amount) || 0);
  return "₹" + toOdiaNum(num.toLocaleString("en-IN"));
}

function formatOdiaWeight(w) {
  const clean = normalizeWeight(w);
  return `${toOdiaNum(clean.grams)} ଗ୍ରାମ ${toOdiaNum(clean.mg)} ମିଲିଗ୍ରାମ`;
}

function syncAllFromDashboard() {
  // Backend API is the single source of truth for live Niti, Darshana, Hundi, and Notice data.
  // Never hydrate stale localStorage drafts/test cards on the public home page.
  if (!backendSyncState.nitiLoaded) {
    clearSliderNitiCards();
  }
}

function hasEndTimeValue(val) {
  const clean = String(val || "").replace(/[\s\u00A0]+/g, "").trim();
  if (!clean) return false;
  if (/^[-—–]+$/.test(clean)) return false;
  if (/^--:--(AM|PM)?$/i.test(clean)) return false;
  return true;
}

function clearSliderNitiCards() {
  liveNitiConfig.current.title = "";
  liveNitiConfig.current.startTimeLabel = "";
  liveNitiConfig.current.startedAtMs = null;
  liveNitiConfig.current.baseElapsedMs = null;
  liveNitiConfig.current.updatedAtMs = null;
  liveNitiConfig.next.title = "";
  liveNitiConfig.next.dateLabel = "_";
  liveNitiConfig.next.statusText = "";
  liveNitiConfig.special.enabled = false;
  liveNitiConfig.special.title = "";
  liveNitiConfig.special.dateLabel = "_";
  liveNitiConfig.special.statusText = "";
}

const NITI_SHORT_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function toAsciiDigits(val) {
  return String(val ?? "").replace(/[୦-୯]/g, (ch) => {
    const idx = ODIA_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

function parseClockTimeParts(rawTime) {
  const clean = toAsciiDigits(rawTime).trim();
  if (!clean || /^[-—–:\s]+$/.test(clean)) return null;
  const match = clean.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] || 0);
  const meridiem = match[4] ? match[4].toUpperCase() : "";
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || minute > 59 || second > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === "AM") hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  } else if (hour > 23) {
    return null;
  }
  return { hour24: hour, minute, second };
}

function formatStartTime12h(rawTime) {
  const parts = parseClockTimeParts(rawTime);
  if (!parts) {
    const clean = String(rawTime || "").trim();
    return clean || "--:--";
  }
  const period = parts.hour24 >= 12 ? "PM" : "AM";
  const h12 = parts.hour24 % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")} ${period}`;
}

function getTodayIstDateParts() {
  const istNow = new Date(Date.now() + (5.5 * 60 * 60 * 1000));
  return {
    yyyy: String(istNow.getUTCFullYear()),
    mm: String(istNow.getUTCMonth() + 1).padStart(2, "0"),
    dd: String(istNow.getUTCDate()).padStart(2, "0")
  };
}

function extractIsoDatePart(rawDate) {
  const value = toAsciiDigits(rawDate).trim();
  if (!value) return "";
  const iso = value.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }
  const dmy = value.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return "";
}

function extractNitiDateFromRaw(item, allRawItems) {
  if (item && item.raw) {
    const direct = item.raw.scheduleDate || item.raw.nitiDate || item.raw.date || item.raw.updatedAt || item.raw.createdAt;
    if (direct && String(direct).trim()) return String(direct).trim();
  }
  if (Array.isArray(allRawItems)) {
    for (const entry of allRawItems) {
      const candidate = entry && (entry.scheduleDate || entry.nitiDate || entry.date);
      if (candidate && String(candidate).trim()) return String(candidate).trim();
    }
  }
  return "";
}

function resolveStartTimestampMs(liveItem, allRawItems) {
  const raw = liveItem && liveItem.raw ? liveItem.raw : null;
  if (raw) {
    const numericTs = Number(raw.startedAtMs ?? raw.startTimestamp ?? raw.startTimeMs);
    if (Number.isFinite(numericTs) && numericTs > 0) return numericTs;
    const isoStarted = raw.startedAt || raw.startTimeIso || "";
    if (isoStarted) {
      const parsedIso = Date.parse(String(isoStarted));
      if (Number.isFinite(parsedIso) && parsedIso > 0) return parsedIso;
    }
  }
  const parts = parseClockTimeParts(liveItem && liveItem.startTime);
  if (!parts) return null;
  const isoDate = extractIsoDatePart(extractNitiDateFromRaw(liveItem, allRawItems));
  const dateStr = isoDate || (() => {
    const t = getTodayIstDateParts();
    return `${t.yyyy}-${t.mm}-${t.dd}`;
  })();
  const hh = String(parts.hour24).padStart(2, "0");
  const mm = String(parts.minute).padStart(2, "0");
  const ss = String(parts.second).padStart(2, "0");
  const parsed = Date.parse(`${dateStr}T${hh}:${mm}:${ss}+05:30`);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

function formatNitiDateShort(rawDate) {
  const iso = extractIsoDatePart(rawDate);
  if (!iso) return "_";
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "_";
  const monthIdx = Number(match[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return "_";
  return `${toOdiaNum(match[3])} ${NITI_SHORT_MONTHS[monthIdx]} ${toOdiaNum(match[1])}`;
}

function applyNitiArrayToSlider(rawItems) {
  if (!Array.isArray(rawItems) || !rawItems.length) {
    clearSliderNitiCards();
    return;
  }
  const mapped = rawItems.map((item, idx) => {
    if (window.PortalAPI && window.PortalAPI.mapNitiItemFromApi) {
      return window.PortalAPI.mapNitiItemFromApi(item, idx);
    }
    return {
      title: item.title || item.name || "",
      status: item.status || "",
      state: item.state || (item.status === "ଚାଲୁଅଛି" ? "live" : (item.status === "ଆଗାମୀ" ? "upcoming" : (item.status === "ସମ୍ପୂର୍ଣ୍ଣ" ? "done" : "pending"))),
      startTime: item.startTime || (item.startH ? `${item.startH}:${item.startM || "00"} ${item.startP || ""}`.trim() : ""),
      endTime: item.endTime || (item.endH ? `${item.endH}:${item.endM || "00"} ${item.endP || ""}`.trim() : ""),
      nitiType: item.nitiType || "DAILY",
      raw: item
    };
  }).filter(Boolean);

  // Treat an item as currently running (ଚାଲୁଅଛି) whenever backend marks it live/ongoing,
  // matching niti.html even when a scheduled endTime is present.
  const liveItem = mapped.find((n) => n.state === "live") || null;
  const liveIdx = liveItem ? mapped.indexOf(liveItem) : -1;
  const nextItem =
    mapped.find((n) => n !== liveItem && n.state === "upcoming") ||
    mapped.find((n, i) => n !== liveItem && i > liveIdx && n.state === "pending") ||
    mapped.find((n) => n !== liveItem && n.state === "pending") ||
    null;
  const specialItem = mapped.find((n) => /SPECIAL|OCCASIONAL/i.test(n.nitiType || "") && n !== liveItem && n.state !== "done" && !hasEndTimeValue(n.endTime)) || null;

  if (liveItem && liveItem.title) {
    liveNitiConfig.current.title = liveItem.title;
    liveNitiConfig.current.badge = liveItem.status || "ଚାଲୁଅଛି";
    liveNitiConfig.current.badgeType = "live";
    // Show ONLY starting time on the current live niti card (never end time)
    liveNitiConfig.current.startTimeLabel = liveItem.startTime
      ? `ଆରମ୍ଭ ସମୟ: ${formatStartTime12h(liveItem.startTime)}`
      : "ଆରମ୍ଭ ସମୟ: --:--";
    liveNitiConfig.current.startedAtMs = resolveStartTimestampMs(liveItem, rawItems);
    liveNitiConfig.current.baseElapsedMs = null;
    liveNitiConfig.current.updatedAtMs = null;
  } else {
    liveNitiConfig.current.title = "";
    liveNitiConfig.current.startTimeLabel = "";
    liveNitiConfig.current.startedAtMs = null;
    liveNitiConfig.current.baseElapsedMs = null;
    liveNitiConfig.current.updatedAtMs = null;
  }

  if (nextItem && nextItem.title) {
    liveNitiConfig.next.title = nextItem.title;
    liveNitiConfig.next.badge = "ଆଗାମୀ";
    liveNitiConfig.next.badgeType = "upcoming";
    // Show ONLY date on the upcoming card (never scheduled time)
    const nextBackendDate = extractNitiDateFromRaw(nextItem, rawItems);
    liveNitiConfig.next.dateLabel = nextBackendDate
      ? formatNitiDateShort(nextBackendDate)
      : "_";
    liveNitiConfig.next.statusText =
      (nextItem.state === "upcoming" || nextItem.state === "pending")
        ? "ଆରମ୍ଭ ହୋଇନାହିଁ"
        : (nextItem.status || "");
  } else {
    liveNitiConfig.next.title = "";
    liveNitiConfig.next.dateLabel = "_";
    liveNitiConfig.next.statusText = "";
  }

  if (specialItem && specialItem.title) {
    liveNitiConfig.special.enabled = true;
    liveNitiConfig.special.title = specialItem.title;
    liveNitiConfig.special.badge = "ବିଶେଷ ନୀତି";
    liveNitiConfig.special.badgeType = specialItem.state === "live" ? "live" : "upcoming";
    const spcBackendDate = extractNitiDateFromRaw(specialItem, rawItems);
    liveNitiConfig.special.dateLabel = spcBackendDate
      ? formatNitiDateShort(spcBackendDate)
      : "_";
    liveNitiConfig.special.statusText = specialItem.status || "";
  } else {
    liveNitiConfig.special.enabled = false;
    liveNitiConfig.special.title = "";
    liveNitiConfig.special.dateLabel = "_";
    liveNitiConfig.special.statusText = "";
  }
}

function formatIsoDateForOdia(rawDate) {
  if (!rawDate) return "_";
  const dPart = String(rawDate).trim().split("T")[0];
  return formatHundiDateDDMMYYYY(dPart);
}

async function refreshDarshanFromBackend() {
  const api = window.PortalAPI;
  if (!api || backendSyncState.darshanSyncInFlight) return;
  backendSyncState.darshanSyncInFlight = true;
  if (!backendSyncState.darshanLoaded) backendSyncState.darshanLoading = true;
  try {
    const res = await api.getDarshanStatus();
    if (res && res.ok && res.data) {
      const mapped = api.mapDarshanFromApi(res.data);
      if (mapped) {
        darshanaState = { ...mapped, loadedFromApi: true };
        backendSyncState.darshanLoaded = true;
        backendSyncState.darshanFailed = false;
      }
    } else if (!backendSyncState.darshanLoaded) {
      backendSyncState.darshanFailed = true;
    }
  } catch (_) {
    if (!backendSyncState.darshanLoaded) {
      backendSyncState.darshanFailed = true;
    }
  } finally {
    backendSyncState.darshanLoading = false;
    backendSyncState.darshanSettled = true;
    backendSyncState.darshanSyncInFlight = false;
  }
}

async function refreshNitiFromBackend() {
  const api = window.PortalAPI;
  if (!api) {
    backendSyncState.nitiLoading = false;
    backendSyncState.nitiSettled = true;
    backendSyncState.nitiFailed = true;
    clearSliderNitiCards();
    renderNitiSlides();
    return;
  }
  if (backendSyncState.nitiSyncInFlight) return;
  backendSyncState.nitiSyncInFlight = true;
  if (!backendSyncState.nitiLoaded && !backendSyncState.nitiSettled) {
    backendSyncState.nitiLoading = true;
    renderNitiSlides();
  }
  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  try {
    const res = await api.getPublishedNitiItems(activeLang);
    if (res && res.ok && Array.isArray(res.data)) {
      backendSyncState.nitiLoaded = true;
      backendSyncState.nitiFailed = false;
      backendSyncState.nitiEmpty = res.data.length === 0;
      applyNitiArrayToSlider(res.data);
    } else if (!backendSyncState.nitiLoaded) {
      backendSyncState.nitiFailed = true;
      backendSyncState.nitiEmpty = true;
      clearSliderNitiCards();
    }
  } catch (_) {
    if (!backendSyncState.nitiLoaded) {
      backendSyncState.nitiFailed = true;
      backendSyncState.nitiEmpty = true;
      clearSliderNitiCards();
    }
  } finally {
    backendSyncState.nitiLoading = false;
    backendSyncState.nitiSettled = true;
    backendSyncState.nitiSyncInFlight = false;
    renderNitiSlides();
  }
}

function rerenderOpenHundiPopup() {
  if (activePopupKind !== "hundi") return;
  const popupBackdrop = document.getElementById("cardPopupBackdrop");
  const popupText = document.getElementById("cardPopupText");
  if (!popupBackdrop || !popupText || !popupBackdrop.classList.contains("show")) return;
  popupText.innerHTML = buildHundiPopupHtml();
}

async function refreshHundiFromBackend() {
  const api = window.PortalAPI;
  if (!api) {
    backendSyncState.hundiLoading = false;
    backendSyncState.hundiSettled = true;
    backendSyncState.hundiFailed = true;
    rerenderOpenHundiPopup();
    return;
  }
  if (backendSyncState.hundiSyncInFlight) return;
  backendSyncState.hundiSyncInFlight = true;
  if (!backendSyncState.hundiLoaded && !backendSyncState.hundiSettled) {
    backendSyncState.hundiLoading = true;
    rerenderOpenHundiPopup();
  }
  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  try {
    const res = await api.getPublishedHundi();
    if (res && res.ok && Array.isArray(res.data)) {
      backendSyncState.hundiLoaded = true;
      backendSyncState.hundiFailed = false;
      const filtered = api.filterByLanguage(res.data, activeLang);
      const latest = filtered[0];
      if (latest) {
        const hasNumeric = Number(latest.cash) > 0 || Number(latest.gold?.grams) > 0 || Number(latest.silver?.grams) > 0;
        hundiState = {
          date: latest.date || (latest.updatedAt ? String(latest.updatedAt).split("T")[0] : ""),
          cash: Math.max(0, Number(latest.cash) || 0),
          gold: normalizeWeight(latest.gold),
          silver: normalizeWeight(latest.silver),
          title: typeof latest.title === "string" ? latest.title.trim() : "",
          content: typeof latest.content === "string" ? latest.content.trim() : "",
          updatedAt: typeof latest.updatedAt === "string" ? latest.updatedAt : "",
          hasData: hasNumeric || Boolean(latest.title || latest.content),
          loadedFromApi: true
        };
      } else {
        hundiState = { date: "", cash: 0, gold: { grams: 0, mg: 0 }, silver: { grams: 0, mg: 0 }, title: "", content: "", updatedAt: "", hasData: false, loadedFromApi: true };
      }
    } else if (!backendSyncState.hundiLoaded) {
      backendSyncState.hundiFailed = true;
    }
  } catch (_) {
    if (!backendSyncState.hundiLoaded) {
      backendSyncState.hundiFailed = true;
    }
  } finally {
    backendSyncState.hundiLoading = false;
    backendSyncState.hundiSettled = true;
    backendSyncState.hundiSyncInFlight = false;
    rerenderOpenHundiPopup();
  }
}

async function refreshNoticesFromBackend() {
  const api = window.PortalAPI;
  if (!api || backendSyncState.noticesSyncInFlight) return;
  backendSyncState.noticesSyncInFlight = true;
  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  try {
    const res = await api.getPublishedNotices();
    if (res && res.ok && Array.isArray(res.data)) {
      backendSyncState.noticesLoaded = true;
      publishedNotices = api.filterByLanguage(res.data, activeLang);
      const firstWithPhoto = publishedNotices.find((n) => n && (n.imageUrl || n.photoUrl || n.mediaUrl || n.photo));
      if (firstWithPhoto) {
        noticePhotoUrl = api.resolveMediaUrl(firstWithPhoto.imageUrl || firstWithPhoto.photoUrl || firstWithPhoto.mediaUrl || firstWithPhoto.photo);
      } else {
        noticePhotoUrl = "";
      }
      updateNoticePopupContent();
      checkAndLaunchNoticePhoto();
    }
  } catch (_) {
    // Keep default fallback text in notice popup
  } finally {
    backendSyncState.noticesSyncInFlight = false;
  }
}

async function refreshLanguagesFromBackend() {
  const api = window.PortalAPI;
  if (!api || backendSyncState.languagesSyncInFlight) return;
  backendSyncState.languagesSyncInFlight = true;
  try {
    const res = await api.getLanguages();
    if (res && res.ok && Array.isArray(res.data) && res.data.length) {
      backendSyncState.languagesLoaded = true;
      const langRegistry = (window.PORTAL_CONFIG && window.PORTAL_CONFIG.languages) || {};
      LANGUAGE_OPTIONS.length = 0;
      res.data
        .filter((item) => item && item.isActive !== false && item.languageCode)
        .forEach((item) => {
          const code = String(item.languageCode).trim().toLowerCase();
          const localInfo = langRegistry[code];
          const available = Boolean(localInfo && localInfo.available && code === "or");
          LANGUAGE_OPTIONS.push({
            label: item.nativeName || item.languageName || code.toUpperCase(),
            lang: code,
            url: available ? "home.html" : "",
            available
          });
        });
    }
  } catch (_) {
    // Keep built-in language options
  } finally {
    backendSyncState.languagesSyncInFlight = false;
  }
}

function syncAllFromBackend() {
  const api = window.PortalAPI;
  if (!api) {
    backendSyncState.nitiLoading = false;
    backendSyncState.nitiSettled = true;
    backendSyncState.nitiFailed = true;
    backendSyncState.hundiLoading = false;
    backendSyncState.hundiSettled = true;
    backendSyncState.hundiFailed = true;
    clearSliderNitiCards();
    renderNitiSlides();
    return;
  }
  // Fire every endpoint independently so one slow/blocked endpoint never freezes the others
  refreshDarshanFromBackend();
  refreshNitiFromBackend();
  refreshHundiFromBackend();
  refreshNoticesFromBackend();
  refreshLanguagesFromBackend();
}

function updateNoticePopupContent() {
  if (!popupData.suchana) return;
  if (publishedNotices.length > 0) {
    popupData.suchana.text = publishedNotices.map((n) => {
      const title = escapeHtml(n.title || "ସୂଚନା");
      const body = escapeHtml(n.content || n.description || "");
      const photo = (window.PortalAPI && window.PortalAPI.resolveMediaUrl(n.imageUrl || n.photoUrl || n.mediaUrl || n.photo || "")) || "";
      const imgHtml = photo ? `<p><img src="${escapeHtml(photo)}" alt="${title}" class="card-popup-photo"></p>` : "";
      return `<h4>${title}</h4>${body ? `<p>${body}</p>` : ""}${imgHtml}`;
    }).join("");
  }
}

function formatHundiDateDDMMYYYY(rawDate) {
  if (!rawDate) return "_";
  const match = String(rawDate).trim().match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (!match) return toOdiaNum(rawDate);
  const dd = match[3].padStart(2, "0");
  const mm = match[2].padStart(2, "0");
  const yyyy = match[1];
  return toOdiaNum(`${dd}/${mm}/${yyyy}`);
}

function buildHundiPopupHtml() {
  if (!backendSyncState.hundiLoaded && backendSyncState.hundiLoading) {
    return `
      <div class="hundi-hybrid-list" aria-busy="true" aria-label="ହୁଣ୍ଡି ସଂଗ୍ରହ ଲୋଡ୍ ହେଉଛି...">
        <div class="hundi-hybrid-box hundi-hybrid-box--date"><span class="sj-skeleton-block sj-skeleton-hundi-bar is-short"></span></div>
        <div class="hundi-hybrid-box"><span class="sj-skeleton-block sj-skeleton-hundi-bar"></span></div>
        <div class="hundi-hybrid-box"><span class="sj-skeleton-block sj-skeleton-hundi-bar is-short"></span></div>
        <div class="hundi-hybrid-box"><span class="sj-skeleton-block sj-skeleton-hundi-bar"></span></div>
      </div>
    `;
  }
  const hasNumeric = hundiState.cash > 0 || hundiState.gold.grams > 0 || hundiState.gold.mg > 0 || hundiState.silver.grams > 0 || hundiState.silver.mg > 0;
  if (!hasNumeric) {
    const emptyMsg = backendSyncState.hundiFailed && !backendSyncState.hundiLoaded
      ? "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।"
      : "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";
    return `
      <div class="hundi-hybrid-list">
        <div class="hundi-hybrid-box hundi-hybrid-box--date">ତାରିଖ: _</div>
        <div class="hundi-hybrid-box hundi-hybrid-box--empty">${escapeHtml(emptyMsg)}</div>
      </div>
    `;
  }
  const dateText = formatIsoDateForOdia(hundiState.date || hundiState.updatedAt);
  return `
    <div class="hundi-hybrid-list">
      <div class="hundi-hybrid-box hundi-hybrid-box--date">ତାରିଖ: ${escapeHtml(dateText)}</div>
      <div class="hundi-hybrid-box"><strong>ଟଙ୍କା:</strong> ${escapeHtml(formatOdiaCash(hundiState.cash))}</div>
      <div class="hundi-hybrid-box"><strong>ସୁନା:</strong> ${escapeHtml(formatOdiaWeight(hundiState.gold))}</div>
      <div class="hundi-hybrid-box"><strong>ରୂପା:</strong> ${escapeHtml(formatOdiaWeight(hundiState.silver))}</div>
    </div>
  `;
}

let activePopupKind = "";
let darshanaRefreshSeq = 0;

function buildDarshanaPopupHtml(viewState) {
  if (viewState === "loading") {
    return `
      <div class="sj-skeleton-darshana" role="status" aria-busy="true" aria-label="ଦର୍ଶନ ସ୍ଥିତି ଲୋଡ୍ ହେଉଛି...">
        <span class="sj-skeleton-block sj-skeleton-darshana-main"></span>
        <span class="sj-skeleton-block sj-skeleton-darshana-sub"></span>
      </div>
    `;
  }
  if (viewState === "error") {
    return `<p class="empty-state-message" role="status">ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।</p>`;
  }
  const rawType = String(darshanaState.type || darshanaState.rawType || "").trim().toUpperCase();
  const kathaText = darshanaState.label || (
    rawType === "BHITARA" || rawType === "BHITARA_KATHA"
      ? "ଭିତର କାଠ"
      : (rawType === "SAHANAMELA" ? "ସାହାଣ ମେଳା ଦର୍ଶନ" : "ବାହାର କାଠ")
  );
  return darshanaState.status === "closed"
    ? `<p class="darshana-popup-status">ଦର୍ଶନ ବନ୍ଦ ଅଛି</p>`
    : `<p class="darshana-popup-status">ଦର୍ଶନ ଚାଲୁଅଛି:<span class="darshana-popup-sub">${escapeHtml(kathaText)}</span></p>`;
}

function renderDarshanaPopupContent(viewState) {
  const popupBackdrop = document.getElementById("cardPopupBackdrop");
  const popupIcon = document.getElementById("cardPopupIcon");
  const popupTitle = document.getElementById("cardPopupTitle");
  const popupText = document.getElementById("cardPopupText");
  if (!popupBackdrop || !popupIcon || !popupTitle || !popupText) return false;

  popupIcon.className = "fa-solid fa-gopuram";
  popupTitle.textContent = "ଦର୍ଶନ";
  popupText.classList.remove("photo-only");
  popupText.innerHTML = buildDarshanaPopupHtml(viewState);
  return true;
}

function openDarshanaPopup() {
  activePopupKind = "darshana";
  const reqId = ++darshanaRefreshSeq;

  const popupBackdrop = document.getElementById("cardPopupBackdrop");
  const initialMode = backendSyncState.darshanLoaded ? "ready" : "loading";
  if (!renderDarshanaPopupContent(initialMode) || !popupBackdrop) return;

  popupBackdrop.classList.add("show");
  document.body.style.overflow = "hidden";

  if (window.PortalAPI && typeof window.PortalAPI.getDarshanStatus === "function") {
    Promise.resolve(window.PortalAPI.getDarshanStatus())
      .then((res) => {
        if (reqId !== darshanaRefreshSeq || activePopupKind !== "darshana" || !popupBackdrop.classList.contains("show")) {
          if (res && res.ok && res.data) {
            const lateMapped = window.PortalAPI.mapDarshanFromApi(res.data);
            if (lateMapped) {
              darshanaState = { ...lateMapped, loadedFromApi: true };
              backendSyncState.darshanLoaded = true;
            }
          }
          return;
        }
        if (res && res.ok && res.data) {
          const mapped = window.PortalAPI.mapDarshanFromApi(res.data);
          if (mapped) {
            darshanaState = { ...mapped, loadedFromApi: true };
            backendSyncState.darshanLoaded = true;
            renderDarshanaPopupContent("ready");
            return;
          }
        }
        if (!backendSyncState.darshanLoaded) {
          renderDarshanaPopupContent("error");
        }
      })
      .catch(() => {
        if (reqId === darshanaRefreshSeq && activePopupKind === "darshana" && popupBackdrop.classList.contains("show") && !backendSyncState.darshanLoaded) {
          renderDarshanaPopupContent("error");
        }
      });
  } else if (!backendSyncState.darshanLoaded) {
    renderDarshanaPopupContent("error");
  }
}

window.openDarshanaPopup = openDarshanaPopup;

const nitiSlideTrack = document.getElementById("nitiSlideTrack");

function getCardArrowSvg() {
  return `
    <svg class="niti-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="9 6 15 12 9 18"></polyline>
    </svg>
  `;
}

function formatElapsed(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = toOdiaNum(String(Math.floor(totalSeconds / 3600)).padStart(2, "0"));
  const minutes = toOdiaNum(String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0"));
  const seconds = toOdiaNum(String(totalSeconds % 60).padStart(2, "0"));
  return `${hours}:${minutes}:${seconds}`;
}

function getCurrentElapsedText() {
  const startMs = Number(liveNitiConfig.current.startedAtMs);
  if (Number.isFinite(startMs) && startMs > 0) {
    const diff = Date.now() - startMs;
    return diff >= 0 ? formatElapsed(diff) : "";
  }
  if (liveNitiConfig.current.baseElapsedMs !== null && Number.isFinite(Number(liveNitiConfig.current.baseElapsedMs))) {
    const anchorMs = Number(liveNitiConfig.current.updatedAtMs || pageBootMs);
    const elapsedSinceAnchor = Math.max(0, Date.now() - anchorMs);
    return formatElapsed(Number(liveNitiConfig.current.baseElapsedMs) + elapsedSinceAnchor);
  }
  return "";
}

function renderNitiSlides() {
  const cards = [];
  const cur = liveNitiConfig.current;
  const nxt = liveNitiConfig.next;
  const spc = liveNitiConfig.special;
  const cmp = liveNitiConfig.complete;
  const arrowSvg = getCardArrowSvg();

  if (!backendSyncState.nitiLoaded && backendSyncState.nitiLoading && !(cur && cur.title) && !(nxt && nxt.title)) {
    for (let i = 0; i < 2; i++) {
      cards.push(`
        <div class="niti-slide-card sj-skeleton-slide" aria-hidden="true">
          <div class="niti-top-row">
            <span class="sj-skeleton-block sj-skeleton-badge"></span>
          </div>
          <div class="niti-main-row">
            <div class="niti-title-wrap">
              <span class="sj-skeleton-block sj-skeleton-slide-title"></span>
              <span class="sj-skeleton-block sj-skeleton-slide-line"></span>
            </div>
          </div>
          <div class="niti-meta-row">
            <span class="sj-skeleton-block sj-skeleton-meta"></span>
            <span class="sj-skeleton-block sj-skeleton-meta is-short"></span>
          </div>
        </div>
      `);
    }
  }

  if (cur && cur.title) {
    const curBadgeClass = cur.badgeType === "upcoming" ? "niti-badge-upcoming" : "niti-badge-live";
    const elapsedText = getCurrentElapsedText();
    cards.push(`
      <a href="${NITI_TARGET_PAGE}" class="niti-slide-card">
        <div class="niti-top-row">
          <span class="${curBadgeClass}">${escapeHtml(cur.badge || "ଚାଲୁଅଛି")}</span>
        </div>
        <div class="niti-main-row">
          <div class="niti-title-wrap">
            <h3 class="niti-title">${escapeHtml(cur.title)}</h3>
            <div class="niti-title-line"></div>
          </div>
          ${arrowSvg}
        </div>
        <div class="niti-meta-row">
          <span class="niti-meta-item"><i class="fa-regular fa-calendar"></i> ${escapeHtml(toOdiaNum(cur.startTimeLabel || ""))}</span>
          ${elapsedText ? `<span class="niti-meta-item niti-live-timer" id="liveElapsedTimer"><i class="fa-regular fa-clock"></i> ${escapeHtml(elapsedText)}</span>` : ""}
        </div>
      </a>
    `);
  }

  if (spc && spc.enabled && spc.title) {
    const spcBadgeClass = spc.badgeType === "live" ? "niti-badge-live" : "niti-badge-upcoming";
    cards.push(`
      <a href="${NITI_TARGET_PAGE}" class="niti-slide-card">
        <div class="niti-top-row">
          <span class="${spcBadgeClass}">${escapeHtml(spc.badge || "ବିଶେଷ ନୀତି")}</span>
        </div>
        <div class="niti-main-row">
          <div class="niti-title-wrap">
            <h3 class="niti-title">${escapeHtml(spc.title)}</h3>
            <div class="niti-title-line"></div>
          </div>
          ${arrowSvg}
        </div>
        <div class="niti-meta-row">
          <span class="niti-meta-item"><i class="fa-regular fa-calendar"></i> ${escapeHtml(toOdiaNum(spc.dateLabel || "_"))}</span>
          ${spc.statusText ? `<span class="niti-status-pill">${escapeHtml(spc.statusText)}</span>` : ""}
        </div>
      </a>
    `);
  }

  if (nxt && nxt.title) {
    const nxtBadgeClass = nxt.badgeType === "live" ? "niti-badge-live" : "niti-badge-upcoming";
    cards.push(`
      <a href="${NITI_TARGET_PAGE}" class="niti-slide-card">
        <div class="niti-top-row">
          <span class="${nxtBadgeClass}">${escapeHtml(nxt.badge || "ଆଗାମୀ")}</span>
        </div>
        <div class="niti-main-row">
          <div class="niti-title-wrap">
            <h3 class="niti-title">${escapeHtml(nxt.title)}</h3>
            <div class="niti-title-line"></div>
          </div>
          ${arrowSvg}
        </div>
        <div class="niti-meta-row">
          <span class="niti-meta-item"><i class="fa-regular fa-calendar"></i> ${escapeHtml(toOdiaNum(nxt.dateLabel || "_"))}</span>
          ${nxt.statusText ? `<span class="niti-status-pill">${escapeHtml(nxt.statusText)}</span>` : ""}
        </div>
      </a>
    `);
  }

  if (cmp && cmp.title) {
    cards.push(`
      <a href="${NITI_TARGET_PAGE}" class="niti-slide-card complete-card">
        <div class="niti-main-row">
          <div class="niti-title-wrap">
            <h3 class="niti-title">${escapeHtml(cmp.title)}</h3>
          </div>
          ${arrowSvg}
        </div>
      </a>
    `);
  }

  const isLoadingSlider = !backendSyncState.nitiLoaded && backendSyncState.nitiLoading && !(cur && cur.title) && !(nxt && nxt.title);
  if (isLoadingSlider) {
    nitiSlideTrack.setAttribute("aria-busy", "true");
  } else {
    nitiSlideTrack.removeAttribute("aria-busy");
  }
  nitiSlideTrack.classList.toggle("is-single-card", cards.length === 1);
  nitiSlideTrack.innerHTML = cards.join("");
}

setInterval(() => {
  const timerEl = document.getElementById("liveElapsedTimer");
  if (timerEl) {
    timerEl.innerHTML = `<i class="fa-regular fa-clock"></i> ${escapeHtml(getCurrentElapsedText())}`;
  }
}, 1000);

const LANGUAGE_OPTIONS = [
  { label: "ଓଡ଼ିଆ", lang: "or", url: "home.html", available: true },
  { label: "हिन्दी", lang: "hi", url: "", available: false },
  { label: "English", lang: "en", url: "", available: false }
];

const langModal = document.getElementById("langModal");
const langOptionsList = document.getElementById("langOptionsList");
const menuToggle = document.getElementById("menu-toggle");

function renderLangOptions() {
  if (!langOptionsList) return;
  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  langOptionsList.innerHTML = LANGUAGE_OPTIONS.map((opt) => {
    const isAvailable = opt.available !== false && Boolean(opt.url);
    const isSelected = isAvailable && (opt.lang === selectedLangCode || (opt.lang === activeLang && !selectedLangCode));
    const unavailableAttr = isAvailable ? "" : ` disabled aria-disabled="true" title="ଏହି ଭାଷାର ପୃଷ୍ଠା ବର୍ତ୍ତମାନ ଉପଲବ୍ଧ ନାହିଁ"`;
    const rightHtml = isAvailable
      ? `<span class="lang-check" aria-hidden="true">✓</span>`
      : `<span class="lang-unavailable-tag">ଉପଲବ୍ଧ ନାହିଁ</span>`;
    return `
      <button type="button" class="lang-option-btn${isSelected ? " selected" : ""}" lang="${escapeHtml(opt.lang)}" data-lang="${escapeHtml(opt.lang)}" data-url="${escapeHtml(opt.url || "")}"${unavailableAttr} onclick="pickLangOption(this)">
        <span>${escapeHtml(opt.label)}</span>
        ${rightHtml}
      </button>
    `;
  }).join("");
}

function openLangModal() {
  if (!langModal) return;
  if (document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
  if (menuToggle && menuToggle.checked) {
    menuToggle.checked = false;
    menuToggle.dispatchEvent(new Event("change"));
  }
  renderLangOptions();
  langModal.classList.add("show");
}

function pickLangOption(btn) {
  if (!btn || btn.disabled || btn.getAttribute("aria-disabled") === "true") return;
  const nextUrl = btn.getAttribute("data-url") || "";
  if (!nextUrl) return;
  document.querySelectorAll("#langModal .lang-option-btn").forEach((b) => {
    b.classList.toggle("selected", b === btn);
  });
  selectedLangUrl = nextUrl;
  selectedLangCode = btn.getAttribute("data-lang") || "or";
}

function closeLangModal(ev) {
  if (!langModal) return;
  if (!ev || ev.target.id === "langModal") {
    langModal.classList.remove("show");
  }
}

function applyLangModal() {
  const targetUrl = selectedLangUrl;
  if (langModal) langModal.classList.remove("show");
  if (targetUrl) {
    window.location.href = targetUrl;
  }
}

window.openLangModal = openLangModal;
window.pickLangOption = pickLangOption;
window.closeLangModal = closeLangModal;
window.applyLangModal = applyLangModal;

document.querySelectorAll(".right-section li a").forEach((link) => {
  link.addEventListener("click", function () {
    if (menuToggle && menuToggle.checked) {
      menuToggle.checked = false;
      menuToggle.dispatchEvent(new Event("change"));
    }
  });
});

const nearbyData = {
  temples: [
    { name: "ମାଉସୀ ମା ମନ୍ଦିର", img: "../../../images/mausi_maa.jpg" },
    { name: "ଗୁଣ୍ଡିଚା ମନ୍ଦିର", img: "../../../images/gundicha_mandir.jpg" },
    { name: "ଶ୍ରୀମନ୍ଦିର", img: "../../../images/srimandir.jpg" }
  ],
  rituals: [
    { name: "ଶ୍ରୀମନ୍ଦିର ପରିସର", img: "../../../images/srimandir.jpg" },
    { name: "ଗୁଣ୍ଡିଚା ମନ୍ଦିର", img: "../../../images/gundicha_mandir.jpg" }
  ]
};

const essentialsData = [
  { label: "ବିଶେଷ ସକ୍ଷମ ବ୍ୟକ୍ତି", icon: "fa-solid fa-wheelchair", popup: "divyanga" },
  { label: "ଜରୁରୀକାଳୀନ ଯୋଗାଯୋଗ", icon: "fa-solid fa-phone", popup: "emergency" },
  { label: "ଲାଇଫ୍ ଗାର୍ଡ୍‌ଙ୍କ ଯୋଗାଯୋଗ", icon: "fa-solid fa-life-ring", href: "lifeguard-booth.html" },
  { label: "ହଜିବା ଓ ଖୋଜିବା କେନ୍ଦ୍ର", icon: "fa-solid fa-magnifying-glass", href: "lost-found.html" },
  { label: "ପାନୀୟ ଜଳ", icon: "fa-solid fa-glass-water", href: "drinking-water.html" },
  { label: "ଶୌଚାଳୟ", icon: "fa-solid fa-restroom", href: "toilet.html" },
  { label: "ବେଳାଭୂମି", icon: "fa-solid fa-umbrella-beach", href: "beach.html" },
  { label: "ଏଟିଏମ୍", icon: "fa-solid fa-money-check-dollar", href: "atm.html" },
  { label: "ଯାତାୟତ ମାର୍ଗ", icon: "fa-solid fa-map", href: "https://maps.app.goo.gl/PYmTmsGauCtLrB3b8", external: true },
  { label: "ପେଟ୍ରୋଲ୍ ପମ୍ପ", icon: "fa-solid fa-gas-pump", href: "petrol-pump.html" },
  { label: "ବସ୍ ଷ୍ଟାଣ୍ଡ୍/ରେଳ ଷ୍ଟେସନ୍", icon: "fa-solid fa-train-tram", href: "bus-railway.html" },
  { label: "ଚାର୍ଜିଂ ଷ୍ଟାସନ୍", icon: "fa-solid fa-charging-station", href: "charging-station.html" }
];

const nearbySlideTrack = document.getElementById("nearbySlideTrack");
const essentialsBubbleGrid = document.getElementById("essentialsBubbleGrid");
const showMoreEssentialsBtn = document.getElementById("showMoreEssentialsBtn");
let isEssentialsExpanded = false;

function renderNearbySlides(tabKey) {
  const items = nearbyData[tabKey] || nearbyData.temples;
  nearbySlideTrack.removeAttribute("aria-busy");
  nearbySlideTrack.innerHTML = items.map((item) => `
    <div class="nearby-slide-card">
      <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" decoding="async" onerror="this.onerror=null;this.src='../../../images/srimandir.jpg';">
      <div class="nearby-slide-title">${escapeHtml(item.name)}</div>
    </div>
  `).join("");
  nearbySlideTrack.scrollLeft = 0;
}

const BASE_ESSENTIALS_VISIBLE = 9;
const showMoreEssentialsWrap = showMoreEssentialsBtn ? showMoreEssentialsBtn.parentElement : null;
let lastEssentialsCols = 0;

function getEssentialsColumnCount() {
  if (!essentialsBubbleGrid) return 3;
  const computed = window.getComputedStyle(essentialsBubbleGrid).gridTemplateColumns || "";
  if (!computed || computed === "none") return 3;
  const tracks = computed.trim().split(/\s+/).filter(Boolean);
  return Math.max(1, tracks.length);
}

function getEssentialsCollapsedLimit(total, cols) {
  if (total <= 0) return 0;
  const safeCols = Math.max(1, cols);
  if (total < safeCols) return total;
  const target = Math.min(BASE_ESSENTIALS_VISIBLE, total);
  const balanced = Math.floor(target / safeCols) * safeCols;
  return balanced > 0 ? balanced : safeCols;
}

function applyEssentialsVisibility(force) {
  if (!essentialsBubbleGrid || !showMoreEssentialsBtn) return;
  const items = essentialsBubbleGrid.children;
  const total = items.length;
  const cols = getEssentialsColumnCount();
  if (!force && cols === lastEssentialsCols) return;
  lastEssentialsCols = cols;

  const collapsedLimit = getEssentialsCollapsedLimit(total, cols);
  const hasOverflow = total > collapsedLimit;

  for (let i = 0; i < total; i++) {
    const shouldHide = !isEssentialsExpanded && hasOverflow && i >= collapsedLimit;
    items[i].classList.toggle("hidden-item", shouldHide);
  }

  if (showMoreEssentialsWrap) {
    showMoreEssentialsWrap.style.display = hasOverflow ? "" : "none";
  }
  if (!hasOverflow && isEssentialsExpanded) {
    isEssentialsExpanded = false;
  }
  showMoreEssentialsBtn.classList.toggle("expanded", isEssentialsExpanded);
  showMoreEssentialsBtn.setAttribute("aria-expanded", String(isEssentialsExpanded));
}

function renderEssentialsBubbles() {
  essentialsBubbleGrid.removeAttribute("aria-busy");
  essentialsBubbleGrid.innerHTML = essentialsData.map((box) => {
    if (box.href) {
      const targetAttr = box.external ? ` target="_blank" rel="noopener noreferrer"` : "";
      return `
        <a href="${escapeHtml(box.href)}"${targetAttr} class="bubble-item">
          <span class="bubble-circle"><i class="${escapeHtml(box.icon)}"></i></span>
          <span class="bubble-label">${escapeHtml(box.label)}</span>
        </a>
      `;
    }
    return `
      <button type="button" class="bubble-item" data-popup="${escapeHtml(box.popup)}">
        <span class="bubble-circle"><i class="${escapeHtml(box.icon)}"></i></span>
        <span class="bubble-label">${escapeHtml(box.label)}</span>
      </button>
    `;
  }).join("");

  essentialsBubbleGrid.querySelectorAll(".bubble-item[data-popup]").forEach((btn) => {
    btn.addEventListener("click", function () {
      openCardPopup(this.getAttribute("data-popup"));
    });
  });

  applyEssentialsVisibility(true);
}

document.querySelectorAll(".app-tab-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".app-tab-btn").forEach((b) => b.classList.remove("active"));
    this.classList.add("active");
    renderNearbySlides(this.getAttribute("data-tab"));
  });
});

showMoreEssentialsBtn.addEventListener("click", function () {
  isEssentialsExpanded = !isEssentialsExpanded;
  applyEssentialsVisibility(true);
});

window.addEventListener("resize", function () { applyEssentialsVisibility(false); });
window.addEventListener("orientationchange", function () { applyEssentialsVisibility(true); });
window.addEventListener("load", function () { applyEssentialsVisibility(true); });
if (typeof ResizeObserver === "function" && essentialsBubbleGrid) {
  new ResizeObserver(function () { applyEssentialsVisibility(false); }).observe(essentialsBubbleGrid);
}

const popupData = {
  divyanga: {
    icon: "fa-solid fa-wheelchair",
    title: "ବିଶେଷ ସକ୍ଷମ ଓ ବରିଷ୍ଠ ନାଗରିକ",
    text: `
      <div class="accessible-popup-box">
        <div class="accessible-popup-icon"><i class="fa-solid fa-wheelchair" aria-hidden="true"></i></div>
        <h3 class="accessible-popup-heading">ବିଶେଷ ସକ୍ଷମ ଓ ବରିଷ୍ଠ ନାଗରିକ</h3>
        <p class="accessible-popup-copy">ବରିଷ୍ଠ ନାଗରିକ ଏବଂ ଶାରୀରିକ ଅକ୍ଷମ ଲୋକଙ୍କୁ ପରିବହନ ପାଇଁ ଜଗନ୍ନାଥ ବଲ୍ଲଭ ପାର୍କିଂ ସ୍ଥାନ (ମାର୍କେଟ୍ ଛକ) ରୁ ମନ୍ଦିର ପୂର୍ବ ଦ୍ୱାର (ସିଂହ ଦ୍ୱାର) / ଉତ୍ତର ଦ୍ୱାର ପର୍ଯ୍ୟନ୍ତ ମାଗଣା ବ୍ୟାଟେରୀ ଚାଳିତ ଯାନବାହାନ ସେବା ଉପଲବ୍ଧ ।</p>
      </div>
    `
  },
  emergency: {
    icon: "fa-solid fa-phone",
    title: "ଜରୁରୀକାଳୀନ ଯୋଗାଯୋଗ",
    text: `
      <div class="helpline-list">
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ପୋଲିସ</div>
            <div class="helpline-num">${toOdiaNum("112")}</div>
          </div>
          <a href="tel:112" class="helpline-call-btn" aria-label="ପୋଲିସ"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ଆମ୍ବୁଲାନ୍ସ</div>
            <div class="helpline-num">${toOdiaNum("112")}</div>
          </div>
          <a href="tel:112" class="helpline-call-btn" aria-label="ଆମ୍ବୁଲାନ୍ସ"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ଅଗ୍ନିଶମ ସେବା</div>
            <div class="helpline-num">${toOdiaNum("112")}</div>
          </div>
          <a href="tel:112" class="helpline-call-btn" aria-label="ଅଗ୍ନିଶମ ସେବା"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ବୟସ୍କ ବ୍ୟକ୍ତିଙ୍କ ପାଇଁ ହେଲ୍ପଲାଇନ୍</div>
            <div class="helpline-num">${toOdiaNum("1090")}</div>
          </div>
          <a href="tel:1090" class="helpline-call-btn" aria-label="ବୟସ୍କ ବ୍ୟକ୍ତିଙ୍କ ପାଇଁ ହେଲ୍ପଲାଇନ୍"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ଶିଶୁଙ୍କ ପାଇଁ ହେଲ୍ପଲାଇନ୍</div>
            <div class="helpline-num">${toOdiaNum("1098")}</div>
          </div>
          <a href="tel:1098" class="helpline-call-btn" aria-label="ଶିଶୁଙ୍କ ପାଇଁ ହେଲ୍ପଲାଇନ୍"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ମହିଳାଙ୍କ ହେଲ୍ପଲାଇନ୍</div>
            <div class="helpline-num">${toOdiaNum("1091")}</div>
          </div>
          <a href="tel:1091" class="helpline-call-btn" aria-label="ମହିଳାଙ୍କ ହେଲ୍ପଲାଇନ୍"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ଲାଇଫ୍ ଗାର୍ଡ୍</div>
            <div class="helpline-num">${toOdiaNum("8260777771")}</div>
          </div>
          <a href="tel:8260777771" class="helpline-call-btn" aria-label="ଲାଇଫ୍ ଗାର୍ଡ୍"><i class="fa-solid fa-phone"></i></a>
        </div>
        <div class="helpline-row">
          <div class="helpline-info">
            <div class="helpline-name">ଜାତୀୟ ରାଜପଥ ହେଲ୍ପଲାଇନ୍</div>
            <div class="helpline-num">${toOdiaNum("1033")}</div>
          </div>
          <a href="tel:1033" class="helpline-call-btn" aria-label="ଜାତୀୟ ରାଜପଥ ହେଲ୍ପଲାଇନ୍"><i class="fa-solid fa-phone"></i></a>
        </div>
      </div>
    `
  },
  suchana: {
    icon: "fa fa-bullhorn",
    title: "ସୂଚନା ଫଳକ",
    text: `
      <p class="empty-state-message" role="status">ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।</p>
      <p>କୌଣସି ଜରୁରୀ, ପର୍ବପର୍ବାଣୀ ବା ସାମୟିକ ବନ୍ଦ ସମ୍ବନ୍ଧୀୟ ସୂଚନା ପାଇଁ ସର୍ବଦା ଶ୍ରୀମନ୍ଦିର ପ୍ରଶାସନର ଅଫିସିଆଲ୍ ସୂଚନା ଓ ୱେବସାଇଟ୍ (shreejagannatha.in) ଯାଞ୍ଚ କରନ୍ତୁ।</p>
    `
  },
  dana: {
    icon: "fa fa-landmark",
    title: "ଦାନ କରନ୍ତୁ",
    text: `
      <p>ଆପଣ ଶ୍ରୀ ଜଗନ୍ନାଥ ମନ୍ଦିରର ସରକାରୀ ୱେବସାଇଟ୍ ମାଧ୍ୟମରେ ଅନଲାଇନରେ ଦାନ କରିପାରିବେ।</p>
      <p><strong>ଦାନ ବିଷୟରେ ଅଧିକ ସୂଚନା ପାଇଁ, ଦୟାକରି ଯୋଗାଯୋଗ କରନ୍ତୁ:</strong></p>
      <p><a href="https://www.shreejagannatha.in" target="_blank" rel="noopener noreferrer">www.shreejagannatha.in</a><br>ଇମେଲ୍: jagannatha.or@nic.in<br>ଫୋନ୍ : (୦୬୭୫୨) ୨୨୨୦୧</p>
      <p>ପୁରୀର ଗ୍ରାଣ୍ଡ୍ ରୋଡରେ ଥିବା ମୁଖ୍ୟ କାର୍ଯ୍ୟାଳୟର ଦାନ ପ୍ରକୋଷ୍ଠ ଶାଖା କାର୍ଯ୍ୟାଳୟ, ଶ୍ରୀଜଗନ୍ନାଥ ମନ୍ଦିର, ପୁରୀ।</p>
      <p>ଶ୍ରୀ ଜଗନ୍ନାଥ ମନ୍ଦିରର ସୂଚନା କେନ୍ଦ୍ର:<br>(କ) ସିଂହଦ୍ୱାର, ପୁରୀ<br>(ଖ) ଗୁଣ୍ଡିଚା ମନ୍ଦିର, ପୁରୀ<br>(ଗ) ରେଳ ଷ୍ଟେସନ୍, ପୁରୀ<br>(ଘ) ଜୟଦେବ ଭବନ, ସଚିବାଳୟ ମାର୍ଗ, ଭୁବନେଶ୍ୱର</p>
    `
  },
  hundi: {
    icon: "fa fa-coins",
    title: "ହୁଣ୍ଡି ସଂଗ୍ରହ",
    text: buildHundiPopupHtml()
  },
  jatri: {
    icon: "fa fa-info-circle",
    title: "ଯାତ୍ରୀ ସୂଚନା",
    text: `
      <h3 class="popup-main-heading">ଶ୍ରୀଜଗନ୍ନାଥ ଧାମ ପୁରୀରେ କରିବା ଓ ନକରିବା କାମ</h3>

      <h4>କରନ୍ତୁ:</h4>
      <ul class="do-list">
        <li>ଶ୍ରୀମନ୍ଦିରରେ ଶାନ୍ତି ଓ ସୁବ୍ୟବସ୍ଥିତ ଦର୍ଶନ ପାଇଁ ଶୃଙ୍ଖଳାବଦ୍ଧ ଭାବେ ଧାଡ଼ିରେ ଆସନ୍ତୁ।</li>
        <li>ଶ୍ରୀଜଗନ୍ନାଥ ମନ୍ଦିରରେ ପ୍ରାଚୀନ ରୀତି ଓ ପ୍ରଥାକୁ ସମ୍ମାନ ଦିଅନ୍ତୁ ଏବଂ ସହ-ତୀର୍ଥଯାତ୍ରୀ ଭକ୍ତ ମାନଙ୍କ ମଧ୍ୟରେ ଧାର୍ମିକ ଭାବନାକୁ ପ୍ରୋତ୍ସାହିତ କରନ୍ତୁ।</li>
        <li>ମନ୍ଦିର ଭିତରେ ପୂର୍ଣ୍ଣ ନିରବତା ପାଳନ କରନ୍ତୁ।</li>
        <li>ମନ୍ଦିର ପରିସରରେ ଥିବା ହୁଣ୍ଡି ଓ ଶାଖା କାର୍ଯ୍ୟାଳୟରେ ଆପଣଙ୍କର ଦାନ ଅର୍ପଣ କରନ୍ତୁ।</li>
        <li>ଶ୍ରୀଜଗନ୍ନାଥ ମନ୍ଦିର ପରିସରକୁ ପରିଷ୍କାର ରଖନ୍ତୁ।</li>
        <li>ସ୍ନାନ ଓ ଶୌଚ କରି ସଫା ପୋଷାକ ପିନ୍ଧି ମନ୍ଦିରରେ ପ୍ରବେଶ କରନ୍ତୁ।</li>
        <li>ପକେଟମାର ଓ ମାଙ୍କଡ଼ମାନଙ୍କଠାରୁ ସତର୍କ ରୁହନ୍ତୁ।</li>
      </ul>

      <h4>କରନ୍ତୁ ନାହିଁ:</h4>
      <ul class="dont-list">
        <li>ଦେବତାଙ୍କ ଦର୍ଶନ ସମୟରେ ମଦ ବା ଅନ୍ୟ କୌଣସି ମାଦକ ଦ୍ରବ୍ୟ ସେବନ କରିବା ନିଷିଦ୍ଧ।</li>
        <li>ମନ୍ଦିର ପରିସରକୁ ମାଂସାହାର କରି ଯିବା ନିଷିଦ୍ଧ।</li>
        <li>ମନ୍ଦିର ପରିସରକୁ ରନ୍ଧା ଖାଦ୍ୟ ନେଇଯିବା ନିଷିଦ୍ଧ।</li>
        <li>ମନ୍ଦିର ପରିସରରେ ଭିକ୍ଷାବୃତ୍ତି କରିବା ଅନୁଚିତ।</li>
        <li>ମନ୍ଦିର ପରିସରରେ ଛେପ ପକାଇବା କିମ୍ବା ଅସଭ୍ୟ ଆଚରଣ କରିବା ନିଷିଦ୍ଧ।</li>
        <li>ଜଳକୁ ନଷ୍ଟ କରନ୍ତୁ ନାହିଁ।</li>
        <li>ମନ୍ଦିର ପରିସରରେ ଛେପ ପକାଇବା, ପରିସ୍ରା କରିବା ବା ଶୌଚ କରିବା ନିଷିଦ୍ଧ ଅଟେ।</li>
        <li>ମନ୍ଦିର ପରିସର ଭିତରେ ଏବଂ ଚାରିପାଖରେ ଜୋତା ଓ ଚମଡ଼ା ଜିନିଷ ବ୍ୟବହାର ନିଷିଦ୍ଧ ଅଟେ।</li>
        <li>ମନ୍ଦିର ପରିସରକୁ ଛତା, ମୋବାଇଲ୍ ଫୋନ୍, ଇଲେକ୍ଟ୍ରୋନିକ୍ ଉପକରଣ, ଚମଡ଼ା ଜିନିଷ ଇତ୍ୟାଦି ସାଙ୍ଗରେ ନେଇଯିବାକୁ ନିଷିଦ୍ଧ ଅଟେ।</li>
        <li>ମନ୍ଦିର ପରିସର ମଧ୍ୟରେ ଟୋପି ପିନ୍ଧନ୍ତୁ ନାହିଁ।</li>
      </ul>
    `
  }
};

const cardBackdrop = document.getElementById("cardPopupBackdrop");
const cardIcon = document.getElementById("cardPopupIcon");
const cardTitle = document.getElementById("cardPopupTitle");
const cardText = document.getElementById("cardPopupText");
const cardClose = document.getElementById("cardPopupClose");
const cardOk = document.getElementById("cardPopupOk");

function openCardPopup(key) {
  if (key === "hundi" && !backendSyncState.hundiLoaded && !backendSyncState.hundiSyncInFlight) {
    backendSyncState.hundiLoading = true;
    backendSyncState.hundiFailed = false;
  }
  if (popupData.hundi) {
    popupData.hundi.text = buildHundiPopupHtml();
  }
  const data = popupData[key];
  if (!data) return;
  activePopupKind = key === "hundi" ? "hundi" : "card";
  cardIcon.className = data.icon;
  cardTitle.textContent = data.title;
  cardText.classList.remove("photo-only");
  cardText.innerHTML = data.text;
  cardBackdrop.classList.add("show");
  document.body.style.overflow = "hidden";
  if (key === "hundi" && !backendSyncState.hundiLoaded) {
    refreshHundiFromBackend();
  }
}

function openNoticePhotoPopup(photoSrc) {
  activePopupKind = "notice-photo";
  cardIcon.className = "fa fa-bullhorn";
  cardTitle.textContent = "ସୂଚନା ଫଳକ";
  cardText.classList.add("photo-only");
  cardText.innerHTML = `<img src="${escapeHtml(photoSrc)}" alt="ସୂଚନା ଫଳକ ଫଟୋ" class="card-popup-photo">`;
  cardBackdrop.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeCardPopup() {
  activePopupKind = "";
  cardBackdrop.classList.remove("show");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-popup]").forEach((el) => {
  if (el.classList.contains("bubble-item")) return;
  el.addEventListener("click", function (e) {
    if (this.tagName === "A") e.preventDefault();
    openCardPopup(this.getAttribute("data-popup"));
  });
});

cardClose.addEventListener("click", closeCardPopup);
cardOk.addEventListener("click", closeCardPopup);

cardBackdrop.addEventListener("click", function (e) {
  if (e.target === cardBackdrop) {
    closeCardPopup();
  }
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    if (cardBackdrop.classList.contains("show")) {
      closeCardPopup();
    }
    if (langModal.classList.contains("show")) {
      langModal.classList.remove("show");
    }
  }
});

function checkAndLaunchNoticePhoto() {
  const cleanPath = (noticePhotoUrl || "").trim();
  if (!cleanPath || cleanPath === lastShownNoticePhotoUrl) return;

  const probe = new Image();
  probe.onload = function () {
    lastShownNoticePhotoUrl = cleanPath;
    openNoticePhotoPopup(cleanPath);
  };
  probe.src = cleanPath;
}

function handleDashboardSync() {
  syncAllFromDashboard();
  renderNitiSlides();
  syncAllFromBackend();
}

window.addEventListener("storage", function (e) {
  if (e.key === PORTAL_STORAGE_KEY) {
    syncAllFromDashboard();
    renderNitiSlides();
  }
});

window.addEventListener("focus", handleDashboardSync);
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) {
    handleDashboardSync();
  }
});

window.addEventListener("DOMContentLoaded", function () {
  syncAllFromDashboard();
  renderNitiSlides();
  renderNearbySlides("temples");
  renderEssentialsBubbles();
  syncAllFromBackend();
});
