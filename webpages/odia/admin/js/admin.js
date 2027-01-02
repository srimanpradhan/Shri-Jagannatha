const PORTAL_CACHE_KEY = "sri_mandira_portal_data_v1";
let isAuthenticated = false;
let backendSynced = false;
let isBackendLoading = false;
let noticesList = [];
let hundiRecords = [];
let mahaprasadaInfoRecords = [];
let mediaLibrary = [];
let mediaLibraryVisibleCount = 24;
let availableLanguages = [];
let sangeetBackendLoading = false;
const ADMIN_SESSION_FLAG_KEY = "sj_admin_session_active";

function markAdminSessionActive() {
  try { sessionStorage.setItem(ADMIN_SESSION_FLAG_KEY, "1"); } catch (_) {}
}
function hadAdminSessionActive() {
  try { return sessionStorage.getItem(ADMIN_SESSION_FLAG_KEY) === "1"; } catch (_) { return false; }
}
function clearAdminSessionActive() {
  try { sessionStorage.removeItem(ADMIN_SESSION_FLAG_KEY); } catch (_) {}
}

const ODIA_DIGITS = ["୦","୧","୨","୩","୪","୫","୬","୭","୮","୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

const MSG_SAVE_OK = "ତଥ୍ୟ ସଫଳ ଭାବେ ସେଭ୍ ହେଲା।";
const MSG_SAVE_FAIL = "ତଥ୍ୟ ସଫଳ ଭାବେ ସେଭ୍ ହୋଇପାରିଲା ନାହିଁ।";
const MSG_DRAFT_OK = "ତଥ୍ୟ ଡ୍ରାଫ୍ଟରେ ରଖାଗଲା।";
const MSG_DRAFT_FAIL = "ତଥ୍ୟ ଡ୍ରାଫ୍ଟରେ ରଖାଯାଇପାରିଲା ନାହିଁ।";
const MSG_EMPTY = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";

const SECTION_META = {
  home: {
    title: "ପ୍ରଶାସନିକ ପରିଚାଳନା ଫଳକ",
    subheading: "ଶ୍ରୀ ଜଗନ୍ନାଥ ଧାମ ୱେବସାଇଟ ର ପରିଚାଳନା ପାଇଁ ଏକ ବ୍ୟବସ୍ଥିତ ଓ ସୁଗମ କେନ୍ଦ୍ର ।"
  },
  niti: {
    title: "ଆଜିର ନୀତି",
    subheading: "ଦୈନନ୍ଦିନ ନୀତିକାନ୍ତି, ସମୟ ଓ ସ୍ଥିତିର ସଠିକ ଅପଡେଟ ।"
  },
  mahaprasada: {
    title: "ମହାପ୍ରସାଦ",
    subheading: "ମହାପ୍ରସାଦ ତାଲିକା ଓ ସମୟସୂଚୀର ସୁବ୍ୟବସ୍ଥିତ ନିୟନ୍ତ୍ରଣ ।"
  },
  darshana: {
    title: "ଦର୍ଶନ",
    subheading: "ଦର୍ଶନ ସ୍ଥିତି ଓ ପ୍ରକାରର ତୁରନ୍ତ ସୂଚନା ।"
  },
  notice: {
    title: "ସୂଚନା",
    subheading: "ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ସୂଚନାର ସଠିକ ଅପଡେଟ ଓ ପ୍ରଦର୍ଶନ ।"
  },
  hundi: {
    title: "ହୁଣ୍ଡି ସଂଗ୍ରହ",
    subheading: "ହୁଣ୍ଡି ସଂଗ୍ରହର ଟଙ୍କା, ସୁନା ଓ ରୂପା ପରିମାଣର ସଠିକ ଅପଡେଟ ।"
  },
  gallery: {
    title: "ଗ୍ୟାଲେରୀ",
    subheading: "ଫଟୋ ଓ ଭିଡିଓର ପରିଚାଳନା ।"
  },
  sangeet: {
    title: "ସଙ୍ଗୀତ",
    subheading: "ଭଜନ, ଜଣାଣ ଓ ଭକ୍ତି ସଙ୍ଗୀତର ପରିଚାଳନା ।"
  }
};

const GALLERY_DAILY_CATEGORIES = [
  { key: "DWARA_PHITA", label: "ଦ୍ୱାର ଫିଟା" },
  { key: "MANGALA_ALATI", label: "ମଙ୍ଗଳ ଆଳତି" },
  { key: "SRIKSHETRA_DARSHANA", label: "ଶ୍ରୀକ୍ଷେତ୍ର ଦର୍ଶନ" },
  { key: "DHWAJA_BANDHA", label: "ଧ୍ୱଜା ବନ୍ଧା" }
];

let activeGallerySubTab = "photos";
let galleryPhotos = [];
let galleryPhotosVisibleCount = 12;
let galleryDailyVideos = {};
let gallerySpecialVideos = [];
let gallerySpecialVisibleCount = 8;
let galleryLoadState = "idle";
let galleryLoadError = "";
let galleryStatusMessage = "";
let galleryStatusTone = "info";
const galleryBusyKeys = new Set();
let specialDraft = createEmptySpecialDraft();
let editingSpecialIndex = -1;
let sangeetBackendSongs = [];
let sangeetBackendLoaded = false;
let sangeetDraftBoxes = [];
let activeDailyVideoKey = null;
let activeSpecialVideoIdx = null;
let activeSangeetSongId = null;
const SANGEET_ALBUMS_STORAGE_KEY = "sj_sangeet_albums_v1";
let activeSangeetAdminTab = "songs";
let sangeetAlbums = [];
let sangeetAlbumDraftBoxes = [];
let activeSangeetAlbumId = null;
let sangeetAlbumEditState = {};

function isRawFilenameLike(text) {
  const s = String(text || "").trim();
  if (!s) return true;
  if (/\.(mp3|wav|ogg|m4a|aac|flac|aiff|wma|opus|jpe?g|png|webp|gif|avif|mp4|webm|mov|m4v)(\?.*)?$/i.test(s)) {
    return true;
  }
  const compact = s.replace(/[\s\-_().]/g, "");
  if (/^\d{5,}$/.test(compact)) return true;
  if (/^[0-9a-f]{12,}$/i.test(compact)) return true;
  if (/^(img|vid|aud|ptt|wa|file|audio|song|track|voice|recording|screenshot)[\s\-_]*\d+/i.test(s)) return true;
  return false;
}

function parseNullableNonNegNum(val) {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  if (s === "") return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function parseNullableNonNegInt(val, maxVal) {
  const n = parseNullableNonNegNum(val);
  if (n === null) return null;
  const i = Math.floor(n);
  return typeof maxVal === "number" ? Math.min(maxVal, i) : i;
}

function hasPositiveHundiData(h) {
  if (!h || typeof h !== "object") return false;
  const cash = parseNullableNonNegNum(h.cash);
  const gG = parseNullableNonNegInt(h.gold?.grams);
  const gM = parseNullableNonNegInt(h.gold?.mg);
  const sG = parseNullableNonNegInt(h.silver?.grams);
  const sM = parseNullableNonNegInt(h.silver?.mg);
  return Boolean(
    (cash !== null && cash > 0) ||
    (gG !== null && gG > 0) ||
    (gM !== null && gM > 0) ||
    (sG !== null && sG > 0) ||
    (sM !== null && sM > 0)
  );
}

function createEmptySpecialDraft() {
  return {
    id: null,
    title: "",
    description: "",
    eventDate: "",
    mediaId: null,
    posterMediaId: null,
    url: "",
    videoName: "",
    thumbnailUrl: "",
    thumbName: "",
    durationSeconds: "",
    sortOrder: 0,
    status: "DRAFT",
    isPublished: false
  };
}

const SANGEET_STORAGE_KEY = "sri_mandira_sangeet_v1";
let sangeetSongs = [];

function normalizeSangeetRecord(raw, idx) {
  const obj = raw && typeof raw === "object" ? raw : {};
  const singerVal = String(obj.singer || obj.artist || "").trim();
  const parsedNo = parseInt(obj.no, 10);
  return {
    id: obj.id || `song-${Date.now()}-${idx}`,
    no: (!Number.isNaN(parsedNo) && parsedNo >= 1) ? parsedNo : (idx + 1),
    customNoMode: false,
    title: String(obj.title || ""),
    artist: singerVal,
    singer: singerVal,
    audioUrl: safeAdminMediaUrl(obj.audioUrl || ""),
    audioName: String(obj.audioName || ""),
    coverUrl: safeAdminMediaUrl(obj.coverUrl || ""),
    coverName: String(obj.coverName || ""),
    durationSeconds: obj.durationSeconds || null,
    isPublished: obj.isPublished === true,
    isSaved: true,
    addedAt: String(obj.addedAt || "")
  };
}

function loadSangeetSongs() {
  try {
    const raw = localStorage.getItem(SANGEET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x === "object")
      .map((x, idx) => normalizeSangeetRecord(x, idx));
  } catch (_) {
    return [];
  }
}

function saveSangeetSongsToStorage() {
  try {
    const persisted = sangeetSongs
      .filter((s) => s && s.isSaved === true)
      .map((s) => ({
        id: s.id,
        no: s.no,
        title: String(s.title || "").trim(),
        artist: String(s.singer || s.artist || "").trim(),
        singer: String(s.singer || s.artist || "").trim(),
        audioUrl: safeAdminMediaUrl(s.audioUrl || ""),
        audioName: String(s.audioName || ""),
        coverUrl: safeAdminMediaUrl(s.coverUrl || ""),
        coverName: String(s.coverName || ""),
        durationSeconds: s.durationSeconds || null,
        isPublished: s.isPublished === true,
        addedAt: s.addedAt || new Date().toISOString()
      }));
    localStorage.setItem(SANGEET_STORAGE_KEY, JSON.stringify(persisted));
  } catch (_) {}
}

const STATUSES = ["ଚାଲୁଅଛି", "ସମ୍ପୂର୍ଣ୍ଣ", "ଆଗାମୀ", "ଅପେକ୍ଷାରତ"];
const HOURS = ["01","02","03","04","05","06","07","08","09","10","11","12"];
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

function getCurrentTimeParts() {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  const p = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return { hour: String(h).padStart(2, "0"), minute: m, period: p };
}

const NITI_CATALOG = [];

const MAHAPRASADA_CATALOG = [
  { title: "ସକାଳ ଧୂପ ପୂଜା", startH: "01", startM: "05", startP: "PM", endH: "01", endM: "15", endP: "PM", info: "ସକାଳ ଧୂପ ପୂଜା ଓ ମହାପ୍ରସାଦ ସେବା।" },
  { title: "ପ୍ରଥମ ଭୋଗ ମଣ୍ଡପ ପୂଜା", startH: "02", startM: "00", startP: "PM", endH: "02", endM: "30", endP: "PM", info: "ପ୍ରଥମ ଭୋଗ ମଣ୍ଡପ ପୂଜା।" },
  { title: "ମଧ୍ୟାହ୍ନ ଧୂପ ପୂଜା", startH: "03", startM: "00", startP: "PM", endH: "03", endM: "30", endP: "PM", info: "ମଧ୍ୟାହ୍ନ ଧୂପ ପୂଜା।" },
  { title: "ଦ୍ୱିତୀୟ ଭୋଗ ମଣ୍ଡପ ପୂଜା", startH: "04", startM: "30", startP: "PM", endH: "05", endM: "00", endP: "PM", info: "ଦ୍ୱିତୀୟ ଭୋଗ ମଣ୍ଡପ ପୂଜା।" },
  { title: "ସନ୍ଧ୍ୟା ଧୂପ ପୂଜା", startH: "07", startM: "30", startP: "PM", endH: "08", endM: "00", endP: "PM", info: "ସନ୍ଧ୍ୟା ଧୂପ ପୂଜା।" }
];

function cloneValue(val) {
  if (typeof structuredClone === "function") {
    return structuredClone(val);
  }
  return JSON.parse(JSON.stringify(val));
}

function renumberCascade(list, fromIdx = 0, startNo = 1) {
  if (!Array.isArray(list)) return;
  const start = Math.max(0, Number(fromIdx) || 0);
  let no = Math.max(1, Number(startNo) || 1);
  for (let i = start; i < list.length; i++) {
    list[i].no = no++;
  }
}

function updateTimelineBadgesInPlace(listKey, fromIdx = 0) {
  const list = state[listKey];
  if (!Array.isArray(list)) return;
  const containerId = listKey === "mahaprasada" ? "mahaprasadaTimelineList" : "nitiTimelineList";
  const container = document.getElementById(containerId);
  if (!container) return;
  for (let i = Math.max(0, fromIdx); i < list.length; i++) {
    const badge = container.querySelector(`.timeline-row[data-row-idx="${i}"] .step-badge`);
    if (badge) {
      badge.textContent = toOdiaNum(list[i].no ?? (i + 1));
    }
  }
}

async function syncShiftedTimelineOrdersToBackend(listKey, fromIdx = 0, skipBackendId = null) {
  const api = window.PortalAPI;
  const list = state[listKey];
  if (!api || !isAuthenticated || !Array.isArray(list)) return;
  const updates = [];
  for (let i = Math.max(0, fromIdx); i < list.length; i++) {
    const item = list[i];
    if (!item || item.backendId === null || item.backendId === undefined) continue;
    if (skipBackendId !== null && String(item.backendId) === String(skipBackendId)) continue;
    if (item._syncedNo === item.no) continue;
    const payload = buildTimelinePayload(listKey, item, item.isPublished !== false);
    const req = listKey === "niti"
      ? api.updateNitiItem(item.backendId, payload)
      : api.updateMahaprasadaItem(item.backendId, payload);
    updates.push(
      req.then((r) => {
        if (r && r.ok) item._syncedNo = item.no;
      }).catch(() => {})
    );
  }
  if (updates.length) {
    await Promise.all(updates);
  }
}

function buildListFromCatalog(catalog, prefix, defaultLiveIdx = 0) {
  const arr = catalog.map((item, idx) => ({
    id: `${prefix}-${idx + 1}`,
    no: idx + 1,
    customNoMode: false,
    title: item.title,
    customTitle: "",
    isCustom: false,
    status: idx === defaultLiveIdx ? "ଚାଲୁଅଛି" : "ଅପେକ୍ଷାରତ",
    startH: item.startH,
    startM: item.startM,
    startP: item.startP,
    endH: item.endH,
    endM: item.endM,
    endP: item.endP,
    photo: "",
    photoName: "",
    info: item.info
  }));
  renumberCascade(arr);
  return arr;
}

const DEFAULT_STATE = {
  language: "or",
  niti: [],
  mahaprasada: [],
  darshana: {
    id: 1,
    status: "open",
    type: "SAHANAMELA",
    updatedAt: ""
  },
  notice: {
    id: null,
    title: "",
    content: "",
    photo: "",
    photoName: "",
    isPublished: true
  },
  hundi: {
    id: null,
    title: "",
    content: "",
    isPublished: true,
    date: "",
    cash: null,
    gold: { grams: null, mg: null },
    silver: { grams: null, mg: null },
    updatedAt: ""
  }
};

function applyAutoStatuses(list, changedIdx, chosenStatus, listKey) {
  if (!Array.isArray(list) || changedIdx < 0 || changedIdx >= list.length) return;
  const row = list[changedIdx];
  if (!row) return;
  const normalized = chosenStatus === "ଚାଲୁଅଛି"
    ? "ଚାଲୁଅଛି"
    : (chosenStatus === "ସମ୍ପୂର୍ଣ୍ଣ"
      ? "ସମ୍ପୂର୍ଣ୍ଣ"
      : (chosenStatus === "ଅପେକ୍ଷାରତ" ? "ଅପେକ୍ଷାରତ" : "ଆଗାମୀ"));
  row.status = normalized;
  if (normalized === "ଚାଲୁଅଛି") {
    if (!row.startH || row.startH === "--") {
      const now = getCurrentTimeParts();
      row.startH = now.hour;
      row.startM = now.minute;
      row.startP = now.period;
    }
    if (listKey !== "mahaprasada") {
      row.endTime = "";
    }
  } else if (normalized === "ସମ୍ପୂର୍ଣ୍ଣ") {
    const now = getCurrentTimeParts();
    if (!row.endH || row.endH === "--") {
      row.endH = now.hour;
      row.endM = now.minute;
      row.endP = now.period;
    }
    if (!row.startH || row.startH === "--") {
      row.startH = now.hour;
      row.startM = now.minute;
      row.startP = now.period;
    }
  } else if (normalized === "ଆଗାମୀ" || normalized === "ଅପେକ୍ଷାରତ") {
    row.startTime = "";
    row.endTime = "";
  }
}

const SAVED_NAMES_STORAGE_KEY = "sri_mandira_saved_names_v2";

function loadSavedNamesStore() {
  const base = {
    niti: NITI_CATALOG.map((c) => String(c && c.title || "").trim()).filter(Boolean),
    mahaprasada: MAHAPRASADA_CATALOG.map((c) => String(c && c.title || "").trim()).filter(Boolean)
  };
  try {
    const raw = localStorage.getItem(SAVED_NAMES_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return base;
    ["niti", "mahaprasada"].forEach((key) => {
      const seen = new Set();
      const merged = [];
      const savedArr = Array.isArray(parsed[key]) ? parsed[key] : [];
      savedArr.concat(base[key]).forEach((name) => {
        const clean = String(name || "").trim();
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          merged.push(clean);
        }
      });
      base[key] = merged;
    });
  } catch (_err) {
    // Fallback to built-in catalog order
  }
  return base;
}

function saveSavedNamesStore(store) {
  try {
    localStorage.setItem(SAVED_NAMES_STORAGE_KEY, JSON.stringify(store));
  } catch (_err) {
    // Ignore storage quota errors
  }
}

function registerSavedName(listKey, rawName) {
  const key = listKey === "mahaprasada" ? "mahaprasada" : "niti";
  const clean = String(rawName || "").trim();
  if (!clean) return;
  const store = loadSavedNamesStore();
  if (!store[key].includes(clean)) {
    store[key].push(clean);
    saveSavedNamesStore(store);
  }
}

function registerSavedNamesFromList(listKey, items) {
  if (!Array.isArray(items) || !items.length) return;
  const key = listKey === "mahaprasada" ? "mahaprasada" : "niti";
  const store = loadSavedNamesStore();
  let changed = false;
  items.forEach((item) => {
    const clean = String((item && (item.isCustom ? item.customTitle : item.title)) || "").trim();
    if (clean && !store[key].includes(clean)) {
      store[key].push(clean);
      changed = true;
    }
  });
  if (changed) saveSavedNamesStore(store);
}

const ADMIN_DRAFT_KEY = "sri_mandira_admin_drafts_v1";
const VALID_ADMIN_TABS = ["home", "niti", "mahaprasada", "darshana", "notice", "hundi", "gallery", "sangeet"];
let dirtySections = {};
let draftLang = "or";
let selectedLangUrl = "";
let selectedLangCode = "or";
let toastTimer = null;

function readAdminDraftStorage() {
  try {
    const raw = localStorage.getItem(ADMIN_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_) {
    return null;
  }
}

function hasUnsavedRows(list) {
  return Array.isArray(list) && list.some((row) => row && (row.backendId === null || row.backendId === undefined));
}

function hasUnsavedSongs() {
  return Array.isArray(sangeetSongs) && sangeetSongs.some((song) => song && song.isSaved !== true);
}

function markSectionDirty(sectionKey) {
  if (!sectionKey || sectionKey === "home") return;
  if (["niti", "mahaprasada", "darshana", "notice", "hundi", "sangeet", "gallery"].includes(sectionKey)) {
    dirtySections[sectionKey] = true;
  }
}

function markSectionClean(sectionKey) {
  if (!sectionKey) return;
  delete dirtySections[sectionKey];
}

function saveAdminDraft() {
  try {
    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      currentTab: VALID_ADMIN_TABS.includes(currentTab) ? currentTab : "home",
      activeEdit: activeEdit && typeof activeEdit === "object"
        ? { listKey: activeEdit.listKey || null, index: activeEdit.index }
        : { listKey: null, index: null },
      dirtySections: Object.assign({}, dirtySections),
      state: {
        language: state.language || "or",
        niti: Array.isArray(state.niti) ? state.niti : [],
        mahaprasada: Array.isArray(state.mahaprasada) ? state.mahaprasada : [],
        darshana: state.darshana || cloneValue(DEFAULT_STATE.darshana),
        notice: state.notice || cloneValue(DEFAULT_STATE.notice),
        hundi: state.hundi || cloneValue(DEFAULT_STATE.hundi)
      },
      sangeetSongs: Array.isArray(sangeetSongs) ? sangeetSongs : [],
      galleryDraft: {
        specialDraft: typeof specialDraft === "object" && specialDraft ? specialDraft : null,
        editingSpecialIndex: typeof editingSpecialIndex === "number" ? editingSpecialIndex : -1
      }
    };
    localStorage.setItem(ADMIN_DRAFT_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function applyPreBootDraft() {
  const draft = readAdminDraftStorage();
  if (!draft) return;
  if (!getDeclaredAdminPage() && draft.currentTab && VALID_ADMIN_TABS.includes(draft.currentTab)) {
    currentTab = draft.currentTab;
  }
  if (draft.dirtySections && typeof draft.dirtySections === "object") {
    dirtySections = Object.assign({}, draft.dirtySections);
  }
  if (dirtySections.sangeet && Array.isArray(draft.sangeetSongs)) {
    sangeetSongs = draft.sangeetSongs.map((s, idx) => {
      const normalized = normalizeSangeetRecord(s, idx);
      normalized.isSaved = s && s.isSaved === true;
      return normalized;
    });
  }
  if (draft.activeEdit && draft.activeEdit.listKey === "sangeet" && Number.isInteger(draft.activeEdit.index)) {
    if (draft.activeEdit.index >= 0 && draft.activeEdit.index < sangeetSongs.length) {
      activeEdit = { listKey: "sangeet", index: draft.activeEdit.index };
    }
  }
}

function restoreBackendDraftsAfterLoad() {
  const draft = readAdminDraftStorage();
  if (!draft || !draft.state) return false;
  let restored = false;
  const dDirty = draft.dirtySections && typeof draft.dirtySections === "object" ? draft.dirtySections : {};
  dirtySections = Object.assign({}, dDirty);

  if (dDirty.niti && Array.isArray(draft.state.niti)) {
    state.niti = draft.state.niti;
    restored = true;
  }
  if (dDirty.mahaprasada && Array.isArray(draft.state.mahaprasada)) {
    state.mahaprasada = draft.state.mahaprasada;
    restored = true;
  }
  if (dDirty.darshana && draft.state.darshana && typeof draft.state.darshana === "object") {
    state.darshana = Object.assign({}, state.darshana, draft.state.darshana);
    restored = true;
  }
  if (dDirty.notice && draft.state.notice && typeof draft.state.notice === "object") {
    state.notice = Object.assign({}, state.notice, draft.state.notice);
    restored = true;
  }
  if (dDirty.hundi && draft.state.hundi && typeof draft.state.hundi === "object") {
    state.hundi = Object.assign({}, state.hundi, draft.state.hundi);
    restored = true;
  }
  if (dDirty.sangeet && Array.isArray(draft.sangeetSongs)) {
    sangeetSongs = draft.sangeetSongs.map((s, idx) => {
      const normalized = normalizeSangeetRecord(s, idx);
      normalized.isSaved = s && s.isSaved === true;
      return normalized;
    });
    restored = true;
  }
  if (dDirty.gallery && draft.galleryDraft && draft.galleryDraft.specialDraft) {
    specialDraft = Object.assign(createEmptySpecialDraft(), draft.galleryDraft.specialDraft);
    editingSpecialIndex = typeof draft.galleryDraft.editingSpecialIndex === "number" ? draft.galleryDraft.editingSpecialIndex : -1;
    restored = true;
  }
  if (!getDeclaredAdminPage() && draft.currentTab && VALID_ADMIN_TABS.includes(draft.currentTab)) {
    currentTab = draft.currentTab;
  }
  if (draft.activeEdit && draft.activeEdit.listKey && Number.isInteger(draft.activeEdit.index)) {
    const k = draft.activeEdit.listKey;
    const idx = draft.activeEdit.index;
    const targetList = k === "sangeet" ? sangeetSongs : state[k];
    if (Array.isArray(targetList) && idx >= 0 && idx < targetList.length) {
      activeEdit = { listKey: k, index: idx };
    }
  }
  return restored;
}

function loadState() {
  return cloneValue(DEFAULT_STATE);
}

const ADMIN_SECTION_PAGES = {
  home: "admin.html",
  niti: "niti-admin.html",
  mahaprasada: "mahaprasada-admin.html",
  darshana: "darshana-admin.html",
  notice: "notice-admin.html",
  hundi: "hundi-admin.html",
  gallery: "gallery-admin.html",
  sangeet: "sangeet-admin.html"
};

function getDeclaredAdminPage() {
  const pageAttr = document.body && document.body.dataset ? String(document.body.dataset.adminPage || "").trim() : "";
  return VALID_ADMIN_TABS.includes(pageAttr) ? pageAttr : "";
}

let state = loadState();
let currentTab = getDeclaredAdminPage() || "home";
let activeEdit = { listKey: null, index: null };
let modalListKey = "niti";
let modalChosenPos = 1;

// Auto-save working drafts locally on every edit/back/tab-close (never publishes live)
function persist() {
  if (["niti", "mahaprasada", "darshana", "notice", "hundi", "sangeet", "gallery"].includes(currentTab)) {
    markSectionDirty(currentTab);
  }
  saveAdminDraft();
}

function notify(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function inferAuthTone(message) {
  const txt = String(message || "");
  if (!txt) return "";
  if (/ବିଫଳ|ତ୍ରୁଟି|ନାହିଁ|ସମାପ୍ତ|Forbidden|401|403/i.test(txt)) return "error";
  if (/ସଫଳ|ଲଗ୍‌ଆଉଟ୍ ହୋଇଛନ୍ତି/.test(txt)) return "success";
  if (/ଯାଞ୍ଚ ହେଉଛି/.test(txt)) return "loading";
  return "info";
}

function resetPasswordVisibility() {
  const passInput = document.getElementById("adminPassword");
  const toggleBtn = document.getElementById("toggleAdminPassword");
  if (passInput) passInput.type = "password";
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", "false");
    toggleBtn.setAttribute("aria-label", "ପାସୱାର୍ଡ ଦେଖନ୍ତୁ");
    const icon = toggleBtn.querySelector("i");
    if (icon) icon.className = "fa-regular fa-eye";
  }
}

function toggleAdminPasswordVisibility() {
  const passInput = document.getElementById("adminPassword");
  const toggleBtn = document.getElementById("toggleAdminPassword");
  if (!passInput) return;
  const show = passInput.type === "password";
  passInput.type = show ? "text" : "password";
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", show ? "true" : "false");
    toggleBtn.setAttribute("aria-label", show ? "ପାସୱାର୍ଡ ଲୁଚାନ୍ତୁ" : "ପାସୱାର୍ଡ ଦେଖନ୍ତୁ");
    const icon = toggleBtn.querySelector("i");
    if (icon) icon.className = show ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
  }
  passInput.focus({ preventScroll: true });
}

function setAuthUi(loggedIn, message, tone) {
  isAuthenticated = Boolean(loggedIn);
  const authGate = document.getElementById("adminAuthGate");
  const logoutBtn = document.getElementById("adminLogoutBtn");
  const topAddBtn = document.getElementById("topAddBtn");
  const saveWrap = document.querySelector(".save-only-wrap");
  const msgEl = document.getElementById("adminAuthMessage");

  if (document.body && document.body.classList) {
    document.body.classList.toggle("admin-logged-out", !isAuthenticated);
    if (!isAuthenticated) {
      document.body.classList.remove("admin-in-section");
    }
  }
  if (!isAuthenticated) {
    const sectionHeader = document.getElementById("adminSectionHeader");
    if (sectionHeader) sectionHeader.hidden = true;
  }

  if (msgEl) {
    const text = message || "";
    msgEl.textContent = text;
    msgEl.setAttribute("data-tone", text ? (tone || inferAuthTone(text)) : "");
  }
  if (authGate) authGate.classList.toggle("active", !isAuthenticated);
  if (logoutBtn) logoutBtn.style.display = isAuthenticated ? "inline-flex" : "none";
  if (!isAuthenticated && topAddBtn) topAddBtn.style.display = "none";
  if (saveWrap) {
    const showGlobalBar = isAuthenticated && (currentTab === "niti" || currentTab === "mahaprasada");
    saveWrap.style.display = showGlobalBar ? "" : "none";
  }

  document.querySelectorAll(".panel").forEach((p) => {
    if (p.id === "adminAuthGate") return;
    p.classList.toggle("active", isAuthenticated && p.id === "panel-" + currentTab);
  });
}

function setLoginBtnBusy(busy) {
  const loginBtn = document.getElementById("adminLoginBtn");
  if (!loginBtn) return;
  loginBtn.disabled = Boolean(busy);
  const icon = loginBtn.querySelector("i");
  const label = loginBtn.querySelector(".admin-login-btn-label");
  if (icon) {
    icon.className = busy ? "fa-solid fa-spinner fa-spin" : "fa-solid fa-right-to-bracket";
  }
  if (label) {
    label.textContent = busy ? "ଯାଞ୍ଚ ହେଉଛି..." : "ଲଗ୍‌ଇନ୍ କରନ୍ତୁ";
  }
}

function handleApiFailure(res, contextLabel) {
  if (res && res.unauthenticated) {
    clearAdminSessionActive();
    setAuthUi(false, "ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।", "error");
    notify("ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।");
    return true;
  }
  if (res && res.forbidden) {
    notify("ସୁରକ୍ଷା ଯାଞ୍ଚ ବିଫଳ ହେଲା କିମ୍ବା ଅନୁମତି ନାହିଁ। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।");
    return true;
  }
  notify(contextLabel ? `${contextLabel} ହୋଇପାରିଲା ନାହିଁ।` : MSG_SAVE_FAIL);
  return true;
}

async function handleAdminLogin() {
  const api = window.PortalAPI;
  if (!api) {
    setAuthUi(false, "ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ।", "error");
    notify("ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ।");
    return;
  }
  const userEl = document.getElementById("adminUsername");
  const passEl = document.getElementById("adminPassword");
  const user = userEl ? userEl.value.trim() : "";
  const pass = passEl ? passEl.value : "";

  if (!user) {
    setAuthUi(false, "ଦୟାକରି ୟୁଜରନେମ୍ ଲେଖନ୍ତୁ।", "error");
    if (userEl) userEl.focus();
    return;
  }
  if (!pass) {
    setAuthUi(false, "ଦୟାକରି ପାସୱାର୍ଡ ଲେଖନ୍ତୁ।", "error");
    if (passEl) passEl.focus();
    return;
  }

  setLoginBtnBusy(true);
  const msgEl = document.getElementById("adminAuthMessage");
  if (msgEl) {
    msgEl.textContent = "ଲଗ୍‌ଇନ୍ ଯାଞ୍ଚ ହେଉଛି...";
    msgEl.setAttribute("data-tone", "loading");
  }

  let res;
  try {
    res = await api.login(user, pass);
  } finally {
    setLoginBtnBusy(false);
  }

  if (!res || !res.ok) {
    setAuthUi(false, (res && res.error) || "ଲଗ୍‌ଇନ୍ ବିଫଳ ହୋଇଛି।", "error");
    notify((res && res.error) || "ଲଗ୍‌ଇନ୍ ବିଫଳ");
    return;
  }

  if (passEl) passEl.value = "";
  resetPasswordVisibility();
  markAdminSessionActive();
  setAuthUi(true, "");
  await loadAllFromBackend(res.noticesRes);
  notify("ଲଗ୍‌ଇନ୍ ସଫଳ ହେଲା");
}

async function handleAdminLogout() {
  const api = window.PortalAPI;
  if (api) await api.logout();
  clearAdminSessionActive();
  state = cloneValue(DEFAULT_STATE);
  noticesList = [];
  hundiRecords = [];
  mahaprasadaInfoRecords = [];
  mediaLibrary = [];
  mediaLibraryVisibleCount = 24;
  galleryPhotos = [];
  galleryPhotosVisibleCount = 12;
  galleryDailyVideos = {};
  gallerySpecialVideos = [];
  gallerySpecialVisibleCount = 8;
  sangeetBackendSongs = [];
  sangeetBackendLoaded = false;
  galleryLoadState = "idle";
  galleryLoadError = "";
  galleryStatusMessage = "";
  galleryStatusTone = "info";
  galleryBusyKeys.clear();
  specialDraft = createEmptySpecialDraft();
  editingSpecialIndex = -1;
  if (activeEdit.listKey === "sangeet") {
    activeEdit = { listKey: null, index: null };
  }
  backendSynced = false;
  resetPasswordVisibility();
  const declaredPage = getDeclaredAdminPage();
  if (declaredPage && declaredPage !== "home") {
    window.location.replace("admin.html");
    return;
  }
  setAuthUi(false, "ଆପଣ ସଫଳତାର ସହ ଲଗ୍‌ଆଉଟ୍ ହୋଇଛନ୍ତି।", "success");
  notify("ଲଗ୍‌ଆଉଟ୍ ହୋଇଗଲା");
}

function normalizeAdminDarshanType(val) {
  const upper = String(val || "").trim().toUpperCase();
  if (upper === "BHITARA" || upper === "BHITARA_KATHA") return "BHITARA_KATHA";
  if (upper === "BAHARA" || upper === "BAHARA_KATHA") return "BAHARA_KATHA";
  if (upper === "SAHANAMELA") return "SAHANAMELA";
  return upper || "SAHANAMELA";
}

function mapBackendStatusToApi(odiaStatus) {
  if (odiaStatus === "ଚାଲୁଅଛି") return "ONGOING";
  if (odiaStatus === "ସମ୍ପୂର୍ଣ୍ଣ") return "COMPLETED";
  return "UPCOMING";
}

function buildTimelinePayload(listKey, row, publishOverride) {
  const isLive = row.status === "ଚାଲୁଅଛି";
  const isUpcoming = row.status === "ଆଗାମୀ" || row.status === "ଅପେକ୍ଷାରତ";
  const isMaha = listKey === "mahaprasada";
  const formattedStart = fmtTime(row.startH, row.startM, row.startP).replace(/--:--\s*/g, "").trim();
  const formattedEnd = fmtTime(row.endH, row.endM, row.endP).replace(/--:--\s*/g, "").trim();
  const resolvedPublished = typeof publishOverride === "boolean"
    ? publishOverride
    : (row.isPublished !== false);

  let finalStart = "";
  let finalEnd = "";
  if (isUpcoming) {
    finalStart = "";
    finalEnd = "";
  } else if (isMaha) {
    finalEnd = row.endTime || formattedEnd;
    finalStart = row.startTime || formattedStart;
  } else {
    finalStart = row.startTime || formattedStart;
    finalEnd = isLive ? "" : (row.endTime || formattedEnd);
  }

  return {
    title: String((row.isCustom ? row.customTitle : row.title) || "").trim(),
    description: "",
    content: "",
    status: mapBackendStatusToApi(row.status),
    startTime: finalStart,
    endTime: finalEnd,
    imageUrl: "",
    displayOrder: Number(row.no) || 1,
    languageCode: state.language || "or",
    isPublished: resolvedPublished,
    nitiType: listKey === "niti" ? (row.nitiType || "DAILY") : undefined
  };
}

function parseAdminTimeParts(value, fallbackHour, fallbackMinute, fallbackPeriod) {
  const raw = String(value || "").trim();
  if (!raw) return { hour: fallbackHour, minute: fallbackMinute, period: fallbackPeriod };
  const ascii = raw.replace(/[୦-୯]/g, (digit) => String("୦୧୨୩୪୫୬୭୮୯".indexOf(digit)));
  const match = ascii.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return { hour: fallbackHour, minute: fallbackMinute, period: fallbackPeriod };
  let hour = Number(match[1]);
  const minute = match[2];
  let period = (match[3] || "").toUpperCase();
  if (!period) {
    period = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
  }
  if (hour < 1 || hour > 12 || Number(minute) > 59) {
    return { hour: fallbackHour, minute: fallbackMinute, period: fallbackPeriod };
  }
  return {
    hour: String(hour).padStart(2, "0"),
    minute,
    period
  };
}

function adaptAdminTimelineItem(item, idx, prefix) {
  const api = window.PortalAPI;
  const isMaha = prefix === "m";
  const mapped = api && (prefix === "n" ? api.mapNitiItemFromApi(item, idx) : api.mapMahaprasadaItemFromApi(item, idx));
  const status = (mapped && mapped.status) || "ଆଗାମୀ";
  const isLive = status === "ଚାଲୁଅଛି";
  const isUpcoming = status === "ଆଗାମୀ" || status === "ଅପେକ୍ଷାରତ";
  const rawTitle = (mapped && mapped.title) || item.title || "";
  const rawStart = (mapped && mapped.startTime) || item.startTime || "";
  const rawEnd = (mapped && mapped.endTime) || item.endTime || "";
  const nowParts = getCurrentTimeParts();
  const startParts = parseAdminTimeParts(rawStart, nowParts.hour, nowParts.minute, nowParts.period);
  const endParts = parseAdminTimeParts(rawEnd, nowParts.hour, nowParts.minute, nowParts.period);
  const resolvedNo = (mapped && mapped.no) || (idx + 1);
  return {
    id: item.id !== undefined && item.id !== null ? item.id : `${prefix}-${idx + 1}`,
    backendId: item.id !== undefined && item.id !== null ? item.id : null,
    no: resolvedNo,
    _syncedNo: resolvedNo,
    customNoMode: false,
    title: rawTitle,
    customTitle: rawTitle,
    isCustom: false,
    status: status,
    startH: startParts.hour,
    startM: startParts.minute,
    startP: startParts.period,
    endH: endParts.hour,
    endM: endParts.minute,
    endP: endParts.period,
    startTime: isUpcoming ? "" : rawStart,
    endTime: isUpcoming || (!isMaha && isLive) ? "" : rawEnd,
    nitiType: item.nitiType || "DAILY",
    photo: "",
    photoName: "",
    info: "",
    languageCode: item.languageCode || state.language || "or",
    isPublished: item.isPublished !== false && item.published !== false
  };
}

async function loadAllFromBackend(prefetchedNoticesRes) {
  const api = window.PortalAPI;
  if (!api) return;

  const pageKey = getDeclaredAdminPage() || currentTab || "home";
  const needDarshan = pageKey === "home" || pageKey === "darshana";
  const needNiti = pageKey === "home" || pageKey === "niti";
  const needMahaInfo = pageKey === "mahaprasada";
  const needMahaItems = pageKey === "home" || pageKey === "mahaprasada";
  const needHundi = pageKey === "home" || pageKey === "hundi";
  const needNotices = (pageKey === "home" || pageKey === "notice") && !prefetchedNoticesRes;
  const needMedia = pageKey === "gallery";
  const needGallery = pageKey === "home" || pageKey === "gallery";
  const needSangeet = pageKey === "home" || pageKey === "sangeet";

  isBackendLoading = true;
  if (!backendSynced) renderAll();

  let darshanRes = null, nitiRes = null, mahaInfoRes = null, mahaItemsRes = null;
  let hundiRes = null, noticesRes = prefetchedNoticesRes || null, mediaRes = null, sangeetRes = null;
  try {
    const tasks = await Promise.all([
      needDarshan ? api.getDarshanStatus() : Promise.resolve(null),
      needNiti ? api.listAdminNitiItems() : Promise.resolve(null),
      needMahaInfo ? api.listAdminMahaprasada() : Promise.resolve(null),
      needMahaItems ? api.listAdminMahaprasadaItems() : Promise.resolve(null),
      needHundi ? api.listAdminHundi() : Promise.resolve(null),
      needNotices ? api.listNotices() : Promise.resolve(prefetchedNoticesRes || null),
      needMedia ? api.listMedia() : Promise.resolve(null),
      needSangeet && typeof api.listAdminMusicSongs === "function" ? api.listAdminMusicSongs() : Promise.resolve(null)
    ]);
    [darshanRes, nitiRes, mahaInfoRes, mahaItemsRes, hundiRes, noticesRes, mediaRes, sangeetRes] = tasks;
  } finally {
    isBackendLoading = false;
  }

  const adminResponses = [nitiRes, mahaInfoRes, mahaItemsRes, hundiRes, noticesRes, mediaRes, sangeetRes].filter(Boolean);
  if (adminResponses.some((r) => r && r.unauthenticated)) {
    const hadSession = hadAdminSessionActive();
    clearAdminSessionActive();
    const declaredPage = getDeclaredAdminPage();
    if (declaredPage && declaredPage !== "home") {
      window.location.replace("admin.html");
      return;
    }
    setAuthUi(
      false,
      hadSession ? "ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।" : "ପ୍ରଶାସନିକ ତଥ୍ୟ ଦେଖିବା ପାଇଁ ଦୟାକରି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।",
      hadSession ? "error" : "info"
    );
    return;
  }

  if (adminResponses.some((r) => r && r.forbidden)) {
    setAuthUi(false, "ଏହି ଖାତାରେ ADMIN ଅଧିକାର ନାହିଁ (403 Forbidden)।", "error");
    return;
  }

  markAdminSessionActive();
  setAuthUi(true, "");
  backendSynced = true;

  if (darshanRes && darshanRes.ok && darshanRes.data) {
    const d = api.mapDarshanFromApi(darshanRes.data);
    if (d) {
      state.darshana = {
        id: d.id,
        status: d.status,
        type: normalizeAdminDarshanType(d.rawType),
        updatedAt: d.updatedAt || ""
      };
    }
  }

  if (nitiRes && nitiRes.ok && Array.isArray(nitiRes.data)) {
    state.niti = nitiRes.data.map((item, idx) => adaptAdminTimelineItem(item, idx, "n"));
    registerSavedNamesFromList("niti", state.niti);
  }

  if (mahaInfoRes && mahaInfoRes.ok && Array.isArray(mahaInfoRes.data)) {
    mahaprasadaInfoRecords = mahaInfoRes.data;
  }

  if (mahaItemsRes && mahaItemsRes.ok && Array.isArray(mahaItemsRes.data)) {
    state.mahaprasada = mahaItemsRes.data.map((item, idx) => adaptAdminTimelineItem(item, idx, "m"));
    registerSavedNamesFromList("mahaprasada", state.mahaprasada);
  }

  if (hundiRes && hundiRes.ok && Array.isArray(hundiRes.data)) {
    hundiRecords = hundiRes.data;
    const firstHundi = hundiRecords[0];
    if (firstHundi) {
      state.hundi = {
        id: firstHundi.id ?? null,
        title: firstHundi.title || "",
        content: firstHundi.content || "",
        isPublished: firstHundi.isPublished !== false && firstHundi.published !== false,
        date: firstHundi.date || (firstHundi.updatedAt ? String(firstHundi.updatedAt).split("T")[0] : ""),
        cash: parseNullableNonNegNum(firstHundi.cash),
        gold: {
          grams: parseNullableNonNegInt(firstHundi.gold?.grams),
          mg: parseNullableNonNegInt(firstHundi.gold?.mg, 999)
        },
        silver: {
          grams: parseNullableNonNegInt(firstHundi.silver?.grams),
          mg: parseNullableNonNegInt(firstHundi.silver?.mg, 999)
        },
        updatedAt: firstHundi.updatedAt || ""
      };
    }
  }

  if (noticesRes && noticesRes.ok && Array.isArray(noticesRes.data)) {
    noticesList = noticesRes.data;
    const firstNotice = noticesList[0];
    if (firstNotice) {
      state.notice = {
        id: firstNotice.id ?? null,
        title: firstNotice.title || "",
        content: firstNotice.content || firstNotice.description || "",
        photo: api.resolveMediaUrl(firstNotice.imageUrl || firstNotice.photoUrl || firstNotice.mediaUrl || ""),
        photoName: firstNotice.imageUrl ? String(firstNotice.imageUrl).split("/").pop() : "",
        isPublished: firstNotice.isPublished !== false && firstNotice.published !== false
      };
    }
  }

  if (mediaRes && mediaRes.ok && Array.isArray(mediaRes.data)) {
    mediaLibrary = mediaRes.data;
  }

  if (sangeetRes && sangeetRes.ok && Array.isArray(sangeetRes.data)) {
    sangeetBackendSongs = sangeetRes.data;
    sangeetBackendLoaded = true;
  }

  if (needGallery) {
    await loadGalleryMetadataIfConfigured();
  }
  const restoredAny = restoreBackendDraftsAfterLoad();
  switchTab(getDeclaredAdminPage() || currentTab);
  if (restoredAny) {
    notify("ସେଭ୍ ହୋଇନଥିବା ଡ୍ରାଫ୍ଟ ପୁନରୁଦ୍ଧାର ହେଲା।");
  }
}

async function saveAll(publishFlag = true) {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ସେଭ୍");
    return;
  }
  const shouldPublish = Boolean(publishFlag);
  const tab = currentTab;

  if (tab === "home") {
    try {
      saveAdminDraft();
      notify(shouldPublish ? MSG_SAVE_OK : MSG_DRAFT_OK);
    } catch (_err) {
      notify(shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
    }
    renderHomeOverview();
    return;
  }

  const api = window.PortalAPI;
  if (!api) {
    notify(shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
    return;
  }

  if (tab === "darshana") {
    if (!shouldPublish) {
      try {
        state.darshana.isPublished = false;
        markSectionDirty("darshana");
        saveAdminDraft();
        notify(MSG_DRAFT_OK);
      } catch (_err) {
        notify(MSG_DRAFT_FAIL);
      }
      renderHomeOverview();
      renderDarshanaSection();
      return;
    }
    const res = await api.updateDarshanStatus({
      status: state.darshana.status === "closed" ? "CLOSED" : "OPEN",
      darshanType: normalizeAdminDarshanType(state.darshana.type)
    });
    if (!res.ok) {
      if (res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      else notify(MSG_SAVE_FAIL);
      return;
    }
    state.darshana.isPublished = true;
    markSectionClean("darshana");
    saveAdminDraft();
    notify(MSG_SAVE_OK);
    renderHomeOverview();
    renderDarshanaSection();
    return;
  }

  if (tab === "hundi") {
    if (!shouldPublish) {
      try {
        state.hundi.isPublished = false;
        markSectionDirty("hundi");
        saveAdminDraft();
        notify(MSG_DRAFT_OK);
      } catch (_err) {
        notify(MSG_DRAFT_FAIL);
      }
      renderHomeOverview();
      renderHundiSection();
      return;
    }
    state.hundi.isPublished = true;
    const payload = {
      title: state.hundi.title || "ହୁଣ୍ଡି ସଂଗ୍ରହ",
      content: state.hundi.content || "",
      languageCode: state.language || "or",
      isPublished: true,
      date: state.hundi.date || "",
      cash: parseNullableNonNegNum(state.hundi.cash),
      gold: {
        grams: parseNullableNonNegInt(state.hundi.gold?.grams),
        mg: parseNullableNonNegInt(state.hundi.gold?.mg, 999)
      },
      silver: {
        grams: parseNullableNonNegInt(state.hundi.silver?.grams),
        mg: parseNullableNonNegInt(state.hundi.silver?.mg, 999)
      }
    };
    const res = state.hundi.id !== null && state.hundi.id !== undefined
      ? await api.updateHundi(state.hundi.id, payload)
      : await api.createHundi(payload);
    if (!res.ok) {
      if (res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      else notify(MSG_SAVE_FAIL);
      return;
    }
    if (res.data && res.data.id !== undefined) state.hundi.id = res.data.id;
    markSectionClean("hundi");
    saveAdminDraft();
    notify(MSG_SAVE_OK);
    renderHomeOverview();
    renderHundiSection();
    return;
  }

  if (tab === "notice") {
    if (!shouldPublish) {
      try {
        state.notice.isPublished = false;
        markSectionDirty("notice");
        saveAdminDraft();
        notify(MSG_DRAFT_OK);
      } catch (_err) {
        notify(MSG_DRAFT_FAIL);
      }
      renderHomeOverview();
      renderSections();
      return;
    }
    state.notice.isPublished = true;
    const payload = {
      title: state.notice.title || "ସୂଚନା",
      content: state.notice.content || "",
      imageUrl: state.notice.photo || "",
      languageCode: state.language || "or",
      isPublished: true
    };
    const res = state.notice.id !== null && state.notice.id !== undefined
      ? await api.updateNotice(state.notice.id, payload)
      : await api.createNotice(payload);
    if (!res.ok) {
      if (res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      else notify(MSG_SAVE_FAIL);
      return;
    }
    if (res.data && res.data.id !== undefined) state.notice.id = res.data.id;
    markSectionClean("notice");
    saveAdminDraft();
    notify(MSG_SAVE_OK);
    renderHomeOverview();
    renderSections();
    return;
  }

  if (tab === "niti" || tab === "mahaprasada") {
    const listKey = tab;
    const list = state[listKey];
    if (!list.length) {
      notify(shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
      return;
    }
    if (!shouldPublish) {
      try {
        list.forEach((row) => {
          if (row) row.isPublished = false;
        });
        markSectionDirty(listKey);
        saveAdminDraft();
        notify(MSG_DRAFT_OK);
      } catch (_err) {
        notify(MSG_DRAFT_FAIL);
      }
      renderTimeline(listKey);
      renderHomeOverview();
      return;
    }
    let savedCount = 0;
    for (let i = 0; i < list.length; i++) {
      const ok = await saveTimelineItemToBackend(listKey, i, true, { silent: true, keepOpen: true });
      if (ok) savedCount += 1;
    }
    if (savedCount > 0) {
      activeEdit = { listKey: null, index: null };
      renderTimeline(listKey);
      renderHomeOverview();
      notify(MSG_SAVE_OK);
    } else {
      notify(MSG_SAVE_FAIL);
    }
    return;
  }

  if (tab === "sangeet") {
    const readyDrafts = sangeetDraftBoxes.filter((d) => d && !d.busy && String(d.title || "").trim() && d.audioFile);
    if (!readyDrafts.length) {
      notify(sangeetDraftBoxes.length ? "ଗୀତର ନାମ ଓ ଗୀତ ଫାଇଲ୍ ଦିଅନ୍ତୁ।" : "ପ୍ରଥମେ ନୂଆ ଗୀତ ଯୋଡ଼ନ୍ତୁ।");
      return;
    }
    let savedCount = 0;
    for (const draft of readyDrafts) {
      const ok = await submitSangeetDraftBox(draft.id, shouldPublish, { silent: true });
      if (ok) savedCount += 1;
    }
    if (savedCount > 0) {
      await refreshSangeetBackendSongs();
      notify(shouldPublish ? MSG_SAVE_OK : MSG_DRAFT_OK);
    } else {
      notify(shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
    }
    return;
  }

  if (tab === "gallery") {
    if (activeGallerySubTab === "photos") {
      await saveAllGalleryPhotos(shouldPublish);
      return;
    }
    let savedSlots = 0;
    for (const cat of GALLERY_DAILY_CATEGORIES) {
      const slot = getDailySlotModel(cat);
      if (slot && (slot.mediaId || slot.url)) {
        await saveDailyVideo(cat.key, shouldPublish);
        savedSlots += 1;
      }
    }
    for (let i = 0; i < gallerySpecialVideos.length; i++) {
      const sp = gallerySpecialVideos[i];
      if (sp && (sp.mediaId || sp.url)) {
        await saveSpecialVideoCard(i, shouldPublish);
        savedSlots += 1;
      }
    }
    if (!savedSlots) {
      notify(shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
    }
  }
}

async function unpublishNotice() {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଅପ୍ରକାଶ");
    return;
  }
  const api = window.PortalAPI;
  if (!api || state.notice.id === null || state.notice.id === undefined) {
    notify(MSG_DRAFT_FAIL);
    return;
  }
  const payload = {
    title: state.notice.title || "ସୂଚନା",
    content: state.notice.content || "",
    imageUrl: state.notice.photo || "",
    languageCode: state.language || "or",
    isPublished: false
  };
  const res = await api.updateNotice(state.notice.id, payload);
  if (!res || !res.ok) {
    if (res && res.unauthenticated) handleApiFailure(res, "ଅପ୍ରକାଶ");
    else notify(MSG_DRAFT_FAIL);
    return;
  }
  state.notice.isPublished = false;
  markSectionClean("notice");
  saveAdminDraft();
  notify(MSG_DRAFT_OK);
  renderHomeOverview();
  renderSections();
}

async function saveTimelineItemToBackend(listKey, idx, publishFlag, options) {
  const api = window.PortalAPI;
  const row = state[listKey][idx];
  const opts = options || {};
  if (!row) return false;
  const shouldPublish = typeof publishFlag === "boolean" ? publishFlag : (row.isPublished !== false);
  const itemTitle = String((row.isCustom ? row.customTitle : row.title) || "").trim();

  if (!shouldPublish) {
    try {
      if (row.status === "ଚାଲୁଅଛି" && listKey === "niti") {
        row.endTime = "";
      }
      if (row.status === "ଆଗାମୀ" || row.status === "ଅପେକ୍ଷାରତ") {
        row.startTime = "";
        row.endTime = "";
      }
      if (itemTitle) {
        row.title = itemTitle;
        row.customTitle = itemTitle;
      }
      row.isPublished = false;
      markSectionDirty(listKey);
      saveAdminDraft();
      if (!opts.silent) notify(MSG_DRAFT_OK);
      renderTimeline(listKey);
      renderHomeOverview();
      return true;
    } catch (_err) {
      if (!opts.silent) notify(MSG_DRAFT_FAIL);
      return false;
    }
  }

  if (!api) {
    if (!opts.silent) notify(MSG_SAVE_FAIL);
    return false;
  }
  if (!itemTitle) {
    if (!opts.silent) {
      notify(listKey === "niti" ? "ଦୟାକରି ନୀତିର ନାମ ଲେଖନ୍ତୁ।" : "ଦୟାକରି ମହାପ୍ରସାଦର ନାମ ଲେଖନ୍ତୁ।");
    }
    return false;
  }
  if (row.status === "ଚାଲୁଅଛି" && listKey === "niti") {
    row.endTime = "";
  }
  if (row.status === "ଆଗାମୀ" || row.status === "ଅପେକ୍ଷାରତ") {
    row.startTime = "";
    row.endTime = "";
  }
  row.title = itemTitle;
  row.customTitle = itemTitle;

  const payload = buildTimelinePayload(listKey, row, true);
  const isExisting = row.backendId !== null && row.backendId !== undefined;
  const res = listKey === "niti"
    ? (isExisting ? await api.updateNitiItem(row.backendId, payload) : await api.createNitiItem(payload))
    : (isExisting ? await api.updateMahaprasadaItem(row.backendId, payload) : await api.createMahaprasadaItem(payload));

  if (!res || !res.ok) {
    if (res && res.unauthenticated) {
      handleApiFailure(res, "ସେଭ୍");
    } else if (!opts.silent) {
      notify(MSG_SAVE_FAIL);
    }
    return false;
  }

  // Update ONLY this row in-place so other unsaved newly added boxes are never lost
  if (res.data && typeof res.data === "object") {
    if (res.data.id !== undefined && res.data.id !== null) {
      row.id = res.data.id;
      row.backendId = res.data.id;
    }
    if (res.data.isPublished !== undefined) {
      row.isPublished = res.data.isPublished !== false && res.data.published !== false;
    } else {
      row.isPublished = true;
    }
  } else {
    row.isPublished = true;
  }

  // Permanently append saved name to dropdown catalog in fixed serial order
  registerSavedName(listKey, itemTitle);
  row._syncedNo = row.no;

  // Sync any sibling rows whose serial numbers shifted automatically
  syncShiftedTimelineOrdersToBackend(listKey, 0, row.backendId);

  if (!opts.keepOpen) {
    activeEdit = { listKey: null, index: null };
  }
  if (!hasUnsavedRows(state[listKey])) {
    markSectionClean(listKey);
  } else {
    markSectionDirty(listKey);
  }
  saveAdminDraft();
  if (!opts.silent) {
    notify(MSG_SAVE_OK);
  }
  renderTimeline(listKey);
  renderHomeOverview();
  return true;
}

async function toggleTimelinePublish(ev, listKey, idx) {
  ev.stopPropagation();
  const row = state[listKey][idx];
  if (!row) return;
  const nextPub = row.isPublished === false;
  if (row.backendId !== null && row.backendId !== undefined) {
    await saveTimelineItemToBackend(listKey, idx, nextPub, { keepOpen: true });
  } else {
    row.isPublished = nextPub;
    markSectionDirty(listKey);
    saveAdminDraft();
    notify(nextPub ? MSG_SAVE_OK : MSG_DRAFT_OK);
    renderTimeline(listKey);
    renderHomeOverview();
  }
}

async function deleteTimelineItem(ev, listKey, idx) {
  ev.stopPropagation();
  const api = window.PortalAPI;
  const row = state[listKey][idx];
  const entityLabel = listKey === "mahaprasada" ? "ମହାପ୍ରସାଦ" : "ନୀତି";
  if (!api || !row) return;
  if (row.backendId === null || row.backendId === undefined) {
    state[listKey].splice(idx, 1);
    const renumFrom = Math.min(idx, state[listKey].length);
    const startNo = renumFrom === 0 ? 1 : ((Number(state[listKey][renumFrom - 1].no) || renumFrom) + 1);
    renumberCascade(state[listKey], renumFrom, startNo);
    syncShiftedTimelineOrdersToBackend(listKey, renumFrom);
    activeEdit = { listKey: null, index: null };
    if (!hasUnsavedRows(state[listKey])) {
      markSectionClean(listKey);
    } else {
      markSectionDirty(listKey);
    }
    saveAdminDraft();
    notify(`${entityLabel} ହଟାଗଲା।`);
    renderTimeline(listKey);
    renderHomeOverview();
    return;
  }
  const res = listKey === "niti"
    ? await api.deleteNitiItem(row.backendId)
    : await api.deleteMahaprasadaItem(row.backendId);
  if (!res.ok) {
    handleApiFailure(res, `${entityLabel} ହଟାଇବା`);
    return;
  }
  // Remove row and automatically renumber all subsequent rows seamlessly
  state[listKey].splice(idx, 1);
  const renumFrom = Math.min(idx, state[listKey].length);
  const startNo = renumFrom === 0 ? 1 : ((Number(state[listKey][renumFrom - 1].no) || renumFrom) + 1);
  renumberCascade(state[listKey], renumFrom, startNo);
  syncShiftedTimelineOrdersToBackend(listKey, renumFrom);
  activeEdit = { listKey: null, index: null };
  if (!hasUnsavedRows(state[listKey])) {
    markSectionClean(listKey);
  } else {
    markSectionDirty(listKey);
  }
  saveAdminDraft();
  notify(`${entityLabel} ହଟାଗଲା।`);
  renderTimeline(listKey);
  renderHomeOverview();
}

function updateHeaderChrome() {
  const meta = SECTION_META[currentTab] || SECTION_META.home;
  const headingEl = document.getElementById("pageHeading");
  const subEl = document.getElementById("pageSubheading");
  if (headingEl) headingEl.textContent = meta.title;
  if (subEl) subEl.textContent = meta.subheading;

  const inSection = isAuthenticated && currentTab !== "home";
  if (document.body && document.body.classList) {
    document.body.classList.toggle("admin-in-section", inSection);
  }
  const sectionHeader = document.getElementById("adminSectionHeader");
  const sectionTitleEl = document.getElementById("adminHeaderTitle");
  if (sectionHeader) sectionHeader.hidden = !inSection;
  if (sectionTitleEl) sectionTitleEl.textContent = meta.title;

  const addBtn = document.getElementById("topAddBtn");
  if (!addBtn) return;
  if (currentTab === "niti") {
    addBtn.style.display = isAuthenticated ? "inline-flex" : "none";
    addBtn.innerHTML = `<i class="fa-solid fa-plus" aria-hidden="true"></i><span>ନୀତି ଯୋଡ଼ନ୍ତୁ</span>`;
  } else if (currentTab === "mahaprasada") {
    addBtn.style.display = isAuthenticated ? "inline-flex" : "none";
    addBtn.innerHTML = `<i class="fa-solid fa-plus" aria-hidden="true"></i><span>ମହାପ୍ରସାଦ ଯୋଡ଼ନ୍ତୁ</span>`;
  } else if (currentTab === "gallery" && activeGallerySubTab === "videos") {
    addBtn.style.display = isAuthenticated ? "inline-flex" : "none";
    addBtn.innerHTML = `<i class="fa-solid fa-plus" aria-hidden="true"></i><span>ଭିଡିଓ ଯୋଡ଼ନ୍ତୁ</span>`;
  } else if (currentTab === "sangeet") {
    addBtn.style.display = isAuthenticated ? "inline-flex" : "none";
    addBtn.innerHTML = `<i class="fa-solid fa-plus" aria-hidden="true"></i><span>ସଙ୍ଗୀତ ଯୋଡ଼ନ୍ତୁ</span>`;
  } else {
    addBtn.style.display = "none";
  }
}

function scrollAdminToLiveRow(listKey) {
  if (listKey !== "niti" && listKey !== "mahaprasada") return;
  const containerId = listKey === "mahaprasada" ? "mahaprasadaTimelineList" : "nitiTimelineList";
  const container = document.getElementById(containerId);
  if (!container) return;
  const liveRow = container.querySelector(".timeline-row.is-live");
  if (!liveRow || typeof liveRow.scrollIntoView !== "function") return;
  const doScroll = () => liveRow.scrollIntoView({ behavior: "smooth", block: "center" });
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => requestAnimationFrame(doScroll));
  } else {
    setTimeout(doScroll, 40);
  }
}

function switchTab(name) {
  const targetTab = VALID_ADMIN_TABS.includes(name) ? name : "home";
  const declaredPage = getDeclaredAdminPage();
  if (declaredPage && targetTab !== declaredPage && ADMIN_SECTION_PAGES[targetTab]) {
    saveAdminDraft();
    window.location.href = ADMIN_SECTION_PAGES[targetTab];
    return;
  }
  const prevTab = currentTab;
  if (prevTab && prevTab !== targetTab) {
    saveAdminDraft();
  }
  currentTab = declaredPage || targetTab;
  document.querySelectorAll(".nav-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === currentTab);
    b.blur();
  });
  document.querySelectorAll(".panel").forEach((p) => {
    if (p.id === "adminAuthGate") {
      p.classList.toggle("active", !isAuthenticated);
      return;
    }
    p.classList.toggle("active", isAuthenticated && p.id === "panel-" + currentTab);
  });
  updateHeaderChrome();
  const saveWrap = document.querySelector(".save-only-wrap");
  if (saveWrap) {
    const showGlobalBar = isAuthenticated && currentTab !== "home";
    saveWrap.style.display = showGlobalBar ? "" : "none";
  }
  const menuToggle = document.getElementById("menu-toggle");
  if (menuToggle) menuToggle.checked = false;
  saveAdminDraft();
  renderAll();
  if (isAuthenticated && (currentTab === "niti" || currentTab === "mahaprasada")) {
    scrollAdminToLiveRow(currentTab);
  }
}

const LANGUAGE_OPTIONS = [
  { label: "ଓଡ଼ିଆ", lang: "or", url: "admin.html", available: true },
  { label: "हिन्दी", lang: "hi", url: "", available: false },
  { label: "English", lang: "en", url: "", available: false }
];

let lastAdminLangTriggerEl = null;

function getEffectiveAdminLangOptions() {
  if (Array.isArray(availableLanguages) && availableLanguages.length) {
    const langRegistry = (window.PORTAL_CONFIG && window.PORTAL_CONFIG.languages) || {};
    const list = availableLanguages
      .filter((item) => item && item.isActive !== false && item.languageCode)
      .map((item) => {
        const code = String(item.languageCode).trim().toLowerCase();
        const localInfo = langRegistry[code];
        const available = Boolean((localInfo && localInfo.available && code === "or") || code === "or");
        return {
          label: item.nativeName || item.languageName || code.toUpperCase(),
          lang: code,
          url: available ? "admin.html" : "",
          available
        };
      });
    if (list.length) return list;
  }
  return LANGUAGE_OPTIONS;
}

function restoreAdminLangFocus() {
  if (lastAdminLangTriggerEl && typeof lastAdminLangTriggerEl.focus === "function") {
    try {
      lastAdminLangTriggerEl.focus();
    } catch (_err) {
      // Ignore focus restoration errors
    }
  }
  lastAdminLangTriggerEl = null;
}

function renderLangOptions() {
  const langOptionsList = document.getElementById("langOptionsList");
  if (!langOptionsList) return;
  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  const options = getEffectiveAdminLangOptions();
  langOptionsList.innerHTML = options.map((opt) => {
    const isAvailable = opt.available !== false && Boolean(opt.url);
    const isSelected = isAvailable && (opt.lang === selectedLangCode || (opt.lang === activeLang && !selectedLangCode));
    const titleAttr = opt.lang === "en"
      ? "English page is not available yet"
      : (opt.lang === "hi" ? "ହିନ୍ଦୀ ପୃଷ୍ଠା ବର୍ତ୍ତମାନ ଉପଲବ୍ଧ ନାହିଁ" : "ଏହି ଭାଷାର ପୃଷ୍ଠା ବର୍ତ୍ତମାନ ଉପଲବ୍ଧ ନାହିଁ");
    const unavailableAttr = isAvailable ? "" : ` disabled aria-disabled="true" title="${esc(titleAttr)}"`;
    const rightHtml = isAvailable
      ? `<span class="lang-check" aria-hidden="true">✓</span>`
      : `<span class="lang-unavailable-tag">ଉପଲବ୍ଧ ନାହିଁ</span>`;
    return `
      <button type="button" class="lang-option-btn${isSelected ? " selected" : ""}" lang="${esc(opt.lang)}" data-lang="${esc(opt.lang)}" data-url="${esc(opt.url || "")}"${unavailableAttr} onclick="pickLangOption(this)">
        <span>${esc(opt.label)}</span>
        ${rightHtml}
      </button>
    `;
  }).join("");
}

function openLangModal() {
  const langModal = document.getElementById("langModal");
  if (!langModal) return;
  lastAdminLangTriggerEl = document.activeElement || document.getElementById("lang-btn");
  if (document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
  const menuToggle = document.getElementById("menu-toggle");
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
  const langModal = document.getElementById("langModal");
  if (!langModal) return;
  if (!ev || ev.target.id === "langModal") {
    langModal.classList.remove("show");
    restoreAdminLangFocus();
  }
}

function applyLangModal() {
  const langModal = document.getElementById("langModal");
  const targetUrl = selectedLangUrl;
  if (langModal) langModal.classList.remove("show");
  if (targetUrl && targetUrl !== "admin.html") {
    window.location.href = targetUrl;
    return;
  }
  restoreAdminLangFocus();
}

window.openLangModal = openLangModal;
window.pickLangOption = pickLangOption;
window.closeLangModal = closeLangModal;
window.applyLangModal = applyLangModal;

function openBoxForEdit(listKey, idx) {
  if (activeEdit.listKey !== listKey || activeEdit.index !== idx) {
    activeEdit = { listKey, index: idx };
    saveAdminDraft();
    if (listKey === "sangeet") {
      renderSangeetAdminPanel();
    } else {
      renderTimeline(listKey);
    }
  }
}

function closeBoxEdit(ev, listKey, _idx) {
  if (ev) ev.stopPropagation();
  activeEdit = { listKey: null, index: null };
  saveAdminDraft();
  if (listKey === "sangeet") {
    renderSangeetAdminPanel();
  } else {
    renderTimeline(listKey);
  }
}

function openAddItemModal() {
  if (currentTab === "gallery" && activeGallerySubTab === "videos") {
    addNewSpecialVideoCard();
    return;
  }
  if (currentTab === "sangeet") {
    if (activeSangeetAdminTab === "albums") {
      addNewSangeetAlbumDraftBox();
      return;
    }
    addNewSangeetDraftBox();
    return;
  }
  if (currentTab === "mahaprasada") {
    modalListKey = "mahaprasada";
  } else {
    modalListKey = "niti";
  }
  const list = state[modalListKey] || [];
  const maxExistingNo = list.reduce((max, item) => Math.max(max, Number(item && item.no) || 0), 0);
  const sel = document.getElementById("insertPositionSelect");
  const customInp = document.getElementById("insertCustomPosInput");
  const defaultPos = maxExistingNo + 1;
  modalChosenPos = defaultPos;
  const limit = Math.max(20, defaultPos);
  let html = "";
  for (let i = 1; i <= limit; i++) {
    html += `<option value="${i}" ${i === defaultPos ? "selected" : ""}>${esc(toOdiaNum(i))}</option>`;
  }
  html += `<option value="__CUSTOM_NO__">+ କଷ୍ଟମ୍ ନମ୍ବର</option>`;
  sel.innerHTML = html;
  customInp.style.display = "none";
  customInp.value = "";
  document.getElementById("addNitiModal").classList.add("show");
}

function onModalPosSelect(val) {
  const customInp = document.getElementById("insertCustomPosInput");
  if (val === "__CUSTOM_NO__") {
    customInp.style.display = "block";
    customInp.focus();
  } else {
    customInp.style.display = "none";
    modalChosenPos = Math.max(1, parseInt(val, 10) || 1);
  }
}

function onModalCustomPosInput(val) {
  const num = parseInt(val, 10);
  if (!Number.isNaN(num) && num >= 1) {
    modalChosenPos = num;
  }
}

function closeAddModal(ev) {
  if (!ev || ev.target.id === "addNitiModal") {
    document.getElementById("addNitiModal").classList.remove("show");
  }
}

function confirmAddItem() {
  const listKey = modalListKey;
  const list = listKey === "sangeet" ? sangeetSongs : state[listKey];
  const customInp = document.getElementById("insertCustomPosInput");
  const selVal = document.getElementById("insertPositionSelect").value;
  let chosenPos = modalChosenPos;
  if (selVal === "__CUSTOM_NO__") {
    chosenPos = Math.max(1, parseInt(customInp.value, 10) || (list.length + 1));
  } else {
    chosenPos = Math.max(1, parseInt(selVal, 10) || (list.length + 1));
  }

  const insertIdx = Math.min(chosenPos - 1, list.length);

  if (listKey === "sangeet") {
    const newSong = {
      id: `song-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      no: chosenPos,
      customNoMode: false,
      title: "",
      artist: "",
      singer: "",
      audioUrl: "",
      audioName: "",
      coverUrl: "",
      coverName: "",
      durationSeconds: null,
      isPublished: false,
      isSaved: false,
      addedAt: ""
    };
    list.splice(insertIdx, 0, newSong);
    renumberCascade(list, insertIdx, chosenPos);
    activeEdit = { listKey: "sangeet", index: insertIdx };
    markSectionDirty("sangeet");
    saveAdminDraft();
    closeAddModal();
    renderSangeetAdminPanel();
    return;
  }

  const nowParts = getCurrentTimeParts();
  const newItem = {
    id: `${listKey}-${Date.now()}`,
    backendId: null,
    no: chosenPos,
    customNoMode: false,
    title: "",
    customTitle: "",
    isCustom: false,
    status: "ଆଗାମୀ",
    startH: nowParts.hour,
    startM: nowParts.minute,
    startP: nowParts.period,
    endH: nowParts.hour,
    endM: nowParts.minute,
    endP: nowParts.period,
    startTime: "",
    endTime: "",
    photo: "",
    photoName: "",
    info: "",
    isPublished: false
  };

  // Insert at requested position and automatically cascade serial numbers sequentially
  list.splice(insertIdx, 0, newItem);
  if (insertIdx === 0 || (chosenPos <= list.length)) {
    renumberCascade(list, insertIdx, chosenPos);
  } else {
    list.sort((a, b) => (Number(a.no) || 0) - (Number(b.no) || 0));
  }
  const nextIdx = list.indexOf(newItem);
  activeEdit = { listKey, index: nextIdx >= 0 ? nextIdx : insertIdx };
  persist();
  closeAddModal();
  renderTimeline(listKey);
}

function onNumberOptionChange(listKey, idx, val) {
  const list = state[listKey];
  const row = list[idx];
  if (!row) return;
  const containerId = listKey === "mahaprasada" ? "mahaprasadaTimelineList" : "nitiTimelineList";
  const rowEl = document.querySelector(`#${containerId} .timeline-row[data-row-idx="${idx}"]`);
  const numField = rowEl ? rowEl.querySelector(".admin-editor-box .grid-3 .field") : null;

  if (val === "__CUSTOM_NO__") {
    row.customNoMode = true;
    persist();
    // Toggle custom input directly in-place — NEVER tear down DOM so mobile browser never scrolls to top!
    if (numField) {
      let inp = numField.querySelector('input[type="number"]');
      if (!inp) {
        inp = document.createElement("input");
        inp.type = "number";
        inp.min = "1";
        inp.inputMode = "numeric";
        inp.placeholder = "ନମ୍ବର ଲେଖନ୍ତୁ";
        inp.value = String(row.no ?? (idx + 1));
        inp.setAttribute("oninput", `onCustomNumberInput('${listKey}', ${idx}, this.value)`);
        inp.style.marginTop = "6px";
        numField.appendChild(inp);
      }
      if (typeof inp.focus === "function") {
        setTimeout(() => inp.focus({ preventScroll: true }), 0);
      }
    }
    return;
  }

  row.customNoMode = false;
  const targetNo = Math.max(1, parseInt(val, 10) || 1);
  renumberCascade(list, idx, targetNo);
  if (numField) {
    const oldInp = numField.querySelector('input[type="number"]');
    if (oldInp) oldInp.remove();
  }
  updateTimelineBadgesInPlace(listKey, idx);
  persist();
  syncShiftedTimelineOrdersToBackend(listKey, idx);
}

function onCustomNumberInput(listKey, idx, val) {
  const list = state[listKey];
  const row = list[idx];
  if (!row) return;
  const num = parseInt(val, 10);
  if (Number.isNaN(num) || num < 1) return;
  // Cascade automatically from this row onward and update all badge numbers in-place (zero scroll jump, zero focus loss!)
  renumberCascade(list, idx, num);
  updateTimelineBadgesInPlace(listKey, idx);
  persist();
}

function onStatusSelect(listKey, idx, val) {
  applyAutoStatuses(state[listKey], idx, val, listKey);
  persist();
  renderTimeline(listKey);
}

function onNameSelect(listKey, idx, val) {
  const list = state[listKey];
  const catalog = listKey === "mahaprasada" ? MAHAPRASADA_CATALOG : NITI_CATALOG;
  const row = list[idx];
  if (!row) return;
  if (val === "__CUSTOM__") {
    row.isCustom = true;
    row.customTitle = row.customTitle || row.title || "";
  } else {
    row.isCustom = false;
    row.title = val;
    row.customTitle = val;
    const found = catalog.find((c) => c.title === val);
    if (found && (row.backendId === null || row.backendId === undefined)) {
      row.info = found.info;
      if (listKey === "niti") {
        row.startH = found.startH;
        row.startM = found.startM;
        row.startP = found.startP;
      }
      row.endH = found.endH;
      row.endM = found.endM;
      row.endP = found.endP;
      row.startTime = "";
      row.endTime = "";
    }
  }
  persist();
  renderTimeline(listKey);
}

function onCustomInput(listKey, idx, val) {
  state[listKey][idx].customTitle = val;
  state[listKey][idx].title = val.trim();
  persist();
}

function onFieldChange(listKey, idx, key, val) {
  const row = state[listKey][idx];
  if (!row) return;
  row[key] = val;
  if (["startH", "startM", "startP"].includes(key)) row.startTime = "";
  if (["endH", "endM", "endP"].includes(key)) row.endTime = "";
  persist();
}

async function readUpload(file) {
  if (!file) return null;
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଫାଇଲ୍ ଅପଲୋଡ୍");
    return null;
  }
  const api = window.PortalAPI;
  if (!api) {
    notify("ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ।");
    return null;
  }
  const res = await api.uploadMedia(file);
  if (!res || !res.ok) {
    handleApiFailure(res, "ଫଟୋ ଅପଲୋଡ୍");
    return null;
  }
  const root = res.data;
  const candidates = [];
  if (root && typeof root === "object") {
    candidates.push(root);
    if (root.data && typeof root.data === "object") candidates.push(root.data);
    if (root.media && typeof root.media === "object") candidates.push(root.media);
    if (root.file && typeof root.file === "object") candidates.push(root.file);
  }
  let rawUrl = "";
  let rawId = null;
  let resolvedName = "";
  if (typeof root === "string" && /^(https?:\/\/|\/)/i.test(root.trim())) {
    rawUrl = root.trim();
  }
  for (const obj of candidates) {
    if (!rawUrl) {
      rawUrl = obj.url || obj.fileUrl || obj.mediaUrl || obj.filePath || obj.path || obj.location || obj.src || "";
    }
    if (rawId === null || rawId === undefined) {
      if (obj.id !== undefined && obj.id !== null) rawId = obj.id;
      else if (obj.mediaId !== undefined && obj.mediaId !== null) rawId = obj.mediaId;
    }
    if (!resolvedName) {
      resolvedName = obj.fileName || obj.originalFilename || obj.name || "";
    }
  }
  if (!rawUrl && typeof res.rawText === "string" && /^(https?:\/\/|\/)/i.test(res.rawText.trim())) {
    rawUrl = res.rawText.trim();
  }
  const contract = window.PORTAL_GALLERY_CONTRACT;
  const mediaId = (contract && typeof contract.toPositiveNumericId === "function")
    ? contract.toPositiveNumericId(rawId)
    : (/^\d+$/.test(String(rawId ?? "").trim()) && Number(rawId) > 0 ? Number(rawId) : null);

  if (!rawUrl && mediaId !== null && typeof refreshMediaLibraryFromBackend === "function") {
    await refreshMediaLibraryFromBackend();
    const matched = mediaLibrary.find((m) => m && getNumericMediaId(m.id ?? m.mediaId) === mediaId);
    if (matched) {
      rawUrl = matched.url || matched.fileUrl || matched.mediaUrl || matched.filePath || matched.path || "";
      if (!resolvedName) resolvedName = matched.fileName || matched.originalFilename || "";
    }
  }
  if (!rawUrl) {
    notify("ଫଟୋ ଅପଲୋଡ୍ ହେଲା, କିନ୍ତୁ ତାହାର ଲିଙ୍କ୍ ମିଳିଲା ନାହିଁ।");
    return null;
  }
  const resolvedUrl = api.resolveMediaUrl(rawUrl);
  return {
    id: mediaId,
    mediaId: mediaId,
    url: resolvedUrl,
    name: resolvedName || file.name,
    raw: root
  };
}

async function onItemPhoto(listKey, idx, inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const up = await readUpload(file);
  if (inputEl) inputEl.value = "";
  if (!up) return;
  state[listKey][idx].photo = up.url;
  state[listKey][idx].photoName = up.name;
  persist();
  renderTimeline(listKey);
}

async function onNoticePhoto(inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଫଟୋ ଅପଲୋଡ୍");
    inputEl.value = "";
    return;
  }
  if (!validateUploadMime(file, "image")) {
    notify("ଦୟାକରି ବୈଧ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
    inputEl.value = "";
    return;
  }
  notify("ଫଟୋ ଅପଲୋଡ୍ ହେଉଛି...");
  const up = await readUpload(file);
  inputEl.value = "";
  if (!up) return;
  state.notice.photo = up.url;
  state.notice.photoName = up.name;
  markSectionDirty("notice");
  saveAdminDraft();
  renderSections();
  notify("ଫଟୋ ଅପଲୋଡ୍ ସଫଳ ହେଲା — ସେଭ୍ କରନ୍ତୁ।");
}

function clearNoticePhoto() {
  state.notice.photo = "";
  state.notice.photoName = "";
  const inp = document.getElementById("noticePhotoInput");
  if (inp) inp.value = "";
  markSectionDirty("notice");
  saveAdminDraft();
  renderSections();
}

function onDarshanaStatusChange(val) {
  state.darshana.status = val === "closed" ? "closed" : "open";
  renderDarshanaSection();
}

function onDarshanaTypeChange(val) {
  state.darshana.type = normalizeAdminDarshanType(val);
  renderDarshanaSection();
}

function onNoticeFieldChange(key, val) {
  state.notice[key] = val;
}

function onHundiMetaChange(key, val) {
  state.hundi[key] = val;
  renderHundiSection();
}

function renderDarshanaSection() {
  const dsStatusEl = document.getElementById("dsStatus");
  const dsTypeEl = document.getElementById("dsType");
  const dsTypeFieldEl = document.getElementById("dsTypeField");
  const dsPreviewEl = document.getElementById("dsPreviewBox");
  if (!dsStatusEl && !dsTypeEl && !dsTypeFieldEl && !dsPreviewEl) return;
  const isClosed = state.darshana.status === "closed";
  if (dsStatusEl) dsStatusEl.value = state.darshana.status;
  if (dsTypeEl) dsTypeEl.value = normalizeAdminDarshanType(state.darshana.type);
  if (dsTypeFieldEl) dsTypeFieldEl.style.display = isClosed ? "none" : "block";
  const typeLabel = (window.PortalAPI && window.PortalAPI.mapDarshanLabel)
    ? window.PortalAPI.mapDarshanLabel(state.darshana.type)
    : state.darshana.type;
  if (dsPreviewEl) {
    dsPreviewEl.textContent = isClosed
      ? "ବନ୍ଦ ଅଛି"
      : `ଚାଲୁଅଛି • ${typeLabel}`;
  }
}

function formatOdiaCash(amount) {
  const num = parseNullableNonNegNum(amount);
  if (num === null) return "—";
  return "₹" + toOdiaNum(num.toLocaleString("en-IN"));
}

function formatOdiaWeight(weightObj) {
  const g = parseNullableNonNegInt(weightObj?.grams);
  const mg = parseNullableNonNegInt(weightObj?.mg, 999);
  if (g === null && mg === null) return "—";
  return `${toOdiaNum(g ?? 0)} ଗ୍ରାମ ${toOdiaNum(mg ?? 0)} ମିଲିଗ୍ରାମ`;
}

function onHundiDateChange(val) {
  state.hundi.date = val || "";
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
}

function onHundiCashInput(val) {
  state.hundi.cash = parseNullableNonNegNum(val);
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
}

function onHundiWeightInput(metalKey, unitKey, val) {
  if (!state.hundi[metalKey] || typeof state.hundi[metalKey] !== "object") {
    state.hundi[metalKey] = { grams: null, mg: null };
  }
  state.hundi[metalKey][unitKey] = unitKey === "mg"
    ? parseNullableNonNegInt(val, 999)
    : parseNullableNonNegInt(val);
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
}

function clearHundiField(field) {
  if (!state.hundi || typeof state.hundi !== "object") {
    state.hundi = { id: null, title: "", content: "", date: "", cash: null, gold: { grams: null, mg: null }, silver: { grams: null, mg: null }, isPublished: false, updatedAt: "" };
  }
  if (field === "date") {
    state.hundi.date = "";
    const el = document.getElementById("hundiDate");
    if (el) el.value = "";
  } else if (field === "cash") {
    state.hundi.cash = null;
    const el = document.getElementById("hundiCash");
    if (el) el.value = "";
  } else if (field === "gold") {
    state.hundi.gold = { grams: null, mg: null };
    const g = document.getElementById("goldGrams");
    const m = document.getElementById("goldMg");
    if (g) g.value = "";
    if (m) m.value = "";
  } else if (field === "silver") {
    state.hundi.silver = { grams: null, mg: null };
    const g = document.getElementById("silverGrams");
    const m = document.getElementById("silverMg");
    if (g) g.value = "";
    if (m) m.value = "";
  }
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
  renderHomeOverview();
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

function getScheduleDateKey(listKey) {
  return listKey === "mahaprasada" ? "mahaDate" : "nitiDate";
}

function loadScheduleDate(listKey) {
  try {
    const raw = localStorage.getItem(PORTAL_CACHE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    const key = getScheduleDateKey(listKey);
    return parsed && typeof parsed[key] === "string" ? parsed[key].trim() : "";
  } catch (_) {
    return "";
  }
}

function saveScheduleDate(listKey, rawValue) {
  const key = getScheduleDateKey(listKey);
  const value = String(rawValue || "").trim();
  try {
    const raw = localStorage.getItem(PORTAL_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const next = (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
    if (value) {
      next[key] = value;
    } else {
      delete next[key];
    }
    localStorage.setItem(PORTAL_CACHE_KEY, JSON.stringify(next));
  } catch (_) {}
}

function renderScheduleDateControls() {
  const configs = [
    { listKey: "niti", inputId: "nitiScheduleDate", previewId: "nitiScheduleDatePreview" },
    { listKey: "mahaprasada", inputId: "mahaScheduleDate", previewId: "mahaScheduleDatePreview" }
  ];
  configs.forEach(({ listKey, inputId, previewId }) => {
    const val = loadScheduleDate(listKey);
    const inputEl = document.getElementById(inputId);
    const previewEl = document.getElementById(previewId);
    if (inputEl && inputEl.value !== val) inputEl.value = val;
    if (previewEl) {
      const span = previewEl.querySelector("span") || previewEl;
      span.textContent = val ? `ତାରିଖ: ${formatHundiDateDDMMYYYY(val)}` : "ତାରିଖ: _";
    }
  });
}

function onScheduleDateChange(listKey, value) {
  saveScheduleDate(listKey, value);
  renderScheduleDateControls();
  notify(value
    ? (listKey === "mahaprasada" ? "ମହାପ୍ରସାଦ ତାରିଖ ସେଭ୍ ହେଲା (ଏହି ବ୍ରାଉଜରରେ)" : "ନୀତି ତାରିଖ ସେଭ୍ ହେଲା (ଏହି ବ୍ରାଉଜରରେ)")
    : "ତାରିଖ ହଟାଗଲା");
}

function clearScheduleDate(listKey) {
  onScheduleDateChange(listKey, "");
}

function renderHundiSection() {
  const dateEl = document.getElementById("hundiDate");
  const cashEl = document.getElementById("hundiCash");
  const gGEl = document.getElementById("goldGrams");
  const gMEl = document.getElementById("goldMg");
  const sGEl = document.getElementById("silverGrams");
  const sMEl = document.getElementById("silverMg");
  const previewEl = document.getElementById("hundiPreviewBox");
  if (!dateEl && !cashEl && !previewEl) return;

  const h = state.hundi || DEFAULT_STATE.hundi;
  if (dateEl) dateEl.value = h.date || "";
  const titleEl = document.getElementById("hundiTitle");
  const contentEl = document.getElementById("hundiContent");
  if (titleEl) titleEl.value = h.title || "";
  if (contentEl) contentEl.value = h.content || "";
  const cashVal = parseNullableNonNegNum(h.cash);
  const gG = parseNullableNonNegInt(h.gold?.grams);
  const gM = parseNullableNonNegInt(h.gold?.mg, 999);
  const sG = parseNullableNonNegInt(h.silver?.grams);
  const sM = parseNullableNonNegInt(h.silver?.mg, 999);

  if (cashEl) cashEl.value = cashVal === null ? "" : cashVal;
  if (gGEl) gGEl.value = gG === null ? "" : gG;
  if (gMEl) gMEl.value = gM === null ? "" : gM;
  if (sGEl) sGEl.value = sG === null ? "" : sG;
  if (sMEl) sMEl.value = sM === null ? "" : sM;

  const hasAnyHundiField = Boolean(
    (h.date && String(h.date).trim()) ||
    cashVal !== null ||
    gG !== null || gM !== null ||
    sG !== null || sM !== null
  );
  const dateLabel = h.date && String(h.date).trim() ? formatHundiDateDDMMYYYY(h.date) : "—";
  if (previewEl) {
    previewEl.innerHTML = hasAnyHundiField
      ? `
      <div><strong>ତାରିଖ:</strong> ${esc(dateLabel)}</div>
      <div class="hundi-summary-lines">
        <div><strong>ଟଙ୍କା:</strong> ${esc(cashVal !== null ? formatOdiaCash(cashVal) : "—")}</div>
        <div><strong>ସୁନା:</strong> ${esc((gG !== null || gM !== null) ? formatOdiaWeight(h.gold) : "—")}</div>
        <div><strong>ରୂପା:</strong> ${esc((sG !== null || sM !== null) ? formatOdiaWeight(h.silver) : "—")}</div>
      </div>
    `
      : `
      <div class="hundi-summary-lines"><div>${esc(MSG_EMPTY)}</div></div>
    `;
  }
}

function opts(list, sel, odiaDigits = false) {
  return list.map((v) => {
    const label = odiaDigits ? toOdiaNum(v) : v;
    return `<option value="${esc(v)}" ${String(v) === String(sel) ? "selected" : ""}>${esc(label)}</option>`;
  }).join("");
}

function numberOptions20(currentNo, customNoMode) {
  const maxOption = Math.max(20, Number(currentNo) || 1);
  let html = "";
  for (let n = 1; n <= maxOption; n++) {
    const isSel = !customNoMode && Number(currentNo) === n;
    html += `<option value="${n}" ${isSel ? "selected" : ""}>${esc(toOdiaNum(n))}</option>`;
  }
  html += `<option value="__CUSTOM_NO__" ${customNoMode ? "selected" : ""}>+ କଷ୍ଟମ୍ ନମ୍ବର</option>`;
  return html;
}

function getStatusMeta(status) {
  if (status === "ଚାଲୁଅଛି") {
    return { rowClass: "is-live", pillClass: "pill-live", iconClass: "fa-solid fa-play" };
  }
  if (status === "ସମ୍ପୂର୍ଣ୍ଣ") {
    return { rowClass: "is-done", pillClass: "pill-done", iconClass: "fa-solid fa-check" };
  }
  if (status === "ଅପେକ୍ଷାରତ") {
    return { rowClass: "", pillClass: "pill-pending", iconClass: "fa-regular fa-clock" };
  }
  return { rowClass: "", pillClass: "pill-upcoming", iconClass: "fa-regular fa-clock" };
}

function fmtTime(h, m, p) {
  return `${toOdiaNum(h || "--")}:${toOdiaNum(m || "--")} ${p || ""}`.trim();
}

function renderHomeOverview() {
  const grid = document.getElementById("homeOverviewGrid");
  if (!grid) return;
  if (isBackendLoading && !backendSynced) {
    grid.setAttribute("aria-busy", "true");
    grid.innerHTML = Array.from({ length: 6 }).map(() => `
      <div class="home-summary-card sj-skeleton-summary" aria-hidden="true">
        <div class="home-card-top">
          <span class="sj-skeleton-block sj-skeleton-title"></span>
          <span class="sj-skeleton-block sj-skeleton-pill"></span>
        </div>
        <span class="sj-skeleton-block sj-skeleton-line"></span>
      </div>
    `).join("");
    return;
  }
  grid.removeAttribute("aria-busy");

  const HOME_NO_DATA = MSG_EMPTY;
  const hasOdiaText = (v) => /[\u0B00-\u0B7F]/.test(String(v || ""));
  const cleanOdiaSummary = (v) => {
    const s = String(v || "").trim();
    if (!s || isRawFilenameLike(s)) return "";
    return s;
  };

  const pickNitiSummary = (items) => {
    const arr = Array.isArray(items) ? items : [];
    const live = arr.find((n) => n && n.status === "ଚାଲୁଅଛି");
    if (live) {
      const t = cleanOdiaSummary(live.isCustom ? live.customTitle : live.title);
      if (t) return `ଚାଲୁଅଛି • ${t}`;
    }
    const upcoming = arr.find((n) => n && n.status === "ଆଗାମୀ");
    if (upcoming) {
      const t = cleanOdiaSummary(upcoming.isCustom ? upcoming.customTitle : upcoming.title);
      if (t) return `ଆଗାମୀ • ${t}`;
    }
    const pending = arr.find((n) => n && n.status === "ଅପେକ୍ଷାରତ");
    if (pending) {
      const t = cleanOdiaSummary(pending.isCustom ? pending.customTitle : pending.title);
      if (t) return `ଅପେକ୍ଷାରତ • ${t}`;
    }
    const completed = arr.filter((n) => n && n.status === "ସମ୍ପୂର୍ଣ୍ଣ");
    if (completed.length) {
      const last = completed[completed.length - 1];
      const t = cleanOdiaSummary(last.isCustom ? last.customTitle : last.title);
      if (t) return `ସମ୍ପୂର୍ଣ୍ଣ • ${t}`;
    }
    return "";
  };

  const pickMahaSummary = (items) => {
    const arr = Array.isArray(items) ? items : [];
    const live = arr.find((m) => m && m.status === "ଚାଲୁଅଛି");
    if (live) {
      const t = cleanOdiaSummary(live.isCustom ? live.customTitle : live.title);
      if (t) return `ଚାଲୁଅଛି • ${t}`;
    }
    // Show the most recently completed Mahaprasada when nothing is currently live
    const completed = arr.filter((m) => m && m.status === "ସମ୍ପୂର୍ଣ୍ଣ");
    if (completed.length) {
      const last = completed[completed.length - 1];
      const t = cleanOdiaSummary(last.isCustom ? last.customTitle : last.title);
      if (t) return `ସମ୍ପୂର୍ଣ୍ଣ • ${t}`;
    }
    const upcoming = arr.find((m) => m && m.status === "ଆଗାମୀ");
    if (upcoming) {
      const t = cleanOdiaSummary(upcoming.isCustom ? upcoming.customTitle : upcoming.title);
      if (t) return `ଆଗାମୀ • ${t}`;
    }
    const pending = arr.find((m) => m && m.status === "ଅପେକ୍ଷାରତ");
    if (pending) {
      const t = cleanOdiaSummary(pending.isCustom ? pending.customTitle : pending.title);
      if (t) return `ଅପେକ୍ଷାରତ • ${t}`;
    }
    return "";
  };

  const liveNitiTitle = pickNitiSummary(state.niti);
  const liveMahaTitle = pickMahaSummary(state.mahaprasada);
  const dsLabel = (window.PortalAPI && window.PortalAPI.mapDarshanLabel)
    ? window.PortalAPI.mapDarshanLabel(state.darshana.type)
    : state.darshana.type;
  const dsText = !backendSynced
    ? HOME_NO_DATA
    : (state.darshana.status === "closed"
      ? "ବନ୍ଦ ଅଛି"
      : (dsLabel ? `ଚାଲୁଅଛି • ${dsLabel}` : "ଚାଲୁଅଛି"));

  const nitiPublished = state.niti.some((n) => n.isPublished !== false && n.backendId !== null);
  const mahaPublished = state.mahaprasada.some((m) => m.isPublished !== false && m.backendId !== null);
  const dsPublished = state.darshana.isPublished !== false && backendSynced;
  const hasNoticePhoto = Boolean(state.notice && state.notice.photo && String(state.notice.photo).trim());
  const noticePublished = hasNoticePhoto && state.notice.id !== null && state.notice.id !== undefined && state.notice.isPublished !== false;
  const noticeSubText = hasNoticePhoto ? "ସୂଚନା ଫଟୋ ଉପଲବ୍ଧ ଅଛି" : HOME_NO_DATA;

  const h = state.hundi || DEFAULT_STATE.hundi;
  const hCash = parseNullableNonNegNum(h.cash);
  const hGG = parseNullableNonNegInt(h.gold?.grams);
  const hGM = parseNullableNonNegInt(h.gold?.mg, 999);
  const hSG = parseNullableNonNegInt(h.silver?.grams);
  const hSM = parseNullableNonNegInt(h.silver?.mg, 999);
  const hasAnyHundiEntry = Boolean(hCash !== null || hGG !== null || hGM !== null || hSG !== null || hSM !== null);
  const hundiPublished = Boolean(h.id !== null && h.id !== undefined) && h.isPublished !== false && hasAnyHundiEntry;
  const hundiSubText = hasAnyHundiEntry
    ? `ଟଙ୍କା: ${hCash !== null ? formatOdiaCash(hCash) : "—"} • ସୁନା: ${(hGG !== null || hGM !== null) ? formatOdiaWeight(h.gold) : "—"} • ରୂପା: ${(hSG !== null || hSM !== null) ? formatOdiaWeight(h.silver) : "—"}`
    : HOME_NO_DATA;

  const totalGalleryItems = galleryPhotos.length + Object.keys(galleryDailyVideos).filter((k) => galleryDailyVideos[k]?.url).length + gallerySpecialVideos.length;
  const galleryPublishedCount =
    galleryPhotos.filter((p) => p.isPublished === true).length +
    Object.values(galleryDailyVideos).filter((v) => v && v.isPublished === true).length +
    gallerySpecialVideos.filter((v) => v.isPublished === true).length;
  const galleryPublished = galleryPublishedCount > 0;
  const gallerySubText = totalGalleryItems > 0
    ? `ମୋଟ: ${toOdiaNum(totalGalleryItems)} • ପ୍ରକାଶିତ: ${toOdiaNum(galleryPublishedCount)}`
    : HOME_NO_DATA;

  const sangeetSavedCount = sangeetBackendLoaded
    ? sangeetBackendSongs.length
    : sangeetSongs.filter((s) => s && s.isSaved === true).length;
  const sangeetPublishedCount = sangeetBackendLoaded
    ? sangeetBackendSongs.filter((s) => String(s && s.status || "").toUpperCase() === "PUBLISHED").length
    : sangeetSongs.filter((s) => s && s.isSaved === true && s.isPublished === true).length;
  const sangeetPublished = sangeetPublishedCount > 0;
  const sangeetSubText = sangeetSavedCount > 0
    ? `ମୋଟ ଗୀତ: ${toOdiaNum(sangeetSavedCount)} • ପ୍ରକାଶିତ: ${toOdiaNum(sangeetPublishedCount)}`
    : HOME_NO_DATA;

  const pubBadge = (flag) => `<span class="niti-pill ${flag ? "pill-live" : "pill-upcoming"}">${flag ? "ପ୍ରକାଶିତ" : "ଅପ୍ରକାଶିତ"}</span>`;

  grid.innerHTML = `
    <button type="button" class="home-summary-card" onclick="switchTab('niti')">
      <div class="home-card-top">
        <span class="home-card-title">ଆଜିର ନୀତି</span>
        ${pubBadge(nitiPublished)}
      </div>
      <div class="home-card-sub">${esc(liveNitiTitle || HOME_NO_DATA)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('mahaprasada')">
      <div class="home-card-top">
        <span class="home-card-title">ମହାପ୍ରସାଦ</span>
        ${pubBadge(mahaPublished)}
      </div>
      <div class="home-card-sub">${esc(liveMahaTitle || HOME_NO_DATA)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('darshana')">
      <div class="home-card-top">
        <span class="home-card-title">ଦର୍ଶନ</span>
        ${pubBadge(dsPublished)}
      </div>
      <div class="home-card-sub">${esc(dsText)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('notice')">
      <div class="home-card-top">
        <span class="home-card-title">ସୂଚନା</span>
        ${pubBadge(noticePublished)}
      </div>
      <div class="home-card-sub">${esc(noticeSubText)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('hundi')">
      <div class="home-card-top">
        <span class="home-card-title">ହୁଣ୍ଡି ସଂଗ୍ରହ</span>
        ${pubBadge(hundiPublished)}
      </div>
      <div class="home-card-sub">${esc(hundiSubText)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('gallery')">
      <div class="home-card-top">
        <span class="home-card-title">ଗ୍ୟାଲେରୀ</span>
        ${pubBadge(galleryPublished)}
      </div>
      <div class="home-card-sub">${esc(gallerySubText)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('sangeet')">
      <div class="home-card-top">
        <span class="home-card-title">ସଙ୍ଗୀତ</span>
        ${pubBadge(sangeetPublished)}
      </div>
      <div class="home-card-sub">${esc(sangeetSubText)}</div>
    </button>
  `;
}

function buildSavedNameOptionsHtml(listKey, row) {
  const key = listKey === "mahaprasada" ? "mahaprasada" : "niti";
  const store = loadSavedNamesStore();
  const names = store[key].slice();
  const seen = new Set(names);
  // Keep unsaved custom names currently in the list at the end without shifting existing serial positions
  (state[listKey] || []).forEach((item) => {
    if (item && item.backendId !== null && item.backendId !== undefined) {
      const t = String((item.isCustom ? item.customTitle : item.title) || "").trim();
      if (t && !seen.has(t)) {
        seen.add(t);
        names.push(t);
      }
    }
  });
  const currentName = String((row && (row.isCustom ? row.customTitle : row.title)) || "").trim();
  const isCustomMode = Boolean(row && row.isCustom);
  let html = `<option value="" ${!currentName && !isCustomMode ? "selected" : ""}>ନାମ ବାଛନ୍ତୁ</option>`;
  html += names.map((name) => `<option value="${esc(name)}" ${!isCustomMode && name === currentName ? "selected" : ""}>${esc(name)}</option>`).join("");
  html += `<option value="__CUSTOM__" ${isCustomMode ? "selected" : ""}>+ କଷ୍ଟମ୍ ନାମ</option>`;
  return html;
}

function renderTimeline(listKey) {
  const list = state[listKey];
  const isMaha = listKey === "mahaprasada";
  const containerId = isMaha ? "mahaprasadaTimelineList" : "nitiTimelineList";
  const timelineListEl = document.getElementById(containerId);
  if (!timelineListEl) return;
  const labelFallback = isMaha ? "ମହାପ୍ରସାଦ" : "ନୀତି";

  if (isBackendLoading && !backendSynced && !list.length) {
    timelineListEl.setAttribute("aria-busy", "true");
    timelineListEl.innerHTML = Array.from({ length: 3 }).map(() => `
      <div class="timeline-row sj-skeleton-row" aria-hidden="true">
        <div class="node-col">
          <span class="sj-skeleton-block sj-skeleton-circle"></span>
        </div>
        <div class="niti-item-box sj-skeleton-card">
          <div class="niti-item-top">
            <span class="sj-skeleton-block sj-skeleton-title"></span>
            <span class="sj-skeleton-block sj-skeleton-pill"></span>
          </div>
          <div class="niti-time-line">
            <span class="sj-skeleton-block sj-skeleton-line"></span>
            <span class="sj-skeleton-block sj-skeleton-line is-short"></span>
          </div>
        </div>
        <div class="right-mark-col">
          <span class="sj-skeleton-block sj-skeleton-circle is-sm"></span>
        </div>
      </div>
    `).join("");
    return;
  }
  timelineListEl.removeAttribute("aria-busy");

  if (!list.length) {
    timelineListEl.innerHTML = `<div class="file-label" style="max-width:none;text-align:center;padding:18px 10px;">${MSG_EMPTY}</div>`;
    return;
  }

  timelineListEl.innerHTML = list.map((item, idx) => {
    const isEditing = activeEdit.listKey === listKey && activeEdit.index === idx;
    const statusLabel = item.status || "ଆଗାମୀ";
    const isLive = statusLabel === "ଚାଲୁଅଛି";
    const isUpcoming = statusLabel === "ଆଗାମୀ" || statusLabel === "ଅପେକ୍ଷାରତ";
    const meta = getStatusMeta(statusLabel);
    const displayNo = item.no ?? (idx + 1);
    const currentName = String((item.isCustom ? item.customTitle : item.title) || "").trim();
    const displayTitle = currentName || `ନୂଆ ${labelFallback}`;
    const startStr = fmtTime(item.startH, item.startM, item.startP);
    const endStr = fmtTime(item.endH, item.endM, item.endP);
    const isUnsaved = item.backendId === null || item.backendId === undefined;
    const pubLabel = item.isPublished === false ? "ଡ୍ରାଫ୍ଟ" : "ପ୍ରକାଶିତ";

    const timeSummaryHtml = isUpcoming
      ? `<span class="file-label" style="max-width:none;">${isUnsaved ? "ସେଭ୍ ହୋଇନାହିଁ" : pubLabel}</span>`
      : isMaha
        ? `<span>ସମାପନ ହୋଇଥିଲା ${esc(endStr)}</span>
           <span>ଆନନ୍ଦ ବଜାରରେ ${esc(startStr)} ମଧ୍ୟରେ ମହାପ୍ରସାଦ ଉପଲବ୍ଧ ହେବ।</span>
           <span class="file-label" style="max-width:none;">${isUnsaved ? "ସେଭ୍ ହୋଇନାହିଁ" : pubLabel}</span>`
        : isLive
          ? `<span><i class="fa-regular fa-clock"></i> ଆରମ୍ଭ ସମୟ: ${esc(startStr)}</span>
             <span class="file-label" style="max-width:none;">${isUnsaved ? "ସେଭ୍ ହୋଇନାହିଁ" : pubLabel}</span>`
          : `<span><i class="fa-regular fa-clock"></i> ଆରମ୍ଭ ସମୟ: ${esc(startStr)}</span>
             <span><i class="fa-regular fa-hourglass-half"></i> ଶେଷ ସମୟ: ${esc(endStr)}</span>
             <span class="file-label" style="max-width:none;">${isUnsaved ? "ସେଭ୍ ହୋଇନାହିଁ" : pubLabel}</span>`;

    const timeEditorHtml = isMaha
      ? (isUpcoming ? "" : `
          <div class="grid-2">
            <div class="field">
              <label>ନୀତି ସମାପନ ସମୟ (୧୨ ଘଣ୍ଟିଆ)</label>
              <div class="hm-picker">
                <select onchange="onFieldChange('${listKey}', ${idx}, 'endH', this.value)">${opts(HOURS, item.endH, true)}</select>
                <select onchange="onFieldChange('${listKey}', ${idx}, 'endM', this.value)">${opts(MINUTES, item.endM, true)}</select>
                <select onchange="onFieldChange('${listKey}', ${idx}, 'endP', this.value)">${opts(["AM", "PM"], item.endP)}</select>
              </div>
            </div>
            <div class="field">
              <label>ଆନନ୍ଦ ବଜାରରେ ଉପଲବ୍ଧ ସମୟ (୧୨ ଘଣ୍ଟିଆ)</label>
              <div class="hm-picker">
                <select onchange="onFieldChange('${listKey}', ${idx}, 'startH', this.value)">${opts(HOURS, item.startH, true)}</select>
                <select onchange="onFieldChange('${listKey}', ${idx}, 'startM', this.value)">${opts(MINUTES, item.startM, true)}</select>
                <select onchange="onFieldChange('${listKey}', ${idx}, 'startP', this.value)">${opts(["AM", "PM"], item.startP)}</select>
              </div>
            </div>
          </div>
        `)
      : (isUpcoming ? "" : `
          <div class="grid-2">
            <div class="field">
              <label>ଆରମ୍ଭ ସମୟ (୧୨ ଘଣ୍ଟିଆ)</label>
              <div class="hm-picker">
                <select onchange="onFieldChange('${listKey}', ${idx}, 'startH', this.value)">${opts(HOURS, item.startH, true)}</select>
                <select onchange="onFieldChange('${listKey}', ${idx}, 'startM', this.value)">${opts(MINUTES, item.startM, true)}</select>
                <select onchange="onFieldChange('${listKey}', ${idx}, 'startP', this.value)">${opts(["AM", "PM"], item.startP)}</select>
              </div>
            </div>
            ${isLive ? "" : `
              <div class="field">
                <label>ଶେଷ ସମୟ (୧୨ ଘଣ୍ଟିଆ)</label>
                <div class="hm-picker">
                  <select onchange="onFieldChange('${listKey}', ${idx}, 'endH', this.value)">${opts(HOURS, item.endH, true)}</select>
                  <select onchange="onFieldChange('${listKey}', ${idx}, 'endM', this.value)">${opts(MINUTES, item.endM, true)}</select>
                  <select onchange="onFieldChange('${listKey}', ${idx}, 'endP', this.value)">${opts(["AM", "PM"], item.endP)}</select>
                </div>
              </div>
            `}
          </div>
        `);

    const badgeContent = esc(toOdiaNum(displayNo));

    return `
      <div class="timeline-row ${meta.rowClass}" data-row-idx="${idx}">
        <div class="node-col">
          <span class="step-badge">${badgeContent}</span>
        </div>

        <div class="niti-item-box ${isEditing ? "is-editing is-open" : ""}" onclick="openBoxForEdit('${listKey}', ${idx})">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${esc(displayTitle)}</h3>
            <span class="niti-pill ${meta.pillClass}">${esc(statusLabel)}</span>
          </div>

          <div class="niti-time-line">${timeSummaryHtml}</div>

          ${isEditing ? `
            <div class="admin-editor-box" onclick="event.stopPropagation()">
              <div class="grid-3">
                <div class="field">
                  <label>ନମ୍ବର</label>
                  <select onchange="onNumberOptionChange('${listKey}', ${idx}, this.value)">
                    ${numberOptions20(displayNo, Boolean(item.customNoMode))}
                  </select>
                  ${item.customNoMode ? `
                    <input type="number" min="1" value="${esc(displayNo)}" placeholder="ନମ୍ବର ଲେଖନ୍ତୁ" oninput="onCustomNumberInput('${listKey}', ${idx}, this.value)">
                  ` : ""}
                </div>
                <div class="field">
                  <label>ନାମ</label>
                  <select onchange="onNameSelect('${listKey}', ${idx}, this.value)">
                    ${buildSavedNameOptionsHtml(listKey, item)}
                  </select>
                  ${item.isCustom ? `
                    <input type="text" value="${esc(currentName)}" placeholder="${esc(labelFallback)} ନାମ ଲେଖନ୍ତୁ" oninput="onCustomInput('${listKey}', ${idx}, this.value)" style="margin-top:6px;">
                  ` : ""}
                </div>
                <div class="field">
                  <label>ସ୍ଥିତି</label>
                  <select onchange="onStatusSelect('${listKey}', ${idx}, this.value)">
                    ${opts(STATUSES, statusLabel)}
                  </select>
                </div>
              </div>

              ${timeEditorHtml}

              <div class="editor-actions">
                <button type="button" class="action-btn soft btn-close-hover" onclick="closeBoxEdit(event, '${listKey}', ${idx})"><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
                ${item.isPublished !== false && !isUnsaved ? `<button type="button" class="action-btn btn-unpublish-red" onclick="toggleTimelinePublish(event, '${listKey}', ${idx})"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i><span>ଅପ୍ରକାଶ କରନ୍ତୁ</span></button>` : ""}
                <button type="button" class="action-btn soft btn-delete-hover" onclick="deleteTimelineItem(event, '${listKey}', ${idx})"><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
                <button type="button" class="action-btn soft" onclick="saveTimelineItemToBackend('${listKey}', ${idx}, false)"><i class="fa-regular fa-file-lines" aria-hidden="true"></i><span>ଡ୍ରାଫ୍ଟ</span></button>
                <button type="button" class="action-btn btn-save-green" onclick="saveTimelineItemToBackend('${listKey}', ${idx}, true)"><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>ସେଭ୍</span></button>
              </div>
            </div>
          ` : ""}
        </div>

        <div class="right-mark-col">
          <span class="right-status-icon"><i class="${meta.iconClass}"></i></span>
        </div>
      </div>
    `;
  }).join("");
}

function renderSections() {
  const navLangEl = document.getElementById("navLangLabel");
  if (navLangEl) navLangEl.textContent = "ଭାଷା";
  renderDarshanaSection();

  const hasNoticePhoto = Boolean(state.notice && state.notice.photo);
  const noticeClearBtn = document.getElementById("noticeClearPhotoBtn");
  if (noticeClearBtn) {
    noticeClearBtn.style.display = hasNoticePhoto ? "inline-flex" : "none";
  }

  const noticeUnpubBtn = document.getElementById("noticeUnpublishBtn");
  if (noticeUnpubBtn) {
    const canUnpublishNotice = Boolean(
      hasNoticePhoto &&
      state.notice.id !== null &&
      state.notice.id !== undefined &&
      state.notice.isPublished !== false
    );
    noticeUnpubBtn.style.display = canUnpublishNotice ? "inline-flex" : "none";
  }

  const previewWrap = document.getElementById("noticePhotoPreviewWrap");
  if (previewWrap) {
    if (state.notice.photo) {
      previewWrap.innerHTML = `<img src="${esc(state.notice.photo)}" alt="ସୂଚନା" class="single-photo-preview">`;
    } else {
      previewWrap.innerHTML = `<div class="file-label" style="max-width:none;">କୌଣସି ଫଟୋ ଚୟନ ହୋଇନାହିଁ</div>`;
    }
  }

  renderScheduleDateControls();
  renderHundiSection();
  renderGalleryAdminPanel();
  renderSangeetAdminPanel();
}

function renderAll() {
  updateHeaderChrome();
  renderHomeOverview();
  renderTimeline("niti");
  renderTimeline("mahaprasada");
  renderSections();
}

/* ==========================================================================
 * ଗ୍ୟାଲେରୀ ପରିଚାଳନା (Admin Panel)
 * - ଫାଇଲ୍ ଅପଲୋଡ୍: ବିଦ୍ୟମାନ POST /api/media/upload
 * - ମିଡିଆ ତାଲିକା: ବିଦ୍ୟମାନ GET /api/media
 * - ମେଟାଡାଟା CRUD: ବ୍ୟାକଏଣ୍ଡରେ galleryAdmin endpoint ସେଟ୍ ହେଲେ ସ୍ୱୟଂଚାଳିତ ଭାବେ କାମ କରିବ।
 * ========================================================================== */
function safeAdminMediaUrl(rawUrl) {
  const clean = String(rawUrl || "").trim();
  if (!clean) return "";
  if (/^(javascript|vbscript|data):/i.test(clean)) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  if (/^(\/|\.\.?\/)/.test(clean)) {
    if (window.PortalAPI && typeof window.PortalAPI.resolveMediaUrl === "function" && clean.charAt(0) === "/") {
      const resolved = window.PortalAPI.resolveMediaUrl(clean);
      return /^https?:\/\//i.test(resolved) || /^(\/|\.\.?\/)/.test(resolved) ? resolved : "";
    }
    return clean;
  }
  return "";
}

function isCloudinaryVideoUrlAdmin(url) {
  return /^https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//i.test(url);
}

// Use lightweight Cloudinary derivatives for admin thumbnails; keep original URLs for full media.
function cloudinaryImageThumbFromUrl(rawUrl, width) {
  const safe = safeAdminMediaUrl(rawUrl);
  if (!safe || !/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(safe)) return safe;
  if (/\/image\/upload\/(?:[^/]*,)*(?:w_|h_|c_)/i.test(safe)) return safe;
  const targetWidth = Math.max(160, Math.min(800, Number(width) || 360));
  return safe.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_limit,w_" + targetWidth + "/");
}

function autoVideoThumbFromUrl(videoUrl) {
  const safe = safeAdminMediaUrl(videoUrl);
  if (!safe || !isCloudinaryVideoUrlAdmin(safe)) return "";
  const jpgUrl = safe.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg$2");
  if (/\/video\/upload\/(f_|q_|w_|h_|c_|ar_|g_|so_)/.test(jpgUrl)) return jpgUrl;
  return jpgUrl.replace("/video/upload/", "/video/upload/so_0,f_auto,q_auto,c_fill,g_auto,ar_1:1,w_320/");
}

function setGalleryBannerStatus(message, tone) {
  galleryStatusMessage = String(message || "");
  galleryStatusTone = (tone === "error" || tone === "success" || tone === "loading") ? tone : "info";
}

function getGalleryContractAdapter() {
  const adapter = window.PORTAL_GALLERY_CONTRACT;
  return adapter && typeof adapter === "object" ? adapter : null;
}

function isGalleryMetadataApiConfigured() {
  const cfg = window.PORTAL_CONFIG;
  return Boolean(cfg && cfg.endpoints && cfg.endpoints.galleryAdmin);
}

/*
 * Isolated write DTO contract guard.
 * POST /api/gallery/admin and PUT /api/gallery/admin/{id} request bodies are
 * only sent when window.PORTAL_GALLERY_CONTRACT.buildWritePayload is supplied
 * with the verified backend DTO contract — never guessed.
 */
function isGalleryWriteContractReady() {
  const adapter = getGalleryContractAdapter();
  return Boolean(adapter && typeof adapter.buildWritePayload === "function");
}

function buildGalleryWritePayload(kind, model) {
  const adapter = getGalleryContractAdapter();
  if (!adapter || typeof adapter.buildWritePayload !== "function") return null;
  return adapter.buildWritePayload(kind, model);
}

function hasBackendGalleryId(item) {
  return Boolean(item && item.id !== null && item.id !== undefined && String(item.id).trim() !== "");
}

async function refreshMediaLibraryFromBackend() {
  const api = window.PortalAPI;
  if (!api || typeof api.listMedia !== "function") return;
  const mediaRes = await api.listMedia();
  if (mediaRes && mediaRes.ok && Array.isArray(mediaRes.data)) {
    mediaLibrary = mediaRes.data;
  }
}

async function galleryAdminRequest(method, suffix, jsonBody) {
  const api = window.PortalAPI;
  if (!api || !isGalleryMetadataApiConfigured()) {
    return { ok: false, missingEndpoint: true, error: "ଗ୍ୟାଲେରୀ ସର୍ଭର ସହ ସଂଯୁକ୍ତ ହୋଇନାହିଁ।" };
  }
  return api.request("galleryAdmin", {
    method: method,
    suffix: suffix,
    json: jsonBody
  });
}

function getNumericMediaId(raw) {
  const contract = window.PORTAL_GALLERY_CONTRACT;
  if (contract && typeof contract.toPositiveNumericId === "function") {
    return contract.toPositiveNumericId(raw);
  }
  if (raw === null || raw === undefined || raw === "") return null;
  const s = String(raw).trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

function getMediaEntryKind(entry) {
  if (!entry || typeof entry !== "object") return "";
  const type = String(entry.fileType || entry.mimeType || "").toLowerCase();
  const url = String(entry.url || entry.fileUrl || entry.mediaUrl || entry.secureUrl || entry.filePath || "").trim();
  if (type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac|aiff)(\?.*)?$/i.test(url)) return "AUDIO";
  const contract = window.PORTAL_GALLERY_CONTRACT;
  if (contract && typeof contract.detectMediaKind === "function") {
    return contract.detectMediaKind(entry);
  }
  if (type.startsWith("video/") || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) || isCloudinaryVideoUrlAdmin(url)) return "VIDEO";
  return "PHOTO";
}

function findMediaIdByUrl(targetUrl, expectedKind) {
  const cleanTarget = safeAdminMediaUrl(targetUrl);
  if (!cleanTarget || !Array.isArray(mediaLibrary)) return null;
  for (const m of mediaLibrary) {
    if (!m || typeof m !== "object") continue;
    const rawUrl = m.url || m.fileUrl || m.mediaUrl || m.secureUrl || m.filePath || "";
    if (safeAdminMediaUrl(rawUrl) !== cleanTarget) continue;
    const id = getNumericMediaId(m.id ?? m.mediaId);
    if (id === null) continue;
    if (expectedKind) {
      const kind = getMediaEntryKind(m);
      if (kind && kind !== expectedKind) continue;
    }
    return id;
  }
  return null;
}

function derivePhotoTitleFromFile(fileName) {
  const base = String(fileName || "")
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return base || "ମନ୍ଦିର ଫଟୋ";
}

function mapAdminGalleryEntry(entry) {
  const adapter = getGalleryContractAdapter();
  if (adapter && typeof adapter.mapResponseItem === "function") {
    const mapped = adapter.mapResponseItem(entry);
    if (!mapped) return null;
    const safeUrl = safeAdminMediaUrl(mapped.url);
    if (!safeUrl) return null;
    const safePoster = safeAdminMediaUrl(mapped.poster || "");
    if (mapped.kind === "photo") {
      return {
        kind: "photo",
        id: mapped.id,
        title: mapped.title || "",
        description: mapped.description || "",
        mediaId: mapped.mediaId,
        posterMediaId: mapped.posterMediaId,
        url: safeUrl,
        name: mapped.title || String(safeUrl).split("/").pop(),
        eventDate: mapped.eventDate || "",
        sortOrder: mapped.sortOrder || 0,
        status: mapped.status || "DRAFT",
        isPublished: mapped.isPublished === true
      };
    }
    return {
      kind: mapped.kind === "daily" ? "daily" : "special",
      id: mapped.id,
      category: mapped.videoCategory || (mapped.kind === "daily" ? "" : "SPECIAL"),
      videoGroup: mapped.videoGroup || (mapped.kind === "daily" ? "DAILY" : "SPECIAL"),
      videoCategory: mapped.videoCategory || "SPECIAL",
      title: mapped.title || (mapped.kind === "daily" ? "" : "ବିଶେଷ ଭିଡିଓ"),
      description: mapped.description || "",
      mediaId: mapped.mediaId,
      posterMediaId: mapped.posterMediaId,
      eventDate: mapped.eventDate || "",
      url: safeUrl,
      videoName: mapped.title || String(safeUrl).split("/").pop(),
      thumbnailUrl: safePoster,
      thumbName: mapped.posterMediaId ? `ମିଡିଆ #${toOdiaNum(mapped.posterMediaId)}` : "",
      durationSeconds: mapped.durationSeconds,
      sortOrder: mapped.sortOrder || 0,
      status: mapped.status || "DRAFT",
      isPublished: mapped.isPublished === true
    };
  }
  return null;
}

async function loadGalleryMetadataIfConfigured() {
  const api = window.PortalAPI;
  if (!isGalleryMetadataApiConfigured() || !api) {
    galleryLoadState = "error";
    galleryLoadError = "ଗ୍ୟାଲେରୀ ସର୍ଭର ସହ ସଂଯୁକ୍ତ ହୋଇନାହିଁ।";
    renderGalleryAdminPanel();
    return;
  }

  galleryLoadState = "loading";
  galleryLoadError = "";
  renderGalleryAdminPanel();

  const res = typeof api.listAdminGallery === "function"
    ? await api.listAdminGallery()
    : await galleryAdminRequest("GET");

  if (!res || !res.ok) {
    galleryLoadState = "error";
    galleryLoadError = (res && res.unauthenticated)
      ? "ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁନଃ ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।"
      : ((res && res.forbidden)
        ? "ଏହି ଖାତାରେ ADMIN ଅଧିକାର ନାହିଁ।"
        : MSG_EMPTY);
    if (res && (res.unauthenticated || res.forbidden)) {
      handleApiFailure(res, "ଗ୍ୟାଲେରୀ ଲୋଡ୍");
    }
    renderGalleryAdminPanel();
    return;
  }

  const list = Array.isArray(res.data)
    ? res.data
    : (res.data && Array.isArray(res.data.items) ? res.data.items : null);
  if (!list) {
    galleryLoadState = "error";
    galleryLoadError = "ବ୍ୟାକଏଣ୍ଡରୁ ଅପ୍ରତ୍ୟାଶିତ ଗ୍ୟାଲେରୀ ତଥ୍ୟ ଫର୍ମାଟ୍ ଆସିଲା।";
    renderGalleryAdminPanel();
    return;
  }

  galleryPhotos = [];
  galleryDailyVideos = {};
  gallerySpecialVideos = [];

  list.forEach((entry) => {
    const mapped = mapAdminGalleryEntry(entry);
    if (!mapped) return;
    if (mapped.kind === "photo") {
      galleryPhotos.push({
        id: mapped.id,
        title: mapped.title,
        description: mapped.description,
        mediaId: mapped.mediaId,
        posterMediaId: mapped.posterMediaId,
        url: mapped.url,
        name: mapped.name,
        eventDate: mapped.eventDate,
        sortOrder: mapped.sortOrder,
        status: mapped.status,
        isPublished: mapped.isPublished
      });
    } else if (mapped.kind === "daily" && mapped.category) {
      const catMeta = GALLERY_DAILY_CATEGORIES.find((c) => c.key === mapped.category);
      galleryDailyVideos[mapped.category] = {
        id: mapped.id,
        category: mapped.category,
        videoCategory: mapped.category,
        videoGroup: "DAILY",
        title: mapped.title || (catMeta ? catMeta.label : ""),
        description: mapped.description,
        mediaId: mapped.mediaId,
        posterMediaId: mapped.posterMediaId,
        eventDate: mapped.eventDate,
        url: mapped.url,
        videoName: mapped.videoName,
        thumbnailUrl: mapped.thumbnailUrl,
        thumbName: mapped.thumbName,
        durationSeconds: mapped.durationSeconds,
        sortOrder: mapped.sortOrder,
        status: mapped.status,
        isPublished: mapped.isPublished
      };
    } else if (mapped.kind === "special") {
      gallerySpecialVideos.push({
        id: mapped.id,
        category: "SPECIAL",
        videoCategory: "SPECIAL",
        videoGroup: "SPECIAL",
        title: mapped.title,
        description: mapped.description,
        mediaId: mapped.mediaId,
        posterMediaId: mapped.posterMediaId,
        eventDate: mapped.eventDate,
        url: mapped.url,
        videoName: mapped.videoName,
        thumbnailUrl: mapped.thumbnailUrl,
        thumbName: mapped.thumbName,
        durationSeconds: mapped.durationSeconds,
        sortOrder: mapped.sortOrder,
        status: mapped.status,
        isPublished: mapped.isPublished
      });
    }
  });

  galleryLoadState = "ready";
  galleryLoadError = "";
  renderGalleryAdminPanel();
}

function getDailySlotModel(cat) {
  if (!galleryDailyVideos[cat.key]) {
    galleryDailyVideos[cat.key] = {
      id: null,
      category: cat.key,
      videoCategory: cat.key,
      videoGroup: "DAILY",
      title: cat.label,
      description: "",
      mediaId: null,
      posterMediaId: null,
      eventDate: "",
      url: "",
      videoName: "",
      thumbnailUrl: "",
      thumbName: "",
      durationSeconds: "",
      sortOrder: 0,
      status: "DRAFT",
      isPublished: false
    };
  }
  return galleryDailyVideos[cat.key];
}

function switchGallerySubTab(nextTab) {
  activeGallerySubTab = (nextTab === "videos" || nextTab === "daily" || nextTab === "special") ? "videos" : "photos";
  document.querySelectorAll("#panel-gallery .tab-btn").forEach((btn) => {
    const isActive = btn.dataset.gsubtab === activeGallerySubTab;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  const pPhotos = document.getElementById("gallerySubPhotos");
  const pVideos = document.getElementById("gallerySubVideos");
  if (pPhotos) pPhotos.hidden = activeGallerySubTab !== "photos";
  if (pVideos) pVideos.hidden = activeGallerySubTab !== "videos";
  updateHeaderChrome();
}

function validateUploadMime(file, expectedPrefix) {
  if (!file) return false;
  const mime = String(file.type || "").toLowerCase();
  const name = String(file.name || "");
  if (expectedPrefix === "image") {
    return ["image/jpeg", "image/png"].includes(mime) || /\.(jpe?g|png)$/i.test(name);
  }
  if (expectedPrefix === "audio") {
    const allowedMime = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/mp4", "audio/aac", "audio/flac", "audio/x-flac", "audio/aiff", "audio/x-aiff"];
    return allowedMime.includes(mime) || /\.(mp3|wav|ogg|m4a|aac|flac|aiff)$/i.test(name);
  }
  if (expectedPrefix === "video") {
    return ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"].includes(mime) || /\.(mp4|webm|mov|m4v)$/i.test(name);
  }
  return false;
}

async function uploadGalleryAsset(file, expectedKind) {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଅପଲୋଡ୍");
    return null;
  }
  if (!validateUploadMime(file, expectedKind)) {
    notify(expectedKind === "video" ? "ଦୟାକରି ବୈଧ ଭିଡିଓ ଫାଇଲ୍ ବାଛନ୍ତୁ।" : "ଦୟାକରି ବୈଧ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
    return null;
  }
  return readUpload(file);
}

async function createPhotoRecordFromMedia(mediaId, url, title, fileName) {
  const contract = window.PORTAL_GALLERY_CONTRACT;
  const numericId = getNumericMediaId(mediaId);
  if (numericId === null) {
    setGalleryBannerStatus("ଫଟୋର ସଠିକ୍ ମିଡିଆ ତଥ୍ୟ ମିଳିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଅପଲୋଡ୍ କରନ୍ତୁ।", "error");
    return null;
  }
  const cleanTitle = String(title || derivePhotoTitleFromFile(fileName)).trim();
  const validation = contract && typeof contract.validateAndBuildWritePayload === "function"
    ? contract.validateAndBuildWritePayload("photo", {
      title: cleanTitle,
      mediaType: "PHOTO",
      mediaId: numericId,
      mediaKind: "PHOTO",
      sortOrder: 0
    })
    : { ok: false, error: MSG_DRAFT_FAIL };
  if (!validation.ok) {
    setGalleryBannerStatus(validation.error, "error");
    notify(validation.error);
    return null;
  }
  const api = window.PortalAPI;
  const saveRes = api && typeof api.createGalleryItem === "function"
    ? await api.createGalleryItem(validation.payload)
    : await galleryAdminRequest("POST", "", validation.payload);
  if (!saveRes || !saveRes.ok) {
    if (saveRes && saveRes.unauthenticated) handleApiFailure(saveRes, "ଫଟୋ ସେଭ୍");
    setGalleryBannerStatus(MSG_DRAFT_FAIL, "error");
    notify(MSG_DRAFT_FAIL);
    return null;
  }
  const mapped = mapAdminGalleryEntry(saveRes.data);
  if (mapped && mapped.kind === "photo") return mapped;
  return {
    id: saveRes.data && saveRes.data.id !== undefined ? saveRes.data.id : null,
    title: cleanTitle,
    description: "",
    mediaId: numericId,
    posterMediaId: null,
    url: safeAdminMediaUrl(url),
    name: fileName || cleanTitle,
    eventDate: "",
    sortOrder: 0,
    status: "DRAFT",
    isPublished: false
  };
}

async function onGalleryPhotoUpload(inputEl) {
  const files = inputEl.files ? Array.from(inputEl.files) : [];
  const statusEl = document.getElementById("galleryPhotoStatus");
  if (!files.length) return;
  if (galleryBusyKeys.has("photo-upload")) return;
  galleryBusyKeys.add("photo-upload");

  let uploadedCount = 0;
  let savedCount = 0;
  let completedCount = 0;
  let nextFileIndex = 0;
  const workerCount = Math.min(3, files.length);
  try {
    // Keep a small concurrency bound: each file remains an independent request,
    // so the existing per-file request-size limit is preserved.
    async function uploadNextGalleryPhoto() {
      while (true) {
        const fileIndex = nextFileIndex;
        nextFileIndex += 1;
        if (fileIndex >= files.length) return;
        const file = files[fileIndex];
        if (statusEl) statusEl.textContent = `ଅପଲୋଡ୍ ହେଉଛି (${toOdiaNum(completedCount + 1)}/${toOdiaNum(files.length)})...`;
        try {
          const up = await uploadGalleryAsset(file, "image");
          if (up) {
            uploadedCount += 1;
            let resolvedMediaId = getNumericMediaId(up.mediaId ?? up.id);
            if (resolvedMediaId === null) {
              // Only use a fresh library lookup when the upload response omitted its media ID.
              await refreshMediaLibraryFromBackend();
              resolvedMediaId = findMediaIdByUrl(up.url, "PHOTO");
            }
            const saved = await createPhotoRecordFromMedia(resolvedMediaId, up.url, derivePhotoTitleFromFile(up.name || file.name), up.name || file.name);
            if (saved) {
              saved.status = "DRAFT";
              saved.isPublished = false;
              galleryPhotos.unshift(saved);
              savedCount += 1;
            } else if (resolvedMediaId !== null && window.PortalAPI && typeof window.PortalAPI.deleteMedia === "function") {
              // Avoid leaving an unreferenced media file behind when the Gallery record cannot be created.
              await window.PortalAPI.deleteMedia(resolvedMediaId);
            }
          }
        } catch (fileError) {
          console.error("Gallery photo upload failed:", file.name, fileError);
        } finally {
          completedCount += 1;
          if (statusEl) statusEl.textContent = `ଅପଲୋଡ୍ ହେଉଛି (${toOdiaNum(completedCount)}/${toOdiaNum(files.length)})...`;
        }
      }
    }
    await Promise.all(Array.from({ length: workerCount }, () => uploadNextGalleryPhoto()));
    // Refresh the library once per batch instead of issuing one extra list request per photo.
    await refreshMediaLibraryFromBackend();
  } finally {
    galleryBusyKeys.delete("photo-upload");
    inputEl.value = "";
  }

  if (statusEl) {
    statusEl.textContent = savedCount
      ? (savedCount === files.length
          ? MSG_DRAFT_OK
          : `${toOdiaNum(savedCount)}ଟି ଫଟୋ ସଫଳ; ${toOdiaNum(files.length - savedCount)}ଟି ବିଫଳ। ବିଫଳ ଫାଇଲ୍ ପୁଣି ବାଛି ଅପଲୋଡ୍ କରନ୍ତୁ।`)
      : (uploadedCount ? MSG_DRAFT_FAIL : "ଫଟୋ ଅପଲୋଡ୍ ବିଫଳ ହେଲା।");
  }
  if (savedCount) {
    markSectionClean("gallery");
    saveAdminDraft();
    setGalleryBannerStatus(MSG_DRAFT_OK, "success");
    notify(MSG_DRAFT_OK);
  } else if (!uploadedCount) {
    setGalleryBannerStatus("ଫଟୋ ଅପଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ଲଗ୍‌ଇନ୍ ଓ ଫାଇଲ୍ ପ୍ରକାର ଯାଞ୍ଚ କରନ୍ତୁ।", "error");
  }
  renderGalleryAdminPanel();
}

async function addMediaLibraryPhotoToGallery(mediaId, url, name) {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଫଟୋ ଯୋଡ଼ିବା");
    return;
  }
  const numericId = getNumericMediaId(mediaId);
  if (numericId === null) {
    notify("ଏହି ଫଟୋର ସଠିକ୍ ମିଡିଆ ତଥ୍ୟ ମିଳିଲା ନାହିଁ।");
    return;
  }
  const busyKey = `lib-photo:${numericId}`;
  if (galleryBusyKeys.has(busyKey)) return;
  galleryBusyKeys.add(busyKey);
  try {
    setGalleryBannerStatus("ଫଟୋ ଗ୍ୟାଲେରୀରେ ଯୋଡ଼ାଯାଉଛି...", "loading");
    renderGalleryAdminPanel();
    const saved = await createPhotoRecordFromMedia(numericId, url, derivePhotoTitleFromFile(name), name);
    if (saved) {
      saved.status = "DRAFT";
      saved.isPublished = false;
      galleryPhotos.unshift(saved);
      setGalleryBannerStatus(MSG_DRAFT_OK, "success");
      notify(MSG_DRAFT_OK);
    }
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
  }
}

async function toggleGalleryItemPublishState(item, label, options) {
  const opts = options || {};
  const api = window.PortalAPI;
  if (!hasBackendGalleryId(item) || !api) {
    if (!opts.silent) notify("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ପ୍ରଥମେ ଏହାକୁ ସେଭ୍ କରନ୍ତୁ।");
    return false;
  }
  const busyKey = `pub:${item.id}`;
  if (galleryBusyKeys.has(busyKey)) return false;
  galleryBusyKeys.add(busyKey);

  const nextPublished = item.isPublished === false;
  try {
    setGalleryBannerStatus(nextPublished ? "ସେଭ୍ ହେଉଛି..." : "ଡ୍ରାଫ୍ଟରେ ରଖାଯାଉଛି...", "loading");
    renderGalleryAdminPanel();
    const res = nextPublished
      ? await api.publishGalleryItem(item.id)
      : await api.unpublishGalleryItem(item.id);
    if (!res || !res.ok) {
      const failMsg = nextPublished ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL;
      if (res && res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      setGalleryBannerStatus(failMsg, "error");
      if (!opts.silent) notify(failMsg);
      return false;
    }
    item.status = nextPublished ? "PUBLISHED" : "DRAFT";
    item.isPublished = nextPublished;
    const okMsg = nextPublished ? MSG_SAVE_OK : MSG_DRAFT_OK;
    setGalleryBannerStatus(okMsg, "success");
    if (!opts.silent) notify(okMsg);
    return true;
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
  }
}

async function deleteGalleryBackendItem(item, label) {
  if (!hasBackendGalleryId(item)) return true;
  const api = window.PortalAPI;
  if (!api || typeof api.deleteGalleryItem !== "function") {
    notify("ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ।");
    return false;
  }
  const busyKey = `del:${item.id}`;
  if (galleryBusyKeys.has(busyKey)) return false;
  galleryBusyKeys.add(busyKey);

  try {
    setGalleryBannerStatus("ହଟାଯାଉଛି...", "loading");
    renderGalleryAdminPanel();
    const res = await api.deleteGalleryItem(item.id);
    if (!res || !res.ok) {
      handleApiFailure(res, `${label} ହଟାଇବା`);
      setGalleryBannerStatus(`${label} ହଟାଯାଇପାରିଲା ନାହିଁ।`, "error");
      return false;
    }
    setGalleryBannerStatus(`${label} ହଟାଗଲା।`, "success");
    return true;
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
  }
}

async function setGalleryPhotoPublishState(idx, shouldPublish) {
  const item = galleryPhotos[idx];
  if (!item) return false;
  const targetPub = Boolean(shouldPublish);
  if (hasBackendGalleryId(item)) {
    const isAlready = targetPub ? item.isPublished !== false : item.isPublished === false;
    if (isAlready) {
      notify(targetPub ? MSG_SAVE_OK : MSG_DRAFT_OK);
      return true;
    }
    return toggleGalleryItemPublishState(item, "ଫଟୋ");
  }
  item.isPublished = targetPub;
  item.status = targetPub ? "PUBLISHED" : "DRAFT";
  notify(targetPub ? MSG_SAVE_FAIL : MSG_DRAFT_OK);
  renderGalleryAdminPanel();
  return false;
}

async function saveAllGalleryPhotos(shouldPublish) {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ସେଭ୍");
    return;
  }
  const targetPub = Boolean(shouldPublish);
  if (!galleryPhotos.length) {
    notify(targetPub ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
    return;
  }
  let allOk = true;
  for (let i = 0; i < galleryPhotos.length; i++) {
    const item = galleryPhotos[i];
    if (!hasBackendGalleryId(item)) continue;
    const isAlready = targetPub ? item.isPublished !== false : item.isPublished === false;
    if (!isAlready) {
      const ok = await toggleGalleryItemPublishState(item, item.title || "ଫଟୋ", { silent: true });
      if (!ok) allOk = false;
    }
  }
  markSectionClean("gallery");
  saveAdminDraft();
  notify(allOk
    ? (targetPub ? MSG_SAVE_OK : MSG_DRAFT_OK)
    : (targetPub ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL));
  renderGalleryAdminPanel();
  renderHomeOverview();
}

async function toggleGalleryPhotoPublish(idx) {
  const item = galleryPhotos[idx];
  if (!item) return;
  if (hasBackendGalleryId(item)) {
    await toggleGalleryItemPublishState(item, "ଫଟୋ");
    return;
  }
  item.isPublished = !item.isPublished;
  setGalleryBannerStatus("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ପ୍ରଥମେ ଫଟୋଟି ସେଭ୍ କରନ୍ତୁ।", "info");
  renderGalleryAdminPanel();
}

async function deleteGalleryPhoto(idx) {
  const item = galleryPhotos[idx];
  if (!item) return;
  if (hasBackendGalleryId(item)) {
    const ok = await deleteGalleryBackendItem(item, "ଫଟୋ");
    if (!ok) return;
  }
  galleryPhotos.splice(idx, 1);
  notify("ଫଟୋ ହଟାଗଲା।");
  renderGalleryAdminPanel();
}

function onDailyVideoFieldChange(catKey, field, value) {
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!cat) return;
  const slot = getDailySlotModel(cat);
  slot[field] = value;
}

async function onDailyVideoUpload(catKey, inputEl) {
  const file = inputEl.files && inputEl.files[0];
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!file || !cat) return;
  notify(`${cat.label} ଭିଡିଓ ଅପଲୋଡ୍ ହେଉଛି...`);
  const up = await uploadGalleryAsset(file, "video");
  inputEl.value = "";
  if (!up) return;
  const slot = getDailySlotModel(cat);
  slot.url = safeAdminMediaUrl(up.url);
  slot.videoName = up.name || file.name;
  await refreshMediaLibraryFromBackend();
  slot.mediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "VIDEO");
  setGalleryBannerStatus(`${cat.label} ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା। ରେକର୍ଡିଂ ତାରିଖ ଦେଇ ସେଭ୍ କରନ୍ତୁ।`, "success");
  notify(`${cat.label} ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା। ରେକର୍ଡିଂ ତାରିଖ ଦେଇ ସେଭ୍ କରନ୍ତୁ।`);
  renderGalleryAdminPanel();
}

async function onDailyThumbUpload(catKey, inputEl) {
  const file = inputEl.files && inputEl.files[0];
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!file || !cat) return;
  const up = await uploadGalleryAsset(file, "image");
  inputEl.value = "";
  if (!up) return;
  const slot = getDailySlotModel(cat);
  slot.thumbnailUrl = safeAdminMediaUrl(up.url);
  await refreshMediaLibraryFromBackend();
  slot.posterMediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "PHOTO");
  slot.thumbName = up.name || file.name;
  notify(`${cat.label} ଥମ୍ବନେଲ୍ ବଦଳାଗଲା।`);
  renderGalleryAdminPanel();
}

function clearDailyThumb(catKey) {
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!cat) return;
  const slot = getDailySlotModel(cat);
  slot.thumbnailUrl = "";
  slot.posterMediaId = null;
  slot.thumbName = "";
  renderGalleryAdminPanel();
}

async function toggleDailyVideoPublish(catKey) {
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!cat) return;
  const slot = getDailySlotModel(cat);
  if (hasBackendGalleryId(slot)) {
    await toggleGalleryItemPublishState(slot, cat.label);
    return;
  }
  notify("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ପ୍ରଥମେ ଏହି ଭିଡିଓଟି ସେଭ୍ କରନ୍ତୁ।");
  setGalleryBannerStatus("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ପ୍ରଥମେ ଭିଡିଓଟି ସେଭ୍ କରନ୍ତୁ।", "info");
  renderGalleryAdminPanel();
}

async function saveDailyVideo(catKey, shouldPublish = false) {
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!cat) return;
  const slot = getDailySlotModel(cat);
  const resolvedMediaId = getNumericMediaId(slot.mediaId) ?? findMediaIdByUrl(slot.url, "VIDEO");
  if (resolvedMediaId === null) {
    notify("ପ୍ରଥମେ ଏକ ବୈଧ ଭିଡିଓ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।");
    setGalleryBannerStatus("ପ୍ରଥମେ ଏକ ବୈଧ ଭିଡିଓ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।", "error");
    renderGalleryAdminPanel();
    return;
  }
  if (!slot.eventDate) {
    notify("ଦୟାକରି ଭିଡିଓର ରେକର୍ଡିଂ ତାରିଖ ବାଛନ୍ତୁ।");
    return;
  }
  const resolvedPosterId = slot.posterMediaId
    ? getNumericMediaId(slot.posterMediaId)
    : (slot.thumbnailUrl ? findMediaIdByUrl(slot.thumbnailUrl, "PHOTO") : null);

  const contract = window.PORTAL_GALLERY_CONTRACT;
  const validation = contract && typeof contract.validateAndBuildWritePayload === "function"
    ? contract.validateAndBuildWritePayload("daily", {
      title: String(slot.title || cat.label).trim(),
      description: slot.description || "",
      mediaType: "VIDEO",
      mediaId: resolvedMediaId,
      mediaKind: "VIDEO",
      posterMediaId: resolvedPosterId,
      posterMediaKind: resolvedPosterId ? "PHOTO" : "",
      videoGroup: "DAILY",
      videoCategory: cat.key,
      eventDate: slot.eventDate,
      durationSeconds: slot.durationSeconds,
      sortOrder: slot.sortOrder ?? 0
    })
    : { ok: false, error: shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL };
  if (!validation.ok) {
    notify(validation.error);
    setGalleryBannerStatus(validation.error, "error");
    renderGalleryAdminPanel();
    return;
  }

  const busyKey = `save-daily:${cat.key}`;
  if (galleryBusyKeys.has(busyKey)) return;
  galleryBusyKeys.add(busyKey);

  try {
    const api = window.PortalAPI;
    const isUpdate = hasBackendGalleryId(slot);
    const res = isUpdate
      ? await api.updateGalleryItem(slot.id, validation.payload)
      : await api.createGalleryItem(validation.payload);
    if (!res || !res.ok) {
      const failMsg = shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL;
      if (res && res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      setGalleryBannerStatus(failMsg, "error");
      notify(failMsg);
      return;
    }
    const mapped = mapAdminGalleryEntry(res.data);
    if (mapped) {
      Object.assign(slot, mapped);
    } else if (res.data && res.data.id !== undefined) {
      slot.id = res.data.id;
    }
    slot.mediaId = resolvedMediaId;
    slot.posterMediaId = resolvedPosterId;
    // Backend create and update both set status to DRAFT
    slot.status = "DRAFT";
    slot.isPublished = false;

    if (shouldPublish && hasBackendGalleryId(slot)) {
      const pubRes = await api.publishGalleryItem(slot.id);
      if (pubRes && pubRes.ok) {
        slot.status = "PUBLISHED";
        slot.isPublished = true;
        setGalleryBannerStatus(MSG_SAVE_OK, "success");
        notify(MSG_SAVE_OK);
      } else {
        if (pubRes && pubRes.unauthenticated) handleApiFailure(pubRes, "ସେଭ୍");
        setGalleryBannerStatus(MSG_SAVE_FAIL, "error");
        notify(MSG_SAVE_FAIL);
      }
    } else {
      setGalleryBannerStatus(MSG_DRAFT_OK, "success");
      notify(MSG_DRAFT_OK);
    }
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
    renderHomeOverview();
  }
}

async function deleteDailyVideo(catKey) {
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!cat) return;
  const slot = getDailySlotModel(cat);
  if (hasBackendGalleryId(slot)) {
    const ok = await deleteGalleryBackendItem(slot, cat.label);
    if (!ok) return;
  }
  delete galleryDailyVideos[cat.key];
  notify(`${cat.label} ହଟାଗଲା।`);
  renderGalleryAdminPanel();
}

function selectMediaLibraryAsset(idx, role) {
  const m = mediaLibrary[idx];
  if (!m || typeof m !== "object") return;
  const id = getNumericMediaId(m.id ?? m.mediaId);
  const url = safeAdminMediaUrl(m.url || m.fileUrl || m.mediaUrl || m.secureUrl || m.filePath || "");
  const name = m.fileName || m.originalFilename || m.name || (url ? url.split("/").pop() : `ମିଡିଆ #${id}`);
  const kind = getMediaEntryKind(m);
  if (id === null || !url) {
    notify("ଏହି ମିଡିଆ ଫାଇଲ୍‌ର ସଠିକ୍ ତଥ୍ୟ ମିଳିଲା ନାହିଁ।");
    return;
  }
  if (role === "photo") {
    if (kind === "VIDEO") {
      notify("ଫଟୋ ପାଇଁ ଭିଡିଓ ଫାଇଲ୍ ବ୍ୟବହାର କରାଯାଇପାରିବ ନାହିଁ।");
      return;
    }
    addMediaLibraryPhotoToGallery(id, url, name);
    return;
  }
  if (role === "special-video") {
    if (kind === "PHOTO") {
      notify("ଭିଡିଓ ପାଇଁ ଫଟୋ ଫାଇଲ୍ ବ୍ୟବହାର କରାଯାଇପାରିବ ନାହିଁ।");
      return;
    }
    let targetIdx = gallerySpecialVideos.findIndex((item) => item && !hasBackendGalleryId(item) && !item.url);
    if (targetIdx < 0) {
      gallerySpecialVideos.unshift(createEmptySpecialDraft());
      targetIdx = 0;
    }
    const card = gallerySpecialVideos[targetIdx];
    card.mediaId = id;
    card.url = url;
    card.videoName = isRawFilenameLike(name) ? "" : name;
    gallerySpecialVisibleCount = Math.max(gallerySpecialVisibleCount, targetIdx + 1);
    switchGallerySubTab("videos");
    setGalleryBannerStatus("ବିଶେଷ ଭିଡିଓ ପାଇଁ ଫାଇଲ୍ ବଛାଗଲା।", "info");
    renderGalleryAdminPanel();
    return;
  }
  if (role === "special-poster") {
    if (kind === "VIDEO") {
      notify("ଥମ୍ବନେଲ୍ ପାଇଁ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
      return;
    }
    let targetIdx = gallerySpecialVideos.findIndex((item) => item && !hasBackendGalleryId(item));
    if (targetIdx < 0) {
      gallerySpecialVideos.unshift(createEmptySpecialDraft());
      targetIdx = 0;
    }
    const card = gallerySpecialVideos[targetIdx];
    card.posterMediaId = id;
    card.thumbnailUrl = url;
    card.thumbName = isRawFilenameLike(name) ? "" : name;
    gallerySpecialVisibleCount = Math.max(gallerySpecialVisibleCount, targetIdx + 1);
    switchGallerySubTab("videos");
    setGalleryBannerStatus("ଥମ୍ବନେଲ୍ ପାଇଁ ଫଟୋ ବଛାଗଲା।", "info");
    renderGalleryAdminPanel();
  }
}

async function onSpecialVideoFileUpload(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  notify("ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଉଛି...");
  const up = await uploadGalleryAsset(file, "video");
  inputEl.value = "";
  if (!up) return;
  specialDraft.url = safeAdminMediaUrl(up.url);
  await refreshMediaLibraryFromBackend();
  specialDraft.mediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "VIDEO");
  specialDraft.videoName = up.name || file.name;
  syncSpecialFormFields();
  setGalleryBannerStatus("ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା।", "success");
  notify("ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା।");
  renderGalleryAdminPanel();
}

async function onSpecialVideoThumbUpload(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const up = await uploadGalleryAsset(file, "image");
  inputEl.value = "";
  if (!up) return;
  specialDraft.thumbnailUrl = safeAdminMediaUrl(up.url);
  await refreshMediaLibraryFromBackend();
  specialDraft.posterMediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "PHOTO");
  specialDraft.thumbName = (up.name || file.name) + (specialDraft.posterMediaId ? ` (#${toOdiaNum(specialDraft.posterMediaId)})` : "");
  syncSpecialFormFields();
  notify("ଥମ୍ବନେଲ୍ ଅପଲୋଡ୍ ହେଲା।");
  renderGalleryAdminPanel();
}

function clearSpecialDraftThumb() {
  specialDraft.thumbnailUrl = "";
  specialDraft.posterMediaId = null;
  specialDraft.thumbName = "";
  syncSpecialFormFields();
}

function syncSpecialFormFields() {
  const headingEl = document.getElementById("specialFormHeading");
  const titleEl = document.getElementById("specialVideoTitle");
  const dateEl = document.getElementById("specialVideoDate");
  const fileNameEl = document.getElementById("specialVideoFileName");
  const thumbNameEl = document.getElementById("specialVideoThumbName");
  const cancelBtn = document.getElementById("specialCancelEditBtn");

  if (headingEl) headingEl.textContent = editingSpecialIndex >= 0 ? "ବିଶେଷ ଭିଡିଓ ସମ୍ପାଦନ କରନ୍ତୁ" : "ନୂଆ ବିଶେଷ ଭିଡିଓ ଯୋଡ଼ନ୍ତୁ";
  if (titleEl) titleEl.value = specialDraft.title || "";
  if (dateEl) dateEl.value = specialDraft.eventDate || "";
  if (fileNameEl) fileNameEl.textContent = specialDraft.videoName || (specialDraft.mediaId ? `ଭିଡିଓ (#${toOdiaNum(specialDraft.mediaId)})` : (specialDraft.url ? "ଭିଡିଓ ସଂଯୁକ୍ତ" : "ଭିଡିଓ ନାହିଁ"));
  if (thumbNameEl) thumbNameEl.textContent = specialDraft.thumbName || (specialDraft.posterMediaId ? `ଥମ୍ବନେଲ୍ (#${toOdiaNum(specialDraft.posterMediaId)})` : (specialDraft.thumbnailUrl ? "କଷ୍ଟମ୍ ଥମ୍ବନେଲ୍" : "ସ୍ୱୟଂଚାଳିତ"));
  if (cancelBtn) cancelBtn.style.display = editingSpecialIndex >= 0 ? "inline-flex" : "none";
}

function resetSpecialVideoForm() {
  specialDraft = createEmptySpecialDraft();
  editingSpecialIndex = -1;
  syncSpecialFormFields();
}

function editSpecialVideo(idx) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  editingSpecialIndex = idx;
  specialDraft = Object.assign(createEmptySpecialDraft(), item);
  switchGallerySubTab("special");
  syncSpecialFormFields();
}

async function saveSpecialVideo(shouldPublish = false) {
  const titleEl = document.getElementById("specialVideoTitle");
  const dateEl = document.getElementById("specialVideoDate");

  specialDraft.title = String(titleEl ? titleEl.value : "").trim();
  specialDraft.eventDate = String(dateEl ? dateEl.value : "").trim();

  if (!specialDraft.title) {
    notify("ଦୟାକରି ବିଶେଷ ଭିଡିଓର ନାମ ଲେଖନ୍ତୁ।");
    return;
  }
  if (!specialDraft.eventDate) {
    notify("ଦୟାକରି ରେକର୍ଡିଂ / ଘଟଣା ତାରିଖ ବାଛନ୍ତୁ।");
    return;
  }
  const resolvedMediaId = getNumericMediaId(specialDraft.mediaId) ?? findMediaIdByUrl(specialDraft.url, "VIDEO");
  if (resolvedMediaId === null) {
    notify("ଦୟାକରି ଏକ ବୈଧ ଭିଡିଓ ଫାଇଲ୍ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।");
    setGalleryBannerStatus("ଦୟାକରି ଏକ ବୈଧ ଭିଡିଓ ଫାଇଲ୍ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।", "error");
    renderGalleryAdminPanel();
    return;
  }
  const resolvedPosterId = specialDraft.posterMediaId
    ? getNumericMediaId(specialDraft.posterMediaId)
    : (specialDraft.thumbnailUrl ? findMediaIdByUrl(specialDraft.thumbnailUrl, "PHOTO") : null);

  const contract = window.PORTAL_GALLERY_CONTRACT;
  const validation = contract && typeof contract.validateAndBuildWritePayload === "function"
    ? contract.validateAndBuildWritePayload("special", {
      title: specialDraft.title,
      description: specialDraft.description || "",
      mediaType: "VIDEO",
      mediaId: resolvedMediaId,
      mediaKind: "VIDEO",
      posterMediaId: resolvedPosterId,
      posterMediaKind: resolvedPosterId ? "PHOTO" : "",
      videoGroup: "SPECIAL",
      videoCategory: "SPECIAL",
      eventDate: specialDraft.eventDate,
      durationSeconds: specialDraft.durationSeconds,
      sortOrder: specialDraft.sortOrder ?? 0
    })
    : { ok: false, error: shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL };
  if (!validation.ok) {
    notify(validation.error);
    setGalleryBannerStatus(validation.error, "error");
    renderGalleryAdminPanel();
    return;
  }

  const busyKey = "save-special";
  if (galleryBusyKeys.has(busyKey)) return;
  galleryBusyKeys.add(busyKey);

  try {
    const api = window.PortalAPI;
    const isUpdate = hasBackendGalleryId(specialDraft);
    const res = isUpdate
      ? await api.updateGalleryItem(specialDraft.id, validation.payload)
      : await api.createGalleryItem(validation.payload);
    if (!res || !res.ok) {
      const failMsg = shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL;
      if (res && res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      setGalleryBannerStatus(failMsg, "error");
      notify(failMsg);
      return;
    }

    const mapped = mapAdminGalleryEntry(res.data);
    const record = mapped && mapped.kind === "special"
      ? mapped
      : {
        id: res.data && res.data.id !== undefined ? res.data.id : specialDraft.id,
        category: "SPECIAL",
        videoCategory: "SPECIAL",
        videoGroup: "SPECIAL",
        title: specialDraft.title,
        description: specialDraft.description || "",
        mediaId: resolvedMediaId,
        posterMediaId: resolvedPosterId,
        eventDate: specialDraft.eventDate,
        url: specialDraft.url,
        videoName: specialDraft.videoName,
        thumbnailUrl: specialDraft.thumbnailUrl,
        thumbName: specialDraft.thumbName,
        durationSeconds: specialDraft.durationSeconds,
        sortOrder: specialDraft.sortOrder ?? 0,
        status: "DRAFT",
        isPublished: false
      };
    // Backend create and update both set status to DRAFT
    record.status = "DRAFT";
    record.isPublished = false;

    if (shouldPublish && hasBackendGalleryId(record)) {
      const pubRes = await api.publishGalleryItem(record.id);
      if (pubRes && pubRes.ok) {
        record.status = "PUBLISHED";
        record.isPublished = true;
        setGalleryBannerStatus(MSG_SAVE_OK, "success");
        notify(MSG_SAVE_OK);
      } else {
        if (pubRes && pubRes.unauthenticated) handleApiFailure(pubRes, "ସେଭ୍");
        setGalleryBannerStatus(MSG_SAVE_FAIL, "error");
        notify(MSG_SAVE_FAIL);
      }
    } else {
      setGalleryBannerStatus(MSG_DRAFT_OK, "success");
      notify(MSG_DRAFT_OK);
    }

    if (editingSpecialIndex >= 0) {
      gallerySpecialVideos[editingSpecialIndex] = record;
    } else {
      gallerySpecialVideos.unshift(record);
    }
    resetSpecialVideoForm();
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
    renderHomeOverview();
  }
}

async function saveSpecialVideoDraft() {
  return saveSpecialVideo(false);
}

async function toggleSpecialVideoPublish(idx) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  if (hasBackendGalleryId(item)) {
    await toggleGalleryItemPublishState(item, "ବିଶେଷ ଭିଡିଓ");
    return;
  }
  item.isPublished = !item.isPublished;
  setGalleryBannerStatus("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ପ୍ରଥମେ ଭିଡିଓଟି ସେଭ୍ କରନ୍ତୁ।", "info");
  renderGalleryAdminPanel();
}

async function deleteSpecialVideo(idx) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  if (hasBackendGalleryId(item)) {
    const ok = await deleteGalleryBackendItem(item, "ବିଶେଷ ଭିଡିଓ");
    if (!ok) return;
  }
  gallerySpecialVideos.splice(idx, 1);
  if (editingSpecialIndex === idx) resetSpecialVideoForm();
  notify("ବିଶେଷ ଭିଡିଓ ହଟାଗଲା।");
  renderGalleryAdminPanel();
}

function renderVideoThumbMarkup(url, manualThumbUrl) {
  const safeManual = safeAdminMediaUrl(manualThumbUrl);
  if (safeManual) return `<img src="${esc(safeManual)}" alt="ଥମ୍ବନେଲ୍">`;
  const autoThumb = autoVideoThumbFromUrl(url);
  if (autoThumb) return `<img src="${esc(autoThumb)}" alt="ଥମ୍ବନେଲ୍">`;
  const safeVid = safeAdminMediaUrl(url);
  if (safeVid) return `<video src="${esc(safeVid)}" muted playsinline preload="metadata"></video>`;
  return `<i class="fa-solid fa-clapperboard" aria-hidden="true"></i>`;
}

async function deleteMediaLibraryAsset(mediaId, fileName) {
  const id = getNumericMediaId(mediaId);
  if (id === null || !isAuthenticated) return;
  let resolvedName = fileName;
  if (!resolvedName && Array.isArray(mediaLibrary)) {
    const entry = mediaLibrary.find((m) => m && getNumericMediaId(m.id ?? m.mediaId) === id);
    if (entry) {
      const rawUrl = entry.url || entry.fileUrl || entry.mediaUrl || entry.secureUrl || entry.filePath || "";
      resolvedName = entry.fileName || entry.originalFilename || entry.name || (rawUrl ? String(rawUrl).split("/").pop() : "");
    }
  }
  if (!window.confirm(`“${resolvedName || "ମିଡିଆ ଫାଇଲ୍"}” କୁ ସ୍ଥାୟୀ ଭାବେ ଡିଲିଟ୍ କରିବେ? ବ୍ୟବହାରରେ ଥିଲେ ସର୍ଭର ଡିଲିଟ୍ ବନ୍ଦ କରିବ।`)) return;
  const api = window.PortalAPI;
  if (!api || typeof api.deleteMedia !== "function") return;
  const result = await api.deleteMedia(id);
  if (!result || !result.ok) {
    notify((result && result.error) || "ମିଡିଆ ଡିଲିଟ୍ ହୋଇପାରିଲା ନାହିଁ।");
    return;
  }
  await refreshMediaLibraryFromBackend();
  renderGalleryAdminPanel();
  notify("ମିଡିଆ ଫାଇଲ୍ ଡିଲିଟ୍ ହୋଇଛି।");
}

function toggleDailyVideoEditor(catKey) {
  activeSpecialVideoIdx = null;
  activeDailyVideoKey = activeDailyVideoKey === catKey ? null : catKey;
  renderGalleryAdminPanel();
  if (activeDailyVideoKey) {
    const panel = document.getElementById("dailyVideoEditorPanel");
    if (panel && typeof panel.scrollIntoView === "function") {
      try { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {}
    }
  }
}

function toggleSpecialVideoEditor(idx) {
  activeDailyVideoKey = null;
  activeSpecialVideoIdx = activeSpecialVideoIdx === idx ? null : idx;
  renderGalleryAdminPanel();
  if (activeSpecialVideoIdx !== null) {
    const panel = document.getElementById("specialVideoEditorPanel");
    if (panel && typeof panel.scrollIntoView === "function") {
      try { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {}
    }
  }
}

function closeVideoEditors() {
  activeDailyVideoKey = null;
  activeSpecialVideoIdx = null;
  renderGalleryAdminPanel();
}

function addNewSpecialVideoCard() {
  const newCard = createEmptySpecialDraft();
  gallerySpecialVideos.unshift(newCard);
  gallerySpecialVisibleCount = Math.max(gallerySpecialVisibleCount, 8);
  activeDailyVideoKey = null;
  activeSpecialVideoIdx = 0;
  switchGallerySubTab("videos");
  markSectionDirty("gallery");
  saveAdminDraft();
  renderGalleryAdminPanel();
  const panel = document.getElementById("specialVideoEditorPanel");
  if (panel && typeof panel.scrollIntoView === "function") {
    try { panel.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
  }
}

function onSpecialCardFieldChange(idx, field, value) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  item[field] = value;
  if (field === "title") {
    const tileName = document.getElementById(`specialTileTitle-${idx}`);
    const headingEl = document.getElementById("specialVideoEditorTitle");
    const nextTitle = String(value || "").trim() || `ବିଶେଷ ଭିଡିଓ ${toOdiaNum(idx + 1)}`;
    if (tileName) tileName.textContent = nextTitle;
    if (headingEl && activeSpecialVideoIdx === idx) headingEl.textContent = nextTitle;
  }
  markSectionDirty("gallery");
  saveAdminDraft();
}

async function onSpecialCardVideoUpload(idx, inputEl) {
  const item = gallerySpecialVideos[idx];
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!item || !file) return;
  notify("ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଉଛି...");
  const up = await uploadGalleryAsset(file, "video");
  inputEl.value = "";
  if (!up) return;
  item.url = safeAdminMediaUrl(up.url);
  await refreshMediaLibraryFromBackend();
  item.mediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "VIDEO");
  item.videoName = isRawFilenameLike(up.name || file.name) ? "" : (up.name || file.name);
  markSectionDirty("gallery");
  saveAdminDraft();
  setGalleryBannerStatus("ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା। ତାରିଖ ଦେଇ ସେଭ୍ କରନ୍ତୁ।", "success");
  notify("ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା।");
  renderGalleryAdminPanel();
}

async function onSpecialCardThumbUpload(idx, inputEl) {
  const item = gallerySpecialVideos[idx];
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!item || !file) return;
  const up = await uploadGalleryAsset(file, "image");
  inputEl.value = "";
  if (!up) return;
  item.thumbnailUrl = safeAdminMediaUrl(up.url);
  await refreshMediaLibraryFromBackend();
  item.posterMediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "PHOTO");
  item.thumbName = isRawFilenameLike(up.name || file.name) ? "" : (up.name || file.name);
  markSectionDirty("gallery");
  saveAdminDraft();
  notify("ଥମ୍ବନେଲ୍ ବଦଳାଗଲା।");
  renderGalleryAdminPanel();
}

function clearSpecialCardThumb(idx) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  item.thumbnailUrl = "";
  item.posterMediaId = null;
  item.thumbName = "";
  markSectionDirty("gallery");
  saveAdminDraft();
  renderGalleryAdminPanel();
}

