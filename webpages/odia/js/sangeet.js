(function () {
  "use strict";

  /* ==========================================================================
   * ମନ୍ଦିର ସଙ୍ଗୀତ — ପବ୍ଲିକ୍ ଅଡିଓ ପ୍ଲେୟାର ଓ ତାଲିକା ପ୍ରଦର୍ଶନ
   *
   * - କୌଣସି Cloudinary API secret କିମ୍ବା ନକଲି (sample) ଗୀତ ଏଠାରେ ରଖାଯାଇନାହିଁ।
   * - Spring Boot ବ୍ୟାକଏଣ୍ଡରେ ପବ୍ଲିକ୍ ସଙ୍ଗୀତ endpoint ଯୋଡ଼ାଗଲା ପରେ
   *   PORTAL_CONFIG.endpoints.sangeetPublished (କିମ୍ବା window.PORTAL_SANGEET_CONFIG.apiUrl)
   *   ସେଟ୍ କଲେ ଏହି ପୃଷ୍ଠା ସ୍ୱୟଂଚାଳିତ ଭାବେ ବ୍ୟାକଏଣ୍ଡରୁ ତଥ୍ୟ ଆଣିବ।
   * - ସମର୍ଥିତ JSON ଫର୍ମାଟ୍: Array କିମ୍ବା { songs / tracks / music / items: [...] }
   *   ପ୍ରତିଟି ଆଇଟମ୍: { id, title/name, artist/singer, category, url/audioUrl,
   *                   coverUrl/thumbnailUrl, duration, isPublished }
   * ========================================================================== */

  const EMPTY_DATA_MESSAGE = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।";

  const CATEGORY_LABELS = Object.freeze({
    BHAJAN: "ଭଜନ",
    ALATI: "ଆଳତି",
    JANANA: "ଜଣାଣ",
    KIRTAN: "କୀର୍ତ୍ତନ",
    OTHER: "ସଙ୍ଗୀତ"
  });

  const CATEGORY_ALIASES = Object.freeze({
    BHAJAN: ["bhajan", "bhajana", "ଭଜନ"],
    ALATI: ["alati", "arati", "aarti", "ଆଳତି", "ଆରତି"],
    JANANA: ["janana", "janan", "ଜଣାଣ"],
    KIRTAN: ["kirtan", "kirtana", "କୀର୍ତ୍ତନ", "ସଂକୀର୍ତ୍ତନ"]
  });

  const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
  function toOdiaDigits(value) {
    return String(value ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
  }

  function formatSeconds(sec) {
    const num = Number(sec);
    if (!Number.isFinite(num) || num < 0) return "୦୦:୦୦";
    const total = Math.floor(num);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const rem = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return toOdiaDigits(hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`);
  }

  function formatDurationValue(raw) {
    if (raw === undefined || raw === null || raw === "") return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      return formatSeconds(raw);
    }
    const clean = String(raw).trim();
    if (!clean) return "";
    if (/^\d+$/.test(clean)) return formatSeconds(Number(clean));
    return toOdiaDigits(clean);
  }

  function sanitizeMediaUrl(rawUrl) {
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

  function isPublishedEntry(raw) {
    if (!raw || typeof raw !== "object") return false;
    if (raw.isPublished === false || raw.published === false) return false;
    const status = String(raw.status || raw.publishStatus || "").trim().toUpperCase();
    if (status === "UNPUBLISHED" || status === "DRAFT" || status === "HIDDEN" || status === "ARCHIVED") {
      return false;
    }
    return true;
  }

  function normalizeCategory(raw) {
    const clean = String(raw || "").trim().toLowerCase();
    if (!clean) return "BHAJAN";
    for (const [key, aliases] of Object.entries(CATEGORY_ALIASES)) {
      if (clean === key.toLowerCase() || aliases.some((a) => clean === a.toLowerCase())) {
        return key;
      }
    }
    return "OTHER";
  }

  function normalizeTrack(raw, index) {
    if (!isPublishedEntry(raw)) return null;
    const audioUrl = sanitizeMediaUrl(raw.audioUrl || raw.url || raw.secureUrl || raw.mediaUrl || raw.src || "");
    if (!audioUrl) return null;

    const title = String(raw.title || raw.name || raw.songName || "ମନ୍ଦିର ସଙ୍ଗୀତ").trim();
    const artist = String(raw.artist || raw.singer || raw.performer || "").trim();
    const categoryKey = normalizeCategory(raw.category || raw.type || raw.genre || raw.section);
    const coverUrl = sanitizeMediaUrl(raw.coverUrl || raw.thumbnailUrl || raw.poster || raw.imageUrl || "");
    const displayOrder = Number(raw.displayOrder ?? raw.sortOrder ?? raw.order);

    return {
      id: String(raw.id || `track-${index}-${audioUrl}`),
      title: title,
      artist: artist,
      categoryKey: categoryKey,
      categoryLabel: CATEGORY_LABELS[categoryKey] || CATEGORY_LABELS.OTHER,
      audioUrl: audioUrl,
      coverUrl: coverUrl,
      durationLabel: formatDurationValue(raw.duration),
      displayOrder: Number.isFinite(displayOrder) ? displayOrder : Number.MAX_SAFE_INTEGER
    };
  }

  function extractTrackArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];
    const keys = ["songs", "tracks", "music", "audio", "sangeet", "items", "data"];
    for (const k of keys) {
      if (Array.isArray(payload[k])) return payload[k];
    }
    return [];
  }

  function dedupeAndSortTracks(list) {
    const seen = new Set();
    return list
      .filter((item) => {
        if (!item) return false;
        const key = `${item.id}:${item.audioUrl}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  let allTracks = [];
  let visibleTracks = [];
  let activeCategory = "ALL";
  let searchQuery = "";
  let currentTrackId = "";
  let isPlaying = false;
  let isRepeating = false;
  let isSeeking = false;

  const backBtn = document.getElementById("backHomeLink");
  if (backBtn) {
    backBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.href = "home.html";
    });
  }

  const countText = document.getElementById("sangeetCountText");
  const categoryBar = document.getElementById("sangeetCategoryBar");
  const searchCard = document.getElementById("sangeetSearchCard");
  const searchInput = document.getElementById("sangeetSearchInput");
  const searchClear = document.getElementById("sangeetSearchClear");
  const grid = document.getElementById("sangeetGrid");
  const emptyState = document.getElementById("sangeetEmptyState");
  const emptyMessage = document.getElementById("sangeetEmptyMessage");

  const miniPlayer = document.getElementById("miniPlayer");
  const miniPlayerCover = document.getElementById("miniPlayerCover");
  const miniPlayerTitle = document.getElementById("miniPlayerTitle");
  const miniPlayerArtist = document.getElementById("miniPlayerArtist");
  const miniPlayerError = document.getElementById("miniPlayerError");
  const playerPrevBtn = document.getElementById("playerPrevBtn");
  const playerPlayBtn = document.getElementById("playerPlayBtn");
  const playerPlayIcon = document.getElementById("playerPlayIcon");
  const playerNextBtn = document.getElementById("playerNextBtn");
  const playerCurrentTime = document.getElementById("playerCurrentTime");
  const playerDuration = document.getElementById("playerDuration");
  const playerSeekBar = document.getElementById("playerSeekBar");
  const playerRepeatBtn = document.getElementById("playerRepeatBtn");
  const playerMuteBtn = document.getElementById("playerMuteBtn");
  const playerMuteIcon = document.getElementById("playerMuteIcon");
  const playerCloseBtn = document.getElementById("playerCloseBtn");
  const audioEl = document.getElementById("sangeetAudio");

  function getFilteredTracks() {
    const q = searchQuery.trim().toLowerCase();
    return allTracks.filter((track) => {
      if (activeCategory !== "ALL" && track.categoryKey !== activeCategory) return false;
      if (q) {
        const hay = `${track.title} ${track.artist} ${track.categoryLabel}`.toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function updateCountBadge() {
    if (!countText) return;
    countText.textContent = `${toOdiaDigits(visibleTracks.length)} ସଙ୍ଗୀତ`;
  }

  function renderCoverContent(container, coverUrl, altText) {
    container.textContent = "";
    if (coverUrl) {
      const img = document.createElement("img");
      img.src = coverUrl;
      img.alt = altText;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        container.textContent = "";
        const icon = document.createElement("i");
        icon.className = "fa-solid fa-music";
        icon.setAttribute("aria-hidden", "true");
        container.appendChild(icon);
      }, { once: true });
      container.appendChild(img);
    } else {
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-music";
      icon.setAttribute("aria-hidden", "true");
      container.appendChild(icon);
    }
  }

  function createEqualizerEl() {
    const eq = document.createElement("span");
    eq.className = "eq-bars";
    eq.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 3; i++) {
      eq.appendChild(document.createElement("span"));
    }
    return eq;
  }

  function renderTracks() {
    visibleTracks = getFilteredTracks();
    updateCountBadge();

    if (searchCard) {
      searchCard.hidden = allTracks.length === 0;
    }

    if (!grid || !emptyState) return;
    grid.textContent = "";

    if (!visibleTracks.length) {
      grid.hidden = true;
      emptyState.hidden = false;
      if (emptyMessage) emptyMessage.textContent = EMPTY_DATA_MESSAGE;
      return;
    }

    grid.hidden = false;
    emptyState.hidden = true;

    visibleTracks.forEach((track) => {
      const isCurrent = track.id === currentTrackId;
      const isTrackPlaying = isCurrent && isPlaying;

      const card = document.createElement("button");
      card.type = "button";
      card.className = isCurrent ? "sangeet-card is-active" : "sangeet-card";
      card.dataset.trackId = track.id;
      card.setAttribute("aria-pressed", isTrackPlaying ? "true" : "false");
      card.setAttribute("aria-label", `${track.title}${track.artist ? " — " + track.artist : ""} — ${isTrackPlaying ? "ବନ୍ଦ କରନ୍ତୁ" : "ଚଲାନ୍ତୁ"}`);

      const cover = document.createElement("div");
      cover.className = "sangeet-card-cover";
      renderCoverContent(cover, track.coverUrl, track.title);

      const overlay = document.createElement("span");
      overlay.className = "sangeet-card-play-overlay";
      overlay.setAttribute("aria-hidden", "true");
      if (isTrackPlaying) {
        overlay.appendChild(createEqualizerEl());
      } else {
        const icon = document.createElement("i");
        icon.className = isCurrent ? "fa-solid fa-pause" : "fa-solid fa-play";
        overlay.appendChild(icon);
      }
      cover.appendChild(overlay);

      const body = document.createElement("div");
      body.className = "sangeet-card-body";

      const title = document.createElement("p");
      title.className = "sangeet-card-title";
      title.textContent = track.title;
      body.appendChild(title);

      if (track.artist) {
        const artist = document.createElement("p");
        artist.className = "sangeet-card-artist";
        artist.textContent = track.artist;
        body.appendChild(artist);
      }

      const footer = document.createElement("div");
      footer.className = "sangeet-card-footer";

      const tag = document.createElement("span");
      tag.className = "sangeet-card-tag";
      tag.textContent = track.categoryLabel;
      footer.appendChild(tag);

      if (track.durationLabel) {
        const dur = document.createElement("span");
        dur.className = "sangeet-card-duration";
        dur.textContent = track.durationLabel;
        footer.appendChild(dur);
      }

      body.appendChild(footer);
      card.appendChild(cover);
      card.appendChild(body);
      card.addEventListener("click", () => toggleTrack(track));

      grid.appendChild(card);
    });
  }

  function updateMediaSession(track) {
    if (!("mediaSession" in navigator) || !track) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist || "ଶ୍ରୀଜଗନ୍ନାଥ ଧାମ",
        album: track.categoryLabel,
        artwork: track.coverUrl ? [{ src: track.coverUrl, sizes: "512x512" }] : []
      });
    } catch (_err) {
      // Ignore unsupported MediaMetadata errors
    }
  }

  function updatePlayButtonUi() {
    if (playerPlayIcon) {
      playerPlayIcon.className = isPlaying ? "fa-solid fa-pause" : "fa-solid fa-play";
    }
    if (playerPlayBtn) {
      playerPlayBtn.setAttribute("aria-label", isPlaying ? "ବିରାମ ଦିଅନ୍ତୁ" : "ଚଲାନ୍ତୁ");
    }
  }

  function getActiveQueue() {
    return visibleTracks.length ? visibleTracks : allTracks;
  }

  function showMiniPlayer(track) {
    if (!miniPlayer || !track) return;
    miniPlayer.hidden = false;
    document.body.classList.add("has-mini-player");
    if (miniPlayerCover) renderCoverContent(miniPlayerCover, track.coverUrl, track.title);
    if (miniPlayerTitle) miniPlayerTitle.textContent = track.title;
    if (miniPlayerArtist) {
      miniPlayerArtist.textContent = track.artist || track.categoryLabel;
    }
    if (miniPlayerError) miniPlayerError.hidden = true;
    updateMediaSession(track);
  }

  function playTrack(track) {
    if (!audioEl || !track) return;
    const safeUrl = sanitizeMediaUrl(track.audioUrl);
    if (!safeUrl) {
      if (miniPlayerError) miniPlayerError.hidden = false;
      return;
    }

    const isSameTrack = currentTrackId === track.id && audioEl.getAttribute("src") === safeUrl;
    currentTrackId = track.id;
    showMiniPlayer(track);

    if (!isSameTrack) {
      audioEl.src = safeUrl;
      if (playerCurrentTime) playerCurrentTime.textContent = "୦୦:୦୦";
      if (playerDuration) playerDuration.textContent = track.durationLabel || "୦୦:୦୦";
      if (playerSeekBar) playerSeekBar.value = "0";
    }

    audioEl.play().then(() => {
      isPlaying = true;
      updatePlayButtonUi();
      renderTracks();
    }).catch(() => {
      isPlaying = false;
      updatePlayButtonUi();
      renderTracks();
    });
  }

  function toggleTrack(track) {
    if (!audioEl || !track) return;
    if (currentTrackId === track.id && !audioEl.paused) {
      audioEl.pause();
    } else if (currentTrackId === track.id && audioEl.getAttribute("src")) {
      audioEl.play().catch(() => {});
    } else {
      playTrack(track);
    }
  }

  function stepTrack(delta) {
    const queue = getActiveQueue();
    if (!queue.length) return;
    const idx = queue.findIndex((t) => t.id === currentTrackId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + queue.length) % queue.length;
    playTrack(queue[nextIdx]);
  }

  function closeMiniPlayer() {
    if (audioEl) {
      try {
        audioEl.pause();
      } catch (_err) {
        // Ignore pause errors
      }
      audioEl.removeAttribute("src");
      audioEl.load();
    }
    isPlaying = false;
    currentTrackId = "";
    if (miniPlayer) miniPlayer.hidden = true;
    document.body.classList.remove("has-mini-player");
    updatePlayButtonUi();
    renderTracks();
  }

  if (categoryBar) {
    categoryBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn[data-category]");
      if (!btn) return;
      activeCategory = btn.dataset.category || "ALL";
      categoryBar.querySelectorAll(".tab-btn").forEach((el) => {
        const active = el === btn;
        el.classList.toggle("active", active);
        el.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderTracks();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value || "";
      if (searchClear) searchClear.hidden = !searchQuery;
      renderTracks();
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      searchClear.hidden = true;
      searchInput.focus();
      renderTracks();
    });
  }

  if (playerPlayBtn && audioEl) {
    playerPlayBtn.addEventListener("click", () => {
      if (!currentTrackId) {
        const first = getActiveQueue()[0];
        if (first) playTrack(first);
        return;
      }
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
      } else {
        audioEl.pause();
      }
    });
  }

  if (playerPrevBtn) playerPrevBtn.addEventListener("click", () => stepTrack(-1));
  if (playerNextBtn) playerNextBtn.addEventListener("click", () => stepTrack(1));
  if (playerCloseBtn) playerCloseBtn.addEventListener("click", closeMiniPlayer);

  if (playerRepeatBtn && audioEl) {
    playerRepeatBtn.addEventListener("click", () => {
      isRepeating = !isRepeating;
      audioEl.loop = isRepeating;
      playerRepeatBtn.classList.toggle("is-active", isRepeating);
      playerRepeatBtn.setAttribute("aria-pressed", isRepeating ? "true" : "false");
    });
  }

  if (playerMuteBtn && audioEl) {
    playerMuteBtn.addEventListener("click", () => {
      audioEl.muted = !audioEl.muted;
      playerMuteBtn.classList.toggle("is-active", audioEl.muted);
      playerMuteBtn.setAttribute("aria-pressed", audioEl.muted ? "true" : "false");
      if (playerMuteIcon) {
        playerMuteIcon.className = audioEl.muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
      }
    });
  }

  if (playerSeekBar && audioEl) {
    playerSeekBar.addEventListener("input", () => {
      isSeeking = true;
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        const targetTime = (Number(playerSeekBar.value) / 100) * audioEl.duration;
        if (playerCurrentTime) playerCurrentTime.textContent = formatSeconds(targetTime);
      }
    });
    playerSeekBar.addEventListener("change", () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = (Number(playerSeekBar.value) / 100) * audioEl.duration;
      }
      isSeeking = false;
    });
  }

  if (audioEl) {
    audioEl.addEventListener("play", () => {
      isPlaying = true;
      if (miniPlayerError) miniPlayerError.hidden = true;
      updatePlayButtonUi();
      renderTracks();
    });

    audioEl.addEventListener("pause", () => {
      isPlaying = false;
      updatePlayButtonUi();
      renderTracks();
    });

    audioEl.addEventListener("loadedmetadata", () => {
      if (playerDuration && Number.isFinite(audioEl.duration)) {
        playerDuration.textContent = formatSeconds(audioEl.duration);
      }
    });

    audioEl.addEventListener("timeupdate", () => {
      if (isSeeking) return;
      if (playerCurrentTime) playerCurrentTime.textContent = formatSeconds(audioEl.currentTime);
      if (playerSeekBar && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        playerSeekBar.value = String((audioEl.currentTime / audioEl.duration) * 100);
      }
    });

    audioEl.addEventListener("ended", () => {
      if (!isRepeating) stepTrack(1);
    });

    audioEl.addEventListener("error", () => {
      isPlaying = false;
      updatePlayButtonUi();
      if (miniPlayerError) miniPlayerError.hidden = false;
      renderTracks();
    });
  }

  function applySangeetPayload(payload) {
    const rawList = extractTrackArray(payload);
    allTracks = dedupeAndSortTracks(rawList.map((entry, idx) => normalizeTrack(entry, idx)).filter(Boolean));
    renderTracks();
  }

  function resolveConfiguredEndpoint() {
    const custom = window.PORTAL_SANGEET_CONFIG && typeof window.PORTAL_SANGEET_CONFIG.apiUrl === "string"
      ? window.PORTAL_SANGEET_CONFIG.apiUrl.trim()
      : "";
    if (custom) return custom;

    const cfg = window.PORTAL_CONFIG;
    if (cfg && cfg.endpoints && cfg.endpoints.sangeetPublished && typeof cfg.buildApiUrl === "function") {
      return cfg.buildApiUrl("sangeetPublished");
    }
    return "";
  }

  async function loadPublishedSangeetFromBackend() {
    const url = resolveConfiguredEndpoint();
    if (!url) return;

    try {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 12000) : null;
      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "omit",
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (timer !== null) window.clearTimeout(timer);
      if (!res.ok) return;
      const contentType = String(res.headers.get("content-type") || "").toLowerCase();
      if (contentType.indexOf("json") === -1) return;
      const payload = await res.json();
      applySangeetPayload(payload);
    } catch (_err) {
      // Keep unified Odia empty state if backend is unreachable
    }
  }

  // Expose pure render hook for backend integration & testing
  window.PortalSangeet = {
    CATEGORY_LABELS: CATEGORY_LABELS,
    applyData: applySangeetPayload
  };

  function init() {
    renderTracks();
    loadPublishedSangeetFromBackend();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
