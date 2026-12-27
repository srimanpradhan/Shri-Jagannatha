const PORTAL_STORAGE_KEY = "sri_mandira_portal_data_v1";
let backendLoaded = false;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getStateMeta(state) {
  if (state === "live") {
    return {
      rowClass: "is-live",
      pillClass: "pill-live",
      pillLabel: "ଚାଲୁଅଛି",
      iconClass: "fa-solid fa-play"
    };
  }
  if (state === "upcoming") {
    return {
      rowClass: "",
      pillClass: "pill-upcoming",
      pillLabel: "ଆଗାମୀ",
      iconClass: "fa-regular fa-clock"
    };
  }
  if (state === "done") {
    return {
      rowClass: "is-done",
      pillClass: "pill-done",
      pillLabel: "ସମ୍ପୂର୍ଣ୍ଣ",
      iconClass: "fa-solid fa-check"
    };
  }
  return {
    rowClass: "",
    pillClass: "pill-pending",
    pillLabel: "ଅପେକ୍ଷାରତ",
    iconClass: "fa-solid fa-check"
  };
}

const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

function formatScheduleDate(rawDate) {
  const value = String(rawDate || "").trim();
  if (!value) return "--:--";
  const match = value.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (!match) return toOdiaNum(value);
  return toOdiaNum(`${match[3].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[1]}`);
}

function readStoredNitiDate() {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.nitiDate === "string" ? parsed.nitiDate.trim() : "";
  } catch (_) {
    return "";
  }
}

function extractBackendDate(items) {
  if (!Array.isArray(items)) return "";
  for (const item of items) {
    const raw = item && (item.scheduleDate || item.nitiDate || item.date);
    if (raw && String(raw).trim()) return String(raw).trim();
  }
  return "";
}

let backendNitiDate = "";

const timelineListEl = document.getElementById("nitiTimelineList");
const nitiDateTextEl = document.getElementById("nitiDateText");
const nitiModalBackdrop = document.getElementById("nitiModalBackdrop");
const nitiModalTitle = document.getElementById("nitiModalTitle");
const nitiModalPhoto = document.getElementById("nitiModalPhoto");
const nitiModalInfo = document.getElementById("nitiModalInfo");
const nitiModalClose = document.getElementById("nitiModalClose");
const nitiModalOk = document.getElementById("nitiModalOk");

function renderNitiDate(rawDateOverride) {
  if (!nitiDateTextEl) return;
  const span = nitiDateTextEl.querySelector("span") || nitiDateTextEl;
  const rawDate = rawDateOverride !== undefined
    ? rawDateOverride
    : (backendNitiDate || readStoredNitiDate());
  span.textContent = `ତାରିଖ: ${formatScheduleDate(rawDate)}`;
}

let currentItems = [];
let userHasScrolled = false;
let hasAutoScrolled = false;

const EMPTY_NITI_MESSAGE = "ବର୍ତ୍ତମାନ କୌଣସି ନୀତି ଅପଡେଟ୍ ହୋଇନାହିଁ।";
const UNAVAILABLE_NITI_MESSAGE = "ବର୍ତ୍ତମାନ ନୀତି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ। ଦୟାକରି କିଛି ସମୟ ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।";

function markUserScrolled() {
  userHasScrolled = true;
}

window.addEventListener("touchstart", markUserScrolled, { passive: true, once: true });
window.addEventListener("wheel", markUserScrolled, { passive: true, once: true });
window.addEventListener("keydown", markUserScrolled, { passive: true, once: true });

function scrollToCurrentNiti() {
  if (hasAutoScrolled || userHasScrolled || !timelineListEl) return;
  const liveRow = timelineListEl.querySelector(".timeline-row.is-live");
  if (!liveRow) return;
  hasAutoScrolled = true;
  const doScroll = () => {
    if (userHasScrolled) return;
    if (typeof liveRow.scrollIntoView === "function") {
      liveRow.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => requestAnimationFrame(doScroll));
  } else {
    doScroll();
  }
}

function renderNitiLoadingSkeleton(count = 4) {
  currentItems = [];
  if (!timelineListEl) return;
  timelineListEl.setAttribute("aria-busy", "true");
  const rows = [];
  for (let i = 0; i < count; i++) {
    rows.push(`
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
    `);
  }
  timelineListEl.innerHTML = rows.join("");
}

function renderNitiEmpty(message) {
  currentItems = [];
  if (!timelineListEl) return;
  timelineListEl.removeAttribute("aria-busy");
  timelineListEl.innerHTML = `<p class="empty-state-message" role="status">${escapeHtml(message)}</p>`;
}

function extractPlainInfo(item) {
  const raw = item.info !== undefined ? item.info : (item.infoHtml || "");
  return String(raw)
    .replace(/\{\{term:([a-zA-Z0-9_-]+)\}\}/g, "$1")
    .replace(/<[^>]*>/g, "");
}