async function saveSpecialVideoCard(idx, shouldPublish = false) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  const cleanTitle = String(item.title || "").trim();
  const cleanDate = String(item.eventDate || "").trim();
  if (!cleanTitle) {
    notify("ଦୟାକରି ବିଶେଷ ଭିଡିଓର ନାମ ଲେଖନ୍ତୁ।");
    return;
  }
  if (!cleanDate) {
    notify("ଦୟାକରି ରେକର୍ଡିଂ / ଘଟଣା ତାରିଖ ବାଛନ୍ତୁ।");
    return;
  }
  const resolvedMediaId = getNumericMediaId(item.mediaId) ?? findMediaIdByUrl(item.url, "VIDEO");
  if (resolvedMediaId === null) {
    notify("ପ୍ରଥମେ ଏକ ବୈଧ ଭିଡିଓ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।");
    setGalleryBannerStatus("ପ୍ରଥମେ ଏକ ବୈଧ ଭିଡିଓ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।", "error");
    renderGalleryAdminPanel();
    return;
  }
  const resolvedPosterId = item.posterMediaId
    ? getNumericMediaId(item.posterMediaId)
    : (item.thumbnailUrl ? findMediaIdByUrl(item.thumbnailUrl, "PHOTO") : null);

  const contract = window.PORTAL_GALLERY_CONTRACT;
  const validation = contract && typeof contract.validateAndBuildWritePayload === "function"
    ? contract.validateAndBuildWritePayload("special", {
      title: cleanTitle,
      description: item.description || "",
      mediaType: "VIDEO",
      mediaId: resolvedMediaId,
      mediaKind: "VIDEO",
      posterMediaId: resolvedPosterId,
      posterMediaKind: resolvedPosterId ? "PHOTO" : "",
      videoGroup: "SPECIAL",
      videoCategory: "SPECIAL",
      eventDate: cleanDate,
      durationSeconds: item.durationSeconds,
      sortOrder: item.sortOrder ?? 0
    })
    : { ok: false, error: shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL };
  if (!validation.ok) {
    notify(validation.error);
    setGalleryBannerStatus(validation.error, "error");
    renderGalleryAdminPanel();
    return;
  }

  const busyKey = `save-special-card:${idx}:${item.id || "new"}`;
  if (galleryBusyKeys.has(busyKey)) return;
  galleryBusyKeys.add(busyKey);

  try {
    const api = window.PortalAPI;
    const isUpdate = hasBackendGalleryId(item);
    const res = isUpdate
      ? await api.updateGalleryItem(item.id, validation.payload)
      : await api.createGalleryItem(validation.payload);
    if (!res || !res.ok) {
      const failMsg = shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL;
      if (res && res.unauthenticated) handleApiFailure(res, "ସେଭ୍");
      setGalleryBannerStatus(failMsg, "error");
      notify(failMsg);
      return;
    }
    const mapped = mapAdminGalleryEntry(res.data);
    if (mapped) {
      Object.assign(item, mapped);
    } else if (res.data && res.data.id !== undefined) {
      item.id = res.data.id;
    }
    item.title = cleanTitle;
    item.eventDate = cleanDate;
    item.mediaId = resolvedMediaId;
    item.posterMediaId = resolvedPosterId;
    item.status = "DRAFT";
    item.isPublished = false;

    if (shouldPublish && hasBackendGalleryId(item)) {
      const pubRes = await api.publishGalleryItem(item.id);
      if (pubRes && pubRes.ok) {
        item.status = "PUBLISHED";
        item.isPublished = true;
        setGalleryBannerStatus(MSG_SAVE_OK, "success");
        notify(MSG_SAVE_OK);
      } else {
        if (pubRes && pubRes.unauthenticated) handleApiFailure(pubRes, "ସେଭ୍");
        setGalleryBannerStatus(MSG_SAVE_FAIL, "error");
        notify(MSG_SAVE_FAIL);
      }
    } else {
      setGalleryBannerStatus(MSG_DRAFT_OK, "success");
      notify(MSG_DRAFT_OK);
    }
    markSectionClean("gallery");
    saveAdminDraft();
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
    renderHomeOverview();
  }
}

