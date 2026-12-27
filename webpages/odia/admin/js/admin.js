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
  }
};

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

function setAuthUi(loggedIn, message) {
  isAuthenticated = Boolean(loggedIn);
  const authGate = document.getElementById("adminAuthGate");
  const logoutBtn = document.getElementById("adminLogoutBtn");
  const saveWrap = document.querySelector(".save-only-wrap");
  const msgEl = document.getElementById("adminAuthMessage");

  if (msgEl) msgEl.textContent = message || "";
  if (authGate) authGate.classList.toggle("active", !isAuthenticated);
  if (logoutBtn) logoutBtn.style.display = isAuthenticated ? "inline-flex" : "none";
  if (saveWrap) saveWrap.style.display = isAuthenticated ? "" : "none";

  document.querySelectorAll(".panel").forEach((p) => {
    if (p.id === "adminAuthGate") return;
    p.classList.toggle("active", isAuthenticated && p.id === "panel-" + currentTab);
  });
}

function handleApiFailure(res, contextLabel) {
  if (res && res.unauthenticated) {
    setAuthUi(false, "ସେସନ୍ ସମାପ୍ତ ହୋଇଛି। ଦୟାକରି ପୁଣି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।");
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
    notify("API କ୍ଲାଏଣ୍ଟ ଲୋଡ୍ ହୋଇନାହିଁ");
    return;
  }
  const user = document.getElementById("adminUsername").value;
  const pass = document.getElementById("adminPassword").value;
  const loginBtn = document.getElementById("adminLoginBtn");
  const msgEl = document.getElementById("adminAuthMessage");
  if (loginBtn) loginBtn.disabled = true;
  if (msgEl) msgEl.textContent = "ଲଗ୍‌ଇନ୍ ଯାଞ୍ଚ ହେଉଛି...";

  const res = await api.login(user, pass);
  if (loginBtn) loginBtn.disabled = false;

  if (!res.ok) {
    setAuthUi(false, res.error || "ଲଗ୍‌ଇନ୍ ବିଫଳ ହୋଇଛି।");
    notify(res.error || "ଲଗ୍‌ଇନ୍ ବିଫଳ");
    return;
  }

  document.getElementById("adminPassword").value = "";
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
  backendSynced = false;
  setAuthUi(false, "ଆପଣ ସଫଳତାର ସହ ଲଗ୍‌ଆଉଟ୍ ହୋଇଛନ୍ତି।");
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

function adaptAdminTimelineItem(item, idx, prefix) {
  const api = window.PortalAPI;
  const mapped = api && (prefix === "n" ? api.mapNitiItemFromApi(item, idx) : api.mapMahaprasadaItemFromApi(item, idx));
  return {
    id: item.id !== undefined && item.id !== null ? item.id : `${prefix}-${idx + 1}`,
    backendId: item.id !== undefined && item.id !== null ? item.id : null,
    no: (mapped && mapped.no) || (idx + 1),
    customNoMode: false,
    title: (mapped && mapped.title) || item.title || "",
    customTitle: "",
    isCustom: false,
    status: (mapped && mapped.status) || "ଅପେକ୍ଷାରତ",
    startH: "05",
    startM: "00",
    startP: "AM",
    endH: "06",
    endM: "00",
    endP: "AM",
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
      isPublished: state.hundi.isPublished !== false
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
  state[listKey][idx][key] = val;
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
    : (data.url || data.fileUrl || data.mediaUrl || data.path || data.location || "");
  if (!rawUrl) {
    notify("ଫଟୋ ଅପଲୋଡ୍ ସଫଳ ହେଲା କିନ୍ତୁ URL ମିଳିଲା ନାହିଁ");
    return null;
  }
  return { url: api.resolveMediaUrl(rawUrl), name: data.fileName || data.originalFilename || file.name };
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
  if (!rawDate) return "--:--";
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
      span.textContent = val ? `ତାରିଖ: ${formatHundiDateDDMMYYYY(val)}` : "ତାରିଖ: --:--";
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
}

function renderAll() {
  updateHeaderChrome();
  renderHomeOverview();
  renderTimeline("niti");
  renderTimeline("mahaprasada");
  renderSections();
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
  setAuthUi(false, "ସେସନ୍ ଯାଞ୍ଚ ହେଉଛି...");
  const api = window.PortalAPI;
  if (!api) {
    setAuthUi(false, "API କ୍ଲାଏଣ୍ଟ ଲୋଡ୍ ହୋଇନାହିଁ।");
    return;
  }
  const session = await api.checkAdminSession();
  if (session.authenticated && session.authorized) {
    setAuthUi(true, "");
    await loadAllFromBackend();
    return;
  }
  if (session.authenticated && !session.authorized) {
    setAuthUi(false, "ଏହି ଖାତାରେ ADMIN ଅଧିକାର ନାହିଁ।");
    return;
  }
  setAuthUi(false, session.error ? `ସେସନ୍ ଯାଞ୍ଚ ତ୍ରୁଟି: ${session.error}` : "ପ୍ରଶାସନିକ ପରିଚାଳନା ପାଇଁ ଦୟାକରି ଲଗ୍‌ଇନ୍ କରନ୍ତୁ।");
}

document.addEventListener("DOMContentLoaded", function () {
  const passInput = document.getElementById("adminPassword");
  if (passInput) {
    passInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") handleAdminLogin();
    });
  }
  bootAdmin();
});
