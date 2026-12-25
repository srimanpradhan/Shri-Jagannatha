const STORAGE_KEY = "sri_mandira_portal_data_v1";
let backendLoaded = false;

const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

const DEFAULT_MAHA_ITEMS = [
  { id: "m-1", no: 1, title: "ସକାଳ ଧୂପ ପୂଜା", status: "ଚାଲୁଅଛି", startH: "01", startM: "05", startP: "PM", endH: "01", endM: "15", endP: "PM", photo: "../../../images/logo/srimandir.jpg", info: "ସକାଳ ଧୂପ ପୂଜା ଓ ମହାପ୍ରସାଦ ସେବା।" },
  { id: "m-2", no: 2, title: "ପ୍ରଥମ ଭୋଗ ମଣ୍ଡପ ପୂଜା", status: "ଅପେକ୍ଷାରତ", startH: "02", startM: "00", startP: "PM", endH: "02", endM: "30", endP: "PM", photo: "../../../images/logo/srimandir.jpg", info: "ପ୍ରଥମ ଭୋଗ ମଣ୍ଡପ ପୂଜା।" },
  { id: "m-3", no: 3, title: "ମଧ୍ୟାହ୍ନ ଧୂପ ପୂଜା", status: "ଅପେକ୍ଷାରତ", startH: "03", startM: "00", startP: "PM", endH: "03", endM: "30", endP: "PM", photo: "../../../images/logo/srimandir.jpg", info: "ମଧ୍ୟାହ୍ନ ଧୂପ ପୂଜା।" },
  { id: "m-4", no: 4, title: "ଦ୍ୱିତୀୟ ଭୋଗ ମଣ୍ଡପ ପୂଜା", status: "ଅପେକ୍ଷାରତ", startH: "04", startM: "30", startP: "PM", endH: "05", endM: "00", endP: "PM", photo: "../../../images/logo/srimandir.jpg", info: "ଦ୍ୱିତୀୟ ଭୋଗ ମଣ୍ଡପ ପୂଜା।" },
  { id: "m-5", no: 5, title: "ସନ୍ଧ୍ୟା ଧୂପ ପୂଜା", status: "ଅପେକ୍ଷାରତ", startH: "07", startM: "30", startP: "PM", endH: "08", endM: "00", endP: "PM", photo: "../../../images/logo/srimandir.jpg", info: "ସନ୍ଧ୍ୟା ଧୂପ ପୂଜା।" }
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtTime(item) {
  if (item.startTime || item.endTime) {
    return {
      start: toOdiaNum((item.startTime && String(item.startTime).trim()) || "--:--"),
      end: toOdiaNum((item.endTime && String(item.endTime).trim()) || "--:--")
    };
  }
  const s = `${toOdiaNum(item.startH || "--")}:${toOdiaNum(item.startM || "--")} ${item.startP || ""}`.trim();
  const e = `${toOdiaNum(item.endH || "--")}:${toOdiaNum(item.endM || "--")} ${item.endP || ""}`.trim();
  return { start: s || "--:--", end: e || "--:--" };
}

function getStatusMeta(status) {
  if (status === "ଚାଲୁଅଛି" || status === "live") {
    return { rowClass: "is-live", pillClass: "pill-live", pillLabel: "ଚାଲୁଅଛି", iconClass: "fa-solid fa-play" };
  }
  if (status === "ଆଗାମୀ" || status === "upcoming") {
    return { rowClass: "", pillClass: "pill-upcoming", pillLabel: "ଆଗାମୀ", iconClass: "fa-regular fa-clock" };
  }
  if (status === "ସମ୍ପୂର୍ଣ୍ଣ" || status === "done") {
    return { rowClass: "is-done", pillClass: "pill-done", pillLabel: "ସମ୍ପୂର୍ଣ୍ଣ", iconClass: "fa-solid fa-check" };
  }
  return { rowClass: "", pillClass: "pill-pending", pillLabel: status || "ଅପେକ୍ଷାରତ", iconClass: "fa-solid fa-check" };
}

function loadLocalItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.mahaprasada) && parsed.mahaprasada.length) {
        return parsed.mahaprasada;
      }
    }
  } catch (_) {}
  return DEFAULT_MAHA_ITEMS;
}