function showMoreGalleryPhotos() {
  if (galleryPhotos.length <= 12) return;
  galleryPhotosVisibleCount = galleryPhotosVisibleCount < galleryPhotos.length ? galleryPhotos.length : 12;
  renderGalleryAdminPanel();
}

function showMoreGallerySpecialVideos() {
  if (gallerySpecialVideos.length <= 8) return;
  gallerySpecialVisibleCount = gallerySpecialVisibleCount < gallerySpecialVideos.length ? gallerySpecialVideos.length : 8;
  renderGalleryAdminPanel();
}

function renderGalleryAdminPanel() {
  const noticeEl = document.getElementById("galleryBackendNotice");
  if (noticeEl) {
    noticeEl.classList.remove("is-error", "is-success", "is-loading");
    if (galleryLoadState === "loading") {
      noticeEl.hidden = false;
      noticeEl.classList.add("is-loading");
      noticeEl.textContent = "ଗ୍ୟାଲେରୀ ତଥ୍ୟ ବ୍ୟାକଏଣ୍ଡରୁ ଲୋଡ୍ ହେଉଛି...";
    } else if (galleryLoadState === "error") {
      noticeEl.hidden = false;
      noticeEl.classList.add("is-error");
      noticeEl.innerHTML = `<span>${esc(galleryLoadError || MSG_EMPTY)}</span><button type="button" class="admin-mini-btn" onclick="loadGalleryMetadataIfConfigured()">ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ</button>`;
    } else if (galleryStatusMessage) {
      noticeEl.hidden = false;
      if (galleryStatusTone === "error") noticeEl.classList.add("is-error");
      else if (galleryStatusTone === "success") noticeEl.classList.add("is-success");
      else if (galleryStatusTone === "loading") noticeEl.classList.add("is-loading");
      noticeEl.textContent = galleryStatusMessage;
    } else if (!isGalleryWriteContractReady()) {
      noticeEl.hidden = false;
      noticeEl.textContent = "ଗ୍ୟାଲେରୀ ତଥ୍ୟ ବ୍ୟବସ୍ଥା ଲୋଡ୍ ହୋଇନାହିଁ।";
    } else {
      noticeEl.hidden = true;
      noticeEl.textContent = "";
    }
  }

  const photosGrid = document.getElementById("adminGalleryPhotosGrid");
  const photosMoreWrap = document.getElementById("adminGalleryPhotosLoadMore");
  if (photosGrid) {
    if (galleryLoadState === "loading" && !galleryPhotos.length) {
      photosGrid.innerHTML = `<div class="file-label" style="max-width:none;grid-column:1/-1;">ଫଟୋ ଲୋଡ୍ ହେଉଛି...</div>`;
      if (photosMoreWrap) photosMoreWrap.hidden = true;
    } else if (!galleryPhotos.length) {
      photosGrid.innerHTML = `<div class="file-label" style="max-width:none;grid-column:1/-1;">${MSG_EMPTY}</div>`;
      if (photosMoreWrap) photosMoreWrap.hidden = true;
    } else {
      const visiblePhotos = galleryPhotos.slice(0, galleryPhotosVisibleCount);
      photosGrid.innerHTML = visiblePhotos.map((item, idx) => {
        const hasId = hasBackendGalleryId(item);
        const isPub = hasId && item.isPublished === true;
        const pubText = isPub ? "ପ୍ରକାଶିତ" : "ଡ୍ରାଫ୍ଟ";
        return `
          <div class="admin-media-card">
            <div class="admin-media-thumb-wrap">
              <img src="${esc(cloudinaryImageThumbFromUrl(item.url, 480))}" alt="ଗ୍ୟାଲେରୀ ଫଟୋ" loading="lazy" decoding="async">
            </div>
            <div class="admin-media-card-actions">
              <span class="niti-pill ${isPub ? "pill-live" : "pill-upcoming"}">${pubText}</span>
              <div class="admin-media-card-btns">
                ${isPub ? `<button type="button" class="admin-mini-btn is-unpub" onclick="setGalleryPhotoPublishState(${idx}, false)"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i><span>ଅପ୍ରକାଶ କରନ୍ତୁ</span></button>` : ""}
                <button type="button" class="admin-mini-btn btn-delete-hover" onclick="deleteGalleryPhoto(${idx})"><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
              </div>
            </div>
          </div>
        `;
      }).join("");
      if (photosMoreWrap) {
        if (galleryPhotos.length > 12) {
          const isExpanded = galleryPhotosVisibleCount >= galleryPhotos.length;
          const label = isExpanded ? "କମ୍ ଫଟୋ ଦେଖନ୍ତୁ" : "ଅଧିକ ଫଟୋ ଦେଖନ୍ତୁ";
          photosMoreWrap.hidden = false;
          photosMoreWrap.innerHTML = `<button type="button" class="show-more-btn${isExpanded ? " expanded" : ""}" onclick="showMoreGalleryPhotos()" aria-expanded="${isExpanded}" aria-label="${label}" title="${label}"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`;
        } else {
          photosMoreWrap.hidden = true;
          photosMoreWrap.innerHTML = "";
        }
      }
    }
  }

  const dailyList = document.getElementById("adminDailyVideosList");
  if (dailyList) {
    const gridHtml = `<div class="admin-video-square-grid">${GALLERY_DAILY_CATEGORIES.map((cat) => {
      const slot = getDailySlotModel(cat);
      const hasSavedId = hasBackendGalleryId(slot);
      const isPub = hasSavedId && slot.isPublished === true;
      const pubText = isPub ? "ପ୍ରକାଶିତ" : (slot.url ? "ଡ୍ରାଫ୍ଟ" : "ଖାଲି");
      const isOpen = activeDailyVideoKey === cat.key;
      return `
        <button type="button" class="admin-video-square-btn${isOpen ? " is-active" : ""}" onclick="toggleDailyVideoEditor('${cat.key}')" aria-expanded="${isOpen}">
          <span class="admin-video-square-thumb">${renderVideoThumbMarkup(slot.url, slot.thumbnailUrl)}</span>
          <span class="admin-video-square-name">${esc(cat.label)}</span>
          <span class="niti-pill ${slot.url ? (isPub ? "pill-live" : "pill-upcoming") : "pill-pending"}">${pubText}</span>
        </button>
      `;
    }).join("")}</div>`;

    let editorHtml = "";
    const activeCat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === activeDailyVideoKey);
    if (activeCat) {
      const slot = getDailySlotModel(activeCat);
      const hasSavedId = hasBackendGalleryId(slot);
      const isPub = hasSavedId && slot.isPublished === true;
      const pubText = isPub ? "ପ୍ରକାଶିତ" : (slot.url ? "ଡ୍ରାଫ୍ଟ" : "ଖାଲି");
      editorHtml = `
        <div class="admin-video-editor-panel" id="dailyVideoEditorPanel">
          <div class="admin-video-slot-head">
            <h4 class="admin-video-slot-title">${esc(activeCat.label)}</h4>
            <span class="niti-pill ${slot.url ? (isPub ? "pill-live" : "pill-upcoming") : "pill-pending"}">${pubText}</span>
          </div>
          <div class="admin-video-editor-grid">
            <div class="admin-video-slot-thumb">
              ${renderVideoThumbMarkup(slot.url, slot.thumbnailUrl)}
            </div>
            <div class="admin-video-slot-body">
              <div class="grid-2">
                <div class="field">
                  <label>ଭିଡିଓ ନାମ</label>
                  <input type="text" value="${esc(slot.title)}" oninput="onDailyVideoFieldChange('${activeCat.key}', 'title', this.value)">
                </div>
                <div class="field">
                  <label>ରେକର୍ଡିଂ / ଘଟଣା ତାରିଖ</label>
                  <input type="date" value="${esc(slot.eventDate)}" oninput="onDailyVideoFieldChange('${activeCat.key}', 'eventDate', this.value)">
                </div>
              </div>
              <div class="photo-row">
                <label class="upload-btn">
                  <i class="fa fa-upload" aria-hidden="true"></i> ଭିଡିଓ ଅପଲୋଡ୍
                  <input type="file" accept="video/*" onchange="onDailyVideoUpload('${activeCat.key}', this)">
                </label>
                <label class="upload-btn">
                  <i class="fa-regular fa-image" aria-hidden="true"></i> ଥମ୍ବନେଲ୍ ବଦଳାନ୍ତୁ
                  <input type="file" accept="image/*" onchange="onDailyThumbUpload('${activeCat.key}', this)">
                </label>
                ${slot.thumbnailUrl ? `<button type="button" class="admin-mini-btn" onclick="clearDailyThumb('${activeCat.key}')"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i><span>ସ୍ୱୟଂଚାଳିତ ଥମ୍ବନେଲ୍</span></button>` : ""}
              </div>
              <div class="editor-actions">
                <button type="button" class="action-btn soft btn-close-hover" onclick="closeVideoEditors()"><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
                ${isPub ? `<button type="button" class="action-btn btn-unpublish-red" onclick="toggleDailyVideoPublish('${activeCat.key}')"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i><span>ଅପ୍ରକାଶ କରନ୍ତୁ</span></button>` : ""}
                <button type="button" class="action-btn soft btn-delete-hover" onclick="deleteDailyVideo('${activeCat.key}')"><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
                <button type="button" class="action-btn soft" onclick="saveDailyVideo('${activeCat.key}', false)"><i class="fa-regular fa-file-lines" aria-hidden="true"></i><span>ଡ୍ରାଫ୍ଟ</span></button>
                <button type="button" class="action-btn btn-save-green" onclick="saveDailyVideo('${activeCat.key}', true)"><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>ସେଭ୍</span></button>
              </div>
            </div>
          </div>
        </div>
      `;
    }
    dailyList.innerHTML = gridHtml + editorHtml;
  }

  const specialList = document.getElementById("adminSpecialVideosList");
  const specialMoreWrap = document.getElementById("adminSpecialVideosLoadMore");
  if (specialList) {
    if (galleryLoadState === "loading" && !gallerySpecialVideos.length) {
      specialList.innerHTML = `<div class="file-label" style="max-width:none;">ବିଶେଷ ଭିଡିଓ ଲୋଡ୍ ହେଉଛି...</div>`;
      if (specialMoreWrap) specialMoreWrap.hidden = true;
    } else if (!gallerySpecialVideos.length) {
      specialList.innerHTML = `<div class="file-label" style="max-width:none;">${MSG_EMPTY}</div>`;
      if (specialMoreWrap) specialMoreWrap.hidden = true;
    } else {
      if (activeSpecialVideoIdx !== null && (activeSpecialVideoIdx < 0 || activeSpecialVideoIdx >= gallerySpecialVideos.length)) {
        activeSpecialVideoIdx = null;
      }
      const visibleSpecials = gallerySpecialVideos.slice(0, gallerySpecialVisibleCount);
      const sGridHtml = `<div class="admin-video-square-grid">${visibleSpecials.map((item, idx) => {
        const hasSavedId = hasBackendGalleryId(item);
        const isPub = hasSavedId && item.isPublished === true;
        const pubText = isPub ? "ପ୍ରକାଶିତ" : (item.url ? "ଡ୍ରାଫ୍ଟ" : "ଖାଲି");
        const headingTitle = String(item.title || "").trim() || `ବିଶେଷ ଭିଡିଓ ${toOdiaNum(idx + 1)}`;
        const isOpen = activeSpecialVideoIdx === idx;
        return `
          <button type="button" class="admin-video-square-btn${isOpen ? " is-active" : ""}" onclick="toggleSpecialVideoEditor(${idx})" aria-expanded="${isOpen}">
            <span class="admin-video-square-thumb">${renderVideoThumbMarkup(item.url, item.thumbnailUrl)}</span>
            <span class="admin-video-square-name" id="specialTileTitle-${idx}">${esc(headingTitle)}</span>
            <span class="niti-pill ${item.url ? (isPub ? "pill-live" : "pill-upcoming") : "pill-pending"}">${pubText}</span>
          </button>
        `;
      }).join("")}</div>`;

      let sEditorHtml = "";
      if (activeSpecialVideoIdx !== null && gallerySpecialVideos[activeSpecialVideoIdx]) {
        const idx = activeSpecialVideoIdx;
        const item = gallerySpecialVideos[idx];
        const hasSavedId = hasBackendGalleryId(item);
        const isPub = hasSavedId && item.isPublished === true;
        const pubText = isPub ? "ପ୍ରକାଶିତ" : (item.url ? "ଡ୍ରାଫ୍ଟ" : "ଖାଲି");
        const headingTitle = String(item.title || "").trim() || `ବିଶେଷ ଭିଡିଓ ${toOdiaNum(idx + 1)}`;
        sEditorHtml = `
          <div class="admin-video-editor-panel" id="specialVideoEditorPanel">
            <div class="admin-video-slot-head">
              <h4 class="admin-video-slot-title" id="specialVideoEditorTitle">${esc(headingTitle)}</h4>
              <span class="niti-pill ${item.url ? (isPub ? "pill-live" : "pill-upcoming") : "pill-pending"}">${pubText}</span>
            </div>
            <div class="admin-video-editor-grid">
              <div class="admin-video-slot-thumb">
                ${renderVideoThumbMarkup(item.url, item.thumbnailUrl)}
              </div>
              <div class="admin-video-slot-body">
                <div class="grid-2">
                  <div class="field">
                    <label>ଭିଡିଓ ନାମ</label>
                    <input type="text" value="${esc(item.title || "")}" placeholder="ଭିଡିଓର ଶୀର୍ଷକ ଲେଖନ୍ତୁ" oninput="onSpecialCardFieldChange(${idx}, 'title', this.value)">
                  </div>
                  <div class="field">
                    <label>ରେକର୍ଡିଂ / ଘଟଣା ତାରିଖ</label>
                    <input type="date" value="${esc(item.eventDate || "")}" oninput="onSpecialCardFieldChange(${idx}, 'eventDate', this.value)">
                  </div>
                </div>
                <div class="photo-row">
                  <label class="upload-btn">
                    <i class="fa fa-upload" aria-hidden="true"></i> ଭିଡିଓ ଅପଲୋଡ୍
                    <input type="file" accept="video/*" onchange="onSpecialCardVideoUpload(${idx}, this)">
                  </label>
                  <label class="upload-btn">
                    <i class="fa-regular fa-image" aria-hidden="true"></i> ଥମ୍ବନେଲ୍ ବଦଳାନ୍ତୁ
                    <input type="file" accept="image/*" onchange="onSpecialCardThumbUpload(${idx}, this)">
                  </label>
                  ${item.thumbnailUrl ? `<button type="button" class="admin-mini-btn" onclick="clearSpecialCardThumb(${idx})"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i><span>ସ୍ୱୟଂଚାଳିତ ଥମ୍ବନେଲ୍</span></button>` : ""}
                </div>
                <div class="editor-actions">
                  <button type="button" class="action-btn soft btn-close-hover" onclick="closeVideoEditors()"><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
                  ${isPub ? `<button type="button" class="action-btn btn-unpublish-red" onclick="toggleSpecialVideoPublish(${idx})"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i><span>ଅପ୍ରକାଶ କରନ୍ତୁ</span></button>` : ""}
                  <button type="button" class="action-btn soft btn-delete-hover" onclick="deleteSpecialVideo(${idx})"><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
                  <button type="button" class="action-btn soft" onclick="saveSpecialVideoCard(${idx}, false)"><i class="fa-regular fa-file-lines" aria-hidden="true"></i><span>ଡ୍ରାଫ୍ଟ</span></button>
                  <button type="button" class="action-btn btn-save-green" onclick="saveSpecialVideoCard(${idx}, true)"><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>ସେଭ୍</span></button>
                </div>
              </div>
            </div>
          </div>
        `;
      }
      specialList.innerHTML = sGridHtml + sEditorHtml;
      if (specialMoreWrap) {
        if (gallerySpecialVideos.length > 8) {
          const isExpanded = gallerySpecialVisibleCount >= gallerySpecialVideos.length;
          const label = isExpanded ? "କମ୍ ଭିଡିଓ ଦେଖନ୍ତୁ" : "ଅଧିକ ଭିଡିଓ ଦେଖନ୍ତୁ";
          specialMoreWrap.hidden = false;
          specialMoreWrap.innerHTML = `<button type="button" class="show-more-btn${isExpanded ? " expanded" : ""}" onclick="showMoreGallerySpecialVideos()" aria-expanded="${isExpanded}" aria-label="${label}" title="${label}"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`;
        } else {
          specialMoreWrap.hidden = true;
          specialMoreWrap.innerHTML = "";
        }
      }
    }
  }

  renderAdminMediaLibraryList();
}

