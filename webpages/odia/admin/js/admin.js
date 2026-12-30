const PORTAL_CACHE_KEY = "sri_mandira_portal_data_v1";
let isAuthenticated = false;
let backendSynced = false;
let isBackendLoading = false;
let noticesList = [];
let hundiRecords = [];
let mahaprasadaInfoRecords = [];
let mediaLibrary = [];
let availableLanguages = [];

const ODIA_DIGITS = ["୦","୧","୨","୩","୪","୫","୬","୭","୮","୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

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
    subheading: "ଫଟୋ, ଦୈନିକ ଭିଡିଓ ଏବଂ ବିଶେଷ ଭିଡିଓର ପରିଚାଳନା ।"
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
let galleryDailyVideos = {};
let gallerySpecialVideos = [];
let galleryLoadState = "idle";
let galleryLoadError = "";
let galleryStatusMessage = "";
let galleryStatusTone = "info";
const galleryBusyKeys = new Set();
let specialDraft = createEmptySpecialDraft();
let editingSpecialIndex = -1;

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

const STATUSES = ["ସମ୍ପୂର୍ଣ୍ଣ", "ଚାଲୁଅଛି", "ଆଗାମୀ", "ଅପେକ୍ଷାରତ"];
const HOURS = ["01","02","03","04","05","06","07","08","09","10","11","12"];
const MINUTES = ["00","05","10","15","20","25","30","35","40","45","50","55"];

const NITI_CATALOG = [
  { title: "ଦ୍ୱାରଫିଟା", startH: "04", startM: "30", startP: "AM", endH: "05", endM: "30", endP: "AM", info: "ଶ୍ରୀମନ୍ଦିରର ମୁଖ୍ୟ ଦ୍ୱାର ଖୋଲାଯାଏ। ପୁଜାରୀମାନେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କ ଦର୍ଶନ ପାଇଁ ଦ୍ୱାର ଖୋଲନ୍ତି।" },
  { title: "ମଙ୍ଗଳ ଆଳତି", startH: "05", startM: "30", startP: "AM", endH: "06", endM: "00", endP: "AM", info: "ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କ ମଙ୍ଗଳ ଆଳତି କରାଯାଏ।" },
  { title: "ମଇଲମ", startH: "06", startM: "00", startP: "AM", endH: "06", endM: "30", endP: "AM", info: "ମଙ୍ଗଳ ଆଳତି ପରେ ଭଗବାନଙ୍କର ଶୃଙ୍ଗାର ଓ ବେଶ ପ୍ରସ୍ତୁତି ହୁଏ।" },
  { title: "ଅବକାଶ", startH: "06", startM: "30", startP: "AM", endH: "07", endM: "00", endP: "AM", info: "ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ସ୍ନାନ ଓ ଦିନଚର୍ଯ୍ୟା ସେବା ସମ୍ପନ୍ନ ହୁଏ।" },
  { title: "ବେଶ ଲାଗି", startH: "07", startM: "15", startP: "AM", endH: "07", endM: "30", endP: "AM", info: "ଭଗବାନଙ୍କୁ ବସ୍ତ୍ର, ଫୁଲମାଳା ଓ ଅଳଙ୍କାର ଲାଗି କରାଯାଏ।" },
  { title: "ରୋଷ ହୋମ", startH: "07", startM: "30", startP: "AM", endH: "07", endM: "40", endP: "AM", info: "ମନ୍ଦିର ରୋଷଶାଳାରେ ପବିତ୍ର ହୋମ ନୀତି ହୁଏ।" },
  { title: "ସୂର୍ଯ୍ୟ ପୂଜା", startH: "07", startM: "40", startP: "AM", endH: "07", endM: "50", endP: "AM", info: "ସୂର୍ଯ୍ୟଦେବଙ୍କ ପୂଜା କରାଯାଏ।" },
  { title: "ଦ୍ୱାରପାଳ ପୂଜା", startH: "07", startM: "50", startP: "AM", endH: "08", endM: "00", endP: "AM", info: "ଦ୍ୱାରପାଳମାନଙ୍କ ପୂଜା ସମ୍ପନ୍ନ ହୁଏ।" },
  { title: "ଗୋପାଳ ବଲ୍ଲଭ", startH: "08", startM: "00", startP: "AM", endH: "09", endM: "00", endP: "AM", info: "ପ୍ରଭାତକାଳୀନ ଭୋଗ ଅର୍ପଣ କରାଯାଏ।" },
  { title: "ସକାଳ ଧୂପ", startH: "09", startM: "00", startP: "AM", endH: "10", endM: "00", endP: "AM", info: "ଦିନର ମୁଖ୍ୟ ସକାଳ ଭୋଗ ସେବା।" },
  { title: "ଭୋଗ ମଣ୍ଡପ", startH: "11", startM: "00", startP: "AM", endH: "12", endM: "00", endP: "PM", info: "ଭୋଗମଣ୍ଡପରେ ଭୋଗ ଅର୍ପଣ ହୁଏ।" },
  { title: "ମଧ୍ୟାହ୍ନ ଧୂପ", startH: "12", startM: "00", startP: "PM", endH: "06", endM: "00", endP: "PM", info: "ମଧ୍ୟାହ୍ନ ଭୋଗ ସେବା ଅନୁଷ୍ଠିତ ହୁଏ।" },
  { title: "ସନ୍ଧ୍ୟା ଆଳତି", startH: "06", startM: "00", startP: "PM", endH: "06", endM: "30", endP: "PM", info: "ସନ୍ଧ୍ୟା ଆଳତି କରାଯାଏ।" },
  { title: "ସନ୍ଧ୍ୟା ଧୂପ", startH: "06", startM: "30", startP: "PM", endH: "08", endM: "00", endP: "PM", info: "ସନ୍ଧ୍ୟା ଭୋଗ ଅର୍ପଣ କରାଯାଏ।" },
  { title: "ମଇଲମ ଓ ଚନ୍ଦନ ଲାଗି", startH: "08", startM: "00", startP: "PM", endH: "09", endM: "00", endP: "PM", info: "ଚନ୍ଦନ ଲେପ ଲାଗି ହୁଏ।" },
  { title: "ବଡ଼ ସିଂହାର ବେଶ", startH: "09", startM: "00", startP: "PM", endH: "10", endM: "30", endP: "PM", info: "ବଡ଼ ସିଂହାର ବେଶ ଓ ଶୃଙ୍ଗାର ହୁଏ।" },
  { title: "ବଡ଼ ସିଂହାର ଧୂପ", startH: "10", startM: "30", startP: "PM", endH: "11", endM: "00", endP: "PM", info: "ରାତ୍ରି ଭୋଗ ସେବା।" },
  { title: "ଖଟସେଜ ଲାଗି ଓ ପହୁଡ଼", startH: "11", startM: "00", startP: "PM", endH: "11", endM: "30", endP: "PM", info: "ଖଟସେଜ ଲାଗି ଓ ପହୁଡ଼ ନୀତି।" }
];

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
  let no = Math.max(1, Number(startNo) || 1);
  for (let i = 0; i < list.length; i++) {
    list[i].no = i < fromIdx ? (i + 1) : (no++);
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
    cash: 0,
    gold: { grams: 0, mg: 0 },
    silver: { grams: 0, mg: 0 },
    updatedAt: ""
  }
};

function applyAutoStatuses(list, changedIdx, chosenStatus) {
  const n = list.length;
  if (changedIdx < 0 || changedIdx >= n) return;
  if (chosenStatus === "ଚାଲୁଅଛି") {
    for (let i = 0; i < changedIdx; i++) list[i].status = "ସମ୍ପୂର୍ଣ୍ଣ";
    list[changedIdx].status = "ଚାଲୁଅଛି";
    if (changedIdx + 1 < n) {
      list[changedIdx + 1].status = "ଆଗାମୀ";
      for (let i = changedIdx + 2; i < n; i++) list[i].status = "ଅପେକ୍ଷାରତ";
    }
  } else if (chosenStatus === "ଆଗାମୀ") {
    if (changedIdx === 0) {
      list[0].status = "ଆଗାମୀ";
      for (let i = 1; i < n; i++) list[i].status = "ଅପେକ୍ଷାରତ";
    } else {
      for (let i = 0; i < changedIdx - 1; i++) list[i].status = "ସମ୍ପୂର୍ଣ୍ଣ";
      list[changedIdx - 1].status = "ଚାଲୁଅଛି";
      list[changedIdx].status = "ଆଗାମୀ";
      for (let i = changedIdx + 1; i < n; i++) list[i].status = "ଅପେକ୍ଷାରତ";
    }
  } else if (chosenStatus === "ସମ୍ପୂର୍ଣ୍ଣ") {
    for (let i = 0; i <= changedIdx; i++) list[i].status = "ସମ୍ପୂର୍ଣ୍ଣ";
    if (changedIdx + 1 < n) {
      list[changedIdx + 1].status = "ଚାଲୁଅଛି";
      if (changedIdx + 2 < n) {
        list[changedIdx + 2].status = "ଆଗାମୀ";
        for (let i = changedIdx + 3; i < n; i++) list[i].status = "ଅପେକ୍ଷାରତ";
      }
    }
  } else {
    for (let i = changedIdx; i < n; i++) list[i].status = "ଅପେକ୍ଷାରତ";
  }
}

function loadState() {
  return cloneValue(DEFAULT_STATE);
}

let state = loadState();
let currentTab = "home";
let activeEdit = { listKey: null, index: null };
let modalListKey = "niti";
let modalChosenPos = 1;
let draftLang = state.language || "or";
let toastTimer = null;