const timelineListEl = document.getElementById("mahaTimelineList");
const mahaModalBackdrop = document.getElementById("mahaModalBackdrop");
const mahaModalTitle = document.getElementById("mahaModalTitle");
const mahaModalPhoto = document.getElementById("mahaModalPhoto");
const mahaModalInfo = document.getElementById("mahaModalInfo");
const mahaModalClose = document.getElementById("mahaModalClose");
const mahaModalOk = document.getElementById("mahaModalOk");

let currentItems = loadLocalItems();

function openMahaPopup(item) {
  const title = (item.isCustom ? item.customTitle : item.title) || "ମହାପ୍ରସାଦ ବିବରଣୀ";
  mahaModalTitle.textContent = title;
  mahaModalPhoto.src = (item.photo && item.photo.trim()) ? item.photo.trim() : "../../../images/logo/srimandir.jpg";
  mahaModalPhoto.alt = title;
  mahaModalInfo.textContent = item.info || "";

  mahaModalBackdrop.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeMahaPopup() {
  mahaModalBackdrop.classList.remove("show");
  document.body.style.overflow = "";
}

function renderMahaTimeline(items) {
  currentItems = Array.isArray(items) && items.length ? items : DEFAULT_MAHA_ITEMS;

  timelineListEl.innerHTML = currentItems.map((item, idx) => {
    const meta = getStatusMeta(item.status);
    const safeId = escapeHtml(item.id || `maha_${idx}`);
    const displayNo = toOdiaNum(item.no ?? (idx + 1));
    const rawTitle = (item.isCustom ? item.customTitle : item.title) || "ମହାପ୍ରସାଦ";
    const times = fmtTime(item);

    return `
      <div class="timeline-row ${meta.rowClass}">
        <div class="node-col">
          <span class="step-badge">${escapeHtml(displayNo)}</span>
        </div>

        <button type="button" class="niti-item-box" data-maha-id="${safeId}">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${escapeHtml(rawTitle)}</h3>
            <span class="niti-pill ${meta.pillClass}">${escapeHtml(meta.pillLabel)}</span>
          </div>

          <div class="niti-time-line">
            <span><i class="fa-regular fa-clock"></i> ଆରମ୍ଭ ସମୟ: ${escapeHtml(times.start)}</span>
            <span><i class="fa-regular fa-hourglass-half"></i> ସମାପନ ସମୟ: ${escapeHtml(times.end)}</span>
          </div>
        </button>

        <div class="right-mark-col">
          <span class="right-status-icon"><i class="${meta.iconClass}"></i></span>
        </div>
      </div>
    `;
  }).join("");

  timelineListEl.querySelectorAll(".niti-item-box").forEach((btn) => {
    btn.addEventListener("click", function () {
      const targetId = this.getAttribute("data-maha-id");
      const found = currentItems.find((x, i) => String(x.id || `maha_${i}`) === targetId);
      if (found) openMahaPopup(found);
    });
  });
}

async function initMahaprasada() {
  renderMahaTimeline(loadLocalItems());
  const api = window.PortalAPI;
  if (!api) return;

  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  const itemsRes = await api.getPublishedMahaprasadaItems();

  if (itemsRes && itemsRes.ok && Array.isArray(itemsRes.data) && itemsRes.data.length) {
    backendLoaded = true;
    const filteredItems = api.filterByLanguage(itemsRes.data, activeLang);
    const mapped = filteredItems.map((x, i) => api.mapMahaprasadaItemFromApi(x, i)).filter(Boolean);
    if (mapped.length) {
      renderMahaTimeline(mapped);
      return;
    }
  }
  // Keep the 5 original Mahaprasada timeline boxes visible when backend has no published items yet
}

(function () {
  const backBtn = document.getElementById("backHomeLink");
  const homeUrl = "home.html";
  if (backBtn) {
    backBtn.addEventListener("click", function (e) {
      e.preventDefault();
      backBtn.blur();
      window.location.href = homeUrl;
    });
  }
  window.addEventListener("pageshow", function () {
    if (backBtn) backBtn.blur();
  });
})();

mahaModalClose.addEventListener("click", closeMahaPopup);
mahaModalOk.addEventListener("click", closeMahaPopup);
mahaModalBackdrop.addEventListener("click", function (e) {
  if (e.target === mahaModalBackdrop) closeMahaPopup();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && mahaModalBackdrop.classList.contains("show")) {
    closeMahaPopup();
  }
});

window.addEventListener("storage", function (e) {
  if (!backendLoaded && e.key === STORAGE_KEY) {
    renderMahaTimeline(loadLocalItems());
  }
});

window.addEventListener("DOMContentLoaded", initMahaprasada);