function renderAdminMediaLibraryItem(m) {
  if (!m || typeof m !== "object") return "";
  const rawUrl = m.url || m.fileUrl || m.mediaUrl || m.secureUrl || m.filePath || "";
  const safeUrl = safeAdminMediaUrl(rawUrl);
  const mediaId = getNumericMediaId(m.id ?? m.mediaId);
  const kind = getMediaEntryKind(m);
  const isVid = kind === "VIDEO";
  const isAudio = kind === "AUDIO";
  const typeLabel = isAudio ? "ଅଡିଓ" : (isVid ? "ଭିଡିଓ" : "ଫଟୋ");
  const rawName = String(m.fileName || m.originalFilename || m.name || "").trim();
  const displayName = rawName && !isRawFilenameLike(rawName) ? rawName : typeLabel;
  const thumb = isVid ? (autoVideoThumbFromUrl(safeUrl) || "../../../../images/srimandir.jpg") : (isAudio ? "../../../../images/srimandir.jpg" : (cloudinaryImageThumbFromUrl(safeUrl, 360) || "../../../../images/srimandir.jpg"));
  const idTag = mediaId !== null ? ` #${toOdiaNum(mediaId)}` : "";
  const actionsHtml = mediaId !== null
    ? `<button type="button" class="admin-mini-btn btn-delete-hover" onclick="deleteMediaLibraryAsset(${mediaId})"><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>`
    : "";
  return `
    <div class="admin-lib-item">
      <img src="${esc(thumb)}" alt="" loading="lazy" decoding="async">
      <div class="admin-lib-meta">
        <span class="admin-lib-name">${esc(displayName)}</span>
        <span class="admin-lib-type">${typeLabel}${esc(idTag)}</span>
        ${actionsHtml ? `<div class="editor-actions" style="margin-top:4px;gap:4px;flex-wrap:wrap;justify-content:flex-start;">${actionsHtml}</div>` : ""}
      </div>
    </div>
  `;
}

