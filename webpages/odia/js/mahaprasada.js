const STORAGE_KEY = "sri_mandira_portal_data_v1";
let backendLoaded = false;

const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toAsciiDigits(val) {
  return String(val ?? "").replace(/[୦-୯]/g, (ch) => {
    const idx = ODIA_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

function parseClockParts(rawTime) {
  let clean = toAsciiDigits(rawTime).trim();
  if (!clean || /^[-—–:\s]+$/.test(clean)) return null;
  const isoMatch = clean.match(/T(\d{1,2}):(\d{2})(?::(\d{2}))?/i);
  if (isoMatch) clean = `${isoMatch[1]}:${isoMatch[2]}`;
  clean = clean.replace(/\bA\.?\s*M\.?\b/gi, "AM").replace(/\bP\.?\s*M\.?\b/gi, "PM");
  const match = clean.match(/^(\d{1,2})[:.](\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[4] ? match[4].toUpperCase() : "";
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || minute > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === "AM") hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  } else if (hour > 23) {
    return null;
  }
  return { hour24: hour, minute };
}

function formatParts12h(parts) {
  if (!parts) return "";
  const period = parts.hour24 >= 12 ? "PM" : "AM";
  const h12 = parts.hour24 % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")} ${period}`;
}

function addMinutesToParts(parts, deltaMin) {
  if (!parts) return null;
  const total = ((parts.hour24 * 60 + parts.minute + deltaMin) % 1440 + 1440) % 1440;
  return { hour24: Math.floor(total / 60), minute: total % 60 };
}

function resolveDisplayEndTime(item) {
  if (item.endTime && String(item.endTime).trim()) return String(item.endTime).trim();
  if (item.endH && String(item.endH).trim()) {
    return `${item.endH}:${item.endM || "00"} ${item.endP || ""}`.trim();
  }
  // Fallback if an existing backend record only populated startTime
  if (item.startTime && String(item.startTime).trim()) return String(item.startTime).trim();
  return "";
}

function getStatusMeta(status) {
  if (status === "ଚାଲୁଅଛି" || status === "live") {
    return { rowClass: "is-live", state: "live", iconClass: "fa-solid fa-play" };
  }
  if (status === "ସମ୍ପୂର୍ଣ୍ଣ" || status === "done") {
    return { rowClass: "is-done", state: "done", iconClass: "fa-solid fa-check" };
  }
  return { rowClass: "", state: "upcoming", iconClass: "fa-regular fa-clock" };
}

function formatScheduleDate(rawDate) {
  const value = String(rawDate || "").trim();
  if (!value) return "_";
  const match = value.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (!match) return toOdiaNum(value);
  return toOdiaNum(`${match[3].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[1]}`);
}

function readStoredMahaDate() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.mahaDate === "string" ? parsed.mahaDate.trim() : "";
  } catch (_) {
    return "";
  }
}

function extractBackendDate(items) {
  if (!Array.isArray(items)) return "";
  for (const item of items) {
    const raw = item && (item.scheduleDate || item.mahaDate || item.mahaprasadaDate || item.date);
    if (raw && String(raw).trim()) return String(raw).trim();
  }
  return "";
}

let backendMahaDate = "";

const timelineListEl = document.getElementById("mahaTimelineList");
const mahaDateTextEl = document.getElementById("mahaDateText");

function renderMahaDate(rawDateOverride) {
  if (!mahaDateTextEl) return;
  const span = mahaDateTextEl.querySelector("span") || mahaDateTextEl;
  const rawDate = rawDateOverride !== undefined
    ? rawDateOverride
    : (backendMahaDate || readStoredMahaDate());
  span.textContent = `ତାରିଖ: ${formatScheduleDate(rawDate)}`;
}

let currentItems = [];
let userHasScrolled = false;
let hasAutoScrolled = false;

const EMPTY_MAHA_MESSAGE = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";
const UNAVAILABLE_MAHA_MESSAGE = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";

function markUserScrolled() {
  userHasScrolled = true;
}

window.addEventListener("touchstart", markUserScrolled, { passive: true, once: true });
window.addEventListener("wheel", markUserScrolled, { passive: true, once: true });
window.addEventListener("keydown", markUserScrolled, { passive: true, once: true });

function scrollToCurrentMahaprasada() {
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

function renderMahaLoadingSkeleton(count = 4) {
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

function renderMahaEmpty(message) {
  currentItems = [];
  if (!timelineListEl) return;
  timelineListEl.removeAttribute("aria-busy");
  timelineListEl.innerHTML = `<p class="empty-state-message" role="status">${escapeHtml(message)}</p>`;
}

function renderMahaTimeline(items) {
  if (!Array.isArray(items) || !items.length) {
    renderMahaEmpty(EMPTY_MAHA_MESSAGE);
    return;
  }

  currentItems = items;
  if (timelineListEl) timelineListEl.removeAttribute("aria-busy");

  const rawStates = currentItems.map((item) => {
    const s = String(item.state || item.status || "").toLowerCase();
    if (s === "live" || s === "ଚାଲୁଅଛି") return "live";
    if (s === "done" || s === "ସମ୍ପୂର୍ଣ୍ଣ") return "done";
    if (s === "pending" || s === "ଅପେକ୍ଷାରତ") return "pending";
    return "upcoming";
  });

  const lastLiveIdx = rawStates.lastIndexOf("live");
  let designatedNextIdx = -1;
  if (lastLiveIdx >= 0) {
    for (let i = lastLiveIdx + 1; i < rawStates.length; i++) {
      if (rawStates[i] !== "live" && rawStates[i] !== "done") {
        designatedNextIdx = i;
        break;
      }
    }
  }
  if (designatedNextIdx === -1) {
    for (let i = 0; i < rawStates.length; i++) {
      if (rawStates[i] === "upcoming") {
        designatedNextIdx = i;
        break;
      }
    }
  }

  timelineListEl.innerHTML = currentItems.map((item, idx) => {
    const rawState = rawStates[idx];
    let state = rawState;
    if (rawState === "upcoming" || rawState === "pending") {
      state = idx === designatedNextIdx ? "upcoming" : "pending";
    }
    const meta = getStatusMeta(state);
    const pillClass = state === "live" ? "pill-live" : (state === "done" ? "pill-done" : (state === "pending" ? "pill-pending" : "pill-upcoming"));
    const pillLabel = state === "live" ? "ଚାଲୁଅଛି" : (state === "done" ? "ସମ୍ପୂର୍ଣ୍ଣ" : (state === "pending" ? "ଅପେକ୍ଷାରତ" : "ଆଗାମୀ"));
    const displayNo = toOdiaNum(item.no ?? (idx + 1));
    const badgeHtml = state === "done"
      ? `<i class="fa-solid fa-check" aria-hidden="true"></i>`
      : escapeHtml(displayNo);
    const rawTitle = (item.isCustom ? item.customTitle : item.title) || "ମହାପ୍ରସାଦ";

    // Two separate admin-editable times:
    // endTime  -> ନୀତି ସମାପନ ସମୟ (ସମାପନ ହୋଇଥିଲା ...)
    // startTime -> ଆନନ୍ଦ ବଜାରରେ ଉପଲବ୍ଧ ସମୟ (ଆନନ୍ଦ ବଜାରରେ ... ମଧ୍ୟରେ ମହାପ୍ରସାଦ ଉପଲବ୍ଧ ହେବ।)
    const endRaw = String(item.endTime || "").trim();
    const availRaw = String(item.startTime || "").trim();
    const endParts = parseClockParts(endRaw);
    const availParts = parseClockParts(availRaw);
    const endFmt = endParts ? formatParts12h(endParts) : (endRaw && !/^[-—–:\s]+$/.test(endRaw) ? endRaw : "");
    const availFmt = availParts ? formatParts12h(availParts) : (availRaw && !/^[-—–:\s]+$/.test(availRaw) ? availRaw : "");

    let timeLinesHtml = "";
    if (state !== "upcoming" && state !== "pending" && (endFmt || availFmt)) {
      const lines = [];
      if (endFmt) lines.push(`<span>ସମାପନ ହୋଇଥିଲା ${escapeHtml(endFmt)}</span>`);
      if (availFmt) lines.push(`<span>ଆନନ୍ଦ ବଜାରରେ ${escapeHtml(availFmt)} ମଧ୍ୟରେ ମହାପ୍ରସାଦ ଉପଲବ୍ଧ ହେବ।</span>`);
      timeLinesHtml = `<div class="niti-time-line">${lines.join("")}</div>`;
    }

    return `
      <div class="timeline-row ${meta.rowClass}">
        <div class="node-col">
          <span class="step-badge">${badgeHtml}</span>
        </div>

        <div class="niti-item-box">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${escapeHtml(rawTitle)}</h3>
            <span class="niti-pill ${pillClass}">${escapeHtml(pillLabel)}</span>
          </div>
          ${timeLinesHtml}
        </div>

        <div class="right-mark-col">
          <span class="right-status-icon"><i class="${meta.iconClass}" aria-hidden="true"></i></span>
        </div>
      </div>
    `;
  }).join("");

  scrollToCurrentMahaprasada();
}

async function initMahaprasada() {
  renderMahaDate();
  renderMahaLoadingSkeleton(4);
  const api = window.PortalAPI;
  if (!api) {
    backendLoaded = false;
    backendMahaDate = "";
    renderMahaDate();
    renderMahaEmpty(UNAVAILABLE_MAHA_MESSAGE);
    return;
  }

  const activeLang = (document.documentElement.getAttribute("lang") || "or").toLowerCase();
  try {
    const itemsRes = await api.getPublishedMahaprasadaItems();
    if (itemsRes && itemsRes.ok && Array.isArray(itemsRes.data)) {
      if (itemsRes.data.length) {
        backendLoaded = true;
        const filteredItems = api.filterByLanguage(itemsRes.data, activeLang);
        backendMahaDate = extractBackendDate(filteredItems);
        renderMahaDate();
        const mapped = filteredItems.map((x, i) => api.mapMahaprasadaItemFromApi(x, i)).filter(Boolean);
        if (mapped.length) {
          renderMahaTimeline(mapped);
          return;
        }
      }
      backendLoaded = true;
      backendMahaDate = "";
      renderMahaDate();
      renderMahaEmpty(EMPTY_MAHA_MESSAGE);
      return;
    }
    backendLoaded = false;
    backendMahaDate = "";
    renderMahaDate();
    renderMahaEmpty(UNAVAILABLE_MAHA_MESSAGE);
  } catch (_) {
    backendLoaded = false;
    backendMahaDate = "";
    renderMahaDate();
    renderMahaEmpty(UNAVAILABLE_MAHA_MESSAGE);
  }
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



window.addEventListener("storage", function (e) {
  if (e.key === STORAGE_KEY || e.key === null) {
    if (!backendMahaDate) renderMahaDate();
  }
});

window.addEventListener("DOMContentLoaded", initMahaprasada);