// Intentionally does NOT silently save backend data to localStorage
function persist() {}

function notify(msg) {
  const el = document.getElementById("toast");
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
  }

  if (msgEl) {
    const text = message || "";
    msgEl.textContent = text;
    msgEl.setAttribute("data-tone", text ? (tone || inferAuthTone(text)) : "");
  }
  if (authGate) authGate.classList.toggle("active", !isAuthenticated);
  if (logoutBtn) logoutBtn.style.display = isAuthenticated ? "inline-flex" : "none";
  if (!isAuthenticated && topAddBtn) topAddBtn.style.display = "none";
  if (saveWrap) saveWrap.style.display = (isAuthenticated && currentTab !== "gallery") ? "" : "none";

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
    setAuthUi(false, "ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।", "error");
    notify("ଲଗ୍‌ଇନ୍ ଆବଶ୍ୟକ (401)");
    return true;
  }
  if (res && res.forbidden) {
    notify(`${contextLabel}: ଅନୁମତି ନାହିଁ / CSRF ତ୍ରୁଟି (403)`);
    return true;
  }
  const errText = (res && res.error) ? res.error : "Backend error";
  const code = (res && res.status) ? ` (${res.status})` : "";
  notify(`${contextLabel} ବିଫଳ${code}: ${errText}`);
  return true;
}

