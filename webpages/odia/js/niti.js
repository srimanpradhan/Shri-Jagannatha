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
      label: "ଚାଲୁଅଛି",
      iconClass: "fa-solid fa-play"
    };
  }
  if (state === "done") {
    return {
      rowClass: "is-done",
      pillClass: "pill-done",
      label: "ସମ୍ପୂର୍ଣ୍ଣ",
      iconClass: "fa-solid fa-check"
    };
  }
  if (state === "pending") {
    return {
      rowClass: "",
      pillClass: "pill-pending",
      label: "ଅପେକ୍ଷାରତ",
      iconClass: "fa-regular fa-clock"
    };
  }
  return {
    rowClass: "",
    pillClass: "pill-upcoming",
    label: "ଆଗାମୀ",
    iconClass: "fa-regular fa-clock"
  };
}

const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

function toAsciiDigits(val) {
  return String(val ?? "").replace(/[୦-୯]/g, (ch) => {
    const idx = ODIA_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

function formatTime12h(rawTime) {
  let clean = toAsciiDigits(rawTime).trim();
  if (!clean || /^[-—–:\s]+$/.test(clean)) return "";
  const isoMatch = clean.match(/T(\d{1,2}):(\d{2})(?::(\d{2}))?/i);
  if (isoMatch) clean = `${isoMatch[1]}:${isoMatch[2]}`;
  clean = clean.replace(/\bA\.?\s*M\.?\b/gi, "AM").replace(/\bP\.?\s*M\.?\b/gi, "PM");
  const match = clean.match(/^(\d{1,2})[:.](\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return clean;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[4] ? match[4].toUpperCase() : "";
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || minute > 59) return clean;
  if (meridiem) {
    if (hour < 1 || hour > 12) return clean;
    if (meridiem === "AM") hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  } else if (hour > 23) {
    return clean;
  }
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatScheduleDate(rawDate) {
  const value = String(rawDate || "").trim();
  if (!value) return "_";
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

const EMPTY_NITI_MESSAGE = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";
const UNAVAILABLE_NITI_MESSAGE = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";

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
          </div>
          <div class="niti-time-line">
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

  const rawStates = currentItems.map((item) => {
    const s = String(item.state || "").toLowerCase();
    if (s === "live") return "live";
    if (s === "done") return "done";
    if (s === "pending") return "pending";
    return "upcoming";
  });

  // Ongoing Niti(s) -> first item after ongoing is ଆଗାମୀ, all subsequent waiting ones are ଅପେକ୍ଷାରତ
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
    const meta = getStateMeta(state);
    const safeTitle = escapeHtml(item.title || "");
    const displayNo = toOdiaNum(item.no ?? (idx + 1));
    const startFmt = formatTime12h(item.startTime);
    const endFmt = formatTime12h(item.endTime);

    let timeLinesHtml = "";
    if (state === "live") {
      // Ongoing Nitis: show start time (AM/PM) and "ଚାଲୁଅଛି" with matching icon, never end time
      const liveParts = [];
      if (startFmt) {
        liveParts.push(`<span><i class="fa-regular fa-clock" aria-hidden="true"></i> ଆରମ୍ଭ ସମୟ: ${escapeHtml(startFmt)}</span>`);
      }
      liveParts.push(`<span class="niti-live-status-line"><i class="fa-solid fa-rotate" aria-hidden="true"></i> ଚାଲୁଅଛି</span>`);
      timeLinesHtml = `<div class="niti-time-line">${liveParts.join("")}</div>`;
    } else if (state === "done") {
      const parts = [];
      if (startFmt) parts.push(`<span><i class="fa-regular fa-clock" aria-hidden="true"></i> ଆରମ୍ଭ ସମୟ: ${escapeHtml(startFmt)}</span>`);
      if (endFmt) parts.push(`<span><i class="fa-regular fa-hourglass-half" aria-hidden="true"></i> ସମାପନ ସମୟ: ${escapeHtml(endFmt)}</span>`);
      if (parts.length) {
        timeLinesHtml = `<div class="niti-time-line">${parts.join("")}</div>`;
      }
    }
    // Upcoming and waiting Nitis: title + status pill only, no timing

    const badgeHtml = state === "done"
      ? `<i class="fa-solid fa-check" aria-hidden="true"></i>`
      : escapeHtml(displayNo);

    return `
      <div class="timeline-row ${meta.rowClass}">
        <div class="node-col">
          <span class="step-badge">${badgeHtml}</span>
        </div>

        <div class="niti-item-box">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${safeTitle}</h3>
            <span class="niti-pill ${meta.pillClass}">${escapeHtml(meta.label)}</span>
          </div>
          ${timeLinesHtml}
        </div>

        <div class="right-mark-col">
          <span class="right-status-icon"><i class="${meta.iconClass}" aria-hidden="true"></i></span>
        </div>
      </div>
    `;
  }).join("");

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