function renderAdminMediaLibraryList() {
  const libList = document.getElementById("adminMediaLibraryList");
  const libCount = document.getElementById("adminMediaLibraryCount");
  if (libCount) libCount.textContent = `ମୋଟ ଫାଇଲ୍: ${toOdiaNum(mediaLibrary.length)}`;
  if (!libList) return;
  if (!mediaLibrary.length) {
    libList.innerHTML = `<div class="file-label" style="max-width:none;grid-column:1/-1;">${MSG_EMPTY}</div>`;
    return;
  }
  const visibleMedia = mediaLibrary.slice(0, mediaLibraryVisibleCount);
  libList.innerHTML = visibleMedia.map(renderAdminMediaLibraryItem).join("");
  renderAdminMediaLibraryLoadMore(libList, visibleMedia.length);
}

function renderAdminMediaLibraryLoadMore(libList, visibleCount) {
  const oldFooter = libList.querySelector("#adminMediaLibraryLoadMore");
  if (oldFooter) oldFooter.remove();
  if (mediaLibrary.length <= 24) return;
  const isExpanded = visibleCount >= mediaLibrary.length;
  const label = isExpanded ? "କମ୍ ଫାଇଲ୍ ଦେଖନ୍ତୁ" : "ଅଧିକ ଫାଇଲ୍ ଦେଖନ୍ତୁ";
  libList.insertAdjacentHTML("beforeend", `<div id="adminMediaLibraryLoadMore" class="show-more-wrap" style="grid-column:1/-1;"><button type="button" class="show-more-btn${isExpanded ? " expanded" : ""}" onclick="showMoreMediaLibraryAssets()" aria-expanded="${isExpanded}" aria-label="${label}" title="${label}"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button></div>`);
}

