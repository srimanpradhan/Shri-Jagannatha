(function () {
  "use strict";

  /* ==========================================================================
   * ଗ୍ୟାଲେରୀ କନଫିଗରେସନ୍ (GitHub + Cloudinary + ଭବିଷ୍ୟତର admin.html API)
   *
   * ୧) ଆପଣ GitHub ରେ ଫଟୋ/ଭିଡିଓ ରଖିଥିଲେ STATIC_PHOTOS / STATIC_VIDEOS ରେ
   *    ସିଧା ପାଥ୍ (ଯଥା: "../../../images/gallery/photo1.jpg") ଲେଖନ୍ତୁ।
   * ୨) Cloudinary ବ୍ୟବହାର କଲେ ସମ୍ପୂର୍ଣ୍ଣ URL କିମ୍ବା CLOUDINARY_CLOUD_NAME +
   *    cloudinaryId ଦିଅନ୍ତୁ।
   * ୩) admin.html backend ତିଆରି ହେଲା ପରେ GALLERY_API_URL ରେ ପବ୍ଲିକ୍ GET
   *    ଏଣ୍ଡପଏଣ୍ଟ URL ଦେଲେ ଅପଲୋଡ୍ ହୋଇଥିବା ଫଟୋ ଓ ଭିଡିଓ ସ୍ୱୟଂଚାଳିତ ଭାବେ ମିଶିଯିବ।
   * ========================================================================== */
  const CLOUDINARY_CLOUD_NAME = "";
  const GALLERY_API_URL = "";
  const FALLBACK_IMAGE = "../../../images/srimandir.jpg";

  /* ଏଠାରେ ଯେତେ ଇଚ୍ଛା ଫଟୋ ଯୋଡ଼ନ୍ତୁ */
  const STATIC_PHOTOS = [
    {
      id: "starter-srimandir",
      title: "ଶ୍ରୀଜଗନ୍ନାଥ ମନ୍ଦିର",
      url: "../../../images/srimandir.jpg",
      date: ""
    }
    /*
    ,
    {
      title: "ସିଂହଦ୍ୱାର ଦୃଶ୍ୟ",
      url: "https://res.cloudinary.com/YOUR_CLOUD_NAME/image/upload/v123/gallery/singhadwara.jpg",
      date: ""
    }
    */
  ];

  /* ଏଠାରେ ଦୈନିକ ଭିଡିଓ (ଦ୍ୱାରଫିଟା, ମଙ୍ଗଳ ଆଳତି, ଧ୍ୱଜାବନ୍ଧା, ଶ୍ରୀମନ୍ଦିର) ଯୋଡ଼ନ୍ତୁ */
  const STATIC_VIDEOS = [
    /*
    {
      title: "ଦ୍ୱାରଫିଟା",
      url: "https://res.cloudinary.com/YOUR_CLOUD_NAME/video/upload/v123/gallery/dwara-phita.mp4",
      poster: "",
      date: "୨୮ ଡିସେମ୍ବର",
      duration: "୦:୪୫"
    },
    {
      title: "ମଙ୍ଗଳ ଆଳତି",
      url: "../../../videos/mangala-alati.mp4",
      poster: "../../../images/srimandir.jpg",
      date: "୨୮ ଡିସେମ୍ବର",
      duration: "୧:୧୦"
    }
    */
  ];

  const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
  function toOdiaDigits(value) {
    return String(value).replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
  }

  function isCloudinaryImageUrl(url) {
    return /^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(url);
  }

  function isCloudinaryVideoUrl(url) {
    return /^https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//i.test(url);
  }

  function injectTransform(url, segment, transform) {
    if (url.indexOf(`/${segment}/upload/`) === -1) return url;
    if (new RegExp(`/${segment}/upload/(f_|q_|w_|h_|c_|ar_|g_|so_)`).test(url)) return url;
    return url.replace(`/${segment}/upload/`, `/${segment}/upload/${transform}/`);
  }

  function resolvePhotoUrl(item, mode) {
    const transform = mode === "full"
      ? "f_auto,q_auto,c_limit,w_1600"
      : "f_auto,q_auto,c_fill,g_auto,ar_1:1,w_480";

    const rawUrl = String(item.url || item.secureUrl || item.imageUrl || "").trim();
    if (rawUrl) {
      return isCloudinaryImageUrl(rawUrl)
        ? injectTransform(rawUrl, "image", transform)
        : rawUrl;
    }

    if (item.cloudinaryId && CLOUDINARY_CLOUD_NAME) {
      const cleanId = String(item.cloudinaryId).replace(/^\/+/, "");
      return `https://res.cloudinary.com/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload/${transform}/${cleanId}`;
    }

    return FALLBACK_IMAGE;
  }

  function resolveVideoUrl(item) {
    const rawUrl = String(item.url || item.secureUrl || item.videoUrl || "").trim();
    if (rawUrl) return rawUrl;

    if (item.cloudinaryId && CLOUDINARY_CLOUD_NAME) {
      const cleanId = String(item.cloudinaryId).replace(/^\/+/, "");
      return `https://res.cloudinary.com/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/video/upload/f_auto,q_auto/${cleanId}`;
    }

    return "";
  }

  function resolveVideoPoster(item, videoUrl) {
    const explicitPoster = String(item.poster || item.thumbnailUrl || "").trim();
    if (explicitPoster) {
      return isCloudinaryImageUrl(explicitPoster)
        ? injectTransform(explicitPoster, "image", "f_auto,q_auto,c_fill,g_auto,ar_1:1,w_480")
        : explicitPoster;
    }

    if (isCloudinaryVideoUrl(videoUrl)) {
      const jpgUrl = videoUrl.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg$2");
      return injectTransform(jpgUrl, "video", "so_0,f_auto,q_auto,c_fill,g_auto,ar_1:1,w_480");
    }

    return "";
  }

  function normalizeItem(raw, fallbackType) {
    if (!raw || typeof raw !== "object") return null;
    const rawType = String(raw.type || raw.mediaType || raw.resourceType || fallbackType || "").toLowerCase();
    const isVideo = rawType === "video" || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(String(raw.url || raw.secureUrl || ""));
    const url = String(raw.url || raw.secureUrl || raw.imageUrl || raw.videoUrl || "").trim();
    if (!url && !raw.cloudinaryId) return null;

    return {
      id: raw.id || `${isVideo ? "v" : "p"}-${url || raw.cloudinaryId}`,
      title: String(raw.title || raw.caption || (isVideo ? "ମନ୍ଦିର ଭିଡିଓ" : "ମନ୍ଦିର ଫଟୋ")).trim(),
      url: url,
      cloudinaryId: raw.cloudinaryId || "",
      poster: raw.poster || raw.thumbnailUrl || "",
      date: String(raw.date || raw.displayDate || "").trim(),
      duration: String(raw.duration || "").trim(),
      _type: isVideo ? "video" : "photo"
    };
  }

  function dedupeItems(list) {
    const seen = new Set();
    return list.filter((item) => {
      if (!item) return false;
      const key = item.url || item.cloudinaryId || item.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  let photos = dedupeItems(STATIC_PHOTOS.map((item) => normalizeItem(item, "photo")));
  let videos = dedupeItems(STATIC_VIDEOS.map((item) => normalizeItem(item, "video")));
  let activeTab = "photos";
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
  const videosGrid = document.getElementById("videosGrid");
  const photosEmpty = document.getElementById("photosEmptyState");
  const videosEmpty = document.getElementById("videosEmptyState");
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
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxMeta = document.getElementById("lightboxMeta");
  const lightboxCounter = document.getElementById("lightboxCounter");

  function getActiveList() {
    return activeTab === "videos" ? videos : photos;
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

  function renderPhotos() {
    if (!photosGrid) return;
    photosGrid.innerHTML = "";

    if (!photos.length) {
      if (photosEmpty) photosEmpty.hidden = false;
      return;
    }
    if (photosEmpty) photosEmpty.hidden = true;

    photos.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "gallery-card";
      card.setAttribute("aria-label", `${item.title} — ବଡ଼ କରି ଦେଖନ୍ତୁ`);

      const media = document.createElement("div");
      media.className = "gallery-card-media";

      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = item.title;
      img.src = resolvePhotoUrl(item, "thumb");
      img.addEventListener("load", () => media.classList.add("is-loaded"), { once: true });
      img.addEventListener("error", () => {
        if (img.src.indexOf("srimandir.jpg") === -1) {
          img.src = FALLBACK_IMAGE;
        }
        media.classList.add("is-loaded");
      }, { once: true });

      media.appendChild(img);

      const body = document.createElement("div");
      body.className = "gallery-card-body";

      const title = document.createElement("p");
      title.className = "gallery-card-title";
      title.textContent = item.title;
      body.appendChild(title);

      if (item.date) {
        const meta = document.createElement("p");
        meta.className = "gallery-card-meta";
        meta.textContent = item.date;
        body.appendChild(meta);
      }

      card.appendChild(media);
      card.appendChild(body);
      card.addEventListener("click", () => {
        lastFocusedCard = card;
        openLightbox(index);
      });

      photosGrid.appendChild(card);
    });
  }

  function renderVideos() {
    if (!videosGrid) return;
    videosGrid.innerHTML = "";

    if (!videos.length) {
      if (videosEmpty) videosEmpty.hidden = false;
      return;
    }
    if (videosEmpty) videosEmpty.hidden = true;

    videos.forEach((item, index) => {
      const videoUrl = resolveVideoUrl(item);
      const posterUrl = resolveVideoPoster(item, videoUrl);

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
          img.src = FALLBACK_IMAGE;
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
      playBadge.innerHTML = '<i class="fa-solid fa-play"></i>';
      media.appendChild(playBadge);

      if (item.duration) {
        const dur = document.createElement("span");
        dur.className = "video-duration-tag";
        dur.textContent = item.duration;
        media.appendChild(dur);
      }

      const body = document.createElement("div");
      body.className = "gallery-card-body";

      const title = document.createElement("p");
      title.className = "gallery-card-title";
      title.textContent = item.title;
      body.appendChild(title);

      if (item.date) {
        const meta = document.createElement("p");
        meta.className = "gallery-card-meta";
        meta.textContent = item.date;
        body.appendChild(meta);
      }

      card.appendChild(media);
      card.appendChild(body);
      card.addEventListener("click", () => {
        lastFocusedCard = card;
        openLightbox(index);
      });

      videosGrid.appendChild(card);
    });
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
      const videoUrl = resolveVideoUrl(item);
      const posterUrl = resolveVideoPoster(item, videoUrl);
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
    } else if (lightboxImg) {
      lightboxImg.hidden = false;
      lightboxImg.alt = item.title;
      lightboxImg.src = resolvePhotoUrl(item, "full");
      lightboxImg.onerror = () => {
        if (lightboxImg.src.indexOf("srimandir.jpg") === -1) {
          lightboxImg.src = FALLBACK_IMAGE;
        }
      };
    }

    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxMeta) {
      lightboxMeta.textContent = item.date || (activeTab === "videos" ? "ମନ୍ଦିର ଭିଡିଓ" : "ମନ୍ଦିର ଫଟୋ");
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

  async function loadRemoteGalleryIfConfigured() {
    if (!GALLERY_API_URL) return;
    try {
      const response = await fetch(GALLERY_API_URL, { credentials: "omit" });
      if (!response.ok) return;
      const payload = await response.json();
      if (!payload) return;

      let remotePhotos = [];
      let remoteVideos = [];

      if (Array.isArray(payload)) {
        payload.forEach((entry) => {
          const item = normalizeItem(entry, "");
          if (!item) return;
          if (item._type === "video") remoteVideos.push(item);
          else remotePhotos.push(item);
        });
      } else if (typeof payload === "object") {
        if (Array.isArray(payload.photos)) {
          remotePhotos = payload.photos.map((entry) => normalizeItem(entry, "photo")).filter(Boolean);
        }
        if (Array.isArray(payload.videos)) {
          remoteVideos = payload.videos.map((entry) => normalizeItem(entry, "video")).filter(Boolean);
        }
      }

      if (remotePhotos.length || remoteVideos.length) {
        photos = dedupeItems(remotePhotos.concat(photos));
        videos = dedupeItems(remoteVideos.concat(videos));
        renderPhotos();
        renderVideos();
        updateHeaderCount();
      }
    } catch (_err) {
      // Silently keep static GitHub / Cloudinary items if backend is unavailable
    }
  }

  if (tabPhotos) tabPhotos.addEventListener("click", () => setTab("photos"));
  if (tabVideos) tabVideos.addEventListener("click", () => setTab("videos"));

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

  renderPhotos();
  renderVideos();
  setTab("photos");
  loadRemoteGalleryIfConfigured();
})();