function openNitiPopup(item) {
  nitiModalTitle.textContent = item.title || "ନୀତି ବିବରଣୀ";
  nitiModalPhoto.src = (item.photo && item.photo.trim()) ? item.photo.trim() : "../../../images/logo/srimandir.jpg";
  nitiModalPhoto.alt = item.title || "ନୀତି ଫଟୋ";
  nitiModalInfo.textContent = extractPlainInfo(item);

  nitiModalBackdrop.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeNitiPopup() {
  nitiModalBackdrop.classList.remove("show");
  document.body.style.overflow = "";
}

function renderNitiTimeline(itemsOverride, emptyMessage) {
  if (emptyMessage) {
    renderNitiEmpty(emptyMessage);
    return;
  }

  const items = Array.isArray(itemsOverride) ? itemsOverride : [];
  if (!items.length) {
    renderNitiEmpty(EMPTY_NITI_MESSAGE);
    return;
  }

  currentItems = items;
  if (timelineListEl) timelineListEl.removeAttribute("aria-busy");

  timelineListEl.innerHTML = currentItems.map((item, idx) => {
    const meta = getStateMeta(item.state);
    const safeId = escapeHtml(item.id || `niti_${idx}`);
    const safeTitle = escapeHtml(item.title || "");
    const safeStart = escapeHtml((item.startTime && String(item.startTime).trim()) || "--:--");
    const safeEnd = escapeHtml((item.endTime && String(item.endTime).trim()) || "--:--");
    return `
      <div class="timeline-row ${meta.rowClass}">
        <div class="node-col">
          <span class="step-badge">${idx + 1}</span>
        </div>

        <button type="button" class="niti-item-box" data-niti-id="${safeId}">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${safeTitle}</h3>
            <span class="niti-pill ${meta.pillClass}">${meta.pillLabel}</span>
          </div>

          <div class="niti-time-line">
            <span><i class="fa-regular fa-clock"></i> ଆରମ୍ଭ ସମୟ: ${safeStart}</span>
            <span><i class="fa-regular fa-hourglass-half"></i> ସମାପନ ସମୟ: ${safeEnd}</span>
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
      const targetId = this.getAttribute("data-niti-id");
      const found = currentItems.find((x, i) => String(x.id || `niti_${i}`) === targetId);
      if (found) openNitiPopup(found);
    });
  });

  scrollToCurrentNiti();
}

let nitiLoadSeq = 0;

async function loadNitiFromBackend() {
  const reqId = ++nitiLoadSeq;
  const api = window.PortalAPI;
  if (!api) {
    backendLoaded = false;
    backendNitiDate = "";
    renderNitiDate();
    renderNitiEmpty(UNAVAILABLE_NITI_MESSAGE);
    return;
  }
  const isOccasional = window.location.hash === "#occasional";
  const segment = isOccasional ? "occasional" : ((document.documentElement.getAttribute("lang") || "or").toLowerCase());
  try {
    const res = await api.getPublishedNitiItems(segment);
    if (reqId !== nitiLoadSeq) return;
    if (res && res.ok && Array.isArray(res.data)) {
      if (res.data.length > 0) {
        backendLoaded = true;
        backendNitiDate = extractBackendDate(res.data);
        renderNitiDate();
        const mapped = res.data.map((item, idx) => api.mapNitiItemFromApi(item, idx)).filter(Boolean);
        if (mapped.length > 0) {
          renderNitiTimeline(mapped);
          return;
        }
      }
      backendLoaded = true;
      backendNitiDate = "";
      renderNitiDate();
      renderNitiEmpty(EMPTY_NITI_MESSAGE);
      return;
    }
    backendLoaded = false;
    backendNitiDate = "";
    renderNitiDate();
    renderNitiEmpty(UNAVAILABLE_NITI_MESSAGE);
  } catch (_) {
    if (reqId !== nitiLoadSeq) return;
    backendLoaded = false;
    backendNitiDate = "";
    renderNitiDate();
    renderNitiEmpty(UNAVAILABLE_NITI_MESSAGE);
  }
}

nitiModalClose.addEventListener("click", closeNitiPopup);
nitiModalOk.addEventListener("click", closeNitiPopup);
nitiModalBackdrop.addEventListener("click", function (e) {
  if (e.target === nitiModalBackdrop) closeNitiPopup();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && nitiModalBackdrop.classList.contains("show")) {
    closeNitiPopup();
  }
});

window.addEventListener("storage", function (e) {
  if (e.key === PORTAL_STORAGE_KEY || e.key === null) {
    if (!backendNitiDate) renderNitiDate();
  }
});

window.addEventListener("hashchange", function () {
  hasAutoScrolled = false;
  userHasScrolled = false;
  renderNitiLoadingSkeleton(4);
  loadNitiFromBackend();
});

window.addEventListener("DOMContentLoaded", function () {
  renderNitiDate();
  renderNitiLoadingSkeleton(4);
  loadNitiFromBackend();
});