function showMoreMediaLibraryAssets() {
  if (mediaLibrary.length <= 24) return;
  mediaLibraryVisibleCount = mediaLibraryVisibleCount >= mediaLibrary.length ? 24 : mediaLibrary.length;
  renderAdminMediaLibraryList();
}

/* ==========================================================================
 * ସଙ୍ଗୀତ ପରିଚାଳନା (Admin Panel — Niti-style multi-box timeline)
 * - ଅଡିଓ / ଥମ୍ବନେଲ୍ ଅପଲୋଡ୍: ବିଦ୍ୟମାନ POST /api/media/upload
 * - ସେଭ୍ ହୋଇଥିବା ଗୀତ ତାଲିକା localStorage (sri_mandira_sangeet_v1) ରେ ସୁରକ୍ଷିତ ରହେ।
 * ========================================================================== */
function renderSangeetThumbMarkup(url, altText) {
  const safeUrl = safeAdminMediaUrl(url || "");
  if (safeUrl) {
    return `<img src="${esc(safeUrl)}" alt="${esc(altText || "ଗୀତ")}" loading="lazy" onerror="sangeetThumbFallback(this)">`;
  }
  return `<i class="fa-solid fa-music" aria-hidden="true"></i>`;
}

function sangeetThumbFallback(imgEl) {
  if (!imgEl || !imgEl.parentNode) return;
  imgEl.parentNode.innerHTML = `<i class="fa-solid fa-music" aria-hidden="true"></i>`;
}

function getSangeetSongThumbUrl(song) {
  if (!song || typeof song !== "object") return "";
  return safeAdminMediaUrl(song.coverUrl || song.thumbnailUrl || song.poster || song.imageUrl || "");
}

function toggleSangeetSongExpand(songId) {
  const nextOpen = activeSangeetSongId === songId ? null : songId;
  activeSangeetSongId = nextOpen;
  if (nextOpen !== null && Array.isArray(sangeetDraftBoxes) && sangeetDraftBoxes.length) {
    sangeetDraftBoxes.forEach((d) => { if (d) d.isOpen = false; });
    renderSangeetDraftBoxes();
  }
  renderSangeetBackendSongsList();
}