async function handleAdminLogin() {
  const api = window.PortalAPI;
  if (!api) {
    setAuthUi(false, "API କ୍ଲାଏଣ୍ଟ ଲୋଡ୍ ହୋଇନାହିଁ।", "error");
    notify("API କ୍ଲାଏଣ୍ଟ ଲୋଡ୍ ହୋଇନାହିଁ");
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
  setAuthUi(true, "");
  await loadAllFromBackend();
  notify("ଲଗ୍‌ଇନ୍ ସଫଳ ହେଲା");
}

async function handleAdminLogout() {
  const api = window.PortalAPI;
  if (api) await api.logout();
  state = cloneValue(DEFAULT_STATE);
  noticesList = [];
  hundiRecords = [];
  mahaprasadaInfoRecords = [];
  mediaLibrary = [];
  galleryPhotos = [];
  galleryDailyVideos = {};
  gallerySpecialVideos = [];
  galleryLoadState = "idle";
  galleryLoadError = "";
  galleryStatusMessage = "";
  galleryStatusTone = "info";
  galleryBusyKeys.clear();
  specialDraft = createEmptySpecialDraft();
  editingSpecialIndex = -1;
  backendSynced = false;
  resetPasswordVisibility();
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
  if (odiaStatus === "ଆଗାମୀ") return "UPCOMING";
  if (odiaStatus === "ସମ୍ପୂର୍ଣ୍ଣ") return "COMPLETED";
  return "PENDING";
}

function buildTimelinePayload(listKey, row) {
  const startTime = fmtTime(row.startH, row.startM, row.startP).replace(/--:--\s*/g, "").trim();
  const endTime = fmtTime(row.endH, row.endM, row.endP).replace(/--:--\s*/g, "").trim();
  return {
    title: (row.isCustom ? row.customTitle : row.title) || "",
    description: row.info || "",
    content: row.info || "",
    status: mapBackendStatusToApi(row.status),
    startTime: row.startTime || startTime,
    endTime: row.endTime || endTime,
    imageUrl: row.photo || "",
    displayOrder: Number(row.no) || 1,
    languageCode: state.language || "or",
    isPublished: row.isPublished !== false,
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
  const mapped = api && (prefix === "n" ? api.mapNitiItemFromApi(item, idx) : api.mapMahaprasadaItemFromApi(item, idx));
  const startParts = parseAdminTimeParts((mapped && mapped.startTime) || item.startTime, "05", "00", "AM");
  const endParts = parseAdminTimeParts((mapped && mapped.endTime) || item.endTime, "06", "00", "AM");
  return {
    id: item.id !== undefined && item.id !== null ? item.id : `${prefix}-${idx + 1}`,
    backendId: item.id !== undefined && item.id !== null ? item.id : null,
    no: (mapped && mapped.no) || (idx + 1),
    customNoMode: false,
    title: (mapped && mapped.title) || item.title || "",
    customTitle: "",
    isCustom: false,
    status: (mapped && mapped.status) || "ଅପେକ୍ଷାରତ",
    startH: startParts.hour,
    startM: startParts.minute,
    startP: startParts.period,
    endH: endParts.hour,
    endM: endParts.minute,
    endP: endParts.period,
    startTime: (mapped && mapped.startTime) || item.startTime || "",
    endTime: (mapped && mapped.endTime) || item.endTime || "",
    nitiType: item.nitiType || "DAILY",
    photo: (mapped && mapped.photo) || "",
    photoName: item.photoName || (item.imageUrl ? String(item.imageUrl).split("/").pop() : ""),
    info: (mapped && mapped.info) || "",
    languageCode: item.languageCode || state.language || "or",
    isPublished: item.isPublished !== false && item.published !== false
  };
}

async function loadAllFromBackend() {
  const api = window.PortalAPI;
  if (!api) return;

  isBackendLoading = true;
  if (!backendSynced) renderAll();

  let darshanRes, nitiRes, mahaInfoRes, mahaItemsRes, hundiRes, noticesRes, mediaRes, langRes;
  try {
    [darshanRes, nitiRes, mahaInfoRes, mahaItemsRes, hundiRes, noticesRes, mediaRes, langRes] = await Promise.all([
      api.getDarshanStatus(),
      api.listAdminNitiItems(),
      api.listAdminMahaprasada(),
      api.listAdminMahaprasadaItems(),
      api.listAdminHundi(),
      api.listNotices(),
      api.listMedia(),
      api.getLanguages()
    ]);
  } finally {
    isBackendLoading = false;
  }

  if ([nitiRes, mahaInfoRes, mahaItemsRes, hundiRes, noticesRes, mediaRes].some((r) => r && r.unauthenticated)) {
    setAuthUi(false, "ପ୍ରଶାସନିକ ତଥ୍ୟ ଦେଖିବା ପାଇଁ ଦୟାକରି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।");
    return;
  }

  if ([nitiRes, mahaInfoRes, mahaItemsRes, hundiRes, noticesRes, mediaRes].some((r) => r && r.forbidden)) {
    setAuthUi(false, "ଏହି ଖାତାରେ ADMIN ଅଧିକାର ନାହିଁ (403 Forbidden)।");
    return;
  }

  setAuthUi(true, "");
  backendSynced = true;

  if (darshanRes.ok && darshanRes.data) {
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

  if (nitiRes.ok && Array.isArray(nitiRes.data)) {
    state.niti = nitiRes.data.map((item, idx) => adaptAdminTimelineItem(item, idx, "n"));
  }

  if (mahaInfoRes.ok && Array.isArray(mahaInfoRes.data)) {
    mahaprasadaInfoRecords = mahaInfoRes.data;
  }

  if (mahaItemsRes.ok && Array.isArray(mahaItemsRes.data)) {
    state.mahaprasada = mahaItemsRes.data.map((item, idx) => adaptAdminTimelineItem(item, idx, "m"));
  }

  if (hundiRes.ok && Array.isArray(hundiRes.data)) {
    hundiRecords = hundiRes.data;
    const firstHundi = hundiRecords[0];
    if (firstHundi) {
      state.hundi = {
        id: firstHundi.id ?? null,
        title: firstHundi.title || "",
        content: firstHundi.content || "",
        isPublished: firstHundi.isPublished !== false && firstHundi.published !== false,
        date: firstHundi.date || (firstHundi.updatedAt ? String(firstHundi.updatedAt).split("T")[0] : ""),
        cash: Math.max(0, Number(firstHundi.cash) || 0),
        gold: {
          grams: Math.max(0, Math.floor(Number(firstHundi.gold?.grams) || 0)),
          mg: Math.min(999, Math.max(0, Math.floor(Number(firstHundi.gold?.mg) || 0)))
        },
        silver: {
          grams: Math.max(0, Math.floor(Number(firstHundi.silver?.grams) || 0)),
          mg: Math.min(999, Math.max(0, Math.floor(Number(firstHundi.silver?.mg) || 0)))
        },
        updatedAt: firstHundi.updatedAt || ""
      };
    }
  }

  if (noticesRes.ok && Array.isArray(noticesRes.data)) {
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

  if (mediaRes.ok && Array.isArray(mediaRes.data)) {
    mediaLibrary = mediaRes.data;
  }

  if (langRes.ok && Array.isArray(langRes.data)) {
    availableLanguages = langRes.data;
  }

  await loadGalleryMetadataIfConfigured();
  renderAll();
}

async function saveAll() {
  if (!isAuthenticated) {
    handleApiFailure({ unauthenticated: true }, "ସେଭ୍");
    return;
  }
  const api = window.PortalAPI;
  if (!api) {
    notify("API କ୍ଲାଏଣ୍ଟ ଉପଲବ୍ଧ ନାହିଁ");
    return;
  }

  const tab = currentTab;
  if (tab === "darshana" || tab === "home") {
    const res = await api.updateDarshanStatus({
      status: state.darshana.status === "closed" ? "CLOSED" : "OPEN",
      darshanType: normalizeAdminDarshanType(state.darshana.type)
    });
    if (!res.ok) {
      handleApiFailure(res, "ଦର୍ଶନ ଅପଡେଟ୍");
      return;
    }
    notify("ଦର୍ଶନ ସ୍ଥିତି ବ୍ୟାକଏଣ୍ଡରେ ସେଭ୍ ହେଲା");
    await loadAllFromBackend();
    return;
  }

  if (tab === "hundi") {
    const payload = {
      title: state.hundi.title || "ହୁଣ୍ଡି ସଂଗ୍ରହ",
      content: state.hundi.content || "",
      languageCode: state.language || "or",
      isPublished: state.hundi.isPublished !== false,
      date: state.hundi.date || "",
      cash: Math.max(0, Number(state.hundi.cash) || 0),
      gold: {
        grams: Math.max(0, Math.floor(Number(state.hundi.gold?.grams) || 0)),
        mg: Math.min(999, Math.max(0, Math.floor(Number(state.hundi.gold?.mg) || 0)))
      },
      silver: {
        grams: Math.max(0, Math.floor(Number(state.hundi.silver?.grams) || 0)),
        mg: Math.min(999, Math.max(0, Math.floor(Number(state.hundi.silver?.mg) || 0)))
      }
    };
    const res = state.hundi.id !== null && state.hundi.id !== undefined
      ? await api.updateHundi(state.hundi.id, payload)
      : await api.createHundi(payload);
    if (!res.ok) {
      handleApiFailure(res, "ହୁଣ୍ଡି ସେଭ୍");
      return;
    }
    notify("ହୁଣ୍ଡି ତଥ୍ୟ ବ୍ୟାକଏଣ୍ଡରେ ସେଭ୍ ହେଲା");
    await loadAllFromBackend();
    return;
  }

  if (tab === "notice") {
    const payload = {
      title: state.notice.title || "ସୂଚନା",
      content: state.notice.content || "",
      imageUrl: state.notice.photo || "",
      languageCode: state.language || "or",
      isPublished: state.notice.isPublished !== false
    };
    const res = state.notice.id !== null && state.notice.id !== undefined
      ? await api.updateNotice(state.notice.id, payload)
      : await api.createNotice(payload);
    if (!res.ok) {
      handleApiFailure(res, "ସୂଚନା ସେଭ୍");
      return;
    }
    notify("ସୂଚନା ବ୍ୟାକଏଣ୍ଡରେ ସେଭ୍ ହେଲା");
    await loadAllFromBackend();
    return;
  }

  if (tab === "niti" || tab === "mahaprasada") {
    const listKey = tab;
    const idx = activeEdit.listKey === listKey ? activeEdit.index : null;
    if (idx === null || !state[listKey][idx]) {
      notify("ପ୍ରଥମେ ଯେକୌଣସି ଆଇଟମ୍ ବାଛି ସମ୍ପାଦନ କରନ୍ତୁ");
      return;
    }
    await saveTimelineItemToBackend(listKey, idx);
  }
}

async function saveTimelineItemToBackend(listKey, idx) {
  const api = window.PortalAPI;
  const row = state[listKey][idx];
  if (!api || !row) return;
  const payload = buildTimelinePayload(listKey, row);
  const isExisting = row.backendId !== null && row.backendId !== undefined;
  const res = listKey === "niti"
    ? (isExisting ? await api.updateNitiItem(row.backendId, payload) : await api.createNitiItem(payload))
    : (isExisting ? await api.updateMahaprasadaItem(row.backendId, payload) : await api.createMahaprasadaItem(payload));

  if (!res.ok) {
    handleApiFailure(res, listKey === "niti" ? "ନୀତି ସେଭ୍" : "ମହାପ୍ରସାଦ ସେଭ୍");
    return;
  }
  activeEdit = { listKey: null, index: null };
  notify(listKey === "niti" ? "ନୀତି ବ୍ୟାକଏଣ୍ଡରେ ସେଭ୍ ହେଲା" : "ମହାପ୍ରସାଦ ବ୍ୟାକଏଣ୍ଡରେ ସେଭ୍ ହେଲା");
  await loadAllFromBackend();
}

async function toggleTimelinePublish(ev, listKey, idx) {
  ev.stopPropagation();
  const row = state[listKey][idx];
  if (!row) return;
  row.isPublished = !row.isPublished;
  if (row.backendId !== null && row.backendId !== undefined) {
    await saveTimelineItemToBackend(listKey, idx);
  } else {
    renderTimeline(listKey);
  }
}

async function deleteTimelineItem(ev, listKey, idx) {
  ev.stopPropagation();
  const api = window.PortalAPI;
  const row = state[listKey][idx];
  if (!api || !row) return;
  if (row.backendId === null || row.backendId === undefined) {
    state[listKey].splice(idx, 1);
    activeEdit = { listKey: null, index: null };
    renderTimeline(listKey);
    return;
  }
  const res = listKey === "niti"
    ? await api.deleteNitiItem(row.backendId)
    : await api.deleteMahaprasadaItem(row.backendId);
  if (!res.ok) {
    handleApiFailure(res, "ଡିଲିଟ୍");
    return;
  }
  activeEdit = { listKey: null, index: null };
  notify("ଆଇଟମ୍ ଡିଲିଟ୍ ହେଲା");
  await loadAllFromBackend();
}

function updateHeaderChrome() {
  const meta = SECTION_META[currentTab] || SECTION_META.home;
  document.getElementById("pageHeading").textContent = meta.title;
  document.getElementById("pageSubheading").textContent = meta.subheading;

  const backBtn = document.getElementById("backHomeBtn");
  backBtn.style.display = currentTab === "home" ? "none" : "inline-flex";

  const addBtn = document.getElementById("topAddBtn");
  if (currentTab === "niti") {
    addBtn.style.display = "inline-block";
    addBtn.textContent = "+ ନୀତି ଯୋଡ଼ନ୍ତୁ";
  } else if (currentTab === "mahaprasada") {
    addBtn.style.display = "inline-block";
    addBtn.textContent = "+ ମହାପ୍ରସାଦ ଯୋଡ଼ନ୍ତୁ";
  } else {
    addBtn.style.display = "none";
  }
}

function switchTab(name) {
  currentTab = name;
  document.querySelectorAll(".nav-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === name);
    b.blur();
  });
  document.querySelectorAll(".panel").forEach((p) => {
    if (p.id === "adminAuthGate") {
      p.classList.toggle("active", !isAuthenticated);
      return;
    }
    p.classList.toggle("active", isAuthenticated && p.id === "panel-" + name);
  });
  updateHeaderChrome();
  const saveWrap = document.querySelector(".save-only-wrap");
  if (saveWrap) saveWrap.style.display = (isAuthenticated && name !== "gallery") ? "" : "none";
  const menuToggle = document.getElementById("menu-toggle");
  if (menuToggle) menuToggle.checked = false;
  renderAll();
}

function openLangModal() {
  draftLang = state.language || "or";
  document.querySelectorAll(".lang-option-btn").forEach((b) => {
    b.classList.toggle("selected", b.dataset.lang === draftLang);
  });
  if (document.activeElement) document.activeElement.blur();
  const menuToggle = document.getElementById("menu-toggle");
  if (menuToggle) menuToggle.checked = false;
  document.getElementById("langModal").classList.add("show");
}

function pickLang(code) {
  draftLang = code;
  document.querySelectorAll(".lang-option-btn").forEach((b) => {
    b.classList.toggle("selected", b.dataset.lang === draftLang);
  });
}

function closeLangModal(ev) {
  if (!ev || ev.target.id === "langModal") {
    document.getElementById("langModal").classList.remove("show");
  }
}

function applyLangModal() {
  state.language = draftLang;
  persist();
  closeLangModal();
  renderAll();
}

function openBoxForEdit(listKey, idx) {
  if (activeEdit.listKey !== listKey || activeEdit.index !== idx) {
    activeEdit = { listKey, index: idx };
    renderTimeline(listKey);
  }
}

async function closeBoxEdit(ev, listKey, idx) {
  ev.stopPropagation();
  await saveTimelineItemToBackend(listKey, idx);
}

function openAddItemModal() {
  modalListKey = currentTab === "mahaprasada" ? "mahaprasada" : "niti";
  const list = state[modalListKey];
  const sel = document.getElementById("insertPositionSelect");
  const customInp = document.getElementById("insertCustomPosInput");
  const defaultPos = list.length + 1;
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
  const list = state[listKey];
  const catalog = listKey === "mahaprasada" ? MAHAPRASADA_CATALOG : NITI_CATALOG;
  const customInp = document.getElementById("insertCustomPosInput");
  const selVal = document.getElementById("insertPositionSelect").value;
  let chosenPos = modalChosenPos;
  if (selVal === "__CUSTOM_NO__") {
    chosenPos = Math.max(1, parseInt(customInp.value, 10) || (list.length + 1));
  } else {
    chosenPos = Math.max(1, parseInt(selVal, 10) || (list.length + 1));
  }

  const insertIdx = Math.min(chosenPos - 1, list.length);
  const base = catalog[insertIdx % catalog.length] || catalog[0];

  const newItem = {
    id: `${listKey}-${Date.now()}`,
    no: chosenPos,
    customNoMode: false,
    title: base.title,
    customTitle: "",
    isCustom: false,
    status: "ଅପେକ୍ଷାରତ",
    startH: base.startH,
    startM: base.startM,
    startP: base.startP,
    endH: base.endH,
    endM: base.endM,
    endP: base.endP,
    photo: "",
    photoName: "",
    info: base.info
  };

  list.splice(insertIdx, 0, newItem);
  renumberCascade(list, insertIdx, chosenPos);
  activeEdit = { listKey, index: insertIdx };
  persist();
  closeAddModal();
  renderTimeline(listKey);
}

function onNumberOptionChange(listKey, idx, val) {
  const list = state[listKey];
  const row = list[idx];
  if (val === "__CUSTOM_NO__") {
    row.customNoMode = true;
    persist();
    renderTimeline(listKey);
    return;
  }
  row.customNoMode = false;
  const targetNo = Math.max(1, parseInt(val, 10) || 1);
  renumberCascade(list, idx, targetNo);
  persist();
  renderTimeline(listKey);
}

function onCustomNumberInput(listKey, idx, val) {
  const num = parseInt(val, 10);
  if (Number.isNaN(num) || num < 1) return;
  renumberCascade(state[listKey], idx, num);
  persist();
  renderTimeline(listKey);
}

function onStatusSelect(listKey, idx, val) {
  applyAutoStatuses(state[listKey], idx, val);
  persist();
  renderTimeline(listKey);
}

function onNameSelect(listKey, idx, val) {
  const list = state[listKey];
  const catalog = listKey === "mahaprasada" ? MAHAPRASADA_CATALOG : NITI_CATALOG;
  const row = list[idx];
  if (val === "__CUSTOM__") {
    row.isCustom = true;
    row.customTitle = row.customTitle || "";
  } else {
    row.isCustom = false;
    row.title = val;
    const found = catalog.find((c) => c.title === val);
    if (found) {
      row.info = found.info;
      row.startH = found.startH;
      row.startM = found.startM;
      row.startP = found.startP;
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
  const api = window.PortalAPI;
  if (!api) {
    notify("API କ୍ଲାଏଣ୍ଟ ଉପଲବ୍ଧ ନାହିଁ");
    return null;
  }
  const res = await api.uploadMedia(file);
  if (!res.ok) {
    handleApiFailure(res, "ଫଟୋ ଅପଲୋଡ୍");
    return null;
  }
  const data = res.data || {};
  const rawUrl = (typeof data === "string")
    ? data
    : (data.url || data.fileUrl || data.mediaUrl || data.filePath || data.path || data.location || "");
  if (!rawUrl) {
    notify("ଫଟୋ ଅପଲୋଡ୍ ସଫଳ ହେଲା କିନ୍ତୁ URL ମିଳିଲା ନାହିଁ");
    return null;
  }
  const resolvedUrl = api.resolveMediaUrl(rawUrl);
  const rawId = (data && typeof data === "object") ? (data.id ?? data.mediaId) : null;
  const contract = window.PORTAL_GALLERY_CONTRACT;
  const mediaId = (contract && typeof contract.toPositiveNumericId === "function")
    ? contract.toPositiveNumericId(rawId)
    : (/^\d+$/.test(String(rawId ?? "").trim()) && Number(rawId) > 0 ? Number(rawId) : null);
  return {
    id: mediaId,
    mediaId: mediaId,
    url: resolvedUrl,
    name: (data && typeof data === "object" && (data.fileName || data.originalFilename)) || file.name,
    raw: data
  };
}

async function onItemPhoto(listKey, idx, inputEl) {
  const file = inputEl.files && inputEl.files[0];
  const up = await readUpload(file);
  if (!up) return;
  state[listKey][idx].photo = up.url;
  state[listKey][idx].photoName = up.name;
  persist();
  renderTimeline(listKey);
}

async function onNoticePhoto(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  const up = await readUpload(file);
  if (!up) return;
  state.notice.photo = up.url;
  state.notice.photoName = up.name;
  persist();
  renderSections();
}

function clearNoticePhoto() {
  state.notice.photo = "";
  state.notice.photoName = "";
  const inp = document.getElementById("noticePhotoInput");
  if (inp) inp.value = "";
  persist();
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
  const isClosed = state.darshana.status === "closed";
  document.getElementById("dsStatus").value = state.darshana.status;
  document.getElementById("dsType").value = normalizeAdminDarshanType(state.darshana.type);
  document.getElementById("dsTypeField").style.display = isClosed ? "none" : "block";
  const typeLabel = (window.PortalAPI && window.PortalAPI.mapDarshanLabel)
    ? window.PortalAPI.mapDarshanLabel(state.darshana.type)
    : state.darshana.type;
  document.getElementById("dsPreviewBox").textContent = isClosed
    ? "ବନ୍ଦ ଅଛି"
    : `ଚାଲୁଅଛି • ${typeLabel}`;
}

function formatOdiaCash(amount) {
  const num = Math.max(0, Number(amount) || 0);
  return "₹" + toOdiaNum(num.toLocaleString("en-IN"));
}

function formatOdiaWeight(weightObj) {
  const g = Math.max(0, Math.floor(Number(weightObj?.grams) || 0));
  const mg = Math.min(999, Math.max(0, Math.floor(Number(weightObj?.mg) || 0)));
  return `${toOdiaNum(g)} ଗ୍ରାମ ${toOdiaNum(mg)} ମିଲିଗ୍ରାମ`;
}

function onHundiDateChange(val) {
  state.hundi.date = val || "";
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
}

function onHundiCashInput(val) {
  state.hundi.cash = Math.max(0, Number(val) || 0);
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
}

function onHundiWeightInput(metalKey, unitKey, val) {
  const rawNum = Math.max(0, Math.floor(Number(val) || 0));
  const cleanNum = unitKey === "mg" ? Math.min(999, rawNum) : rawNum;
  state.hundi[metalKey][unitKey] = cleanNum;
  state.hundi.updatedAt = new Date().toISOString();
  persist();
  renderHundiSection();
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
  const h = state.hundi || DEFAULT_STATE.hundi;
  document.getElementById("hundiDate").value = h.date || "";
  const titleEl = document.getElementById("hundiTitle");
  const contentEl = document.getElementById("hundiContent");
  const pubEl = document.getElementById("hundiPublished");
  if (titleEl) titleEl.value = h.title || "";
  if (contentEl) contentEl.value = h.content || "";
  if (pubEl) pubEl.value = h.isPublished === false ? "false" : "true";
  document.getElementById("hundiCash").value = h.cash ?? 0;
  document.getElementById("goldGrams").value = h.gold?.grams ?? 0;
  document.getElementById("goldMg").value = h.gold?.mg ?? 0;
  document.getElementById("silverGrams").value = h.silver?.grams ?? 0;
  document.getElementById("silverMg").value = h.silver?.mg ?? 0;

  const dateLabel = formatHundiDateDDMMYYYY(h.date);
  document.getElementById("hundiPreviewBox").innerHTML = `
    <div>ତାରିଖ: ${esc(dateLabel)}</div>
    ${h.title ? `<div>ଶୀର୍ଷକ: ${esc(h.title)}</div>` : ""}
    ${h.content ? `<div>ବିବରଣୀ: ${esc(h.content)}</div>` : ""}
    <div class="hundi-summary-lines">
      <div>ଟଙ୍କା: ${esc(formatOdiaCash(h.cash))}</div>
      <div>ସୁନା: ${esc(formatOdiaWeight(h.gold))}</div>
      <div>ରୂପା: ${esc(formatOdiaWeight(h.silver))}</div>
    </div>
  `;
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
  if (status === "ଆଗାମୀ") {
    return { rowClass: "", pillClass: "pill-upcoming", iconClass: "fa-regular fa-clock" };
  }
  if (status === "ସମ୍ପୂର୍ଣ୍ଣ") {
    return { rowClass: "is-done", pillClass: "pill-done", iconClass: "fa-solid fa-check" };
  }
  return { rowClass: "", pillClass: "pill-pending", iconClass: "fa-solid fa-check" };
}

function fmtTime(h, m, p) {
  return `${toOdiaNum(h || "--")}:${toOdiaNum(m || "--")} ${p || ""}`.trim();
}

function renderHomeOverview() {
  const grid = document.getElementById("homeOverviewGrid");
  if (isBackendLoading && !backendSynced && grid) {
    grid.setAttribute("aria-busy", "true");
    grid.innerHTML = Array.from({ length: 5 }).map(() => `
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
  if (grid) grid.removeAttribute("aria-busy");

  const liveNiti = state.niti.find((n) => n.status === "ଚାଲୁଅଛି") || state.niti[0];
  const liveMaha = state.mahaprasada.find((m) => m.status === "ଚାଲୁଅଛି") || state.mahaprasada[0];
  const dsLabel = (window.PortalAPI && window.PortalAPI.mapDarshanLabel)
    ? window.PortalAPI.mapDarshanLabel(state.darshana.type)
    : state.darshana.type;
  const dsText = state.darshana.status === "closed"
    ? "ବନ୍ଦ ଅଛି"
    : `ଚାଲୁଅଛି • ${dsLabel}`;

  const nitiStatus = liveNiti?.status || "ଅପେକ୍ଷାରତ";
  const mahaStatus = liveMaha?.status || "ଅପେକ୍ଷାରତ";
  const nitiMeta = getStatusMeta(nitiStatus);
  const mahaMeta = getStatusMeta(mahaStatus);
  const dsBadgeText = state.darshana.status === "closed" ? "ବନ୍ଦ ଅଛି" : "ଚାଲୁଅଛି";
  const dsBadgeClass = state.darshana.status === "closed" ? "pill-upcoming" : "pill-live";
  const hasNoticePhoto = Boolean(state.notice.photo);
  const noticeBadgeClass = hasNoticePhoto ? "pill-live" : "pill-upcoming";
  const noticeBadgeText = hasNoticePhoto ? "✓" : "-";

  const h = state.hundi || DEFAULT_STATE.hundi;
  const hasHundiData = Boolean(h.date) || Number(h.cash) > 0 || (Number(h.gold?.grams) || 0) > 0 || (Number(h.gold?.mg) || 0) > 0 || (Number(h.silver?.grams) || 0) > 0 || (Number(h.silver?.mg) || 0) > 0;
  const hundiBadgeClass = hasHundiData ? "pill-live" : "pill-upcoming";
  const hundiBadgeText = hasHundiData ? "✓" : "-";
  const hundiSubText = `${formatOdiaCash(h.cash)} • ସୁନା ${formatOdiaWeight(h.gold)} • ରୂପା ${formatOdiaWeight(h.silver)}`;

  grid.innerHTML = `
    <button type="button" class="home-summary-card" onclick="switchTab('niti')">
      <div class="home-card-top">
        <span class="home-card-title">ଆଜିର ନୀତି</span>
        <span class="niti-pill ${nitiMeta.pillClass}">${esc(nitiStatus)}</span>
      </div>
      <div class="home-card-sub">${esc(liveNiti?.title || "")}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('mahaprasada')">
      <div class="home-card-top">
        <span class="home-card-title">ମହାପ୍ରସାଦ</span>
        <span class="niti-pill ${mahaMeta.pillClass}">${esc(mahaStatus)}</span>
      </div>
      <div class="home-card-sub">${esc(liveMaha?.title || "")}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('darshana')">
      <div class="home-card-top">
        <span class="home-card-title">ଦର୍ଶନ</span>
        <span class="niti-pill ${dsBadgeClass}">${esc(dsBadgeText)}</span>
      </div>
      <div class="home-card-sub">${esc(dsText)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('notice')">
      <div class="home-card-top">
        <span class="home-card-title">ସୂଚନା</span>
        <span class="niti-pill ${noticeBadgeClass}">${esc(noticeBadgeText)}</span>
      </div>
      <div class="home-card-sub">${esc(state.notice.photoName || "ସୂଚନା")}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('hundi')">
      <div class="home-card-top">
        <span class="home-card-title">ହୁଣ୍ଡି ସଂଗ୍ରହ</span>
        <span class="niti-pill ${hundiBadgeClass}">${esc(hundiBadgeText)}</span>
      </div>
      <div class="home-card-sub">${esc(hundiSubText)}</div>
    </button>

    <button type="button" class="home-summary-card" onclick="switchTab('gallery')">
      <div class="home-card-top">
        <span class="home-card-title">ଗ୍ୟାଲେରୀ</span>
        <span class="niti-pill ${mediaLibrary.length ? "pill-live" : "pill-upcoming"}">${esc(toOdiaNum(mediaLibrary.length))}</span>
      </div>
      <div class="home-card-sub">ମିଡିଆ ଫାଇଲ୍: ${esc(toOdiaNum(mediaLibrary.length))} • ଫଟୋ ଓ ଭିଡିଓ</div>
    </button>
  `;
}

function renderTimeline(listKey) {
  const list = state[listKey];
  const catalog = listKey === "mahaprasada" ? MAHAPRASADA_CATALOG : NITI_CATALOG;
  const containerId = listKey === "mahaprasada" ? "mahaprasadaTimelineList" : "nitiTimelineList";
  const timelineListEl = document.getElementById(containerId);

  if (isBackendLoading && !backendSynced && !list.length && timelineListEl) {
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
  if (timelineListEl) timelineListEl.removeAttribute("aria-busy");

  timelineListEl.innerHTML = list.map((item, idx) => {
    const isEditing = activeEdit.listKey === listKey && activeEdit.index === idx;
    const meta = getStatusMeta(item.status);
    const displayNo = item.no ?? (idx + 1);
    const displayTitle = (item.isCustom ? item.customTitle : item.title) || "ନୀତି";
    const startStr = fmtTime(item.startH, item.startM, item.startP);
    const endStr = fmtTime(item.endH, item.endM, item.endP);

    const catOptions = catalog
      .map((c) => `<option value="${esc(c.title)}" ${!item.isCustom && item.title === c.title ? "selected" : ""}>${esc(c.title)}</option>`)
      .join("");

    return `
      <div class="timeline-row ${meta.rowClass}">
        <div class="node-col">
          <span class="step-badge">${esc(toOdiaNum(displayNo))}</span>
        </div>

        <div class="niti-item-box ${isEditing ? "is-editing" : ""}" onclick="openBoxForEdit('${listKey}', ${idx})">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${esc(displayTitle)}</h3>
            <span class="niti-pill ${meta.pillClass}">${esc(item.status)}</span>
          </div>

          <div class="niti-time-line">
            <span><i class="fa-regular fa-clock"></i> ଆରମ୍ଭ ସମୟ: ${esc(startStr)}</span>
            <span><i class="fa-regular fa-hourglass-half"></i> ସମାପନ ସମୟ: ${esc(endStr)}</span>
          </div>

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
                    ${catOptions}
                    <option value="__CUSTOM__" ${item.isCustom ? "selected" : ""}>+ ନୂଆ ଯୋଡ଼ନ୍ତୁ</option>
                  </select>
                </div>
                <div class="field">
                  <label>ସ୍ଥିତି</label>
                  <select onchange="onStatusSelect('${listKey}', ${idx}, this.value)">
                    ${opts(STATUSES, item.status)}
                  </select>
                </div>
              </div>

              ${item.isCustom ? `
                <div class="field">
                  <label>ନୂଆ ନାମ</label>
                  <input type="text" value="${esc(item.customTitle)}" placeholder="ନୂଆ ନାମ ଲେଖନ୍ତୁ" oninput="onCustomInput('${listKey}', ${idx}, this.value)">
                </div>
              ` : ""}

              <div class="grid-2">
                <div class="field">
                  <label>ଆରମ୍ଭ ସମୟ (୧୨ ଘଣ୍ଟିଆ)</label>
                  <div class="hm-picker">
                    <select onchange="onFieldChange('${listKey}', ${idx}, 'startH', this.value)">${opts(HOURS, item.startH, true)}</select>
                    <select onchange="onFieldChange('${listKey}', ${idx}, 'startM', this.value)">${opts(MINUTES, item.startM, true)}</select>
                    <select onchange="onFieldChange('${listKey}', ${idx}, 'startP', this.value)">${opts(["AM", "PM"], item.startP)}</select>
                  </div>
                </div>
                <div class="field">
                  <label>ସମାପନ ସମୟ (୧୨ ଘଣ୍ଟିଆ)</label>
                  <div class="hm-picker">
                    <select onchange="onFieldChange('${listKey}', ${idx}, 'endH', this.value)">${opts(HOURS, item.endH, true)}</select>
                    <select onchange="onFieldChange('${listKey}', ${idx}, 'endM', this.value)">${opts(MINUTES, item.endM, true)}</select>
                    <select onchange="onFieldChange('${listKey}', ${idx}, 'endP', this.value)">${opts(["AM", "PM"], item.endP)}</select>
                  </div>
                </div>
              </div>

              <div class="grid-2">
                <div class="field">
                  <label>ଫଟୋ</label>
                  <div class="photo-row">
                    <label class="upload-btn">
                      <i class="fa fa-upload"></i> ଫଟୋ ଅପଲୋଡ୍
                      <input type="file" accept="image/*" onchange="onItemPhoto('${listKey}', ${idx}, this)">
                    </label>
                    ${item.photo ? `<img class="thumb" src="${esc(item.photo)}" alt="">` : `<span class="thumb"></span>`}
                    <span class="file-label">${esc(item.photoName || "ଫଟୋ ନାହିଁ")}</span>
                  </div>
                </div>
                <div class="field">
                  <label>ବିବରଣୀ</label>
                  <textarea oninput="onFieldChange('${listKey}', ${idx}, 'info', this.value)">${esc(item.info)}</textarea>
                </div>
              </div>

              <div class="editor-actions">
                <button type="button" class="action-btn soft" onclick="toggleTimelinePublish(event, '${listKey}', ${idx})">${item.isPublished === false ? "ପ୍ରକାଶ କରନ୍ତୁ" : "ଅପ୍ରକାଶ କରନ୍ତୁ"}</button>
                <button type="button" class="action-btn soft" onclick="deleteTimelineItem(event, '${listKey}', ${idx})">ଡିଲିଟ୍</button>
                <button type="button" class="action-btn" onclick="closeBoxEdit(event, '${listKey}', ${idx})">ସେଭ୍</button>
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
  document.getElementById("navLangLabel").textContent = "ଭାଷା";
  renderDarshanaSection();

  const nTitle = document.getElementById("noticeTitle");
  const nContent = document.getElementById("noticeContent");
  const nPub = document.getElementById("noticePublished");
  const nRecords = document.getElementById("noticeRecordsList");
  if (nTitle) nTitle.value = state.notice.title || "";
  if (nContent) nContent.value = state.notice.content || "";
  if (nPub) nPub.value = state.notice.isPublished === false ? "false" : "true";
  if (nRecords) {
    nRecords.textContent = `ବ୍ୟାକଏଣ୍ଡ ସୂଚନା: ${toOdiaNum(noticesList.length)} | ମିଡିଆ ଫାଇଲ୍: ${toOdiaNum(mediaLibrary.length)}`;
  }

  const previewWrap = document.getElementById("noticePhotoPreviewWrap");
  if (state.notice.photo) {
    previewWrap.innerHTML = `<img src="${esc(state.notice.photo)}" alt="ସୂଚନା" class="single-photo-preview">`;
  } else {
    previewWrap.innerHTML = `<div class="file-label" style="max-width:none;">କୌଣସି ଫଟୋ ଚୟନ ହୋଇନାହିଁ</div>`;
  }

  renderScheduleDateControls();
  renderHundiSection();
  renderGalleryAdminPanel();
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
    return { ok: false, missingEndpoint: true, error: "ଗ୍ୟାଲେରୀ ବ୍ୟାକଏଣ୍ଡ API ସଂଯୁକ୍ତ ହୋଇନାହିଁ।" };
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
  const contract = window.PORTAL_GALLERY_CONTRACT;
  if (contract && typeof contract.detectMediaKind === "function") {
    return contract.detectMediaKind(entry);
  }
  if (!entry || typeof entry !== "object") return "";
  const url = String(entry.url || entry.fileUrl || entry.mediaUrl || entry.secureUrl || "").trim();
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) || isCloudinaryVideoUrlAdmin(url)) return "VIDEO";
  return "PHOTO";
}

function findMediaIdByUrl(targetUrl, expectedKind) {
  const cleanTarget = safeAdminMediaUrl(targetUrl);
  if (!cleanTarget || !Array.isArray(mediaLibrary)) return null;
  for (const m of mediaLibrary) {
    if (!m || typeof m !== "object") continue;
    const rawUrl = m.url || m.fileUrl || m.mediaUrl || m.secureUrl || "";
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
    galleryLoadError = "ଗ୍ୟାଲେରୀ ବ୍ୟାକଏଣ୍ଡ API ସଂଯୁକ୍ତ ହୋଇନାହିଁ।";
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
        : "ଗ୍ୟାଲେରୀ ତାଲିକା ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ।");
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
  activeGallerySubTab = (nextTab === "daily" || nextTab === "special") ? nextTab : "photos";
  document.querySelectorAll(".admin-subtab-btn").forEach((btn) => {
    const isActive = btn.dataset.gsubtab === activeGallerySubTab;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  const pPhotos = document.getElementById("gallerySubPhotos");
  const pDaily = document.getElementById("gallerySubDaily");
  const pSpecial = document.getElementById("gallerySubSpecial");
  if (pPhotos) pPhotos.hidden = activeGallerySubTab !== "photos";
  if (pDaily) pDaily.hidden = activeGallerySubTab !== "daily";
  if (pSpecial) pSpecial.hidden = activeGallerySubTab !== "special";
}

function validateUploadMime(file, expectedPrefix) {
  if (!file) return false;
  const mime = String(file.type || "").toLowerCase();
  const name = String(file.name || "");
  if (expectedPrefix === "image") {
    if (file.size > 5 * 1024 * 1024) return false;
    return mime === "image/jpeg" || mime === "image/png"
      || (!mime && /\.(jpe?g|png)$/i.test(name));
  }
  if (expectedPrefix === "video") {
    if (file.size > 50 * 1024 * 1024) return false;
    return mime === "video/mp4" || mime === "video/webm"
      || (!mime && /\.(mp4|webm)$/i.test(name));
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
    setGalleryBannerStatus("ଫଟୋ ପାଇଁ ବୈଧ ସଂଖ୍ୟାତ୍ମକ mediaId ମିଳିଲା ନାହିଁ। ଦୟାକରି ମିଡିଆ ଲାଇବ୍ରେରୀ ଯାଞ୍ଚ କରନ୍ତୁ।", "error");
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
    : { ok: false, error: "ଗ୍ୟାଲେରୀ contract ଲୋଡ୍ ହୋଇନାହିଁ।" };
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
    handleApiFailure(saveRes, "ଫଟୋ ସେଭ୍");
    setGalleryBannerStatus("ଫଟୋ ମିଡିଆ ଲାଇବ୍ରେରୀରେ ଅପଲୋଡ୍ ହେଲା, କିନ୍ତୁ ଗ୍ୟାଲେରୀ ରେକର୍ଡ ସେଭ୍ ହୋଇପାରିଲା ନାହିଁ।", "error");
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
  try {
    for (const file of files) {
      if (statusEl) statusEl.textContent = `ଅପଲୋଡ୍ ହେଉଛି (${toOdiaNum(uploadedCount + 1)}/${toOdiaNum(files.length)})...`;
      const up = await uploadGalleryAsset(file, "image");
      if (!up) continue;
      uploadedCount += 1;
      await refreshMediaLibraryFromBackend();

      const resolvedMediaId = getNumericMediaId(up.mediaId ?? up.id) ?? findMediaIdByUrl(up.url, "PHOTO");
      const saved = await createPhotoRecordFromMedia(resolvedMediaId, up.url, derivePhotoTitleFromFile(up.name || file.name), up.name || file.name);
      if (saved) {
        // Backend create always sets status to DRAFT
        saved.status = "DRAFT";
        saved.isPublished = false;
        galleryPhotos.unshift(saved);
        savedCount += 1;
      }
    }
  } finally {
    galleryBusyKeys.delete("photo-upload");
    inputEl.value = "";
  }

  if (statusEl) {
    statusEl.textContent = savedCount
      ? `${toOdiaNum(savedCount)} ଫଟୋ ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଲା।`
      : (uploadedCount ? `${toOdiaNum(uploadedCount)} ଫଟୋ ଅପଲୋଡ୍ ହେଲା।` : "");
  }
  if (savedCount) {
    setGalleryBannerStatus(`${toOdiaNum(savedCount)} ଫଟୋ ଡ୍ରାଫ୍ଟ (DRAFT) ଭାବେ ସେଭ୍ ହେଲା। ପ୍ରକାଶ କରିବାକୁ 'ପ୍ରକାଶ କରନ୍ତୁ' କ୍ଲିକ୍ କରନ୍ତୁ।`, "success");
    notify(`${toOdiaNum(savedCount)} ଫଟୋ ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଲା।`);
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
    notify("ବୈଧ ସଂଖ୍ୟାତ୍ମକ mediaId ମିଳିଲା ନାହିଁ।");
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
      setGalleryBannerStatus("ଫଟୋ ଡ୍ରାଫ୍ଟ (DRAFT) ଭାବେ ଗ୍ୟାଲେରୀରେ ସେଭ୍ ହେଲା। ପ୍ରକାଶ କରିବାକୁ 'ପ୍ରକାଶ କରନ୍ତୁ' କ୍ଲିକ୍ କରନ୍ତୁ।", "success");
      notify("ଫଟୋ ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଲା।");
    }
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
  }
}

async function toggleGalleryItemPublishState(item, label) {
  const api = window.PortalAPI;
  if (!hasBackendGalleryId(item) || !api) {
    notify("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ପ୍ରଥମେ ଏହି ଆଇଟମ୍ ବ୍ୟାକଏଣ୍ଡରେ ସେଭ୍ ହେବା ଆବଶ୍ୟକ।");
    return false;
  }
  const busyKey = `pub:${item.id}`;
  if (galleryBusyKeys.has(busyKey)) return false;
  galleryBusyKeys.add(busyKey);

  const nextPublished = item.isPublished === false;
  try {
    setGalleryBannerStatus(nextPublished ? "ପ୍ରକାଶ ହେଉଛି..." : "ଅପ୍ରକାଶ ହେଉଛି...", "loading");
    renderGalleryAdminPanel();
    const res = nextPublished
      ? await api.publishGalleryItem(item.id)
      : await api.unpublishGalleryItem(item.id);
    if (!res || !res.ok) {
      handleApiFailure(res, "ସ୍ଥିତି ଅପଡେଟ୍");
      setGalleryBannerStatus(`${label} ସ୍ଥିତି ଅପଡେଟ୍ ହୋଇପାରିଲା ନାହିଁ।`, "error");
      return false;
    }
    item.status = nextPublished ? "PUBLISHED" : "DRAFT";
    item.isPublished = nextPublished;
    setGalleryBannerStatus(nextPublished ? `${label} ପ୍ରକାଶିତ ହେଲା।` : `${label} ଅପ୍ରକାଶିତ ହେଲା।`, "success");
    notify(nextPublished ? `${label} ପ୍ରକାଶିତ ହେଲା।` : `${label} ଅପ୍ରକାଶିତ ହେଲା।`);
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
    notify("API କ୍ଲାଏଣ୍ଟ ଉପଲବ୍ଧ ନାହିଁ।");
    return false;
  }
  const busyKey = `del:${item.id}`;
  if (galleryBusyKeys.has(busyKey)) return false;
  galleryBusyKeys.add(busyKey);

  try {
    setGalleryBannerStatus("ଡିଲିଟ୍ ହେଉଛି...", "loading");
    renderGalleryAdminPanel();
    const res = await api.deleteGalleryItem(item.id);
    if (!res || !res.ok) {
      handleApiFailure(res, "ଡିଲିଟ୍");
      setGalleryBannerStatus(`${label} ଡିଲିଟ୍ ହୋଇପାରିଲା ନାହିଁ।`, "error");
      return false;
    }
    setGalleryBannerStatus(`${label} ହଟାଗଲା।`, "success");
    return true;
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
  }
}

async function toggleGalleryPhotoPublish(idx) {
  const item = galleryPhotos[idx];
  if (!item) return;
  if (hasBackendGalleryId(item)) {
    await toggleGalleryItemPublishState(item, "ଫଟୋ");
    return;
  }
  item.isPublished = !item.isPublished;
  setGalleryBannerStatus("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ଫଟୋଟି /api/gallery/admin ରେ ସେଭ୍ ହେବା ଆବଶ୍ୟକ।", "info");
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
  setGalleryBannerStatus(`${cat.label} ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା${slot.mediaId ? ` (ID: #${toOdiaNum(slot.mediaId)})` : ""}। ରେକର୍ଡିଂ ତାରିଖ ଦେଇ ସେଭ୍ କରନ୍ତୁ।`, "success");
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
  setGalleryBannerStatus("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ଭିଡିଓଟି /api/gallery/admin ରେ ସେଭ୍ ହେବା ଆବଶ୍ୟକ।", "info");
  renderGalleryAdminPanel();
}

async function saveDailyVideo(catKey) {
  const cat = GALLERY_DAILY_CATEGORIES.find((c) => c.key === catKey);
  if (!cat) return;
  const slot = getDailySlotModel(cat);
  const resolvedMediaId = getNumericMediaId(slot.mediaId) ?? findMediaIdByUrl(slot.url, "VIDEO");
  if (resolvedMediaId === null) {
    notify("ପ୍ରଥମେ ମିଡିଆ ଲାଇବ୍ରେରୀରୁ ଏକ ବୈଧ ଭିଡିଓ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।");
    setGalleryBannerStatus(`${cat.label} ପାଇଁ ବୈଧ ସଂଖ୍ୟାତ୍ମକ mediaId ଆବଶ୍ୟକ।`, "error");
    renderGalleryAdminPanel();
    return;
  }
  if (!slot.eventDate) {
    notify("ଦୟାକରି ଭିଡିଓର ରେକର୍ଡିଂ / ଘଟଣା ତାରିଖ ବାଛନ୍ତୁ।");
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
    : { ok: false, error: "ଗ୍ୟାଲେରୀ contract ଲୋଡ୍ ହୋଇନାହିଁ।" };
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
      handleApiFailure(res, `${cat.label} ସେଭ୍`);
      setGalleryBannerStatus(`${cat.label} ସେଭ୍ ହୋଇପାରିଲା ନାହିଁ।`, "error");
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
    setGalleryBannerStatus(`${cat.label} ଡ୍ରାଫ୍ଟ (DRAFT) ଭାବେ ସେଭ୍ ହେଲା। ପ୍ରକାଶ କରିବାକୁ 'ପ୍ରକାଶ କରନ୍ତୁ' କ୍ଲିକ୍ କରନ୍ତୁ।`, "success");
    notify(`${cat.label} ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଲା।`);
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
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
  const url = safeAdminMediaUrl(m.url || m.fileUrl || m.mediaUrl || m.secureUrl || "");
  const name = m.fileName || m.originalFilename || m.name || (url ? url.split("/").pop() : `ମିଡିଆ #${id}`);
  const kind = getMediaEntryKind(m);
  if (id === null || !url) {
    notify("ଏହି ମିଡିଆ ଫାଇଲ୍‌ରେ ବୈଧ ସଂଖ୍ୟାତ୍ମକ mediaId ନାହିଁ।");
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
    specialDraft.mediaId = id;
    specialDraft.url = url;
    specialDraft.videoName = `${name} (#${toOdiaNum(id)})`;
    switchGallerySubTab("special");
    syncSpecialFormFields();
    setGalleryBannerStatus(`ବିଶେଷ ଭିଡିଓ ପାଇଁ ମିଡିଆ #${toOdiaNum(id)} ବଛାଗଲା।`, "info");
    renderGalleryAdminPanel();
    return;
  }
  if (role === "special-poster") {
    if (kind === "VIDEO") {
      notify("ଥମ୍ବନେଲ୍ ପାଇଁ ଫଟୋ ଫାଇଲ୍ ବାଛନ୍ତୁ।");
      return;
    }
    specialDraft.posterMediaId = id;
    specialDraft.thumbnailUrl = url;
    specialDraft.thumbName = `${name} (#${toOdiaNum(id)})`;
    switchGallerySubTab("special");
    syncSpecialFormFields();
    setGalleryBannerStatus(`ଥମ୍ବନେଲ୍ ପାଇଁ ମିଡିଆ #${toOdiaNum(id)} ବଛାଗଲା।`, "info");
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
  specialDraft.videoName = (up.name || file.name) + (specialDraft.mediaId ? ` (#${toOdiaNum(specialDraft.mediaId)})` : "");
  syncSpecialFormFields();
  setGalleryBannerStatus(`ବିଶେଷ ଭିଡିଓ ଅପଲୋଡ୍ ହେଲା${specialDraft.mediaId ? ` (ID: #${toOdiaNum(specialDraft.mediaId)})` : ""}।`, "success");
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
  const pubEl = document.getElementById("specialVideoPublished");
  const fileNameEl = document.getElementById("specialVideoFileName");
  const thumbNameEl = document.getElementById("specialVideoThumbName");
  const cancelBtn = document.getElementById("specialCancelEditBtn");

  if (headingEl) headingEl.textContent = editingSpecialIndex >= 0 ? "ବିଶେଷ ଭିଡିଓ ସମ୍ପାଦନ କରନ୍ତୁ" : "ନୂଆ ବିଶେଷ ଭିଡିଓ ଯୋଡ଼ନ୍ତୁ";
  if (titleEl) titleEl.value = specialDraft.title || "";
  if (dateEl) dateEl.value = specialDraft.eventDate || "";
  if (pubEl) pubEl.value = specialDraft.isPublished === true ? "true" : "false";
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

async function saveSpecialVideoDraft() {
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
    notify("ଦୟାକରି ମିଡିଆ ଲାଇବ୍ରେରୀରୁ ଏକ ବୈଧ ଭିଡିଓ ଫାଇଲ୍ ଅପଲୋଡ୍ କିମ୍ବା ଚୟନ କରନ୍ତୁ।");
    setGalleryBannerStatus("ବିଶେଷ ଭିଡିଓ ପାଇଁ ବୈଧ ସଂଖ୍ୟାତ୍ମକ mediaId ଆବଶ୍ୟକ।", "error");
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
    : { ok: false, error: "ଗ୍ୟାଲେରୀ contract ଲୋଡ୍ ହୋଇନାହିଁ।" };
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
      handleApiFailure(res, "ବିଶେଷ ଭିଡିଓ ସେଭ୍");
      setGalleryBannerStatus("ବିଶେଷ ଭିଡିଓ ସେଭ୍ ହୋଇପାରିଲା ନାହିଁ।", "error");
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

    if (editingSpecialIndex >= 0) {
      gallerySpecialVideos[editingSpecialIndex] = record;
    } else {
      gallerySpecialVideos.unshift(record);
    }
    resetSpecialVideoForm();
    setGalleryBannerStatus("ବିଶେଷ ଭିଡିଓ ଡ୍ରାଫ୍ଟ (DRAFT) ଭାବେ ସେଭ୍ ହେଲା। ପ୍ରକାଶ କରିବାକୁ 'ପ୍ରକାଶ କରନ୍ତୁ' କ୍ଲିକ୍ କରନ୍ତୁ।", "success");
    notify("ବିଶେଷ ଭିଡିଓ ଡ୍ରାଫ୍ଟ ଭାବେ ସେଭ୍ ହେଲା।");
  } finally {
    galleryBusyKeys.delete(busyKey);
    renderGalleryAdminPanel();
  }
}

async function toggleSpecialVideoPublish(idx) {
  const item = gallerySpecialVideos[idx];
  if (!item) return;
  if (hasBackendGalleryId(item)) {
    await toggleGalleryItemPublishState(item, "ବିଶେଷ ଭିଡିଓ");
    return;
  }
  item.isPublished = !item.isPublished;
  setGalleryBannerStatus("ପ୍ରକାଶନ ସ୍ଥିତି ବଦଳାଇବାକୁ ଭିଡିଓଟି /api/gallery/admin ରେ ସେଭ୍ ହେବା ଆବଶ୍ୟକ।", "info");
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
      noticeEl.innerHTML = `<span>${esc(galleryLoadError || "ଗ୍ୟାଲେରୀ ତାଲିକା ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ।")}</span><button type="button" class="admin-mini-btn" onclick="loadGalleryMetadataIfConfigured()">ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ</button>`;
    } else if (galleryStatusMessage) {
      noticeEl.hidden = false;
      if (galleryStatusTone === "error") noticeEl.classList.add("is-error");
      else if (galleryStatusTone === "success") noticeEl.classList.add("is-success");
      else if (galleryStatusTone === "loading") noticeEl.classList.add("is-loading");
      noticeEl.textContent = galleryStatusMessage;
    } else if (!isGalleryWriteContractReady()) {
      noticeEl.hidden = false;
      noticeEl.textContent = "ଗ୍ୟାଲେରୀ contract (window.PORTAL_GALLERY_CONTRACT) ଲୋଡ୍ ହୋଇନାହିଁ।";
    } else {
      noticeEl.hidden = true;
      noticeEl.textContent = "";
    }
  }

  const photosGrid = document.getElementById("adminGalleryPhotosGrid");
  if (photosGrid) {
    if (galleryLoadState === "loading" && !galleryPhotos.length) {
      photosGrid.innerHTML = `<div class="file-label" style="max-width:none;grid-column:1/-1;">ଫଟୋ ଲୋଡ୍ ହେଉଛି...</div>`;
    } else if (!galleryPhotos.length) {
      photosGrid.innerHTML = `<div class="file-label" style="max-width:none;grid-column:1/-1;">ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ଫଟୋ ଉପଲବ୍ଧ ନାହିଁ।</div>`;
    } else {
      photosGrid.innerHTML = galleryPhotos.map((item, idx) => {
        const pubClass = item.isPublished === false ? "is-unpub" : "is-pub";
        const pubText = item.isPublished === false ? "ଅପ୍ରକାଶିତ" : "ପ୍ରକାଶିତ";
        return `
          <div class="admin-media-card">
            <div class="admin-media-thumb-wrap">
              <img src="${esc(safeAdminMediaUrl(item.url))}" alt="ଗ୍ୟାଲେରୀ ଫଟୋ">
            </div>
            <div class="admin-media-card-actions">
              <button type="button" class="admin-mini-btn ${pubClass}" onclick="toggleGalleryPhotoPublish(${idx})">${pubText}</button>
              <button type="button" class="admin-mini-btn" onclick="deleteGalleryPhoto(${idx})">ଡିଲିଟ୍</button>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  const dailyList = document.getElementById("adminDailyVideosList");
  if (dailyList) {
    dailyList.innerHTML = GALLERY_DAILY_CATEGORIES.map((cat) => {
      const slot = getDailySlotModel(cat);
      const pubClass = slot.isPublished === false ? "is-unpub" : "is-pub";
      const pubText = slot.isPublished === false ? "ଅପ୍ରକାଶିତ" : "ପ୍ରକାଶିତ";
      return `
        <div class="admin-video-slot-card">
          <div class="admin-video-slot-thumb">
            ${renderVideoThumbMarkup(slot.url, slot.thumbnailUrl)}
          </div>
          <div class="admin-video-slot-body">
            <div class="admin-video-slot-head">
              <h4 class="admin-video-slot-title">${esc(cat.label)}</h4>
              <span class="niti-pill ${slot.url ? (slot.isPublished === false ? "pill-upcoming" : "pill-live") : "pill-pending"}">${slot.url ? pubText : "ଖାଲି"}</span>
            </div>
            <div class="grid-2">
              <div class="field">
                <label>ଭିଡିଓ ନାମ</label>
                <input type="text" value="${esc(slot.title)}" oninput="onDailyVideoFieldChange('${cat.key}', 'title', this.value)">
              </div>
              <div class="field">
                <label>ରେକର୍ଡିଂ / ଘଟଣା ତାରିଖ</label>
                <input type="date" value="${esc(slot.eventDate)}" oninput="onDailyVideoFieldChange('${cat.key}', 'eventDate', this.value)">
              </div>
            </div>
            <div class="photo-row">
              <label class="upload-btn">
                <i class="fa fa-upload" aria-hidden="true"></i> ଭିଡିଓ ଅପଲୋଡ୍
                <input type="file" accept="video/*" onchange="onDailyVideoUpload('${cat.key}', this)">
              </label>
              <label class="upload-btn">
                <i class="fa-regular fa-image" aria-hidden="true"></i> ଥମ୍ବନେଲ୍ ବଦଳାନ୍ତୁ
                <input type="file" accept="image/*" onchange="onDailyThumbUpload('${cat.key}', this)">
              </label>
              ${slot.thumbnailUrl ? `<button type="button" class="admin-mini-btn" onclick="clearDailyThumb('${cat.key}')">ସ୍ୱୟଂଚାଳିତ ଥମ୍ବନେଲ୍</button>` : ""}
            </div>
            <div class="editor-actions">
              <button type="button" class="admin-mini-btn ${pubClass}" onclick="toggleDailyVideoPublish('${cat.key}')">${slot.isPublished === false ? "ପ୍ରକାଶ କରନ୍ତୁ" : "ଅପ୍ରକାଶ କରନ୍ତୁ"}</button>
              <button type="button" class="admin-mini-btn" onclick="deleteDailyVideo('${cat.key}')">ଡିଲିଟ୍</button>
              <button type="button" class="action-btn" onclick="saveDailyVideo('${cat.key}')">ସେଭ୍</button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  const specialList = document.getElementById("adminSpecialVideosList");
  if (specialList) {
    if (galleryLoadState === "loading" && !gallerySpecialVideos.length) {
      specialList.innerHTML = `<div class="file-label" style="max-width:none;">ବିଶେଷ ଭିଡିଓ ଲୋଡ୍ ହେଉଛି...</div>`;
    } else if (!gallerySpecialVideos.length) {
      specialList.innerHTML = `<div class="file-label" style="max-width:none;">କୌଣସି ବିଶେଷ ଭିଡିଓ ଯୋଡ଼ାଯାଇନାହିଁ।</div>`;
    } else {
      specialList.innerHTML = gallerySpecialVideos.map((item, idx) => {
        const pubClass = item.isPublished === false ? "is-unpub" : "is-pub";
        const pubText = item.isPublished === false ? "ଅପ୍ରକାଶିତ" : "ପ୍ରକାଶିତ";
        return `
          <div class="admin-video-slot-card">
            <div class="admin-video-slot-thumb">
              ${renderVideoThumbMarkup(item.url, item.thumbnailUrl)}
            </div>
            <div class="admin-video-slot-body">
              <div class="admin-video-slot-head">
                <h4 class="admin-video-slot-title">${esc(item.title)}</h4>
                <span class="niti-pill ${item.isPublished === false ? "pill-upcoming" : "pill-live"}">${pubText}</span>
              </div>
              <div class="file-label" style="max-width:none;">ତାରିଖ: ${esc(formatHundiDateDDMMYYYY(item.eventDate))}</div>
              <div class="editor-actions">
                <button type="button" class="admin-mini-btn" onclick="editSpecialVideo(${idx})">ସମ୍ପାଦନ</button>
                <button type="button" class="admin-mini-btn ${pubClass}" onclick="toggleSpecialVideoPublish(${idx})">${item.isPublished === false ? "ପ୍ରକାଶ କରନ୍ତୁ" : "ଅପ୍ରକାଶ କରନ୍ତୁ"}</button>
                <button type="button" class="admin-mini-btn" onclick="deleteSpecialVideo(${idx})">ଡିଲିଟ୍</button>
              </div>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  const libList = document.getElementById("adminMediaLibraryList");
  const libCount = document.getElementById("adminMediaLibraryCount");
  if (libCount) {
    libCount.textContent = `ମୋଟ ଫାଇଲ୍: ${toOdiaNum(mediaLibrary.length)}`;
  }
  if (libList) {
    if (!mediaLibrary.length) {
      libList.innerHTML = `<div class="file-label" style="max-width:none;grid-column:1/-1;">ବ୍ୟାକଏଣ୍ଡରେ କୌଣସି ମିଡିଆ ଫାଇଲ୍ ନାହିଁ।</div>`;
    } else {
      libList.innerHTML = mediaLibrary.slice(0, 24).map((m, rawIdx) => {
        if (!m || typeof m !== "object") return "";
        const rawUrl = m.url || m.fileUrl || m.mediaUrl || m.secureUrl || "";
        const safeUrl = safeAdminMediaUrl(rawUrl);
        const mediaId = getNumericMediaId(m.id ?? m.mediaId);
        const name = m.fileName || m.originalFilename || m.name || (safeUrl ? safeUrl.split("/").pop() : "ମିଡିଆ");
        const kind = getMediaEntryKind(m);
        const isVid = kind === "VIDEO";
        const thumb = isVid ? (autoVideoThumbFromUrl(safeUrl) || "../../../../images/srimandir.jpg") : (safeUrl || "../../../../images/srimandir.jpg");
        const idTag = mediaId !== null ? ` #${toOdiaNum(mediaId)}` : "";
        const actionsHtml = mediaId !== null
          ? (isVid
            ? `<button type="button" class="admin-mini-btn" onclick="selectMediaLibraryAsset(${rawIdx}, 'special-video')">ଭିଡିଓ ବାଛନ୍ତୁ</button>`
            : `<button type="button" class="admin-mini-btn" onclick="selectMediaLibraryAsset(${rawIdx}, 'photo')">ଫଟୋ ଯୋଡ଼ନ୍ତୁ</button><button type="button" class="admin-mini-btn" onclick="selectMediaLibraryAsset(${rawIdx}, 'special-poster')">ଥମ୍ବନେଲ୍</button>`)
          : "";
        return `
          <div class="admin-lib-item">
            <img src="${esc(thumb)}" alt="">
            <div class="admin-lib-meta">
              <span class="admin-lib-name">${esc(name)}</span>
              <span class="admin-lib-type">${isVid ? "ଭିଡିଓ" : "ଫଟୋ"}${esc(idTag)}</span>
              ${actionsHtml ? `<div class="editor-actions" style="margin-top:4px;gap:4px;flex-wrap:wrap;justify-content:flex-start;">${actionsHtml}</div>` : ""}
            </div>
          </div>
        `;
      }).join("");
    }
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
  renderAll();
  setAuthUi(false, "ସେସନ୍ ଯାଞ୍ଚ ହେଉଛି...", "loading");
  const api = window.PortalAPI;
  if (!api) {
    setAuthUi(false, "API କ୍ଲାଏଣ୍ଟ ଲୋଡ୍ ହୋଇନାହିଁ।", "error");
    return;
  }
  const session = await api.checkAdminSession();
  if (session.authenticated && session.authorized) {
    setAuthUi(true, "");
    await loadAllFromBackend();
    return;
  }
  if (session.authenticated && !session.authorized) {
    setAuthUi(false, "ଏହି ଖାତାରେ ADMIN ଅଧିକାର ନାହିଁ।", "error");
    return;
  }
  setAuthUi(
    false,
    session.error ? `ସେସନ୍ ଯାଞ୍ଚ ତ୍ରୁଟି: ${session.error}` : "ପ୍ରଶାସନିକ ପରିଚାଳନା ପାଇଁ ଦୟାକରି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।",
    session.error ? "error" : "info"
  );
}

document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      handleAdminLogin();
    });
  }
  bootAdmin();
});
