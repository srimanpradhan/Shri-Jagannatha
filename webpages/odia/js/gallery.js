(function () {
  "use strict";

  /* ==========================================================================
   * ଗ୍ୟାଲେରୀ — ପବ୍ଲିକ୍ ଫଟୋ ଓ ଭିଡିଓ ପ୍ରଦର୍ଶନ
   *
   * - କୌଣସି Cloudinary API secret କିମ୍ବା credential ଏଠାରେ ରଖାଯାଇନାହିଁ।
   * - କେବଳ ପ୍ରକାଶିତ (published) ଏବଂ ବୈଧ URL ଥିବା ଫଟୋ ଓ ଭିଡିଓ ଦେଖାଯାଏ।
   * - Spring Boot ବ୍ୟାକଏଣ୍ଡରେ ପବ୍ଲିକ୍ ଗ୍ୟାଲେରୀ endpoint ଯୋଡ଼ାଗଲା ପରେ
   *   PORTAL_CONFIG.endpoints.galleryPublished (କିମ୍ବା window.PORTAL_GALLERY_CONFIG.apiUrl)
   *   ସେଟ୍ କଲେ ଏହି ପୃଷ୍ଠା ସ୍ୱୟଂଚାଳିତ ଭାବେ ବ୍ୟାକଏଣ୍ଡରୁ ତଥ୍ୟ ଆଣିବ।
   * ========================================================================== */
  const FALLBACK_IMAGE = "../../../images/srimandir.jpg";

  const EMPTY_PHOTOS_TEXT = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ଫଟୋ ଉପଲବ୍ଧ ନାହିଁ।";
  const EMPTY_VIDEOS_TEXT = "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ଭିଡିଓ ଉପଲବ୍ଧ ନାହିଁ।";
  const LOADING_PHOTOS_TEXT = "ଫଟୋ ଲୋଡ୍ ହେଉଛି...";
  const LOADING_VIDEOS_TEXT = "ଭିଡିଓ ଲୋଡ୍ ହେଉଛି...";
  const ERROR_PHOTOS_TEXT = "ଫଟୋ ଲୋଡ୍ କରିବାରେ ଅସୁବିଧା ହେଲା। ଦୟାକରି ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ।";
  const ERROR_VIDEOS_TEXT = "ଭିଡିଓ ଲୋଡ୍ କରିବାରେ ଅସୁବିଧା ହେଲା। ଦୟାକରି ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ।";

  /* ଦୈନିକ ଭିଡିଓ ବିଭାଗ — ନିର୍ଦ୍ଦିଷ୍ଟ କ୍ରମ */
  const DAILY_VIDEO_CATEGORIES = Object.freeze([
    Object.freeze({ key: "DWARA_PHITA", label: "ଦ୍ୱାର ଫିଟା", aliases: ["ଦ୍ୱାର ଫିଟା", "ଦ୍ୱାରଫିଟା", "dwara_phita", "dwara phita", "dwaraphita"] }),
    Object.freeze({ key: "MANGALA_ALATI", label: "ମଙ୍ଗଳ ଆଳତି", aliases: ["ମଙ୍ଗଳ ଆଳତି", "ମଙ୍ଗଳଆଳତି", "mangala_alati", "mangala alati", "mangalaalati"] }),
    Object.freeze({ key: "SRIKSHETRA_DARSHANA", label: "ଶ୍ରୀକ୍ଷେତ୍ର ଦର୍ଶନ", aliases: ["ଶ୍ରୀକ୍ଷେତ୍ର ଦର୍ଶନ", "srikshetra_darshana", "srikshetra darshana", "sriksetra darshan", "sriksetra_darshan"] }),
    Object.freeze({ key: "DHWAJA_BANDHA", label: "ଧ୍ୱଜା ବନ୍ଧା", aliases: ["ଧ୍ୱଜା ବନ୍ଧା", "ଧ୍ୱଜାବନ୍ଧା", "dhwaja_bandha", "dhwaja bandha", "dhwajabandha"] })
  ]);

  const DAILY_ORDER_MAP = new Map(DAILY_VIDEO_CATEGORIES.map((c, idx) => [c.key, idx]));

  const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
  function toOdiaDigits(value) {
    return String(value ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
  }

  function formatEventDate(rawDate) {
    const clean = String(rawDate || "").trim();
    if (!clean) return "";
    const iso = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (iso) {
      return toOdiaDigits(`${iso[3].padStart(2, "0")}/${iso[2].padStart(2, "0")}/${iso[1]}`);
    }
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

  function isCloudinaryImageUrl(url) {
    return /^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(url);
  }

  function isCloudinaryVideoUrl(url) {
    return /^https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//i.test(url);
  }

  function injectTransform(url, segment, transform) {
    const marker = `/${segment}/upload/`;
    if (url.indexOf(marker) === -1) return url;
    if (new RegExp(`/${segment}/upload/(f_|q_|w_|h_|c_|ar_|g_|so_)`).test(url)) return url;
    return url.replace(marker, `${marker}${transform}/`);
  }

  function resolvePhotoUrl(item, mode) {
    const transform = mode === "full"
      ? "f_auto,q_auto,c_limit,w_1600"
      : "f_auto,q_auto,c_fill,g_auto,ar_1:1,w_480";
    const safeUrl = sanitizeMediaUrl(item.url);
    if (!safeUrl) return FALLBACK_IMAGE;
    return isCloudinaryImageUrl(safeUrl)
      ? injectTransform(safeUrl, "image", transform)
      : safeUrl;
  }

  function resolveVideoPoster(item) {
    const manualPoster = sanitizeMediaUrl(item.poster);
    if (manualPoster) {
      return isCloudinaryImageUrl(manualPoster)
        ? injectTransform(manualPoster, "image", "f_auto,q_auto,c_fill,g_auto,ar_1:1,w_480")
        : manualPoster;
    }
    const videoUrl = sanitizeMediaUrl(item.url);
    if (isCloudinaryVideoUrl(videoUrl)) {
      const jpgUrl = videoUrl.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg$2");
      return injectTransform(jpgUrl, "video", "so_0,f_auto,q_auto,c_fill,g_auto,ar_1:1,w_480");
    }
    return "";
  }

  function matchDailyCategory(raw) {
    const candidates = [
      raw.category,
      raw.videoCategory,
      raw.dailyCategory,
      raw.subCategory,
      raw.slot,
      raw.section,
      raw.title
    ].map((v) => String(v || "").trim().toLowerCase()).filter(Boolean);

    for (const candidate of candidates) {
      for (const cat of DAILY_VIDEO_CATEGORIES) {
        if (candidate === cat.key.toLowerCase()) return cat;
        if (cat.aliases.some((alias) => candidate === alias.toLowerCase())) return cat;
      }
    }
    return null;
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

  /*
   * Verified backend response fields:
   * id, title, description, mediaType, mediaId, posterMediaId, url, poster,
   * eventDate, durationSeconds, videoGroup, videoCategory, sortOrder, status,
   * createdAt, updatedAt.
   */
  function formatDurationSeconds(seconds) {
    const contract = window.PORTAL_GALLERY_CONTRACT;
    if (contract && typeof contract.formatDurationSeconds === "function") {
      return contract.formatDurationSeconds(seconds);
    }
    const n = Number(seconds);
    if (!Number.isFinite(n) || n <= 0) return "";
    const total = Math.floor(n);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const mm = String(mins).padStart(hrs > 0 ? 2 : 1, "0");
    const ss = String(secs).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function normalizeItem(raw, fallbackType) {
    const customMapper = window.PORTAL_GALLERY_CONFIG && typeof window.PORTAL_GALLERY_CONFIG.mapItem === "function"
      ? window.PORTAL_GALLERY_CONFIG.mapItem
      : null;
    if (customMapper) {
      const mapped = customMapper(raw, fallbackType);
      if (!mapped || !mapped.url) return null;
      const safeMappedUrl = sanitizeMediaUrl(mapped.url);
      if (!safeMappedUrl) return null;
      return Object.assign({}, mapped, {
        url: safeMappedUrl,
        poster: sanitizeMediaUrl(mapped.poster || "")
      });
    }

    if (!raw || typeof raw !== "object") return null;

    // Strictly enforce published status when backend status field is present
    if (raw.status !== undefined && raw.status !== null && String(raw.status).trim() !== "") {
      if (String(raw.status).trim().toUpperCase() !== "PUBLISHED") return null;
    } else if (!isPublishedEntry(raw)) {
      return null;
    }

    const contract = window.PORTAL_GALLERY_CONTRACT;
    if (contract && typeof contract.mapResponseItem === "function") {
      const item = contract.mapResponseItem(raw);
      if (!item || !item.url) return null;
      const safeUrl = sanitizeMediaUrl(item.url);
      if (!safeUrl) return null;
      const safePoster = sanitizeMediaUrl(item.poster || "");
      const eventDateRaw = item.eventDate || "";
      if (item.mediaType === "PHOTO") {
        return {
          id: String(item.id !== undefined && item.id !== null ? item.id : `p-${safeUrl}`),
          title: item.title || "",
          description: item.description || "",
          url: safeUrl,
          eventDate: formatEventDate(eventDateRaw),
          rawEventDate: eventDateRaw,
          sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 0,
          _type: "photo"
        };
      }
      const dailyCat = item.videoGroup === "DAILY"
        ? DAILY_VIDEO_CATEGORIES.find((c) => c.key === item.videoCategory)
        : null;
      const durText = formatDurationSeconds(item.durationSeconds);
      return {
        id: String(item.id !== undefined && item.id !== null ? item.id : `v-${safeUrl}`),
        title: item.title || (dailyCat ? dailyCat.label : "ବିଶେଷ ଭିଡିଓ"),
        description: item.description || "",
        url: safeUrl,
        poster: safePoster,
        eventDate: formatEventDate(eventDateRaw),
        rawEventDate: eventDateRaw,
        duration: durText,
        durationSeconds: item.durationSeconds,
        sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 0,
        videoGroup: dailyCat ? "DAILY" : "SPECIAL",
        categoryKey: dailyCat ? dailyCat.key : "SPECIAL",
        _type: "video"
      };
    }

    const url = sanitizeMediaUrl(raw.url || "");
    if (!url) return null;

    const rawType = String(raw.mediaType || fallbackType || "").trim().toUpperCase();
    const isVideo = rawType === "VIDEO";
    const eventDateRaw = String(raw.eventDate || "").trim();
    const sortOrder = Number.isInteger(Number(raw.sortOrder)) && Number(raw.sortOrder) >= 0 ? Number(raw.sortOrder) : 0;

    if (!isVideo) {
      return {
        id: String(raw.id !== undefined && raw.id !== null ? raw.id : `p-${url}`),
        title: String(raw.title || "").trim(),
        description: String(raw.description || "").trim(),
        url: url,
        eventDate: formatEventDate(eventDateRaw),
        rawEventDate: eventDateRaw,
        sortOrder: sortOrder,
        _type: "photo"
      };
    }

    const rawGroup = String(raw.videoGroup || "").trim().toUpperCase();
    const rawCat = String(raw.videoCategory || "").trim().toUpperCase();
    const dailyCat = rawGroup === "DAILY"
      ? DAILY_VIDEO_CATEGORIES.find((c) => c.key === rawCat)
      : null;

    return {
      id: String(raw.id !== undefined && raw.id !== null ? raw.id : `v-${url}`),
      title: String(raw.title || (dailyCat ? dailyCat.label : "ବିଶେଷ ଭିଡିଓ")).trim(),
      description: String(raw.description || "").trim(),
      url: url,
      poster: sanitizeMediaUrl(raw.poster || ""),
      eventDate: formatEventDate(eventDateRaw),
      rawEventDate: eventDateRaw,
      duration: formatDurationSeconds(raw.durationSeconds),
      durationSeconds: raw.durationSeconds,
      sortOrder: sortOrder,
      videoGroup: dailyCat ? "DAILY" : "SPECIAL",
      categoryKey: dailyCat ? dailyCat.key : "SPECIAL",
      _type: "video"
    };
  }

  function dedupeItems(list) {
    const seen = new Set();
    return list.filter((item) => {
      if (!item) return false;
      const key = `${item._type}:${item.id}:${item.url}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function sortPhotos(list) {
    return list.slice().sort((a, b) => {
      const sa = Number.isFinite(a.sortOrder) ? a.sortOrder : 0;
      const sb = Number.isFinite(b.sortOrder) ? b.sortOrder : 0;
      return sa - sb;
    });
  }

  function sortDailyVideos(list) {
    // Keep at most one card per daily category if multiple entries share the same key, preferring latest eventDate then lower sortOrder
    const byKey = new Map();
    list.forEach((item) => {
      const existing = byKey.get(item.categoryKey);
      if (!existing) {
        byKey.set(item.categoryKey, item);
      } else if (item.rawEventDate && (!existing.rawEventDate || item.rawEventDate > existing.rawEventDate)) {
        byKey.set(item.categoryKey, item);
      } else if (item.rawEventDate === existing.rawEventDate && (item.sortOrder || 0) < (existing.sortOrder || 0)) {
        byKey.set(item.categoryKey, item);
      }
    });
    return Array.from(byKey.values()).sort((a, b) => {
      const oa = DAILY_ORDER_MAP.has(a.categoryKey) ? DAILY_ORDER_MAP.get(a.categoryKey) : 99;
      const ob = DAILY_ORDER_MAP.has(b.categoryKey) ? DAILY_ORDER_MAP.get(b.categoryKey) : 99;
      if (oa !== ob) return oa - ob;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
  }

  function sortSpecialVideos(list) {
    return list.slice().sort((a, b) => {
      const sa = Number.isFinite(a.sortOrder) ? a.sortOrder : 0;
      const sb = Number.isFinite(b.sortOrder) ? b.sortOrder : 0;
      if (sa !== sb) return sa - sb;
      if (a.rawEventDate && b.rawEventDate && a.rawEventDate !== b.rawEventDate) {
        return b.rawEventDate.localeCompare(a.rawEventDate);
      }
      return 0;
    });
  }

  let photos = [];
  let dailyVideos = [];
  let specialVideos = [];
  let activeTab = "photos";
  let loadState = "loading";
  let loadError = "";
  let activeLightboxIndex = -1;
  let lastFocusedCard = null;
  let touchStartX = null;

  const backBtn = document.getElementById("backHomeLink");
  if (backBtn) {
    backBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.href = "home.html";
    });
  }

  const tabPhotos = document.getElementById("tabPhotos");
  const tabVideos = document.getElementById("tabVideos");
  const photosPanel = document.getElementById("photosPanel");
  const videosPanel = document.getElementById("videosPanel");
  const photosGrid = document.getElementById("photosGrid");
  const photosEmpty = document.getElementById("photosEmptyState");
  const photosRetryBtn = document.getElementById("photosRetryBtn");
  const dailyVideosGrid = document.getElementById("dailyVideosGrid");
  const dailyVideosEmpty = document.getElementById("dailyVideosEmptyState");
  const videosRetryBtn = document.getElementById("videosRetryBtn");
  const specialVideosSection = document.getElementById("specialVideosSection");
  const specialVideosGrid = document.getElementById("specialVideosGrid");
  const countIcon = document.getElementById("galleryCountIcon");
  const countText = document.getElementById("galleryCountText");

  const lightbox = document.getElementById("galleryLightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxVideo = document.getElementById("lightboxVideo");
  const lightboxVideoError = document.getElementById("lightboxVideoError");
  const lightboxCaptionText = document.getElementById("lightboxCaptionText");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxMeta = document.getElementById("lightboxMeta");
  const lightboxCounter = document.getElementById("lightboxCounter");

  function getAllVisibleVideos() {
    return dailyVideos.concat(specialVideos);
  }

  function getActiveList() {
    return activeTab === "videos" ? getAllVisibleVideos() : photos;
  }

  function updateHeaderCount() {
    const count = getActiveList().length;
    if (countIcon) {
      countIcon.className = activeTab === "videos" ? "fa-solid fa-clapperboard" : "fa-regular fa-images";
    }
    if (countText) {
      countText.textContent = activeTab === "videos"
        ? `${toOdiaDigits(count)} ଭିଡିଓ`
        : `${toOdiaDigits(count)} ଫଟୋ`;
    }
  }

  function setStateBox(container, retryBtn, text, isError) {
    if (!container) return;
    const msg = container.querySelector(".gallery-empty-title");
    if (msg) msg.textContent = text;
    if (container.classList) container.classList.toggle("is-error", Boolean(isError));
    if (retryBtn) retryBtn.hidden = !isError;
    container.hidden = false;
  }

  function syncPanelBusyState() {
    const busy = loadState === "loading" ? "true" : "false";
    if (photosPanel && photosPanel.setAttribute) photosPanel.setAttribute("aria-busy", busy);
    if (videosPanel && videosPanel.setAttribute) videosPanel.setAttribute("aria-busy", busy);
  }

  function renderPhotos() {
    if (!photosGrid) return;
    photosGrid.innerHTML = "";
    syncPanelBusyState();

    if (!photos.length) {
      photosGrid.hidden = true;
      if (loadState === "loading") {
        setStateBox(photosEmpty, photosRetryBtn, LOADING_PHOTOS_TEXT, false);
      } else if (loadState === "error") {
        setStateBox(photosEmpty, photosRetryBtn, ERROR_PHOTOS_TEXT, true);
      } else {
        setStateBox(photosEmpty, photosRetryBtn, EMPTY_PHOTOS_TEXT, false);
      }
      return;
    }

    photosGrid.hidden = false;
    if (photosEmpty) {
      photosEmpty.hidden = true;
      if (photosEmpty.classList) photosEmpty.classList.remove("is-error");
    }
    if (photosRetryBtn) photosRetryBtn.hidden = true;

    photos.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "gallery-card";
      const photoLabel = item.title || `ଫଟୋ ${toOdiaDigits(index + 1)}`;
      card.setAttribute("aria-label", `${photoLabel} — ବଡ଼ କରି ଦେଖନ୍ତୁ`);

      const media = document.createElement("div");
      media.className = "gallery-card-media";

      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = item.title || `ମନ୍ଦିର ଫଟୋ ${toOdiaDigits(index + 1)}`;
      img.src = resolvePhotoUrl(item, "thumb");
      img.addEventListener("load", () => media.classList.add("is-loaded"), { once: true });
      img.addEventListener("error", () => {
        if (img.src.indexOf("srimandir.jpg") === -1) {
          img.src = FALLBACK_IMAGE;
        }
        media.classList.add("is-loaded");
      }, { once: true });

      media.appendChild(img);
      card.appendChild(media);
      card.addEventListener("click", () => {
        lastFocusedCard = card;
        openLightbox(index);
      });

      photosGrid.appendChild(card);
    });
  }

  function createVideoCard(item, lightboxIndex) {
    const videoUrl = sanitizeMediaUrl(item.url);
    const posterUrl = resolveVideoPoster(item);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "gallery-card";
    card.setAttribute("aria-label", `${item.title} — ଭିଡିଓ ଦେଖନ୍ତୁ`);

    const media = document.createElement("div");
    media.className = "gallery-card-media";

    if (posterUrl) {
      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = item.title;
      img.src = posterUrl;
      img.addEventListener("load", () => media.classList.add("is-loaded"), { once: true });
      img.addEventListener("error", () => {
        if (img.src.indexOf("srimandir.jpg") === -1) {
          img.src = FALLBACK_IMAGE;
        }
        media.classList.add("is-loaded");
      }, { once: true });
      media.appendChild(img);
    } else {
      const preview = document.createElement("video");
      preview.muted = true;
      preview.playsInline = true;
      preview.preload = "metadata";
      preview.src = videoUrl;
      preview.addEventListener("loadeddata", () => media.classList.add("is-loaded"), { once: true });
      preview.addEventListener("error", () => {
        const fallbackImg = document.createElement("img");
        fallbackImg.src = FALLBACK_IMAGE;
        fallbackImg.alt = item.title;
        preview.replaceWith(fallbackImg);
        media.classList.add("is-loaded");
      }, { once: true });
      media.appendChild(preview);
    }

    const playBadge = document.createElement("span");
    playBadge.className = "video-play-badge";
    playBadge.setAttribute("aria-hidden", "true");
    const playIcon = document.createElement("i");
    playIcon.className = "fa-solid fa-play";
    playBadge.appendChild(playIcon);
    media.appendChild(playBadge);

    if (item.duration) {
      const dur = document.createElement("span");
      dur.className = "video-duration-tag";
      dur.textContent = toOdiaDigits(item.duration);
      media.appendChild(dur);
    }

    const body = document.createElement("div");
    body.className = "gallery-card-body";

    const title = document.createElement("p");
    title.className = "gallery-card-title";
    title.textContent = item.title;
    body.appendChild(title);

    if (item.eventDate) {
      const meta = document.createElement("p");
      meta.className = "gallery-card-meta";
      meta.textContent = item.eventDate;
      body.appendChild(meta);
    }

    card.appendChild(media);
    card.appendChild(body);
    card.addEventListener("click", () => {
      lastFocusedCard = card;
      openLightbox(lightboxIndex);
    });

    return card;
  }

  function renderVideos() {
    syncPanelBusyState();
    if (dailyVideosGrid) {
      dailyVideosGrid.innerHTML = "";
      if (!dailyVideos.length) {
        dailyVideosGrid.hidden = true;
        if (loadState === "loading") {
          setStateBox(dailyVideosEmpty, videosRetryBtn, LOADING_VIDEOS_TEXT, false);
        } else if (loadState === "error") {
          setStateBox(dailyVideosEmpty, videosRetryBtn, ERROR_VIDEOS_TEXT, true);
        } else if (!specialVideos.length) {
          setStateBox(dailyVideosEmpty, videosRetryBtn, EMPTY_VIDEOS_TEXT, false);
        } else if (dailyVideosEmpty) {
          dailyVideosEmpty.hidden = true;
          if (dailyVideosEmpty.classList) dailyVideosEmpty.classList.remove("is-error");
          if (videosRetryBtn) videosRetryBtn.hidden = true;
        }
      } else {
        dailyVideosGrid.hidden = false;
        if (dailyVideosEmpty) {
          dailyVideosEmpty.hidden = true;
          if (dailyVideosEmpty.classList) dailyVideosEmpty.classList.remove("is-error");
        }
        if (videosRetryBtn) videosRetryBtn.hidden = true;
        dailyVideos.forEach((item, index) => {
          dailyVideosGrid.appendChild(createVideoCard(item, index));
        });
      }
    }

    if (specialVideosSection && specialVideosGrid) {
      specialVideosGrid.innerHTML = "";
      if (!specialVideos.length) {
        specialVideosSection.hidden = true;
      } else {
        specialVideosSection.hidden = false;
        const offset = dailyVideos.length;
        specialVideos.forEach((item, index) => {
          specialVideosGrid.appendChild(createVideoCard(item, offset + index));
        });
      }
    }
  }

  function stopLightboxVideo() {
    if (!lightboxVideo) return;
    try {
      lightboxVideo.pause();
    } catch (_err) {
      // Ignore pause errors
    }
    lightboxVideo.removeAttribute("src");
    lightboxVideo.removeAttribute("poster");
    lightboxVideo.load();
    lightboxVideo.hidden = true;
  }

  function updateLightboxContent() {
    const list = getActiveList();
    const item = list[activeLightboxIndex];
    if (!item) return;

    stopLightboxVideo();
    if (lightboxImg) {
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute("src");
    }
    if (lightboxVideoError) lightboxVideoError.hidden = true;

    if (activeTab === "videos") {
      const videoUrl = sanitizeMediaUrl(item.url);
      const posterUrl = resolveVideoPoster(item);
      if (lightboxVideo && videoUrl) {
        lightboxVideo.hidden = false;
        if (posterUrl) lightboxVideo.poster = posterUrl;
        lightboxVideo.src = videoUrl;
        lightboxVideo.onerror = () => {
          stopLightboxVideo();
          if (lightboxVideoError) lightboxVideoError.hidden = false;
        };
        lightboxVideo.play().catch(() => {
          // Autoplay may be blocked by browser policy
        });
      } else if (lightboxVideoError) {
        lightboxVideoError.hidden = false;
      }
      if (lightboxCaptionText) lightboxCaptionText.hidden = false;
      if (lightboxTitle) lightboxTitle.textContent = item.title || "";
      if (lightboxMeta) {
        lightboxMeta.textContent = [item.eventDate, item.description].filter(Boolean).join(" • ");
      }
    } else {
      if (lightboxImg) {
        lightboxImg.hidden = false;
        lightboxImg.alt = item.title || `ମନ୍ଦିର ଫଟୋ ${toOdiaDigits(activeLightboxIndex + 1)}`;
        lightboxImg.src = resolvePhotoUrl(item, "full");
        lightboxImg.onerror = () => {
          if (lightboxImg.src.indexOf("srimandir.jpg") === -1) {
            lightboxImg.src = FALLBACK_IMAGE;
          }
        };
      }
      const hasPhotoCaption = Boolean(item.title || item.description || item.eventDate);
      if (lightboxCaptionText) lightboxCaptionText.hidden = !hasPhotoCaption;
      if (lightboxTitle) lightboxTitle.textContent = item.title || "";
      if (lightboxMeta) {
        lightboxMeta.textContent = [item.eventDate, item.description].filter(Boolean).join(" • ");
      }
    }

    if (lightboxCounter) {
      lightboxCounter.textContent = `${toOdiaDigits(activeLightboxIndex + 1)} / ${toOdiaDigits(list.length)}`;
    }

    const showArrows = list.length > 1;
    if (lightboxPrev) lightboxPrev.hidden = !showArrows;
    if (lightboxNext) lightboxNext.hidden = !showArrows;
  }

  function openLightbox(index) {
    const list = getActiveList();
    if (!lightbox || !list.length) return;
    activeLightboxIndex = index;
    updateLightboxContent();
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    stopLightboxVideo();
    if (lightboxImg) {
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute("src");
    }
    if (lightboxVideoError) lightboxVideoError.hidden = true;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    activeLightboxIndex = -1;
    if (lastFocusedCard && typeof lastFocusedCard.focus === "function") {
      lastFocusedCard.focus();
    }
  }

  function stepLightbox(delta) {
    const list = getActiveList();
    if (list.length <= 1 || activeLightboxIndex < 0) return;
    activeLightboxIndex = (activeLightboxIndex + delta + list.length) % list.length;
    updateLightboxContent();
  }

  function setTab(nextTab) {
    activeTab = nextTab === "videos" ? "videos" : "photos";
    const isPhotos = activeTab === "photos";

    if (tabPhotos) {
      tabPhotos.classList.toggle("active", isPhotos);
      tabPhotos.setAttribute("aria-selected", isPhotos ? "true" : "false");
    }
    if (tabVideos) {
      tabVideos.classList.toggle("active", !isPhotos);
      tabVideos.setAttribute("aria-selected", !isPhotos ? "true" : "false");
    }
    if (photosPanel) photosPanel.hidden = !isPhotos;
    if (videosPanel) videosPanel.hidden = isPhotos;

    updateHeaderCount();
  }

  function applyGalleryPayload(payload) {
    if (!payload) return;
    const rawPhotos = [];
    const rawDaily = [];
    const rawSpecial = [];

    function routeVideo(item) {
      if (!item) return;
      if (item.videoGroup === "DAILY") rawDaily.push(item);
      else rawSpecial.push(item);
    }

    if (Array.isArray(payload)) {
      payload.forEach((entry) => {
        const item = normalizeItem(entry, "");
        if (!item) return;
        if (item._type === "video") routeVideo(item);
        else rawPhotos.push(item);
      });
    } else if (typeof payload === "object") {
      if (Array.isArray(payload.photos)) {
        payload.photos.forEach((entry) => {
          const item = normalizeItem(entry, "photo");
          if (item && item._type === "photo") rawPhotos.push(item);
        });
      }
      if (Array.isArray(payload.dailyVideos)) {
        payload.dailyVideos.forEach((entry) => {
          const item = normalizeItem(entry, "video");
          if (item && item._type === "video") {
            if (item.videoGroup === "DAILY") rawDaily.push(item);
            else rawSpecial.push(item);
          }
        });
      }
      if (Array.isArray(payload.specialVideos)) {
        payload.specialVideos.forEach((entry) => {
          const item = normalizeItem(Object.assign({ videoGroup: "SPECIAL" }, entry), "video");
          if (item && item._type === "video") rawSpecial.push(item);
        });
      }
      if (Array.isArray(payload.videos)) {
        payload.videos.forEach((entry) => {
          const item = normalizeItem(entry, "video");
          if (item && item._type === "video") routeVideo(item);
        });
      }
    }

    photos = sortPhotos(dedupeItems(rawPhotos));
    dailyVideos = sortDailyVideos(dedupeItems(rawDaily));
    specialVideos = sortSpecialVideos(dedupeItems(rawSpecial));
    loadState = "ready";
    loadError = "";

    renderPhotos();
    renderVideos();
    updateHeaderCount();
  }

  function resolveConfiguredGalleryEndpoint() {
    const custom = window.PORTAL_GALLERY_CONFIG && typeof window.PORTAL_GALLERY_CONFIG.apiUrl === "string"
      ? window.PORTAL_GALLERY_CONFIG.apiUrl.trim()
      : "";
    if (custom) return custom;

    const cfg = window.PORTAL_CONFIG;
    if (cfg && cfg.endpoints && cfg.endpoints.galleryPublished && typeof cfg.buildApiUrl === "function") {
      return cfg.buildApiUrl("galleryPublished");
    }
    return "";
  }

  function setGalleryErrorState(message) {
    photos = [];
    dailyVideos = [];
    specialVideos = [];
    loadState = "error";
    loadError = String(message || "Unable to load gallery.");
    renderPhotos();
    renderVideos();
    updateHeaderCount();
  }

  async function loadPublishedGalleryFromBackend() {
    const customUrl = window.PORTAL_GALLERY_CONFIG && typeof window.PORTAL_GALLERY_CONFIG.apiUrl === "string"
      ? window.PORTAL_GALLERY_CONFIG.apiUrl.trim()
      : "";
    const api = window.PortalAPI;

    loadState = "loading";
    loadError = "";
    renderPhotos();
    renderVideos();

    if (!customUrl && api && typeof api.getPublishedGallery === "function") {
      const res = await api.getPublishedGallery();
      if (!res || !res.ok) {
        setGalleryErrorState((res && res.error) || "Gallery request failed");
        return;
      }
      if (!Array.isArray(res.data) && (!res.data || typeof res.data !== "object")) {
        setGalleryErrorState("Unexpected gallery response format");
        return;
      }
      applyGalleryPayload(res.data);
      return;
    }

    const url = resolveConfiguredGalleryEndpoint();
    if (!url) {
      setGalleryErrorState("Gallery API endpoint is not configured");
      return;
    }

    let timer = null;
    try {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      timer = controller ? window.setTimeout(() => controller.abort(), 12000) : null;
      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "omit",
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) {
        setGalleryErrorState("HTTP " + res.status);
        return;
      }
      const contentType = String(res.headers.get("content-type") || "").toLowerCase();
      if (contentType.indexOf("json") === -1) {
        setGalleryErrorState("Unexpected non-JSON response");
        return;
      }
      const payload = await res.json();
      if (!Array.isArray(payload) && (!payload || typeof payload !== "object")) {
        setGalleryErrorState("Unexpected gallery response format");
        return;
      }
      applyGalleryPayload(payload);
    } catch (err) {
      setGalleryErrorState((err && err.message) || "Network error");
    } finally {
      if (timer !== null) window.clearTimeout(timer);
    }
  }

  if (tabPhotos) tabPhotos.addEventListener("click", () => setTab("photos"));
  if (tabVideos) tabVideos.addEventListener("click", () => setTab("videos"));
  if (photosRetryBtn) photosRetryBtn.addEventListener("click", loadPublishedGalleryFromBackend);
  if (videosRetryBtn) videosRetryBtn.addEventListener("click", loadPublishedGalleryFromBackend);

  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    lightbox.addEventListener("touchend", (e) => {
      if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 48) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") stepLightbox(-1);
    else if (e.key === "ArrowRight") stepLightbox(1);
  });

  // Expose pure render hook for future integrations & testing without side effects
  window.PortalGallery = {
    DAILY_VIDEO_CATEGORIES: DAILY_VIDEO_CATEGORIES,
    applyData: applyGalleryPayload,
    reload: loadPublishedGalleryFromBackend,
    getState: function () { return { state: loadState, error: loadError, photos: photos.length, dailyVideos: dailyVideos.length, specialVideos: specialVideos.length }; },
    setTab: setTab
  };

  function init() {
    setTab("photos");
    loadPublishedGalleryFromBackend();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