function renderSangeetBackendSongsList() {
  const listEl = document.getElementById("sangeetBackendSongsList");
  const api = window.PortalAPI;
  if (!listEl) return;
  loadSangeetAlbumsFromStorage();
  if (!sangeetBackendSongs.length) {
    listEl.innerHTML = sangeetDraftBoxes.length
      ? ""
      : `<div class="file-label" style="max-width:none;text-align:center;padding:16px;">${MSG_EMPTY}</div>`;
    return;
  }
  const draftOffset = Array.isArray(sangeetDraftBoxes) ? sangeetDraftBoxes.length : 0;
  listEl.innerHTML = sangeetBackendSongs.map(function (song, idx) {
    const rawTitle = String(song.titleOr || song.titleEn || song.title || "").trim();
    const safeTitle = isRawFilenameLike(rawTitle) ? "ଶୀର୍ଷକ ନାହିଁ" : rawTitle;
    const rawArtist = String(song.artistOr || song.artistEn || song.artist || "").trim();
    const safeArtist = rawArtist && !isRawFilenameLike(rawArtist) ? rawArtist : "କଳାକାର ଉଲ୍ଲେଖ ନାହିଁ";
    const status = String(song.status || "DRAFT").toUpperCase();
    const isPub = status === "PUBLISHED";
    const audioUrl = safeAdminMediaUrl(song.audioUrl || song.url || "");
    const thumbUrl = getSangeetSongThumbUrl(song);
    const songId = Number(song.id);
    const isOpen = activeSangeetSongId === songId;
    const serialText = `#${toOdiaNum(draftOffset + idx + 1)}`;
    const albumNames = getAlbumNamesForSongKey(getBackendSongKey(song));
    const subLine = albumNames.length ? `${safeArtist} • ${albumNames.join(", ")}` : safeArtist;
    const pillHtml = `<span class="niti-pill ${isPub ? "pill-live" : "pill-upcoming"}">${isPub ? "ପ୍ରକାଶିତ" : "ଅପ୍ରକାଶିତ"}</span>`;
    const primaryBtn = isPub
      ? `<button type="button" class="action-btn btn-unpublish-red" onclick="toggleSangeetSongPublish(${songId}, false)"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i><span>ଅପ୍ରକାଶ କରନ୍ତୁ</span></button>`
      : `<button type="button" class="action-btn btn-save-green" onclick="toggleSangeetSongPublish(${songId}, true)"><i class="fa-solid fa-check" aria-hidden="true"></i><span>ପ୍ରକାଶ କରନ୍ତୁ</span></button>`;
    const deleteBtn = api && typeof api.deleteMusicSong === "function"
      ? `<button type="button" class="action-btn soft btn-delete-hover" onclick="deleteSangeetBackendSong(${songId})"><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>`
      : "";
    return `
      <div class="sangeet-song-card is-compact has-serial${isOpen ? " is-open" : ""}">
        <button type="button" class="sangeet-song-card-toggle" onclick="toggleSangeetSongExpand(${songId})" aria-expanded="${isOpen}">
          <span class="sangeet-serial-badge" aria-label="କ୍ରମ ${esc(toOdiaNum(draftOffset + idx + 1))}">${esc(serialText)}</span>
          <span class="sangeet-song-thumb" aria-hidden="true">${renderSangeetThumbMarkup(thumbUrl, safeTitle)}</span>
          <div class="sangeet-song-meta">
            <h4 class="sangeet-song-title">${esc(safeTitle)}</h4>
            <span class="sangeet-song-artist">${esc(subLine)}</span>
          </div>
          ${pillHtml}
        </button>
        ${isOpen ? `
          <div class="sangeet-song-expand-body">
            ${audioUrl ? `<audio class="sangeet-row-audio" controls preload="none" src="${esc(audioUrl)}"></audio>` : ""}
            <div class="sangeet-song-actions">
              <button type="button" class="action-btn soft btn-close-hover" onclick="toggleSangeetSongExpand(${songId})"><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
              ${primaryBtn}
              ${deleteBtn}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
  refreshSangeetAlbumDatalist();
}

async function refreshSangeetBackendSongs() {
  const listEl = document.getElementById("sangeetBackendSongsList");
  const api = window.PortalAPI;
  if (!listEl || !api || typeof api.listAdminMusicSongs !== "function" || !isAuthenticated) return;
  if (sangeetBackendLoading) return;
  sangeetBackendLoading = true;
  let result;
  try {
    result = await api.listAdminMusicSongs();
  } finally {
    sangeetBackendLoading = false;
  }
  if (!result || !result.ok || !Array.isArray(result.data)) {
    // Keep already-loaded songs visible instead of wiping to empty on transient refresh failure
    if (sangeetBackendSongs.length) {
      renderSangeetBackendSongsList();
      return;
    }
    listEl.innerHTML = sangeetDraftBoxes.length
      ? ""
      : `<div class="file-label" style="max-width:none;text-align:center;padding:16px;">${MSG_EMPTY}</div>`;
    return;
  }
  sangeetBackendSongs = result.data;
  sangeetBackendLoaded = true;
  renderHomeOverview();
  renderSangeetBackendSongsList();
  renderSangeetAlbumsAdminList();
}

async function toggleSangeetSongPublish(songId, publish) {
  const api = window.PortalAPI;
  if (!api) return;
  const result = publish ? await api.publishMusicSong(songId) : await api.unpublishMusicSong(songId);
  if (!result || !result.ok) {
    notify((result && result.error) || (publish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL));
    return;
  }
  await refreshSangeetBackendSongs();
  notify(publish ? MSG_SAVE_OK : MSG_DRAFT_OK);
}

async function deleteSangeetBackendSong(songId) {
  const api = window.PortalAPI;
  if (!api || typeof api.deleteMusicSong !== "function") return;
  const result = await api.deleteMusicSong(songId);
  if (!result || !result.ok) {
    notify((result && result.error) || "ଗୀତ ଡିଲିଟ୍ ହୋଇପାରିଲା ନାହିଁ।");
    return;
  }
  if (activeSangeetSongId === Number(songId)) {
    activeSangeetSongId = null;
  }
  await refreshSangeetBackendSongs();
  notify("ଗୀତ ହଟାଗଲା।");
}

async function onSangeetAudioBatchUpload(inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0] ? inputEl.files[0] : null;
  const titleEl = document.getElementById("sangeetSongTitle");
  const albumEl = document.getElementById("sangeetBatchArtist");
  const thumbEl = document.getElementById("sangeetSongThumb");
  const statusEl = document.getElementById("sangeetBatchUploadStatus");
  const api = window.PortalAPI;
  if (!file) return;
  if (!isAuthenticated || !api || typeof api.createMusicSong !== "function") {
    if (statusEl) statusEl.textContent = "ପ୍ରଥମେ ପ୍ରଶାସକ ଭାବେ ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।";
    return;
  }
  if (galleryBusyKeys.has("sangeet-audio-batch")) return;
  galleryBusyKeys.add("sangeet-audio-batch");
  const customTitle = titleEl ? titleEl.value.trim() : "";
  const albumOrArtist = albumEl ? albumEl.value.trim() : "";
  const thumbFile = thumbEl && thumbEl.files && thumbEl.files[0] ? thumbEl.files[0] : null;
  let uploadedMediaId = null;
  let uploadedThumbId = null;
  let saved = false;
  try {
    if (statusEl) statusEl.textContent = "ଗୀତ ଅପଲୋଡ୍ ହେଉଛି...";
    if (!validateUploadMime(file, "audio")) throw new Error("Unsupported audio format");
    const up = await api.uploadMedia(file);
    if (!up || !up.ok) throw new Error((up && up.error) || "Audio upload failed");
    const root = up.data && typeof up.data === "object" ? (up.data.data || up.data.media || up.data.file || up.data) : {};
    const mediaId = getNumericMediaId(root.id ?? root.mediaId);
    if (mediaId === null) throw new Error("Uploaded audio media ID missing");
    uploadedMediaId = mediaId;

    if (thumbFile && validateUploadMime(thumbFile, "image")) {
      const thumbUp = await api.uploadMedia(thumbFile);
      if (thumbUp && thumbUp.ok) {
        const tRoot = thumbUp.data && typeof thumbUp.data === "object" ? (thumbUp.data.data || thumbUp.data.media || thumbUp.data.file || thumbUp.data) : {};
        const tId = getNumericMediaId(tRoot.id ?? tRoot.mediaId);
        if (tId !== null) uploadedThumbId = tId;
      }
    }

    const fallbackTitle = String(file.name || "ନୂଆ ଗୀତ").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
    const nextOrder = Array.isArray(sangeetBackendSongs) ? sangeetBackendSongs.length : 0;
    const payload = {
      titleOr: customTitle || fallbackTitle || "ନୂଆ ଗୀତ",
      artistOr: albumOrArtist || null,
      audioMediaId: mediaId,
      sortOrder: nextOrder
    };
    if (uploadedThumbId !== null) {
      payload.thumbnailMediaId = uploadedThumbId;
    }
    const create = await api.createMusicSong(payload);
    if (!create || !create.ok) throw new Error((create && create.error) || "Song record save failed");
    saved = true;
  } catch (fileError) {
    if (uploadedMediaId !== null && api && typeof api.deleteMedia === "function") {
      try {
        await api.deleteMedia(uploadedMediaId);
      } catch (cleanupError) {
        console.warn("Could not clean up unlinked Sangeet audio:", uploadedMediaId, cleanupError);
      }
    }
    if (uploadedThumbId !== null && api && typeof api.deleteMedia === "function") {
      try {
        await api.deleteMedia(uploadedThumbId);
      } catch (_) {}
    }
    console.error("Sangeet audio upload failed:", file.name, fileError);
  } finally {
    galleryBusyKeys.delete("sangeet-audio-batch");
    inputEl.value = "";
    if (thumbEl) thumbEl.value = "";
  }
  if (saved) {
    if (titleEl) titleEl.value = "";
    if (statusEl) statusEl.textContent = "ଡ୍ରାଫ୍ଟ ସେଭ୍ ହେଲା।";
    markSectionClean("sangeet");
    await refreshSangeetBackendSongs();
    notify("ଡ୍ରାଫ୍ଟ ସେଭ୍ ହେଲା।");
  } else if (statusEl) {
    statusEl.textContent = "ଗୀତ ଅପଲୋଡ୍ ବିଫଳ ହେଲା। ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ।";
  }
}

function onSangeetNoOptionChange(idx, val) {
  const song = sangeetSongs[idx];
  if (!song) return;
  if (val === "__CUSTOM_NO__") {
    song.customNoMode = true;
    renderSangeetAdminPanel();
    return;
  }
  song.customNoMode = false;
  const targetNo = Math.max(1, parseInt(val, 10) || 1);
  renumberCascade(sangeetSongs, idx, targetNo);
  if (sangeetSongs.some((s) => s && s.isSaved === true)) {
    saveSangeetSongsToStorage();
  }
  markSectionDirty("sangeet");
  saveAdminDraft();
  renderSangeetAdminPanel();
}

function onSangeetCustomNoInput(idx, val) {
  const num = parseInt(val, 10);
  if (Number.isNaN(num) || num < 1) return;
  renumberCascade(sangeetSongs, idx, num);
  if (sangeetSongs.some((s) => s && s.isSaved === true)) {
    saveSangeetSongsToStorage();
  }
  markSectionDirty("sangeet");
  saveAdminDraft();
  renderSangeetAdminPanel();
}

function onSangeetFieldChange(idx, field, val) {
  const song = sangeetSongs[idx];
  if (!song) return;
  const strVal = String(val ?? "");
  if (field === "title") {
    song.title = strVal;
    const titleEl = document.getElementById(`sangeetRowTitle-${idx}`);
    if (titleEl) titleEl.textContent = strVal.trim() || "ନୂଆ ଗୀତ";
  } else if (field === "singer") {
    song.singer = strVal;
    song.artist = strVal;
    const singerEl = document.getElementById(`sangeetRowSinger-${idx}`);
    if (singerEl) singerEl.textContent = strVal.trim() || "ଅଜ୍ଞାତ ଗାୟକ";
  }
  markSectionDirty("sangeet");
  saveAdminDraft();
}

async function onSangeetItemAudioUpload(idx, inputEl) {
  const song = sangeetSongs[idx];
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!song || !file) return;
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଅଡିଓ ଅପଲୋଡ୍");
    inputEl.value = "";
    return;
  }
  if (!validateUploadMime(file, "audio")) {
    notify("ଦୟାକରି ବୈଧ ଅଡିଓ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
    inputEl.value = "";
    return;
  }
  notify("ଅଡିଓ ଅପଲୋଡ୍ ହେଉଛି...");
  const up = await readUpload(file);
  inputEl.value = "";
  if (!up) return;
  song.audioUrl = safeAdminMediaUrl(up.url);
  song.audioName = up.name || file.name;
  markSectionDirty("sangeet");
  saveAdminDraft();
  renderSangeetAdminPanel();
  notify("ଅଡିଓ ଅପଲୋଡ୍ ସଫଳ ହେଲା।");
}

async function onSangeetItemThumbUpload(idx, inputEl) {
  const song = sangeetSongs[idx];
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!song || !file) return;
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ଥମ୍ବନେଲ୍ ଅପଲୋଡ୍");
    inputEl.value = "";
    return;
  }
  if (!validateUploadMime(file, "image")) {
    notify("ଦୟାକରି ବୈଧ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
    inputEl.value = "";
    return;
  }
  const up = await readUpload(file);
  inputEl.value = "";
  if (!up) return;
  song.coverUrl = safeAdminMediaUrl(up.url);
  song.coverName = up.name || file.name;
  markSectionDirty("sangeet");
  saveAdminDraft();
  renderSangeetAdminPanel();
  notify("ଥମ୍ବନେଲ୍ ଅପଲୋଡ୍ ହେଲା।");
}

function clearSangeetItemThumb(idx) {
  const song = sangeetSongs[idx];
  if (!song) return;
  song.coverUrl = "";
  song.coverName = "";
  markSectionDirty("sangeet");
  saveAdminDraft();
  renderSangeetAdminPanel();
}

function saveSangeetItem(ev, idx, shouldPublish, options) {
  if (ev) ev.stopPropagation();
  const opts = options || {};
  const song = sangeetSongs[idx];
  if (!song) return false;
  const title = String(song.title || "").trim();
  const singer = String(song.singer || song.artist || "").trim();
  const audioUrl = safeAdminMediaUrl(song.audioUrl || "");

  if (!title) {
    if (!opts.silent) notify("ଦୟାକରି ଗୀତର ନାମ ଲେଖନ୍ତୁ।");
    return false;
  }
  if (!audioUrl) {
    if (!opts.silent) notify("ଦୟାକରି ଏକ ଅଡିଓ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ।");
    return false;
  }

  song.id = song.id || `song-${Date.now()}-${idx}`;
  song.title = title;
  song.singer = singer;
  song.artist = singer;
  song.audioUrl = audioUrl;
  song.coverUrl = safeAdminMediaUrl(song.coverUrl || "");
  song.isPublished = typeof shouldPublish === "boolean" ? shouldPublish : (song.isPublished === true);
  song.isSaved = true;
  song.addedAt = song.addedAt || new Date().toISOString();

  // Persist ONLY saved songs so unsaved sibling boxes remain untouched in the UI
  saveSangeetSongsToStorage();
  if (!hasUnsavedSongs()) {
    markSectionClean("sangeet");
  } else {
    markSectionDirty("sangeet");
  }
  saveAdminDraft();

  if (!opts.keepOpen) {
    activeEdit = { listKey: null, index: null };
  }
  if (!opts.silent) {
    notify(song.isPublished ? MSG_SAVE_OK : MSG_DRAFT_OK);
  }
  renderSangeetAdminPanel();
  renderHomeOverview();
  return true;
}

function toggleSangeetPublish(ev, idx, nextState) {
  if (ev) ev.stopPropagation();
  const song = sangeetSongs[idx];
  if (!song) return;
  const targetPub = typeof nextState === "boolean" ? nextState : !song.isPublished;
  if (song.isSaved === true) {
    saveSangeetItem(null, idx, targetPub, { keepOpen: true });
    return;
  }
  song.isPublished = targetPub;
  markSectionDirty("sangeet");
  saveAdminDraft();
  notify(targetPub ? MSG_SAVE_OK : MSG_DRAFT_OK);
  renderSangeetAdminPanel();
  renderHomeOverview();
}

function deleteSangeetSong(ev, idx) {
  if (ev) ev.stopPropagation();
  if (!sangeetSongs[idx]) return;
  sangeetSongs.splice(idx, 1);
  renumberCascade(sangeetSongs, 0, 1);
  saveSangeetSongsToStorage();
  if (!hasUnsavedSongs()) {
    markSectionClean("sangeet");
  } else {
    markSectionDirty("sangeet");
  }
  activeEdit = { listKey: null, index: null };
  saveAdminDraft();
  renderSangeetAdminPanel();
  renderHomeOverview();
  notify("ଗୀତ ହଟାଗଲା।");
}

function revokeSangeetDraftThumb(draft) {
  if (draft && draft.thumbPreviewUrl) {
    try { URL.revokeObjectURL(draft.thumbPreviewUrl); } catch (_) {}
    draft.thumbPreviewUrl = "";
  }
}

function addNewSangeetDraftBox() {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ସଙ୍ଗୀତ ଯୋଡ଼ନ୍ତୁ");
    return;
  }
  sangeetDraftBoxes.forEach((d) => { if (d) d.isOpen = false; });
  activeSangeetSongId = null;
  const draft = {
    id: `sd-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: "",
    artist: "",
    album: "",
    audioFile: null,
    thumbFile: null,
    thumbPreviewUrl: "",
    isOpen: true,
    busy: false,
    statusText: ""
  };
  sangeetDraftBoxes.unshift(draft);
  renderSangeetDraftBoxes();
  renderSangeetBackendSongsList();
  const titleEl = document.getElementById(`sangeetDraftTitle-${draft.id}`);
  if (titleEl && typeof titleEl.focus === "function") {
    try {
      titleEl.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (_) {}
    setTimeout(() => { try { titleEl.focus(); } catch (_) {} }, 120);
  }
}

function toggleSangeetDraftExpand(draftId) {
  const target = sangeetDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  const nextOpen = !target.isOpen;
  sangeetDraftBoxes.forEach((d) => { if (d) d.isOpen = false; });
  target.isOpen = nextOpen;
  if (nextOpen) {
    activeSangeetSongId = null;
    renderSangeetBackendSongsList();
  }
  renderSangeetDraftBoxes();
}

function closeSangeetDraftBox(draftId) {
  const draft = sangeetDraftBoxes.find((d) => d && d.id === draftId);
  if (!draft) return;
  draft.isOpen = false;
  renderSangeetDraftBoxes();
}

function deleteSangeetDraftBox(draftId) {
  const draft = sangeetDraftBoxes.find((d) => d && d.id === draftId);
  if (draft) revokeSangeetDraftThumb(draft);
  sangeetDraftBoxes = sangeetDraftBoxes.filter((d) => d && d.id !== draftId);
  renderSangeetDraftBoxes();
  renderSangeetBackendSongsList();
}

function onSangeetDraftFieldChange(draftId, field, val) {
  const draft = sangeetDraftBoxes.find((d) => d && d.id === draftId);
  if (!draft) return;
  const nextVal = String(val ?? "");
  draft[field] = nextVal;
  if (field === "title") {
    const titleHead = document.getElementById(`sangeetDraftHeadTitle-${draftId}`);
    if (titleHead) titleHead.textContent = nextVal.trim() || "ନୂଆ ଗୀତ";
  } else if (field === "artist" || field === "album") {
    const artistHead = document.getElementById(`sangeetDraftHeadArtist-${draftId}`);
    const parts = [String(draft.artist || "").trim(), String(draft.album || "").trim()].filter(Boolean);
    if (artistHead) artistHead.textContent = parts.length ? parts.join(" • ") : "ଅପ୍ରକାଶିତ";
  }
}

function onSangeetDraftFileChange(draftId, field, inputEl) {
  const draft = sangeetDraftBoxes.find((d) => d && d.id === draftId);
  if (!draft) return;
  const file = inputEl && inputEl.files && inputEl.files[0] ? inputEl.files[0] : null;
  if (field === "audioFile" && file && !validateUploadMime(file, "audio")) {
    draft.audioFile = null;
    draft.statusText = "ବୈଧ ଅଡିଓ ଫାଇଲ୍ ବାଛନ୍ତୁ।";
    inputEl.value = "";
    renderSangeetDraftBoxes();
    return;
  }
  if (field === "thumbFile" && file && !validateUploadMime(file, "image")) {
    revokeSangeetDraftThumb(draft);
    draft.thumbFile = null;
    draft.statusText = "ବୈଧ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।";
    inputEl.value = "";
    renderSangeetDraftBoxes();
    return;
  }
  if (field === "thumbFile") {
    revokeSangeetDraftThumb(draft);
    if (file) {
      try { draft.thumbPreviewUrl = URL.createObjectURL(file); } catch (_) { draft.thumbPreviewUrl = ""; }
    }
  }
  draft[field] = file;
  draft.statusText = "";
  renderSangeetDraftBoxes();
}

async function submitSangeetDraftBox(draftId, shouldPublish, options) {
  const opts = options || {};
  const draft = sangeetDraftBoxes.find((d) => d && d.id === draftId);
  const api = window.PortalAPI;
  if (!draft) return false;
  if (draft.busy) return false;
  if (!isAuthenticated || !api || typeof api.createMusicSong !== "function") {
    notify("ପ୍ରଥମେ ପ୍ରଶାସକ ଭାବେ ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।");
    return false;
  }
  const cleanTitle = String(draft.title || "").trim();
  const cleanArtist = String(draft.artist || "").trim();
  if (!cleanTitle) {
    draft.statusText = "ଦୟାକରି ଗୀତର ନାମ ଲେଖନ୍ତୁ।";
    renderSangeetDraftBoxes();
    if (!opts.silent) notify("ଦୟାକରି ଗୀତର ନାମ ଲେଖନ୍ତୁ।");
    return false;
  }
  if (!draft.audioFile) {
    draft.statusText = "ଦୟାକରି ଏକ ଅଡିଓ ଫାଇଲ୍ ବାଛନ୍ତୁ।";
    renderSangeetDraftBoxes();
    if (!opts.silent) notify("ଦୟାକରି ଏକ ଅଡିଓ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
    return false;
  }

  draft.busy = true;
  draft.statusText = shouldPublish ? "ଗୀତ ଅପଲୋଡ୍ ଓ ପ୍ରକାଶ ହେଉଛି..." : "ଗୀତ ଡ୍ରାଫ୍ଟ ଭାବେ ଅପଲୋଡ୍ ହେଉଛି...";
  renderSangeetDraftBoxes();

  let uploadedMediaId = null;
  let uploadedThumbId = null;
  let createdSongKeyForAlbum = "";
  let ok = false;
  try {
    const up = await api.uploadMedia(draft.audioFile);
    if (!up || !up.ok) {
      const upErr = new Error((up && up.error) || "Audio upload failed");
      upErr.status = up && up.status ? up.status : 0;
      throw upErr;
    }
    const root = up.data && typeof up.data === "object" ? (up.data.data || up.data.media || up.data.file || up.data) : {};
    const mediaId = getNumericMediaId(root.id ?? root.mediaId);
    if (mediaId === null) throw new Error("Uploaded audio media ID missing");
    uploadedMediaId = mediaId;

    if (draft.thumbFile) {
      const thumbUp = await api.uploadMedia(draft.thumbFile);
      if (thumbUp && thumbUp.ok) {
        const tRoot = thumbUp.data && typeof thumbUp.data === "object" ? (thumbUp.data.data || thumbUp.data.media || thumbUp.data.file || thumbUp.data) : {};
        const tId = getNumericMediaId(tRoot.id ?? tRoot.mediaId);
        if (tId !== null) uploadedThumbId = tId;
      } else {
        console.warn("Sangeet thumbnail upload failed:", thumbUp && thumbUp.error);
      }
    }

    const nextOrder = Array.isArray(sangeetBackendSongs) ? sangeetBackendSongs.length : 0;
    const payload = {
      titleOr: cleanTitle,
      artistOr: cleanArtist || null,
      audioMediaId: mediaId,
      sortOrder: nextOrder
    };
    if (uploadedThumbId !== null) payload.thumbnailMediaId = uploadedThumbId;

    const created = await api.createMusicSong(payload);
    if (!created || !created.ok) {
      const createErr = new Error((created && created.error) || "Song save failed");
      createErr.status = created && created.status ? created.status : 0;
      throw createErr;
    }

    const cRoot = created.data && typeof created.data === "object" ? (created.data.data || created.data) : {};
    const newSongId = getNumericMediaId(cRoot.id ?? cRoot.songId);
    createdSongKeyForAlbum = newSongId !== null ? `id:${newSongId}` : `t:${cleanTitle.toLowerCase()}`;
    if (shouldPublish && newSongId !== null && typeof api.publishMusicSong === "function") {
      const pubRes = await api.publishMusicSong(newSongId);
      if (!pubRes || !pubRes.ok) {
        const pubErr = new Error((pubRes && pubRes.error) || "Song publish failed");
        pubErr.status = pubRes && pubRes.status ? pubRes.status : 0;
        throw pubErr;
      }
    }
    ok = true;
  } catch (err) {
    if (uploadedMediaId !== null && api && typeof api.deleteMedia === "function") {
      try { await api.deleteMedia(uploadedMediaId); } catch (_) {}
    }
    if (uploadedThumbId !== null && api && typeof api.deleteMedia === "function") {
      try { await api.deleteMedia(uploadedThumbId); } catch (_) {}
    }
    console.error("Sangeet draft submit failed:", err);
    draft.busy = false;
    const errStatus = err && err.status ? Number(err.status) : 0;
    if (errStatus === 401) {
      draft.statusText = "ଦୟାକରି ପୁନଃ ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।";
    } else if (errStatus === 413) {
      draft.statusText = "ଫାଇଲ୍ ସାଇଜ୍ ବହୁତ ବଡ଼ ଅଛି।";
    } else if (errStatus >= 500) {
      draft.statusText = "ସର୍ଭର ତ୍ରୁଟି ଯୋଗୁଁ ଗୀତ ସେଭ୍ ହୋଇପାରିଲା ନାହିଁ।";
    } else {
      draft.statusText = "ଗୀତ ସେଭ୍ ବିଫଳ ହେଲା। ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ।";
    }
    renderSangeetDraftBoxes();
    if (!opts.silent) notify(shouldPublish ? MSG_SAVE_FAIL : MSG_DRAFT_FAIL);
    return false;
  }

  if (ok) {
    const typedAlbum = String(draft.album || "").trim();
    if (typedAlbum) {
      ensureAlbumExistsAndLinkSong(typedAlbum, createdSongKeyForAlbum);
    }
    revokeSangeetDraftThumb(draft);
    sangeetDraftBoxes = sangeetDraftBoxes.filter((d) => d && d.id !== draftId);
    renderSangeetDraftBoxes();
    if (!opts.silent) {
      await refreshSangeetBackendSongs();
      notify(shouldPublish ? MSG_SAVE_OK : MSG_DRAFT_OK);
    }
  }
  return ok;
}

function renderSangeetDraftBoxes() {
  const wrap = document.getElementById("sangeetNewDraftList");
  if (!wrap) return;
  if (!sangeetDraftBoxes.length) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  wrap.hidden = false;
  wrap.innerHTML = sangeetDraftBoxes.map((draft, idx) => {
    const isOpen = draft.isOpen === true;
    const displayTitle = String(draft.title || "").trim() || "ନୂଆ ଗୀତ";
    const metaParts = [String(draft.artist || "").trim(), String(draft.album || "").trim()].filter(Boolean);
    const displayArtist = metaParts.length ? metaParts.join(" • ") : "ଅପ୍ରକାଶିତ";
    const audioName = draft.audioFile ? draft.audioFile.name : "";
    const thumbName = draft.thumbFile ? draft.thumbFile.name : "";
    const disabledAttr = draft.busy ? " disabled" : "";
    const serialText = `#${toOdiaNum(idx + 1)}`;
    return `
      <div class="sangeet-song-card is-compact has-serial${isOpen ? " is-open" : ""}">
        <button type="button" class="sangeet-song-card-toggle" onclick="toggleSangeetDraftExpand('${esc(draft.id)}')" aria-expanded="${isOpen}">
          <span class="sangeet-serial-badge" aria-label="କ୍ରମ ${esc(toOdiaNum(idx + 1))}">${esc(serialText)}</span>
          <span class="sangeet-song-thumb" aria-hidden="true">${renderSangeetThumbMarkup(draft.thumbPreviewUrl || "", displayTitle)}</span>
          <div class="sangeet-song-meta">
            <h4 class="sangeet-song-title" id="sangeetDraftHeadTitle-${esc(draft.id)}">${esc(displayTitle)}</h4>
            <span class="sangeet-song-artist" id="sangeetDraftHeadArtist-${esc(draft.id)}">${esc(displayArtist)}</span>
          </div>
          <span class="niti-pill pill-upcoming">ଅପ୍ରକାଶିତ</span>
        </button>
        ${isOpen ? `
          <div class="sangeet-song-expand-body">
            <div class="grid-2">
              <div class="field">
                <label for="sangeetDraftTitle-${esc(draft.id)}">ଗୀତର ନାମ</label>
                <input type="text" id="sangeetDraftTitle-${esc(draft.id)}" maxlength="255" placeholder="ଗୀତର ନାମ ଲେଖନ୍ତୁ" value="${esc(draft.title)}" oninput="onSangeetDraftFieldChange('${esc(draft.id)}', 'title', this.value)"${disabledAttr}>
              </div>
              <div class="field">
                <label for="sangeetDraftArtist-${esc(draft.id)}">ଗାୟକ</label>
                <input type="text" id="sangeetDraftArtist-${esc(draft.id)}" maxlength="255" placeholder="ଗାୟକଙ୍କ ନାମ ଲେଖନ୍ତୁ" value="${esc(draft.artist)}" oninput="onSangeetDraftFieldChange('${esc(draft.id)}', 'artist', this.value)"${disabledAttr}>
              </div>
            </div>
            <div class="field">
              <label for="sangeetDraftAlbum-${esc(draft.id)}">ଆଲବମ୍</label>
              <input type="text" id="sangeetDraftAlbum-${esc(draft.id)}" list="sangeetAlbumSuggestions" maxlength="120" placeholder="ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ" value="${esc(draft.album || "")}" oninput="onSangeetDraftFieldChange('${esc(draft.id)}', 'album', this.value)"${disabledAttr}>
            </div>
            <div class="photo-row">
              <label class="upload-btn">
                <i class="fa fa-upload" aria-hidden="true"></i> ଗୀତ ଅପଲୋଡ୍
                <input type="file" id="sangeetDraftAudio-${esc(draft.id)}" accept=".mp3,.wav,.ogg,.m4a,.aac,.flac,audio/*" onchange="onSangeetDraftFileChange('${esc(draft.id)}', 'audioFile', this)"${disabledAttr}>
              </label>
              <label class="upload-btn">
                <i class="fa-regular fa-image" aria-hidden="true"></i> ଥମ୍ବନେଲ୍ ଅପଲୋଡ୍
                <input type="file" id="sangeetDraftThumb-${esc(draft.id)}" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onchange="onSangeetDraftFileChange('${esc(draft.id)}', 'thumbFile', this)"${disabledAttr}>
              </label>
            </div>
            ${(audioName || thumbName) ? `<p class="file-label" style="max-width:none;margin:0;"><span id="sangeetDraftFileLabel-audioFile-${esc(draft.id)}">${esc(audioName)}</span>${audioName && thumbName ? " • " : ""}<span id="sangeetDraftFileLabel-thumbFile-${esc(draft.id)}">${esc(thumbName)}</span></p>` : ""}
            ${draft.statusText ? `<p class="file-label" style="max-width:none;margin:0;" aria-live="polite">${esc(draft.statusText)}</p>` : ""}
            <div class="editor-actions">
              <button type="button" class="action-btn soft btn-close-hover" onclick="closeSangeetDraftBox('${esc(draft.id)}')"${disabledAttr}><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
              <button type="button" class="action-btn soft btn-delete-hover" onclick="deleteSangeetDraftBox('${esc(draft.id)}')"${disabledAttr}><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
              <button type="button" class="action-btn soft" onclick="submitSangeetDraftBox('${esc(draft.id)}', false)"${disabledAttr}><i class="fa-regular fa-file-lines" aria-hidden="true"></i><span>ଡ୍ରାଫ୍ଟ</span></button>
              <button type="button" class="action-btn btn-save-green" onclick="submitSangeetDraftBox('${esc(draft.id)}', true)"${disabledAttr}><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>ସେଭ୍</span></button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
  refreshSangeetAlbumDatalist();
}

/* ==========================================================================
 * Sangeet Albums Manager (Admin)
 * - Unlimited albums with independent cover photo + song selection checklist
 * - Typing an album name on any song auto-creates/links that album here
 * ========================================================================== */
function getBackendSongKey(song) {
  if (!song || typeof song !== "object") return "";
  if (song.id !== undefined && song.id !== null) return `id:${song.id}`;
  return `t:${String(song.titleOr || song.title || "").trim().toLowerCase()}`;
}

function loadSangeetAlbumsFromStorage() {
  try {
    const raw = localStorage.getItem(SANGEET_ALBUMS_STORAGE_KEY);
    if (!raw) {
      if (!Array.isArray(sangeetAlbums)) sangeetAlbums = [];
      return sangeetAlbums;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      sangeetAlbums = parsed.filter((a) => a && typeof a === "object" && String(a.name || "").trim()).map((a) => ({
        id: String(a.id || `alb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
        name: String(a.name || "").trim(),
        coverUrl: safeAdminMediaUrl(a.coverUrl || ""),
        songKeys: Array.isArray(a.songKeys) ? Array.from(new Set(a.songKeys.map(String))) : [],
        isPublished: a.isPublished !== false
      }));
    }
  } catch (_) {
    if (!Array.isArray(sangeetAlbums)) sangeetAlbums = [];
  }
  return sangeetAlbums;
}

function saveSangeetAlbumsToStorage() {
  try {
    localStorage.setItem(SANGEET_ALBUMS_STORAGE_KEY, JSON.stringify(sangeetAlbums));
  } catch (_) {}
}

function getAlbumNamesForSongKey(songKey) {
  if (!songKey) return [];
  return sangeetAlbums
    .filter((a) => a && Array.isArray(a.songKeys) && a.songKeys.includes(songKey))
    .map((a) => a.name);
}

function renderSangeetAlbumThumbMarkup(url, altText) {
  const safeUrl = safeAdminMediaUrl(url || "");
  if (safeUrl) {
    return `<img src="${esc(safeUrl)}" alt="${esc(altText || "ଆଲବମ୍")}" loading="lazy" onerror="this.parentNode.innerHTML='<i class=\\'fa-solid fa-compact-disc\\' aria-hidden=\\'true\\'></i>'">`;
  }
  return `<i class="fa-solid fa-compact-disc" aria-hidden="true"></i>`;
}

function revokeSangeetAlbumCoverPreview(obj) {
  if (obj && obj.coverPreviewUrl && String(obj.coverPreviewUrl).startsWith("blob:")) {
    try { URL.revokeObjectURL(obj.coverPreviewUrl); } catch (_) {}
  }
  if (obj) obj.coverPreviewUrl = "";
}

function ensureAlbumExistsAndLinkSong(albumName, songKey) {
  const cleanName = String(albumName || "").trim();
  if (!cleanName) return;
  loadSangeetAlbumsFromStorage();
  let target = sangeetAlbums.find((a) => a && a.name.toLowerCase() === cleanName.toLowerCase());
  if (!target) {
    target = {
      id: `alb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: cleanName,
      coverUrl: "",
      songKeys: [],
      isPublished: true
    };
    sangeetAlbums.unshift(target);
  }
  if (songKey && !target.songKeys.includes(songKey)) {
    target.songKeys.push(songKey);
  }
  saveSangeetAlbumsToStorage();
  refreshSangeetAlbumDatalist();
  renderSangeetAlbumsAdminList();
}

function refreshSangeetAlbumDatalist() {
  const dl = document.getElementById("sangeetAlbumSuggestions");
  if (!dl) return;
  dl.innerHTML = sangeetAlbums.map((a) => `<option value="${esc(a.name)}"></option>`).join("");
}

function switchSangeetAdminTab(tabKey) {
  activeSangeetAdminTab = tabKey === "albums" ? "albums" : "songs";
  const isAlbums = activeSangeetAdminTab === "albums";
  const songsBtn = document.getElementById("sangeetTabSongs");
  const albumsBtn = document.getElementById("sangeetTabAlbums");
  const songsPane = document.getElementById("sangeetSongsPane");
  const albumsPane = document.getElementById("sangeetAlbumsPane");
  if (songsBtn) {
    songsBtn.classList.toggle("active", !isAlbums);
    songsBtn.setAttribute("aria-selected", !isAlbums ? "true" : "false");
  }
  if (albumsBtn) {
    albumsBtn.classList.toggle("active", isAlbums);
    albumsBtn.setAttribute("aria-selected", isAlbums ? "true" : "false");
  }
  if (songsPane) songsPane.hidden = isAlbums;
  if (albumsPane) albumsPane.hidden = !isAlbums;
  const topAdd = document.getElementById("topAddBtn");
  if (topAdd && currentTab === "sangeet") {
    const span = topAdd.querySelector("span");
    if (span) span.textContent = isAlbums ? "ଆଲବମ୍ ଯୋଡ଼ନ୍ତୁ" : "ସଙ୍ଗୀତ ଯୋଡ଼ନ୍ତୁ";
  }
  if (isAlbums) {
    renderSangeetAlbumDraftBoxes();
    renderSangeetAlbumsAdminList();
  }
}

function renderAlbumSongChecklistMarkup(selectedKeys, changeHandlerName, idArg) {
  if (!sangeetBackendSongs.length) {
    return `<div class="file-label" style="max-width:none;text-align:center;padding:8px;">${MSG_EMPTY}</div>`;
  }
  const set = new Set(Array.isArray(selectedKeys) ? selectedKeys : []);
  return sangeetBackendSongs.map((song, idx) => {
    const key = getBackendSongKey(song);
    const title = String(song.titleOr || song.titleEn || song.title || "").trim() || `ଗୀତ ${toOdiaNum(idx + 1)}`;
    const artist = String(song.artistOr || song.artistEn || song.artist || "").trim();
    const checked = set.has(key) ? " checked" : "";
    return `
      <label class="sangeet-album-song-check">
        <input type="checkbox" value="${esc(key)}"${checked} onchange="${changeHandlerName}('${esc(idArg)}', '${esc(key)}', this.checked)">
        <span><strong>#${esc(toOdiaNum(idx + 1))} ${esc(title)}</strong>${artist ? ` — ${esc(artist)}` : ""}</span>
      </label>
    `;
  }).join("");
}

function addNewSangeetAlbumDraftBox() {
  const newId = `alb-draft-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  sangeetAlbumDraftBoxes.unshift({
    id: newId,
    name: "",
    coverFile: null,
    coverPreviewUrl: "",
    songKeys: [],
    songsPickerOpen: false,
    isOpen: true,
    busy: false,
    statusText: ""
  });
  activeSangeetAlbumId = null;
  renderSangeetAlbumDraftBoxes();
  renderSangeetAlbumsAdminList();
  setTimeout(() => {
    const el = document.getElementById(`sangeetAlbumDraftName-${newId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus();
    }
  }, 60);
}

function toggleSangeetAlbumDraftExpand(draftId) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  target.isOpen = !target.isOpen;
  renderSangeetAlbumDraftBoxes();
}

function closeSangeetAlbumDraftBox(draftId) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  target.isOpen = false;
  renderSangeetAlbumDraftBoxes();
}

function deleteSangeetAlbumDraftBox(draftId) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (target) revokeSangeetAlbumCoverPreview(target);
  sangeetAlbumDraftBoxes = sangeetAlbumDraftBoxes.filter((d) => d && d.id !== draftId);
  renderSangeetAlbumDraftBoxes();
  renderSangeetAlbumsAdminList();
}

function onSangeetAlbumDraftNameChange(draftId, val) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  const nextVal = String(val ?? "");
  target.name = nextVal;
  const head = document.getElementById(`sangeetAlbumDraftHeadTitle-${draftId}`);
  if (head) head.textContent = nextVal.trim() || "ନୂଆ ଆଲବମ୍";
}

function onSangeetAlbumDraftCoverChange(draftId, inputEl) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  const file = inputEl && inputEl.files && inputEl.files[0] ? inputEl.files[0] : null;
  if (file && !validateUploadMime(file, "image")) {
    revokeSangeetAlbumCoverPreview(target);
    target.coverFile = null;
    target.statusText = "ବୈଧ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।";
    inputEl.value = "";
    renderSangeetAlbumDraftBoxes();
    return;
  }
  revokeSangeetAlbumCoverPreview(target);
  target.coverFile = file;
  if (file) {
    try { target.coverPreviewUrl = URL.createObjectURL(file); } catch (_) { target.coverPreviewUrl = ""; }
  }
  target.statusText = "";
  renderSangeetAlbumDraftBoxes();
}

function clearSangeetAlbumDraftCover(draftId) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  revokeSangeetAlbumCoverPreview(target);
  target.coverFile = null;
  renderSangeetAlbumDraftBoxes();
}

function toggleSangeetAlbumDraftSongsPicker(draftId) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  target.songsPickerOpen = !target.songsPickerOpen;
  renderSangeetAlbumDraftBoxes();
}

function onSangeetAlbumDraftSongToggle(draftId, songKey, checked) {
  const target = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!target) return;
  const set = new Set(Array.isArray(target.songKeys) ? target.songKeys : []);
  if (checked) set.add(songKey);
  else set.delete(songKey);
  target.songKeys = Array.from(set);
  const sub = document.getElementById(`sangeetAlbumDraftHeadMeta-${draftId}`);
  if (sub) sub.textContent = `${toOdiaNum(target.songKeys.length)} ଗୀତ`;
}

async function submitSangeetAlbumDraftBox(draftId, shouldPublish) {
  const draft = sangeetAlbumDraftBoxes.find((d) => d && d.id === draftId);
  if (!draft || draft.busy) return;
  const cleanName = String(draft.name || "").trim();
  if (!cleanName) {
    draft.statusText = "ଦୟାକରି ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ।";
    renderSangeetAlbumDraftBoxes();
    notify("ଦୟାକରି ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ।");
    return;
  }
  draft.busy = true;
  draft.statusText = shouldPublish ? "ଆଲବମ୍ ସେଭ୍ ଓ ପ୍ରକାଶ ହେଉଛି..." : "ଆଲବମ୍ ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଉଛି...";
  renderSangeetAlbumDraftBoxes();

  let finalCoverUrl = draft.coverPreviewUrl || "";
  const api = window.PortalAPI;
  if (draft.coverFile && isAuthenticated && api && typeof api.uploadMedia === "function") {
    const up = await api.uploadMedia(draft.coverFile);
    if (up && up.ok) {
      const root = up.data && typeof up.data === "object" ? (up.data.data || up.data.media || up.data.file || up.data) : {};
      finalCoverUrl = safeAdminMediaUrl(root.url || root.fileUrl || root.secureUrl || finalCoverUrl);
    }
  }
  loadSangeetAlbumsFromStorage();
  const newAlb = {
    id: `alb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: cleanName,
    coverUrl: finalCoverUrl,
    songKeys: Array.from(new Set(draft.songKeys || [])),
    isPublished: Boolean(shouldPublish)
  };
  sangeetAlbums.unshift(newAlb);
  saveSangeetAlbumsToStorage();

  if (finalCoverUrl && !finalCoverUrl.startsWith("blob:")) revokeSangeetAlbumCoverPreview(draft);
  sangeetAlbumDraftBoxes = sangeetAlbumDraftBoxes.filter((d) => d && d.id !== draftId);
  refreshSangeetAlbumDatalist();
  renderSangeetAlbumDraftBoxes();
  renderSangeetAlbumsAdminList();
  renderSangeetBackendSongsList();
  notify(shouldPublish ? MSG_SAVE_OK : MSG_DRAFT_OK);
}

function renderSangeetAlbumDraftBoxes() {
  const wrap = document.getElementById("sangeetAlbumDraftList");
  if (!wrap) return;
  if (!sangeetAlbumDraftBoxes.length) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  wrap.hidden = false;
  wrap.innerHTML = sangeetAlbumDraftBoxes.map((draft, idx) => {
    const isOpen = draft.isOpen === true;
    const displayName = String(draft.name || "").trim() || "ନୂଆ ଆଲବମ୍";
    const songCount = Array.isArray(draft.songKeys) ? draft.songKeys.length : 0;
    const coverName = draft.coverFile ? draft.coverFile.name : "";
    const disabledAttr = draft.busy ? " disabled" : "";
    const serialText = `#${toOdiaNum(idx + 1)}`;
    return `
      <div class="sangeet-song-card is-compact has-serial${isOpen ? " is-open" : ""}">
        <button type="button" class="sangeet-song-card-toggle" onclick="toggleSangeetAlbumDraftExpand('${esc(draft.id)}')" aria-expanded="${isOpen}">
          <span class="sangeet-serial-badge" aria-label="କ୍ରମ ${esc(toOdiaNum(idx + 1))}">${esc(serialText)}</span>
          <span class="sangeet-song-thumb" aria-hidden="true">${renderSangeetAlbumThumbMarkup(draft.coverPreviewUrl || "", displayName)}</span>
          <div class="sangeet-song-meta">
            <h4 class="sangeet-song-title" id="sangeetAlbumDraftHeadTitle-${esc(draft.id)}">${esc(displayName)}</h4>
            <span class="sangeet-song-artist" id="sangeetAlbumDraftHeadMeta-${esc(draft.id)}">${esc(toOdiaNum(songCount))} ଗୀତ</span>
          </div>
          <span class="niti-pill pill-upcoming">ଅପ୍ରକାଶିତ</span>
        </button>
        ${isOpen ? `
          <div class="sangeet-song-expand-body">
            <div class="field">
              <label for="sangeetAlbumDraftName-${esc(draft.id)}">ଆଲବମ୍ ନାମ</label>
              <input type="text" id="sangeetAlbumDraftName-${esc(draft.id)}" maxlength="120" placeholder="ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ" value="${esc(draft.name)}" oninput="onSangeetAlbumDraftNameChange('${esc(draft.id)}', this.value)"${disabledAttr}>
            </div>
            <div class="photo-row">
              <label class="upload-btn">
                <i class="fa-regular fa-image" aria-hidden="true"></i> କଭର୍ ଫଟୋ ଅପଲୋଡ୍
                <input type="file" id="sangeetAlbumDraftCover-${esc(draft.id)}" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onchange="onSangeetAlbumDraftCoverChange('${esc(draft.id)}', this)"${disabledAttr}>
              </label>
              ${draft.coverPreviewUrl ? `<button type="button" class="admin-mini-btn" onclick="clearSangeetAlbumDraftCover('${esc(draft.id)}')"${disabledAttr}><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ହଟାନ୍ତୁ</span></button>` : ""}
              <button type="button" class="admin-mini-btn btn-gold-hover" onclick="toggleSangeetAlbumDraftSongsPicker('${esc(draft.id)}')"${disabledAttr}><i class="fa-solid fa-list-check" aria-hidden="true"></i><span>ଗୀତ ବାଛନ୍ତୁ (${esc(toOdiaNum(songCount))})</span></button>
            </div>
            ${coverName ? `<p class="file-label" style="max-width:none;margin:0;">${esc(coverName)}</p>` : ""}
            ${draft.songsPickerOpen ? `<div class="sangeet-album-songs-checklist">${renderAlbumSongChecklistMarkup(draft.songKeys, "onSangeetAlbumDraftSongToggle", draft.id)}</div>` : ""}
            ${draft.statusText ? `<p class="file-label" style="max-width:none;margin:0;" aria-live="polite">${esc(draft.statusText)}</p>` : ""}
            <div class="editor-actions">
              <button type="button" class="action-btn soft btn-close-hover" onclick="closeSangeetAlbumDraftBox('${esc(draft.id)}')"${disabledAttr}><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
              <button type="button" class="action-btn soft btn-delete-hover" onclick="deleteSangeetAlbumDraftBox('${esc(draft.id)}')"${disabledAttr}><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
              <button type="button" class="action-btn soft" onclick="submitSangeetAlbumDraftBox('${esc(draft.id)}', false)"${disabledAttr}><i class="fa-regular fa-file-lines" aria-hidden="true"></i><span>ଡ୍ରାଫ୍ଟ</span></button>
              <button type="button" class="action-btn btn-save-green" onclick="submitSangeetAlbumDraftBox('${esc(draft.id)}', true)"${disabledAttr}><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>ସେଭ୍</span></button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
}

function getSavedAlbumEditState(alb) {
  if (!alb) return null;
  if (!sangeetAlbumEditState[alb.id]) {
    sangeetAlbumEditState[alb.id] = {
      name: alb.name || "",
      coverFile: null,
      coverPreviewUrl: alb.coverUrl || "",
      songKeys: Array.isArray(alb.songKeys) ? alb.songKeys.slice() : [],
      songsPickerOpen: false,
      busy: false,
      statusText: ""
    };
  }
  return sangeetAlbumEditState[alb.id];
}

function toggleSavedSangeetAlbumExpand(albId) {
  if (activeSangeetAlbumId === albId) {
    activeSangeetAlbumId = null;
  } else {
    activeSangeetAlbumId = albId;
    const alb = sangeetAlbums.find((a) => a && a.id === albId);
    if (alb) {
      delete sangeetAlbumEditState[albId];
      getSavedAlbumEditState(alb);
    }
  }
  renderSangeetAlbumsAdminList();
}

function closeSavedSangeetAlbum(albId) {
  if (activeSangeetAlbumId === albId) activeSangeetAlbumId = null;
  delete sangeetAlbumEditState[albId];
  renderSangeetAlbumsAdminList();
}

function onSavedSangeetAlbumNameChange(albId, val) {
  const alb = sangeetAlbums.find((a) => a && a.id === albId);
  const ed = getSavedAlbumEditState(alb);
  if (!ed) return;
  ed.name = String(val ?? "");
  const head = document.getElementById(`sangeetAlbumHeadTitle-${albId}`);
  if (head) head.textContent = ed.name.trim() || alb.name;
}

function onSavedSangeetAlbumCoverChange(albId, inputEl) {
  const alb = sangeetAlbums.find((a) => a && a.id === albId);
  const ed = getSavedAlbumEditState(alb);
  if (!ed) return;
  const file = inputEl && inputEl.files && inputEl.files[0] ? inputEl.files[0] : null;
  if (file && !validateUploadMime(file, "image")) {
    ed.statusText = "ବୈଧ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।";
    inputEl.value = "";
    renderSangeetAlbumsAdminList();
    return;
  }
  if (ed.coverPreviewUrl && ed.coverPreviewUrl.startsWith("blob:")) {
    try { URL.revokeObjectURL(ed.coverPreviewUrl); } catch (_) {}
  }
  ed.coverFile = file;
  if (file) {
    try { ed.coverPreviewUrl = URL.createObjectURL(file); } catch (_) {}
  }
  ed.statusText = "";
  renderSangeetAlbumsAdminList();
}

function clearSavedSangeetAlbumCover(albId) {
  const alb = sangeetAlbums.find((a) => a && a.id === albId);
  const ed = getSavedAlbumEditState(alb);
  if (!ed) return;
  if (ed.coverPreviewUrl && ed.coverPreviewUrl.startsWith("blob:")) {
    try { URL.revokeObjectURL(ed.coverPreviewUrl); } catch (_) {}
  }
  ed.coverFile = null;
  ed.coverPreviewUrl = "";
  renderSangeetAlbumsAdminList();
}

function toggleSavedSangeetAlbumSongsPicker(albId) {
  const alb = sangeetAlbums.find((a) => a && a.id === albId);
  const ed = getSavedAlbumEditState(alb);
  if (!ed) return;
  ed.songsPickerOpen = !ed.songsPickerOpen;
  renderSangeetAlbumsAdminList();
}

function onSavedSangeetAlbumSongToggle(albId, songKey, checked) {
  const alb = sangeetAlbums.find((a) => a && a.id === albId);
  const ed = getSavedAlbumEditState(alb);
  if (!ed) return;
  const set = new Set(Array.isArray(ed.songKeys) ? ed.songKeys : []);
  if (checked) set.add(songKey);
  else set.delete(songKey);
  ed.songKeys = Array.from(set);
  const sub = document.getElementById(`sangeetAlbumHeadMeta-${albId}`);
  if (sub) sub.textContent = `${toOdiaNum(ed.songKeys.length)} ଗୀତ`;
}

async function saveSavedSangeetAlbum(albId, shouldPublish) {
  const idx = sangeetAlbums.findIndex((a) => a && a.id === albId);
  if (idx < 0) return;
  const alb = sangeetAlbums[idx];
  const ed = getSavedAlbumEditState(alb);
  if (!ed || ed.busy) return;
  const cleanName = String(ed.name || "").trim();
  if (!cleanName) {
    ed.statusText = "ଦୟାକରି ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ।";
    renderSangeetAlbumsAdminList();
    notify("ଦୟାକରି ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ।");
    return;
  }
  ed.busy = true;
  ed.statusText = shouldPublish ? "ଆଲବମ୍ ସେଭ୍ ଓ ପ୍ରକାଶ ହେଉଛି..." : "ଆଲବମ୍ ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଉଛି...";
  renderSangeetAlbumsAdminList();

  let finalCoverUrl = ed.coverPreviewUrl || "";
  const api = window.PortalAPI;
  if (ed.coverFile && isAuthenticated && api && typeof api.uploadMedia === "function") {
    const up = await api.uploadMedia(ed.coverFile);
    if (up && up.ok) {
      const root = up.data && typeof up.data === "object" ? (up.data.data || up.data.media || up.data.file || up.data) : {};
      finalCoverUrl = safeAdminMediaUrl(root.url || root.fileUrl || root.secureUrl || finalCoverUrl);
    }
  }
  sangeetAlbums[idx] = Object.assign({}, alb, {
    name: cleanName,
    coverUrl: finalCoverUrl,
    songKeys: Array.from(new Set(ed.songKeys || [])),
    isPublished: Boolean(shouldPublish)
  });
  saveSangeetAlbumsToStorage();
  delete sangeetAlbumEditState[albId];
  activeSangeetAlbumId = null;
  refreshSangeetAlbumDatalist();
  renderSangeetAlbumsAdminList();
  renderSangeetBackendSongsList();
  notify(shouldPublish ? MSG_SAVE_OK : MSG_DRAFT_OK);
}

function deleteSavedSangeetAlbum(albId) {
  loadSangeetAlbumsFromStorage();
  sangeetAlbums = sangeetAlbums.filter((a) => a && a.id !== albId);
  saveSangeetAlbumsToStorage();
  delete sangeetAlbumEditState[albId];
  if (activeSangeetAlbumId === albId) activeSangeetAlbumId = null;
  refreshSangeetAlbumDatalist();
  renderSangeetAlbumsAdminList();
  renderSangeetBackendSongsList();
  notify("ଆଲବମ୍ ହଟାଗଲା।");
}

function renderSangeetAlbumsAdminList() {
  const listEl = document.getElementById("sangeetAlbumsList");
  if (!listEl) return;
  loadSangeetAlbumsFromStorage();
  if (!sangeetAlbums.length) {
    listEl.innerHTML = sangeetAlbumDraftBoxes.length
      ? ""
      : `<div class="file-label" style="max-width:none;text-align:center;padding:16px;">${MSG_EMPTY}</div>`;
    return;
  }
  const offset = sangeetAlbumDraftBoxes.length;
  listEl.innerHTML = sangeetAlbums.map((alb, idx) => {
    const isOpen = activeSangeetAlbumId === alb.id;
    const isPub = alb.isPublished !== false;
    const ed = isOpen ? getSavedAlbumEditState(alb) : null;
    const displayName = ed ? (String(ed.name || "").trim() || alb.name) : alb.name;
    const activeKeys = ed ? ed.songKeys : (Array.isArray(alb.songKeys) ? alb.songKeys : []);
    const songCount = activeKeys.length;
    const thumbUrl = ed ? ed.coverPreviewUrl : alb.coverUrl;
    const coverName = ed && ed.coverFile ? ed.coverFile.name : "";
    const disabledAttr = ed && ed.busy ? " disabled" : "";
    const serialText = `#${toOdiaNum(offset + idx + 1)}`;
    return `
      <div class="sangeet-song-card is-compact has-serial${isOpen ? " is-open" : ""}">
        <button type="button" class="sangeet-song-card-toggle" onclick="toggleSavedSangeetAlbumExpand('${esc(alb.id)}')" aria-expanded="${isOpen}">
          <span class="sangeet-serial-badge" aria-label="କ୍ରମ ${esc(toOdiaNum(offset + idx + 1))}">${esc(serialText)}</span>
          <span class="sangeet-song-thumb" aria-hidden="true">${renderSangeetAlbumThumbMarkup(thumbUrl, displayName)}</span>
          <div class="sangeet-song-meta">
            <h4 class="sangeet-song-title" id="sangeetAlbumHeadTitle-${esc(alb.id)}">${esc(displayName)}</h4>
            <span class="sangeet-song-artist" id="sangeetAlbumHeadMeta-${esc(alb.id)}">${esc(toOdiaNum(songCount))} ଗୀତ</span>
          </div>
          <span class="niti-pill ${isPub ? "pill-live" : "pill-upcoming"}">${isPub ? "ପ୍ରକାଶିତ" : "ଅପ୍ରକାଶିତ"}</span>
        </button>
        ${isOpen && ed ? `
          <div class="sangeet-song-expand-body">
            <div class="field">
              <label for="sangeetAlbumName-${esc(alb.id)}">ଆଲବମ୍ ନାମ</label>
              <input type="text" id="sangeetAlbumName-${esc(alb.id)}" maxlength="120" placeholder="ଆଲବମ୍ ନାମ ଲେଖନ୍ତୁ" value="${esc(ed.name)}" oninput="onSavedSangeetAlbumNameChange('${esc(alb.id)}', this.value)"${disabledAttr}>
            </div>
            <div class="photo-row">
              <label class="upload-btn">
                <i class="fa-regular fa-image" aria-hidden="true"></i> କଭର୍ ଫଟୋ ଅପଲୋଡ୍
                <input type="file" id="sangeetAlbumCover-${esc(alb.id)}" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onchange="onSavedSangeetAlbumCoverChange('${esc(alb.id)}', this)"${disabledAttr}>
              </label>
              ${ed.coverPreviewUrl ? `<button type="button" class="admin-mini-btn" onclick="clearSavedSangeetAlbumCover('${esc(alb.id)}')"${disabledAttr}><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ହଟାନ୍ତୁ</span></button>` : ""}
              <button type="button" class="admin-mini-btn btn-gold-hover" onclick="toggleSavedSangeetAlbumSongsPicker('${esc(alb.id)}')"${disabledAttr}><i class="fa-solid fa-list-check" aria-hidden="true"></i><span>ଗୀତ ବାଛନ୍ତୁ (${esc(toOdiaNum(songCount))})</span></button>
            </div>
            ${coverName ? `<p class="file-label" style="max-width:none;margin:0;">${esc(coverName)}</p>` : ""}
            ${ed.songsPickerOpen ? `<div class="sangeet-album-songs-checklist">${renderAlbumSongChecklistMarkup(ed.songKeys, "onSavedSangeetAlbumSongToggle", alb.id)}</div>` : ""}
            ${ed.statusText ? `<p class="file-label" style="max-width:none;margin:0;" aria-live="polite">${esc(ed.statusText)}</p>` : ""}
            <div class="editor-actions">
              <button type="button" class="action-btn soft btn-close-hover" onclick="closeSavedSangeetAlbum('${esc(alb.id)}')"${disabledAttr}><i class="fa-solid fa-xmark btn-close-spin-icon" aria-hidden="true"></i><span>ବନ୍ଦ</span></button>
              <button type="button" class="action-btn soft btn-delete-hover" onclick="deleteSavedSangeetAlbum('${esc(alb.id)}')"${disabledAttr}><i class="fa-regular fa-trash-can" aria-hidden="true"></i><span>ଡିଲିଟ୍</span></button>
              <button type="button" class="action-btn soft" onclick="saveSavedSangeetAlbum('${esc(alb.id)}', false)"${disabledAttr}><i class="fa-regular fa-file-lines" aria-hidden="true"></i><span>ଡ୍ରାଫ୍ଟ</span></button>
              <button type="button" class="action-btn btn-save-green" onclick="saveSavedSangeetAlbum('${esc(alb.id)}', true)"${disabledAttr}><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>ସେଭ୍</span></button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
}

function renderSangeetAdminPanel() {
  loadSangeetAlbumsFromStorage();
  renderSangeetDraftBoxes();
  renderSangeetBackendSongsList();
  renderSangeetAlbumDraftBoxes();
  renderSangeetAlbumsAdminList();
  if (isAuthenticated && currentTab === "sangeet" && !sangeetBackendLoaded) {
    refreshSangeetBackendSongs();
  }
}

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeAddModal();
    closeLangModal();
  }
});

async function bootAdmin() {
  const declaredPage = getDeclaredAdminPage();
  if (declaredPage) currentTab = declaredPage;
  const isSubSectionPage = Boolean(declaredPage && declaredPage !== "home");
  renderAll();
  if (!isSubSectionPage) {
    setAuthUi(false, "ପ୍ରଶାସନିକ ପରିଚାଳନା ପାଇଁ ଦୟାକରି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।", "info");
  }
  const api = window.PortalAPI;
  if (!api) {
    if (isSubSectionPage) {
      notify("ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ।");
      return;
    }
    setAuthUi(false, "API କ୍ଲାଏଣ୍ଟ ଲୋଡ୍ ହୋଇନାହିଁ।", "error");
    return;
  }
  const session = await api.checkAdminSession();
  if (session.authenticated && session.authorized) {
    markAdminSessionActive();
    setAuthUi(true, "");
    await loadAllFromBackend(session.noticesRes);
    return;
  }
  if (isSubSectionPage) {
    if (session.unauthenticated) {
      clearAdminSessionActive();
      window.location.replace("admin.html");
      return;
    }
    if (session.authenticated && !session.authorized) {
      window.location.replace("admin.html");
      return;
    }
    // Transient network/timeout error — don't falsely treat as logged out
    setAuthUi(true, "");
    notify("ସର୍ଭର ସହିତ ସଂଯୋଗ ବିଳମ୍ବ ହେଉଛି। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।");
    return;
  }
  if (session.authenticated && !session.authorized) {
    setAuthUi(false, "ଏହି ଖାତାରେ ADMIN ଅଧିକାର ନାହିଁ।", "error");
    return;
  }
  if (session.unauthenticated) {
    const hadSession = hadAdminSessionActive();
    clearAdminSessionActive();
    setAuthUi(
      false,
      hadSession ? "ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।" : "ପ୍ରଶାସନିକ ପରିଚାଳନା ପାଇଁ ଦୟାକରି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।",
      hadSession ? "error" : "info"
    );
    return;
  }
  setAuthUi(
    false,
    "ସର୍ଭର ସହ ସଂଯୋଗ ବିଳମ୍ବ ହେଉଛି। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
    "info"
  );
}

document.addEventListener("DOMContentLoaded", function () {
  sangeetSongs = loadSangeetSongs();
  applyPreBootDraft();

  // Auto-save working drafts on any edit inside any admin section panel
  ["niti", "mahaprasada", "darshana", "notice", "hundi", "sangeet", "gallery"].forEach((sectionKey) => {
    const panelEl = document.getElementById("panel-" + sectionKey);
    if (!panelEl || typeof panelEl.addEventListener !== "function") return;
    const onPanelEdit = () => {
      if (!isAuthenticated) return;
      markSectionDirty(sectionKey);
      saveAdminDraft();
    };
    panelEl.addEventListener("input", onPanelEdit, true);
    panelEl.addEventListener("change", onPanelEdit, true);
  });

  // Always flush drafts on tab close, refresh, or switching away
  if (typeof window.addEventListener === "function") {
    window.addEventListener("beforeunload", saveAdminDraft);
    window.addEventListener("pagehide", saveAdminDraft);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") saveAdminDraft();
  });

  const loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      handleAdminLogin();
    });
  }
  bootAdmin();
});
