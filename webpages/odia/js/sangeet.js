(function () {
  "use strict";

  /* ==========================================================================
   * ସଙ୍ଗୀତ — Shri Jagannatha Dham Unified Sangeet Experience
   *
   * - Supports Odia (or), Hindi (hi), and English (en) automatically from
   *   document.documentElement.lang (no in-page language selector added).
   * - Zero fake songs, zero fake albums, zero fake play counts, zero fake
   *   durations, zero backend endpoint inventions, zero localStorage fallback.
   * - Uses ONE shared HTMLAudioElement for both the normal centred popup
   *   player and the persistent bottom mini-player.
   * - Closing the popup NEVER stops playback or hides the mini-player.
   * - Backend integration point:
   *     PORTAL_CONFIG.endpoints.sangeetPublished
   *     or window.PORTAL_SANGEET_CONFIG.apiUrl
   *     or window.PortalSangeet.applyData(payload)
   *
   * Supported backend payload schema (relational, zero audio duplication):
   * {
   *   songs: [{
   *     id,                          // Unique Song ID (shared across languages)
   *     titles: { or, hi, en },      // Localized titles (or single `title`)
   *     title,                       // Fallback title
   *     altTitles: [...],            // Alternative-language titles
   *     aliases: [...],              // Search aliases / Roman Odia transliterations
   *     artist,                      // Single artist/singer field (also accepts `singer`)
   *     albumIds: [...],             // Song may belong to multiple albums
   *     audioUrl,                    // Single audio file URL (also accepts `url`/`secureUrl`)
   *     coverUrl,                    // Cover artwork URL
   *     duration,                    // Seconds or formatted string (no fabrication)
   *     releaseDate,                 // Optional ISO date / timestamp
   *     addedAt,                     // Optional added timestamp
   *     playCount,                   // Optional genuine numeric play count
   *     isPublished                  // Publication flag
   *   }],
   *   albums: [{
   *     id,
   *     names: { or, hi, en },       // Localized album names (or single `name`/`title`)
   *     name,
   *     aliases: [...],
   *     coverUrl,
   *     songIds: [...],              // Optional inverse mapping (merged without duplication)
   *     isPublished
   *   }]
   * }
   * ========================================================================== */

  const LANG_ALIASES = Object.freeze({
    or: "or",
    od: "or",
    ory: "or",
    hi: "hi",
    hin: "hi",
    en: "en",
    eng: "en"
  });

  const LOCALE_MAP = Object.freeze({
    or: "or-IN",
    hi: "hi-IN",
    en: "en"
  });

  const DIGIT_MAPS = Object.freeze({
    or: ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"],
    hi: ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"],
    en: null
  });

  const I18N = Object.freeze({
    or: Object.freeze({
      pageTitle: "ସଙ୍ଗୀତ",
      headerTitle: "ସଙ୍ଗୀତ",
      subheading: "ଶ୍ରୀଜଗନ୍ନାଥଙ୍କ ପବିତ୍ର ଭଜନ ଓ ଜଣାଣ ଶ୍ରବଣ କରନ୍ତୁ।",
      backHome: "ମୁଖ୍ୟ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ",
      tabSongs: "ସମସ୍ତ ଗୀତ",
      tabAlbums: "ଆଲବମ୍",
      searchPlaceholder: "ଗୀତ, ଗାୟକ/କଳାକାର କିମ୍ବା ଆଲବମ୍ ଖୋଜନ୍ତୁ...",
      searchLabel: "ସଙ୍ଗୀତ ଖୋଜନ୍ତୁ",
      searchButton: "ଖୋଜନ୍ତୁ",
      searchClear: "ଖୋଜ ସଫା କରନ୍ତୁ",
      searchSongsGroup: "ଗୀତ",
      searchAlbumsGroup: "ଆଲବମ୍",
      searchOpenAlbum: "ଖୋଲନ୍ତୁ",
      searchNoMatch: "କୌଣସି ସମାନ ଗୀତ କିମ୍ବା ଆଲବମ୍ ମିଳିଲା ନାହିଁ।",
      sortLabel: "ସଜାଇବା କ୍ରମ:",
      sortAlphaAsc: "ବର୍ଣ୍ଣାନୁକ୍ରମ (କ-ହ)",
      sortAlphaDesc: "ବିପରୀତ ବର୍ଣ୍ଣାନୁକ୍ରମ (ହ-କ)",
      sortRecent: "ନିକଟରେ ଯୋଡ଼ାଯାଇଥିବା",
      sortMostPlayed: "ସର୍ବାଧିକ ଶୁଣାଯାଇଥିବା",
      songsCount: (n) => `${n} ଗୀତ`,
      albumsCount: (n) => `${n} ଆଲବମ୍`,
      albumBack: "ଆଲବମ୍ ତାଲିକାକୁ ଫେରନ୍ତୁ",
      emptyMessage: "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।",
      loadingMessage: "ତଥ୍ୟ ଲୋଡ୍ ହେଉଛି...",
      errorMessage: "ବର୍ତ୍ତମାନ ଏଠାରେ କୌଣସି ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।",
      popupHeading: "ସଙ୍ଗୀତ ପ୍ଲେୟାର",
      close: "ବନ୍ଦ କରନ୍ତୁ",
      play: "ଚଲାନ୍ତୁ",
      pause: "ବିରାମ ଦିଅନ୍ତୁ",
      previous: "ପୂର୍ବ ଗୀତ",
      next: "ପରବର୍ତ୍ତୀ ଗୀତ",
      seek: "ସମୟ ନିୟନ୍ତ୍ରଣ",
      volume: "ଶବ୍ଦ ନିୟନ୍ତ୍ରଣ",
      muteToggle: "ଶବ୍ଦ ବନ୍ଦ/ଚାଲୁ",
      openPlayer: "ବଡ଼ ପ୍ଲେୟାର ଖୋଲନ୍ତୁ",
      audioLoading: "ଲୋଡ୍ ହେଉଛି...",
      audioError: "ଏହି ଗୀତଟି ଏବେ ଚାଲିପାରୁ ନାହିଁ।",
      untitledSong: "ସଙ୍ଗୀତ",
      untitledAlbum: "ଆଲବମ୍",
      defaultArtist: "ଶ୍ରୀଜଗନ୍ନାଥ ଧାମ"
    }),
    hi: Object.freeze({
      pageTitle: "संगीत",
      headerTitle: "संगीत",
      subheading: "श्रीजगन्नाथ जी के पवित्र भजन और जणाण सुनें।",
      backHome: "मुख्य पृष्ठ पर वापस जाएँ",
      tabSongs: "सभी गीत",
      tabAlbums: "एल्बम",
      searchPlaceholder: "गीत, गायक/कलाकार या एल्बम खोजें...",
      searchLabel: "संगीत खोजें",
      searchButton: "खोजें",
      searchClear: "खोज साफ़ करें",
      searchSongsGroup: "गीत",
      searchAlbumsGroup: "एल्बम",
      searchOpenAlbum: "खोलें",
      searchNoMatch: "कोई मिलता हुआ गीत या एल्बम नहीं मिला।",
      sortLabel: "क्रमबद्ध करें:",
      sortAlphaAsc: "वर्णानुक्रम (क-ह)",
      sortAlphaDesc: "विपरीत वर्णानुक्रम (ह-क)",
      sortRecent: "हाल ही में जोड़े गए",
      sortMostPlayed: "सबसे ज़्यादा सुने गए",
      songsCount: (n) => `${n} गीत`,
      albumsCount: (n) => `${n} एल्बम`,
      albumBack: "एल्बम सूची पर वापस जाएँ",
      emptyMessage: "वर्तमान में यहाँ कोई जानकारी उपलब्ध नहीं है।",
      loadingMessage: "जानकारी लोड हो रही है...",
      errorMessage: "वर्तमान में यहाँ कोई जानकारी उपलब्ध नहीं है।",
      popupHeading: "संगीत प्लेयर",
      close: "बंद करें",
      play: "चलाएँ",
      pause: "रोकें",
      previous: "पिछला गीत",
      next: "अगला गीत",
      seek: "समय नियंत्रण",
      volume: "आवाज़ नियंत्रण",
      muteToggle: "म्यूट/अनम्यूट",
      openPlayer: "बड़ा प्लेयर खोलें",
      audioLoading: "लोड हो रहा है...",
      audioError: "यह गीत अभी चल नहीं पा रहा है।",
      untitledSong: "संगीत",
      untitledAlbum: "एल्बम",
      defaultArtist: "श्रीजगन्नाथ धाम"
    }),
    en: Object.freeze({
      pageTitle: "Music",
      headerTitle: "Music",
      subheading: "Listen to sacred bhajans and jananas of Shri Jagannatha.",
      backHome: "Back to home",
      tabSongs: "All Songs",
      tabAlbums: "Albums",
      searchPlaceholder: "Search songs, artist/singer, or albums...",
      searchLabel: "Search music",
      searchButton: "Search",
      searchClear: "Clear search",
      searchSongsGroup: "Songs",
      searchAlbumsGroup: "Albums",
      searchOpenAlbum: "Open",
      searchNoMatch: "No matching songs or albums found.",
      sortLabel: "Sort by:",
      sortAlphaAsc: "Alphabetical (A–Z)",
      sortAlphaDesc: "Reverse Alphabetical (Z–A)",
      sortRecent: "Recently Added",
      sortMostPlayed: "Most Played",
      songsCount: (n) => `${n} ${n === 1 || n === "1" ? "Song" : "Songs"}`,
      albumsCount: (n) => `${n} ${n === 1 || n === "1" ? "Album" : "Albums"}`,
      albumBack: "Back to Albums",
      emptyMessage: "No content is currently available here.",
      loadingMessage: "Loading...",
      errorMessage: "No content is currently available here.",
      popupHeading: "Music Player",
      close: "Close",
      play: "Play",
      pause: "Pause",
      previous: "Previous song",
      next: "Next song",
      seek: "Playback timeline",
      volume: "Volume control",
      muteToggle: "Mute or unmute",
      openPlayer: "Open music player",
      audioLoading: "Loading...",
      audioError: "This song cannot be played right now.",
      untitledSong: "Song",
      untitledAlbum: "Album",
      defaultArtist: "Shri Jagannatha Dham"
    })
  });

  function detectLanguage() {
    const raw = (typeof document !== "undefined" && document.documentElement)
      ? String(document.documentElement.getAttribute("lang") || "").trim().toLowerCase()
      : "or";
    const base = raw.split(/[-_]/)[0];
    return LANG_ALIASES[base] || "or";
  }

  function createCollator(lang) {
    const locale = LOCALE_MAP[lang] || "or-IN";
    try {
      return new Intl.Collator([locale, lang], {
        usage: "sort",
        sensitivity: "base",
        numeric: true
      });
    } catch (_err) {
      return new Intl.Collator(undefined, { usage: "sort", sensitivity: "base", numeric: true });
    }
  }

  function formatLocalizedNumber(value, lang) {
    const digits = DIGIT_MAPS[lang];
    const str = String(value ?? "");
    if (!digits) return str;
    return str.replace(/\d/g, (d) => digits[Number(d)]);
  }

  function formatSeconds(sec, lang) {
    const num = Number(sec);
    if (!Number.isFinite(num) || num < 0) return formatLocalizedNumber("00:00", lang);
    const total = Math.floor(num);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const rem = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    const raw = hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
    return formatLocalizedNumber(raw, lang);
  }

  function parseDurationSeconds(raw) {
    if (raw === undefined || raw === null || raw === "") return null;
    if (typeof raw === "number" && Number.isFinite(raw) && raw >= 0) return raw;
    const clean = String(raw).trim();
    if (!clean) return null;
    if (/^\d+(\.\d+)?$/.test(clean)) return Number(clean);
    const parts = clean.split(":").map(Number);
    if (parts.length >= 2 && parts.every((p) => Number.isFinite(p) && p >= 0)) {
      return parts.reduce((acc, p) => acc * 60 + p, 0);
    }
    return null;
  }

  function sanitizeMediaUrl(rawUrl) {
    const clean = String(rawUrl || "").trim();
    if (!clean) return "";
    if (/^(javascript|vbscript|data):/i.test(clean)) return "";
    if (/^https?:\/\//i.test(clean)) return clean;
    if (/^(\/|\.\.?\/)/.test(clean)) {
      if (typeof window !== "undefined" && window.PortalAPI && typeof window.PortalAPI.resolveMediaUrl === "function" && clean.charAt(0) === "/") {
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

  /* Unicode-aware normalization for search (case-insensitive, diacritic-insensitive for Latin, preserves Indic scripts) */
  function normalizeSearchText(raw) {
    return String(raw || "")
      .normalize("NFC")
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenize(text) {
    const norm = normalizeSearchText(text);
    return norm ? norm.split(" ").filter(Boolean) : [];
  }

  /* Cross-script Indic-to-Latin transliteration (Odia, Hindi/Devanagari, Bengali, Gujarati, Gurmukhi, Tamil, Telugu, Kannada, Malayalam) */
  const INDIC_BLOCK_BASES = [0x0900, 0x0980, 0x0A00, 0x0A80, 0x0B00, 0x0B80, 0x0C00, 0x0C80, 0x0D00];
  const INDIC_VOWELS = {
    0x05: "a", 0x06: "aa", 0x07: "i", 0x08: "ii", 0x09: "u", 0x0A: "uu",
    0x0B: "ri", 0x0C: "lri", 0x0D: "e", 0x0E: "e", 0x0F: "e", 0x10: "ai",
    0x11: "o", 0x12: "o", 0x13: "o", 0x14: "au", 0x60: "ri", 0x61: "lri"
  };
  const INDIC_MATRAS = {
    0x3E: "aa", 0x3F: "i", 0x40: "ii", 0x41: "u", 0x42: "uu",
    0x43: "ri", 0x44: "ri", 0x45: "e", 0x46: "e", 0x47: "e", 0x48: "ai",
    0x49: "o", 0x4A: "o", 0x4B: "o", 0x4C: "au"
  };
  const INDIC_CONSONANTS = {
    0x15: "k", 0x16: "kh", 0x17: "g", 0x18: "gh", 0x19: "ng",
    0x1A: "ch", 0x1B: "chh", 0x1C: "j", 0x1D: "jh", 0x1E: "ny",
    0x1F: "t", 0x20: "th", 0x21: "d", 0x22: "dh", 0x23: "n",
    0x24: "t", 0x25: "th", 0x26: "d", 0x27: "dh", 0x28: "n", 0x29: "n",
    0x2A: "p", 0x2B: "ph", 0x2C: "b", 0x2D: "bh", 0x2E: "m",
    0x2F: "y", 0x30: "r", 0x31: "r", 0x32: "l", 0x33: "l", 0x34: "l",
    0x35: "v", 0x36: "sh", 0x37: "sh", 0x38: "s", 0x39: "h",
    0x58: "q", 0x59: "kh", 0x5A: "g", 0x5B: "z", 0x5C: "d", 0x5D: "dh",
    0x5E: "f", 0x5F: "y", 0x71: "w"
  };

  function getIndicBlockOffset(code) {
    for (let i = 0; i < INDIC_BLOCK_BASES.length; i++) {
      const base = INDIC_BLOCK_BASES[i];
      if (code >= base && code <= base + 0x7F) {
        return code - base;
      }
    }
    return -1;
  }

  function transliterateToLatin(raw) {
    const str = String(raw || "").normalize("NFC");
    if (!str) return "";
    let out = "";
    let prevWasConsonant = false;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const off = getIndicBlockOffset(code);
      if (off === -1) {
        if (prevWasConsonant) {
          if (!/\s/.test(str[i])) out += "a";
          prevWasConsonant = false;
        }
        out += str[i];
        continue;
      }
      // Indic digits (0x66..0x6F)
      if (off >= 0x66 && off <= 0x6F) {
        if (prevWasConsonant) {
          out += "a";
          prevWasConsonant = false;
        }
        out += String(off - 0x66);
        continue;
      }
      // Nukta / ZWNJ / avagraha
      if (off === 0x3C || off === 0x3D) continue;
      // Chandrabindu / anusvara
      if (off === 0x01 || off === 0x02) {
        if (prevWasConsonant) {
          out += "a";
          prevWasConsonant = false;
        }
        out += "n";
        continue;
      }
      // Visarga
      if (off === 0x03) {
        if (prevWasConsonant) {
          out += "a";
          prevWasConsonant = false;
        }
        out += "h";
        continue;
      }
      // Virama / Halant suppresses inherent 'a'
      if (off === 0x4D) {
        prevWasConsonant = false;
        continue;
      }
      // Vowel sign (matra)
      if (INDIC_MATRAS[off]) {
        out += INDIC_MATRAS[off];
        prevWasConsonant = false;
        continue;
      }
      // Independent vowel
      if (INDIC_VOWELS[off]) {
        if (prevWasConsonant) {
          out += "a";
          prevWasConsonant = false;
        }
        out += INDIC_VOWELS[off];
        continue;
      }
      // Consonant
      if (INDIC_CONSONANTS[off]) {
        if (prevWasConsonant) out += "a";
        let cons = INDIC_CONSONANTS[off];
        // Handle Bengali/Odia special overrides when clear
        if (code === 0x09DC) cons = "r";
        else if (code === 0x09DD) cons = "rh";
        else if (code === 0x09DF) cons = "y";
        out += cons;
        prevWasConsonant = true;
        continue;
      }
      if (prevWasConsonant) {
        out += "a";
        prevWasConsonant = false;
      }
    }
    if (prevWasConsonant) out += "a";
    return normalizeSearchText(out);
  }

  function foldPhoneticWord(word) {
    let w = String(word || "").toLowerCase().trim();
    if (!w) return "";
    // Drop trailing inherent 'a' on longer words first so "akshaya" -> "akshay" aligns with "ଅକ୍ଷୟ"
    if (w.length >= 5 && w.endsWith("a")) {
      w = w.slice(0, -1);
    }
    // Common English/Roman Indic vowel & glide variants (e.g., hey->he, jaga->jaga, saurav->sorob, mohanty->mohanti)
    w = w
      .replace(/ey$/g, "e")
      .replace(/ay$/g, "e")
      .replace(/([bcdfghjklmnpqrstvwxz])y$/g, "$1i")
      .replace(/ee/g, "i")
      .replace(/oo/g, "u")
      .replace(/aa/g, "a")
      .replace(/ou|ow/g, "o")
      .replace(/au/g, "o")
      .replace(/ai/g, "e")
      .replace(/c(?=[ei])/g, "s")
      .replace(/chh/g, "ch")
      .replace(/ch/g, "c")
      .replace(/kh/g, "k")
      .replace(/gh/g, "g")
      .replace(/jh/g, "j")
      .replace(/th/g, "t")
      .replace(/dh/g, "d")
      .replace(/ph|f/g, "p")
      .replace(/bh/g, "b")
      .replace(/sh/g, "s")
      .replace(/[vw]/g, "b")
      .replace(/q/g, "k")
      .replace(/z/g, "j")
      .replace(/(.)\1+/g, "$1");
    if (w.length >= 5 && w.endsWith("a")) {
      w = w.slice(0, -1);
    }
    return w;
  }

  function foldPhoneticText(latinText) {
    const clean = normalizeSearchText(latinText);
    if (!clean) return "";
    return clean.split(" ").filter(Boolean).map(foldPhoneticWord).join(" ");
  }

  function buildSearchEntry(rawText) {
    const native = normalizeSearchText(rawText);
    if (!native) return null;
    const latin = transliterateToLatin(native);
    const phonetic = foldPhoneticText(latin || native);
    const compact = phonetic.replace(/\s+/g, "");
    const nativeTokens = native.split(" ").filter(Boolean);
    const latinTokens = latin && latin !== native ? latin.split(" ").filter(Boolean) : [];
    const phoneticTokens = phonetic ? phonetic.split(" ").filter(Boolean) : [];
    return { native, latin, phonetic, compact, nativeTokens, latinTokens, phoneticTokens };
  }

  function prepareQueryBundle(rawQuery) {
    const native = normalizeSearchText(rawQuery);
    if (!native) return null;
    const latin = transliterateToLatin(native);
    const phonetic = foldPhoneticText(latin || native);
    const compact = phonetic.replace(/\s+/g, "");
    const nativeTokens = native.split(" ").filter(Boolean);
    const latinTokens = latin ? latin.split(" ").filter(Boolean) : [];
    const phoneticTokens = phonetic ? phonetic.split(" ").filter(Boolean) : [];
    return { native, latin, phonetic, compact, nativeTokens, latinTokens, phoneticTokens };
  }

  /* Bounded Damerau-Levenshtein distance for practical typo tolerance */
  function damerauLevenshtein(a, b, maxDist) {
    if (a === b) return 0;
    const la = a.length;
    const lb = b.length;
    if (Math.abs(la - lb) > maxDist) return maxDist + 1;
    if (la === 0) return lb;
    if (lb === 0) return la;

    const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) dp[i][0] = i;
    for (let j = 0; j <= lb; j++) dp[0][j] = j;

    for (let i = 1; i <= la; i++) {
      let rowMin = maxDist + 1;
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
    }
    return dp[la][lb];
  }

  function maxTypoDistance(tokenLen) {
    if (tokenLen >= 7) return 2;
    if (tokenLen >= 3) return 1;
    return 0;
  }

  function scoreTokenSet(queryTokens, candTokens, weights) {
    if (!candTokens.length || !queryTokens.length) return 0;
    let matchedAll = true;
    let fuzzyScore = 0;

    for (const qt of queryTokens) {
      let bestForToken = 0;
      const allowed = maxTypoDistance(qt.length);

      for (const ct of candTokens) {
        if (ct === qt) {
          bestForToken = 1.0;
          break;
        }
        if (ct.startsWith(qt)) {
          if (0.85 > bestForToken) bestForToken = 0.85;
          continue;
        }
        if (qt.length >= 3 && ct.includes(qt)) {
          if (0.7 > bestForToken) bestForToken = 0.7;
          continue;
        }
        if (allowed > 0 && Math.abs(qt.length - ct.length) <= allowed) {
          const dist = damerauLevenshtein(qt, ct, allowed);
          if (dist <= allowed) {
            const score = dist === 1 ? 0.58 : 0.42;
            if (score > bestForToken) bestForToken = score;
          }
        }
      }

      if (bestForToken === 0) {
        matchedAll = false;
      } else {
        fuzzyScore += bestForToken;
      }
    }

    if (matchedAll) {
      return Math.round(weights.fuzzy * (fuzzyScore / queryTokens.length));
    }
    if (queryTokens.length > 1 && fuzzyScore >= Math.ceil(queryTokens.length * 0.6)) {
      return Math.round(weights.fuzzy * 0.55 * (fuzzyScore / queryTokens.length));
    }
    return 0;
  }

  function scoreEntry(qBundle, entry, weights) {
    if (!entry || !qBundle) return 0;
    let best = 0;

    // Native exact/prefix/partial
    if (entry.native === qBundle.native) return weights.exact;
    if (entry.native.startsWith(qBundle.native)) best = Math.max(best, weights.prefix);
    else if (entry.native.includes(qBundle.native)) best = Math.max(best, weights.partial);

    // Cross-script transliterated & phonetic match (e.g. English "he jaga" / Hindi "हे जगा" -> Odia "ହେ ଜଗା")
    if (qBundle.latin && entry.latin) {
      if (entry.latin === qBundle.latin) best = Math.max(best, Math.round(weights.exact * 0.96));
      else if (entry.latin.startsWith(qBundle.latin)) best = Math.max(best, Math.round(weights.prefix * 0.95));
      else if (entry.latin.includes(qBundle.latin)) best = Math.max(best, Math.round(weights.partial * 0.95));
    }

    if (qBundle.phonetic && entry.phonetic) {
      if (entry.phonetic === qBundle.phonetic) best = Math.max(best, Math.round(weights.exact * 0.94));
      else if (entry.phonetic.startsWith(qBundle.phonetic)) best = Math.max(best, Math.round(weights.prefix * 0.93));
      else if (entry.phonetic.includes(qBundle.phonetic)) best = Math.max(best, Math.round(weights.partial * 0.92));
    }

    // Space-agnostic compact match (e.g. "hejaga" -> "he jaga")
    if (qBundle.compact.length >= 3 && entry.compact) {
      if (entry.compact === qBundle.compact) best = Math.max(best, Math.round(weights.exact * 0.92));
      else if (entry.compact.startsWith(qBundle.compact)) best = Math.max(best, Math.round(weights.prefix * 0.9));
      else if (entry.compact.includes(qBundle.compact)) best = Math.max(best, Math.round(weights.partial * 0.88));
    }

    // Fast exit when we already have a strong direct match (keeps 100+ song typing instant)
    if (best >= weights.partial) return best;

    // Fuzzy token fallback (native, latin, phonetic)
    best = Math.max(best, scoreTokenSet(qBundle.nativeTokens, entry.nativeTokens, weights));
    if (qBundle.latinTokens.length && entry.latinTokens.length) {
      best = Math.max(best, Math.round(scoreTokenSet(qBundle.latinTokens, entry.latinTokens, weights) * 0.96));
    }
    if (qBundle.phoneticTokens.length && entry.phoneticTokens.length) {
      best = Math.max(best, Math.round(scoreTokenSet(qBundle.phoneticTokens, entry.phoneticTokens, weights) * 0.94));
    }
    return best;
  }

  function scoreField(queryNorm, queryTokens, candidateRaw, weights) {
    const qBundle = prepareQueryBundle(queryNorm);
    const entry = buildSearchEntry(candidateRaw);
    if (!qBundle || !entry) return 0;
    if (queryTokens && queryTokens.length) qBundle.nativeTokens = queryTokens;
    return scoreEntry(qBundle, entry, weights);
  }

  function toStringArray(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map((v) => String(v || "").trim()).filter(Boolean);
    if (typeof raw === "string") {
      return raw.split(/[,;|]/).map((v) => v.trim()).filter(Boolean);
    }
    if (typeof raw === "object") {
      return Object.values(raw).map((v) => String(v || "").trim()).filter(Boolean);
    }
    return [];
  }

  function isRawFilenameLike(text) {
    const clean = String(text || "").trim();
    if (!clean) return false;
    if (/\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(clean)) return true;
    // Purely numeric / numeric-with-separators generated names (e.g. 876543245678, 1700000000_1234)
    if (/^[\d_\-\s]{6,}$/.test(clean)) return true;
    // Hex/hash strings >= 12 chars without spaces
    if (/^[a-f0-9_-]{12,}$/i.test(clean) && /\d{4,}/.test(clean)) return true;
    return false;
  }

  function pickLocalizedText(mapOrObj, fallback, lang, defaultLabel) {
    if (mapOrObj && typeof mapOrObj === "object") {
      const val = mapOrObj[lang] || mapOrObj.or || mapOrObj.en || mapOrObj.hi;
      if (val && String(val).trim() && !isRawFilenameLike(val)) return String(val).trim();
    }
    const clean = String(fallback || "").trim();
    if (clean && !isRawFilenameLike(clean)) return clean;
    return defaultLabel;
  }

  function parseTimestamp(raw) {
    if (raw === undefined || raw === null || raw === "") return null;
    if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return raw;
    const ms = Date.parse(String(raw).trim());
    return Number.isFinite(ms) ? ms : null;
  }

  /* Pure data normalization & relational indexing (works identically in browser & Node tests) */
  function buildCatalog(payload, lang) {
    const t = I18N[lang] || I18N.or;
    const rawSongs = [];
    const rawAlbums = [];

    if (Array.isArray(payload)) {
      payload.forEach((item) => rawSongs.push(item));
    } else if (payload && typeof payload === "object") {
      const songKeys = ["songs", "tracks", "music", "audio", "sangeet", "items"];
      for (const k of songKeys) {
        if (Array.isArray(payload[k])) {
          payload[k].forEach((item) => rawSongs.push(item));
          break;
        }
      }
      if (Array.isArray(payload.albums)) {
        payload.albums.forEach((a) => rawAlbums.push(a));
      }
    }

    const songsById = new Map();
    const audioSeen = new Set();

    rawSongs.forEach((raw, idx) => {
      if (!isPublishedEntry(raw)) return;
      const audioUrl = sanitizeMediaUrl(raw.audioUrl || raw.url || raw.secureUrl || raw.mediaUrl || raw.src || "");
      if (!audioUrl) return;

      const id = String(raw.id || `song-${idx}-${audioUrl}`);
      if (songsById.has(id) || audioSeen.has(audioUrl)) return;

      const titlesMap = (raw.titles && typeof raw.titles === "object") ? raw.titles : {
        or: raw.titleOr || raw.odiaTitle || "",
        hi: raw.titleHi || raw.hindiTitle || "",
        en: raw.titleEn || raw.englishTitle || ""
      };
      const localizedTitle = pickLocalizedText(titlesMap, raw.title || raw.name || raw.songName, lang, t.untitledSong);

      const altTitles = Array.from(new Set([
        ...toStringArray(raw.altTitles),
        ...toStringArray(raw.alternateTitles),
        ...toStringArray(titlesMap),
        String(raw.title || "").trim(),
        String(raw.name || "").trim()
      ].filter((v) => v && v !== localizedTitle)));

      const aliases = Array.from(new Set([
        ...toStringArray(raw.aliases),
        ...toStringArray(raw.searchAliases),
        ...toStringArray(raw.romanOdia),
        ...toStringArray(raw.transliterations),
        ...toStringArray(raw.keywords),
        ...toStringArray(raw.tags),
        String(raw.artistOr || "").trim(),
        String(raw.artistHi || "").trim(),
        String(raw.artistEn || "").trim(),
        String(raw.album || raw.albumName || "").trim()
      ].filter(Boolean)));

      // Backend MusicSongResponse exposes language-specific artist fields.
      const localizedArtist = lang === "hi"
        ? (raw.artistHi || raw.artistOr || raw.artistEn)
        : (lang === "en" ? (raw.artistEn || raw.artistOr || raw.artistHi) : (raw.artistOr || raw.artistHi || raw.artistEn));
      const artist = String(raw.artist || raw.singer || raw.performer || localizedArtist || "").trim();
      const artistVariants = Array.from(new Set([
        artist,
        String(raw.artistOr || "").trim(),
        String(raw.artistHi || "").trim(),
        String(raw.artistEn || "").trim(),
        String(raw.singer || "").trim(),
        String(raw.performer || "").trim()
      ].filter(Boolean)));
      const albumIds = Array.from(new Set([
        ...toStringArray(raw.albumIds),
        ...(raw.albumId ? [String(raw.albumId).trim()] : [])
      ].filter(Boolean)));

      const rawPlayCount = raw.playCount ?? raw.plays ?? raw.listenCount;
      const playCount = (rawPlayCount !== undefined && rawPlayCount !== null && rawPlayCount !== "" && Number.isFinite(Number(rawPlayCount)) && Number(rawPlayCount) >= 0)
        ? Number(rawPlayCount)
        : null;

      const addedTs = parseTimestamp(raw.addedAt || raw.releaseDate || raw.createdAt || raw.publishedAt || raw.date);

      const song = {
        id: id,
        title: localizedTitle,
        titles: titlesMap,
        altTitles: altTitles,
        aliases: aliases,
        artist: artist,
        artistVariants: artistVariants,
        albumIds: albumIds,
        albumNames: [],
        audioUrl: audioUrl,
        coverUrl: sanitizeMediaUrl(raw.coverUrl || raw.thumbnailUrl || raw.poster || raw.imageUrl || ""),
        durationSeconds: parseDurationSeconds(raw.durationSeconds ?? raw.duration),
        addedTimestamp: addedTs,
        playCount: playCount,
        _searchIndex: null
      };

      songsById.set(id, song);
      audioSeen.add(audioUrl);
    });

    const albumsById = new Map();

    rawAlbums.forEach((raw, idx) => {
      if (!isPublishedEntry(raw)) return;
      const id = String(raw.id || `album-${idx}`);
      if (albumsById.has(id)) return;

      const namesMap = (raw.names && typeof raw.names === "object") ? raw.names : (raw.titles && typeof raw.titles === "object" ? raw.titles : {
        or: raw.nameOr || raw.titleOr || "",
        hi: raw.nameHi || raw.titleHi || "",
        en: raw.nameEn || raw.titleEn || ""
      });
      const localizedName = pickLocalizedText(namesMap, raw.name || raw.title, lang, t.untitledAlbum);

      const aliases = Array.from(new Set([
        ...toStringArray(raw.aliases),
        ...toStringArray(raw.altNames),
        ...toStringArray(namesMap),
        String(raw.name || "").trim(),
        String(raw.title || "").trim()
      ].filter(Boolean)));

      const songIds = Array.from(new Set(toStringArray(raw.songIds).filter((sid) => songsById.has(sid))));

      const rawAlbPlayCount = raw.playCount ?? raw.plays ?? raw.listenCount;
      const albPlayCount = (rawAlbPlayCount !== undefined && rawAlbPlayCount !== null && rawAlbPlayCount !== "" && Number.isFinite(Number(rawAlbPlayCount)) && Number(rawAlbPlayCount) >= 0)
        ? Number(rawAlbPlayCount)
        : null;
      const albAddedTs = parseTimestamp(raw.addedAt || raw.releaseDate || raw.createdAt || raw.publishedAt || raw.date);

      albumsById.set(id, {
        id: id,
        name: localizedName,
        names: namesMap,
        aliases: aliases,
        coverUrl: sanitizeMediaUrl(raw.coverUrl || raw.thumbnailUrl || raw.poster || raw.imageUrl || ""),
        songIds: songIds,
        addedTimestamp: albAddedTs,
        playCount: albPlayCount
      });
    });

    // Link bidirectional song <-> album relationships without duplicating song records
    songsById.forEach((song) => {
      song.albumIds.forEach((aid) => {
        const album = albumsById.get(aid);
        if (album && !album.songIds.includes(song.id)) {
          album.songIds.push(song.id);
        }
      });
    });

    // Auto-group songs by singer/artist/album name into folders when no explicit album links them
    let autoAlbumIdx = 0;
    songsById.forEach((song) => {
      if (song.albumIds.length > 0 || !song.artist) return;
      const artistName = String(song.artist).trim();
      if (!artistName) return;
      const artistKey = `artist:${artistName.toLowerCase()}`;
      let folder = albumsById.get(artistKey);
      if (!folder) {
        autoAlbumIdx += 1;
        folder = {
          id: artistKey,
          name: artistName,
          names: { [lang]: artistName },
          aliases: [artistName],
          coverUrl: `../../../images/album${autoAlbumIdx}.jpg`,
          songIds: [],
          addedTimestamp: song.addedTimestamp,
          playCount: null
        };
        albumsById.set(artistKey, folder);
      }
      if (!folder.songIds.includes(song.id)) {
        folder.songIds.push(song.id);
      }
      if (!song.albumIds.includes(artistKey)) {
        song.albumIds.push(artistKey);
      }
    });

    albumsById.forEach((album) => {
      let maxTs = album.addedTimestamp;
      let totalPlays = album.playCount;
      let hasSongPlays = false;
      let songPlaySum = 0;
      album.songIds.forEach((sid) => {
        const song = songsById.get(sid);
        if (song) {
          if (!song.albumIds.includes(album.id)) song.albumIds.push(album.id);
          if (!song.albumNames.includes(album.name)) song.albumNames.push(album.name);
          if (song.addedTimestamp !== null && (maxTs === null || song.addedTimestamp > maxTs)) {
            maxTs = song.addedTimestamp;
          }
          if (song.playCount !== null) {
            hasSongPlays = true;
            songPlaySum += song.playCount;
          }
        }
      });
      album.addedTimestamp = maxTs;
      if (totalPlays === null && hasSongPlays) {
        album.playCount = songPlaySum;
      }
    });

    const songs = Array.from(songsById.values());
    const albums = Array.from(albumsById.values());
    const hasPlayCounts = songs.some((s) => s.playCount !== null) || albums.some((a) => a.playCount !== null);

    // Precompute cross-script search indices once per catalog build for fast O(N) lookup across 100+ songs
    songs.forEach((song) => {
      song._searchIndex = {
        title: buildSearchEntry(song.title),
        altTitles: song.altTitles.map(buildSearchEntry).filter(Boolean),
        aliases: song.aliases.map(buildSearchEntry).filter(Boolean),
        artists: (song.artistVariants && song.artistVariants.length ? song.artistVariants : (song.artist ? [song.artist] : []))
          .map(buildSearchEntry).filter(Boolean),
        albums: song.albumNames.map(buildSearchEntry).filter(Boolean)
      };
    });
    albums.forEach((album) => {
      album._searchIndex = {
        name: buildSearchEntry(album.name),
        aliases: album.aliases.map(buildSearchEntry).filter(Boolean)
      };
    });

    return {
      songs: songs,
      albums: albums,
      songsById: songsById,
      albumsById: albumsById,
      hasPlayCounts: hasPlayCounts
    };
  }

  function sortSongsList(songs, mode, lang) {
    const collator = createCollator(lang);
    const list = songs.slice();

    if (mode === "alpha_desc") {
      return list.sort((a, b) => collator.compare(b.title, a.title));
    }
    if (mode === "recent") {
      return list.sort((a, b) => {
        const ta = a.addedTimestamp ?? -Infinity;
        const tb = b.addedTimestamp ?? -Infinity;
        if (ta !== tb) return tb - ta;
        return collator.compare(a.title, b.title);
      });
    }
    if (mode === "most_played") {
      return list.sort((a, b) => {
        const pa = a.playCount ?? -1;
        const pb = b.playCount ?? -1;
        if (pa !== pb) return pb - pa;
        return collator.compare(a.title, b.title);
      });
    }
    // Default: language-aware alphabetical ascending
    return list.sort((a, b) => collator.compare(a.title, b.title));
  }

  function sortAlbumsList(albums, modeOrLang, maybeLang) {
    let mode = "alpha_asc";
    let lang = maybeLang;
    if (maybeLang !== undefined) {
      mode = modeOrLang || "alpha_asc";
    } else if (LANG_ALIASES[String(modeOrLang || "").trim().toLowerCase()]) {
      lang = modeOrLang;
    } else {
      mode = modeOrLang || "alpha_asc";
    }
    const collator = createCollator(lang);
    const list = albums.slice();

    if (mode === "alpha_desc") {
      return list.sort((a, b) => collator.compare(b.name, a.name));
    }
    if (mode === "recent") {
      return list.sort((a, b) => {
        const ta = a.addedTimestamp ?? -Infinity;
        const tb = b.addedTimestamp ?? -Infinity;
        if (ta !== tb) return tb - ta;
        return collator.compare(a.name, b.name);
      });
    }
    if (mode === "most_played") {
      return list.sort((a, b) => {
        const pa = a.playCount ?? -1;
        const pb = b.playCount ?? -1;
        if (pa !== pb) return pb - pa;
        return collator.compare(a.name, b.name);
      });
    }
    return list.sort((a, b) => collator.compare(a.name, b.name));
  }

  function searchCatalog(catalog, rawQuery, lang) {
    const qBundle = prepareQueryBundle(rawQuery);
    if (!qBundle) {
      return { songs: [], albums: [], query: "" };
    }

    const W_TITLE = { exact: 1000, prefix: 820, partial: 680, fuzzy: 430 };
    const W_ALT = { exact: 920, prefix: 740, partial: 610, fuzzy: 390 };
    const W_ALIAS = { exact: 900, prefix: 720, partial: 590, fuzzy: 380 };
    const W_ARTIST = { exact: 660, prefix: 560, partial: 490, fuzzy: 320 };
    const W_ALBUM = { exact: 520, prefix: 460, partial: 400, fuzzy: 260 };
    const W_ALB_NAME = { exact: 960, prefix: 780, partial: 640, fuzzy: 400 };
    const W_ALB_ALIAS = { exact: 860, prefix: 700, partial: 560, fuzzy: 360 };

    const scoredSongs = [];
    catalog.songs.forEach((song) => {
      const idx = song._searchIndex;
      let best = 0;

      if (idx) {
        best = Math.max(best, scoreEntry(qBundle, idx.title, W_TITLE));
        if (best < W_TITLE.exact) {
          for (const e of idx.altTitles) {
            best = Math.max(best, scoreEntry(qBundle, e, W_ALT));
          }
          for (const e of idx.aliases) {
            best = Math.max(best, scoreEntry(qBundle, e, W_ALIAS));
          }
          for (const e of idx.artists) {
            best = Math.max(best, scoreEntry(qBundle, e, W_ARTIST));
          }
          for (const e of idx.albums) {
            best = Math.max(best, scoreEntry(qBundle, e, W_ALBUM));
          }
        }
      } else {
        best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(song.title), W_TITLE));
        for (const alt of song.altTitles) best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(alt), W_ALT));
        for (const alias of song.aliases) best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(alias), W_ALIAS));
        if (song.artist) best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(song.artist), W_ARTIST));
        for (const aName of song.albumNames) best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(aName), W_ALBUM));
      }

      if (best > 0) {
        scoredSongs.push({ item: song, score: best });
      }
    });

    const scoredAlbums = [];
    catalog.albums.forEach((album) => {
      const idx = album._searchIndex;
      let best = 0;
      if (idx) {
        best = Math.max(best, scoreEntry(qBundle, idx.name, W_ALB_NAME));
        if (best < W_ALB_NAME.exact) {
          for (const e of idx.aliases) {
            best = Math.max(best, scoreEntry(qBundle, e, W_ALB_ALIAS));
          }
        }
      } else {
        best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(album.name), W_ALB_NAME));
        for (const alias of album.aliases) best = Math.max(best, scoreEntry(qBundle, buildSearchEntry(alias), W_ALB_ALIAS));
      }
      if (best > 0) {
        scoredAlbums.push({ item: album, score: best });
      }
    });

    const collator = createCollator(lang);
    scoredSongs.sort((a, b) => (b.score - a.score) || collator.compare(a.item.title, b.item.title));
    scoredAlbums.sort((a, b) => (b.score - a.score) || collator.compare(a.item.name, b.item.name));

    return {
      songs: scoredSongs.map((s) => s.item),
      albums: scoredAlbums.map((a) => a.item),
      query: qBundle.native
    };
  }

  /* ==========================================================================
   * Browser Controller (runs only when DOM exists)
   * ========================================================================== */
  const CURRENT_LANG = detectLanguage();
  const T = I18N[CURRENT_LANG] || I18N.or;

  function initDomController() {
    let catalog = {
      songs: [],
      albums: [],
      songsById: new Map(),
      albumsById: new Map(),
      hasPlayCounts: false
    };

    let activeSection = "songs"; // "songs" | "albums"
    let activeAlbumId = "";
    let sortMode = "alpha_asc";
    let searchQuery = "";
    let lastSearchResults = { songs: [], albums: [], query: "" };
    let highlightedSuggestionIdx = -1;
    let isSortOpen = false;
    let sortHighlightIdx = -1;
    let isLoading = false;
    let hasError = false;

    // Shared playback state (ONE HTMLAudioElement for both popup & mini-player)
    let playbackQueue = [];
    let queueSource = "all"; // "all" | "album" | "search"
    let queueIndex = -1;
    let currentSongId = "";
    let isPlaying = false;
    let isPopupOpen = false;
    let isSeeking = false;
    let lastVolume = 1;
    let lastTriggerEl = null;

    const audioEl = document.getElementById("sangeetAudio");

    const backBtn = document.getElementById("backHomeLink");
    const countIcon = document.getElementById("sangeetCountIcon");
    const countText = document.getElementById("sangeetCountText");

    const searchWrap = document.getElementById("sangeetSearchWrap");
    const searchForm = document.getElementById("sangeetSearchForm");
    const searchInput = document.getElementById("sangeetSearchInput");
    const searchClear = document.getElementById("sangeetSearchClear");
    const searchBtn = document.getElementById("sangeetSearchBtn");
    const searchBtnText = document.getElementById("sangeetSearchBtnText");
    const searchDropdown = document.getElementById("sangeetSearchDropdown");

    const tabAllSongs = document.getElementById("tabAllSongs");
    const tabAlbums = document.getElementById("tabAlbums");
    const allSongsPanel = document.getElementById("allSongsPanel");
    const albumsPanel = document.getElementById("albumsPanel");

    const sortLabelText = document.getElementById("sangeetSortLabelText");
    const sortDropdown = document.getElementById("sangeetSortDropdown");
    const sortTrigger = document.getElementById("sangeetSortTrigger");
    const sortValueEl = document.getElementById("sangeetSortValue");
    const sortMenu = document.getElementById("sangeetSortMenu");
    const sortMostPlayedOption = document.getElementById("sortMostPlayedOption");
    const sortOptionButtons = sortMenu
      ? Array.from(sortMenu.querySelectorAll(".sangeet-sort-option"))
      : [];

    const allSongsGrid = document.getElementById("allSongsGrid");
    const allSongsEmptyState = document.getElementById("allSongsEmptyState");
    const allSongsEmptyMessage = document.getElementById("allSongsEmptyMessage");

    const albumsCollectionView = document.getElementById("albumsCollectionView");
    const albumsGrid = document.getElementById("albumsGrid");
    const albumsEmptyState = document.getElementById("albumsEmptyState");
    const albumsEmptyMessage = document.getElementById("albumsEmptyMessage");

    const albumDetailView = document.getElementById("albumDetailView");
    const albumBackBtn = document.getElementById("albumBackBtn");
    const albumBackBtnText = document.getElementById("albumBackBtnText");
    const albumDetailCover = document.getElementById("albumDetailCover");
    const albumDetailTitle = document.getElementById("albumDetailTitle");
    const albumDetailCount = document.getElementById("albumDetailCount");
    const albumSongsGrid = document.getElementById("albumSongsGrid");
    const albumSongsEmptyState = document.getElementById("albumSongsEmptyState");
    const albumSongsEmptyMessage = document.getElementById("albumSongsEmptyMessage");

    const errorState = document.getElementById("sangeetErrorState");
    const errorMessage = document.getElementById("sangeetErrorMessage");

    // Popup player elements
    const modalBackdrop = document.getElementById("playerModalBackdrop");
    const popupHeading = document.getElementById("popupPlayerHeading");
    const popupCloseBtn = document.getElementById("popupCloseBtn");
    const popupCoverWrap = document.getElementById("popupCoverWrap");
    const popupTrackTitle = document.getElementById("popupTrackTitle");
    const popupTrackArtist = document.getElementById("popupTrackArtist");
    const popupTrackStatus = document.getElementById("popupTrackStatus");
    const popupCurrentTime = document.getElementById("popupCurrentTime");
    const popupDuration = document.getElementById("popupDuration");
    const popupSeekBar = document.getElementById("popupSeekBar");
    const popupPrevBtn = document.getElementById("popupPrevBtn");
    const popupPlayBtn = document.getElementById("popupPlayBtn");
    const popupPlayIcon = document.getElementById("popupPlayIcon");
    const popupNextBtn = document.getElementById("popupNextBtn");
    const popupMuteBtn = document.getElementById("popupMuteBtn");
    const popupMuteIcon = document.getElementById("popupMuteIcon");
    const popupVolumeBar = document.getElementById("popupVolumeBar");

    // Mini player elements
    const miniPlayer = document.getElementById("miniPlayer");
    const miniProgressFill = document.getElementById("miniProgressFill");
    const miniOpenPopupBtn = document.getElementById("miniOpenPopupBtn");
    const miniPlayerCover = document.getElementById("miniPlayerCover");
    const miniPlayerTitle = document.getElementById("miniPlayerTitle");
    const miniPlayerArtist = document.getElementById("miniPlayerArtist");
    const miniPrevBtn = document.getElementById("miniPrevBtn");
    const miniPlayBtn = document.getElementById("miniPlayBtn");
    const miniPlayIcon = document.getElementById("miniPlayIcon");
    const miniNextBtn = document.getElementById("miniNextBtn");

    function applyLocaleUiLabels() {
      const headerTitle = document.querySelector(".header-page-title");
      const pageHeading = document.querySelector(".page-heading");
      const pageSub = document.querySelector(".page-subheading");
      if (headerTitle) headerTitle.textContent = T.headerTitle;
      if (pageHeading) pageHeading.textContent = T.pageTitle;
      if (pageSub) pageSub.textContent = T.subheading;
      if (backBtn) backBtn.setAttribute("aria-label", T.backHome);

      if (tabAllSongs) {
        const sp = tabAllSongs.querySelector("span");
        if (sp) sp.textContent = T.tabSongs;
      }
      if (tabAlbums) {
        const sp = tabAlbums.querySelector("span");
        if (sp) sp.textContent = T.tabAlbums;
      }

      if (searchInput) {
        searchInput.placeholder = T.searchPlaceholder;
        searchInput.setAttribute("aria-label", T.searchLabel);
      }
      if (searchClear) searchClear.setAttribute("aria-label", T.searchClear);
      if (searchBtn) searchBtn.setAttribute("aria-label", T.searchButton);
      if (searchBtnText) searchBtnText.textContent = T.searchButton;
      if (sortLabelText) sortLabelText.textContent = T.sortLabel;
      if (sortMenu) {
        sortOptionButtons.forEach((btn) => {
          const val = btn.dataset.sortValue;
          const textEl = btn.querySelector(".sangeet-sort-option-text");
          if (!textEl) return;
          if (val === "alpha_asc") textEl.textContent = T.sortAlphaAsc;
          else if (val === "alpha_desc") textEl.textContent = T.sortAlphaDesc;
          else if (val === "recent") textEl.textContent = T.sortRecent;
          else if (val === "most_played") textEl.textContent = T.sortMostPlayed;
        });
        syncSortUi();
      }

      if (albumBackBtnText) albumBackBtnText.textContent = T.albumBack;
      if (popupHeading) popupHeading.textContent = T.popupHeading;
      if (popupCloseBtn) popupCloseBtn.setAttribute("aria-label", T.close);
      if (popupPrevBtn) popupPrevBtn.setAttribute("aria-label", T.previous);
      if (popupNextBtn) popupNextBtn.setAttribute("aria-label", T.next);
      if (popupSeekBar) popupSeekBar.setAttribute("aria-label", T.seek);
      if (popupVolumeBar) popupVolumeBar.setAttribute("aria-label", T.volume);
      if (popupMuteBtn) popupMuteBtn.setAttribute("aria-label", T.muteToggle);
      if (miniOpenPopupBtn) miniOpenPopupBtn.setAttribute("aria-label", T.openPlayer);
      if (miniPrevBtn) miniPrevBtn.setAttribute("aria-label", T.previous);
      if (miniNextBtn) miniNextBtn.setAttribute("aria-label", T.next);
      if (miniPlayer) miniPlayer.setAttribute("aria-label", T.popupHeading);
    }

    if (backBtn) {
      backBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "home.html";
      });
    }

    function renderArtwork(container, url, altText, fallbackIconClass) {
      if (!container) return;
      container.textContent = "";
      if (url) {
        const img = document.createElement("img");
        img.src = url;
        img.alt = altText;
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          container.textContent = "";
          const icon = document.createElement("i");
          icon.className = fallbackIconClass;
          icon.setAttribute("aria-hidden", "true");
          container.appendChild(icon);
        }, { once: true });
        container.appendChild(img);
      } else {
        const icon = document.createElement("i");
        icon.className = fallbackIconClass;
        icon.setAttribute("aria-hidden", "true");
        container.appendChild(icon);
      }
    }

    function getSortedAllSongs() {
      return sortSongsList(catalog.songs, sortMode, CURRENT_LANG);
    }

    function getCurrentSong() {
      return currentSongId ? catalog.songsById.get(currentSongId) || null : null;
    }

    function getStatusMessage() {
      if (isLoading) return T.loadingMessage;
      if (hasError) return T.errorMessage;
      return T.emptyMessage;
    }

    function updateHeaderBadge() {
      if (!countText || !countIcon) return;
      if (activeSection === "albums") {
        if (activeAlbumId && catalog.albumsById.has(activeAlbumId)) {
          const alb = catalog.albumsById.get(activeAlbumId);
          countIcon.className = "fa-solid fa-music";
          countText.textContent = T.songsCount(formatLocalizedNumber(alb.songIds.length, CURRENT_LANG));
        } else {
          countIcon.className = "fa-solid fa-compact-disc";
          countText.textContent = T.albumsCount(formatLocalizedNumber(catalog.albums.length, CURRENT_LANG));
        }
      } else {
        countIcon.className = "fa-solid fa-music";
        countText.textContent = T.songsCount(formatLocalizedNumber(catalog.songs.length, CURRENT_LANG));
      }
    }

    function getSortLabel(mode) {
      if (mode === "alpha_desc") return T.sortAlphaDesc;
      if (mode === "recent") return T.sortRecent;
      if (mode === "most_played") return T.sortMostPlayed;
      return T.sortAlphaAsc;
    }

    function getVisibleSortOptions() {
      return sortOptionButtons.filter((btn) => !btn.hidden && !btn.disabled);
    }

    function syncSortUi() {
      if (sortValueEl) {
        sortValueEl.textContent = getSortLabel(sortMode);
      }
      sortOptionButtons.forEach((btn) => {
        const selected = btn.dataset.sortValue === sortMode;
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-selected", selected ? "true" : "false");
      });
    }

    function updateSortHighlight(index) {
      const visible = getVisibleSortOptions();
      sortHighlightIdx = visible.length ? ((index % visible.length) + visible.length) % visible.length : -1;
      sortOptionButtons.forEach((btn) => btn.classList.remove("is-highlighted"));
      if (sortHighlightIdx >= 0 && visible[sortHighlightIdx]) {
        visible[sortHighlightIdx].classList.add("is-highlighted");
        visible[sortHighlightIdx].focus({ preventScroll: true });
        visible[sortHighlightIdx].scrollIntoView({ block: "nearest" });
      }
    }

    function openSortMenu(initialFocus) {
      if (!sortDropdown || !sortTrigger || !sortMenu) return;
      closeSearchDropdown();
      isSortOpen = true;
      sortDropdown.classList.add("is-open");
      sortMenu.hidden = false;
      sortTrigger.setAttribute("aria-expanded", "true");
      const visible = getVisibleSortOptions();
      const selectedIdx = visible.findIndex((btn) => btn.dataset.sortValue === sortMode);
      sortOptionButtons.forEach((btn) => btn.classList.remove("is-highlighted"));
      if (initialFocus === "last") {
        updateSortHighlight(visible.length - 1);
      } else if (initialFocus === "first") {
        updateSortHighlight(0);
      } else if (initialFocus === "selected") {
        sortHighlightIdx = selectedIdx >= 0 ? selectedIdx : 0;
        if (visible[sortHighlightIdx]) {
          visible[sortHighlightIdx].classList.add("is-highlighted");
          visible[sortHighlightIdx].focus({ preventScroll: true });
        }
      } else {
        sortHighlightIdx = -1;
      }
    }

    function closeSortMenu(restoreFocus) {
      if (!sortDropdown || !sortTrigger || !sortMenu || !isSortOpen) return;
      isSortOpen = false;
      sortHighlightIdx = -1;
      sortDropdown.classList.remove("is-open");
      sortMenu.hidden = true;
      sortTrigger.setAttribute("aria-expanded", "false");
      sortOptionButtons.forEach((btn) => btn.classList.remove("is-highlighted"));
      if (restoreFocus) {
        sortTrigger.focus({ preventScroll: true });
      }
    }

    function selectSortMode(mode) {
      const next = mode || "alpha_asc";
      if (next === "most_played" && !catalog.hasPlayCounts) return;
      sortMode = next;
      syncSortUi();
      closeSortMenu(true);
      renderAllSongs();
      renderAlbums();
    }

    function syncMostPlayedOption() {
      if (!sortMostPlayedOption) return;
      sortMostPlayedOption.hidden = !catalog.hasPlayCounts;
      sortMostPlayedOption.disabled = !catalog.hasPlayCounts;
      if (!catalog.hasPlayCounts && sortMode === "most_played") {
        sortMode = "alpha_asc";
      }
      syncSortUi();
    }

    function createSongCard(song, queueList, source) {
      const isCurrent = song.id === currentSongId;
      const isTrackPlaying = isCurrent && isPlaying;

      const card = document.createElement("div");
      card.className = isCurrent ? "song-card is-active" : "song-card";
      card.dataset.songId = song.id;

      const cover = document.createElement("div");
      cover.className = "song-card-cover";
      renderArtwork(cover, song.coverUrl, song.title, "fa-solid fa-music");

      const body = document.createElement("div");
      body.className = "song-card-body";

      const title = document.createElement("p");
      title.className = "song-card-title";
      title.textContent = song.title;
      body.appendChild(title);

      if (song.artist) {
        const artist = document.createElement("p");
        artist.className = "song-card-artist";
        artist.textContent = song.artist;
        body.appendChild(artist);
      }

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "song-card-play-btn";
      playBtn.setAttribute("aria-pressed", isTrackPlaying ? "true" : "false");
      playBtn.setAttribute("aria-label", `${song.title} — ${isTrackPlaying ? T.pause : T.play}`);
      const icon = document.createElement("i");
      icon.className = isTrackPlaying ? "fa-solid fa-pause" : "fa-solid fa-play";
      icon.setAttribute("aria-hidden", "true");
      playBtn.appendChild(icon);

      playBtn.addEventListener("click", () => {
        lastTriggerEl = playBtn;
        handlePlayRequest(song, queueList, source, true);
      });

      card.appendChild(cover);
      card.appendChild(body);
      card.appendChild(playBtn);
      return card;
    }

    function renderAllSongs() {
      if (!allSongsGrid || !allSongsEmptyState || !allSongsEmptyMessage) return;
      allSongsGrid.textContent = "";

      const songs = getSortedAllSongs();
      if (!songs.length) {
        allSongsGrid.hidden = true;
        allSongsEmptyState.hidden = false;
        allSongsEmptyMessage.textContent = getStatusMessage();
        return;
      }

      allSongsGrid.hidden = false;
      allSongsEmptyState.hidden = true;
      songs.forEach((song) => {
        allSongsGrid.appendChild(createSongCard(song, songs, "all"));
      });
    }

    function renderAlbums() {
      if (!albumsCollectionView || !albumsGrid || !albumsEmptyState || !albumsEmptyMessage || !albumDetailView) return;

      if (activeAlbumId && catalog.albumsById.has(activeAlbumId)) {
        const album = catalog.albumsById.get(activeAlbumId);
        albumsCollectionView.hidden = true;
        albumDetailView.hidden = false;

        renderArtwork(albumDetailCover, album.coverUrl, album.name, "fa-solid fa-compact-disc");
        if (albumDetailTitle) albumDetailTitle.textContent = album.name;

        const albumSongs = sortSongsList(
          album.songIds.map((sid) => catalog.songsById.get(sid)).filter(Boolean),
          sortMode,
          CURRENT_LANG
        );

        if (albumDetailCount) {
          albumDetailCount.textContent = T.songsCount(formatLocalizedNumber(albumSongs.length, CURRENT_LANG));
        }

        if (albumSongsGrid && albumSongsEmptyState && albumSongsEmptyMessage) {
          albumSongsGrid.textContent = "";
          if (!albumSongs.length) {
            albumSongsGrid.hidden = true;
            albumSongsEmptyState.hidden = false;
            albumSongsEmptyMessage.textContent = T.emptyMessage;
          } else {
            albumSongsGrid.hidden = false;
            albumSongsEmptyState.hidden = true;
            albumSongs.forEach((song) => {
              albumSongsGrid.appendChild(createSongCard(song, albumSongs, "album"));
            });
          }
        }
        return;
      }

      activeAlbumId = "";
      albumDetailView.hidden = true;
      albumsCollectionView.hidden = false;
      albumsGrid.textContent = "";

      const albums = sortAlbumsList(catalog.albums, sortMode, CURRENT_LANG);
      if (!albums.length) {
        albumsGrid.hidden = true;
        albumsEmptyState.hidden = false;
        albumsEmptyMessage.textContent = getStatusMessage();
        return;
      }

      albumsGrid.hidden = false;
      albumsEmptyState.hidden = true;

      albums.forEach((album) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "album-card";
        card.setAttribute("aria-label", `${album.name} — ${T.songsCount(formatLocalizedNumber(album.songIds.length, CURRENT_LANG))}`);

        const cover = document.createElement("div");
        cover.className = "album-card-cover";
        renderArtwork(cover, album.coverUrl, album.name, "fa-solid fa-compact-disc");

        const body = document.createElement("div");
        body.className = "album-card-body";

        const title = document.createElement("p");
        title.className = "album-card-title";
        title.textContent = album.name;
        body.appendChild(title);

        if (album.songIds.length > 0) {
          const count = document.createElement("p");
          count.className = "album-card-count";
          count.textContent = T.songsCount(formatLocalizedNumber(album.songIds.length, CURRENT_LANG));
          body.appendChild(count);
        }

        card.appendChild(cover);
        card.appendChild(body);
        card.addEventListener("click", () => openAlbum(album.id));
        albumsGrid.appendChild(card);
      });
    }

    function openAlbum(albumId) {
      if (!catalog.albumsById.has(albumId)) return;
      activeAlbumId = albumId;
      closeSearchDropdown();
      setSection("albums", true);
    }

    function setSection(section, preserveAlbum) {
      closeSortMenu(false);
      activeSection = section === "albums" ? "albums" : "songs";
      const isSongs = activeSection === "songs";
      if (!isSongs && !preserveAlbum) {
        activeAlbumId = "";
      }

      if (tabAllSongs) {
        tabAllSongs.classList.toggle("active", isSongs);
        tabAllSongs.setAttribute("aria-selected", isSongs ? "true" : "false");
      }
      if (tabAlbums) {
        tabAlbums.classList.toggle("active", !isSongs);
        tabAlbums.setAttribute("aria-selected", !isSongs ? "true" : "false");
      }
      if (allSongsPanel) allSongsPanel.hidden = !isSongs;
      if (albumsPanel) albumsPanel.hidden = isSongs;

      updateHeaderBadge();
      if (isSongs) renderAllSongs();
      else renderAlbums();
    }

    function renderAll() {
      syncMostPlayedOption();
      if (errorState && errorMessage) {
        errorState.hidden = true;
        errorMessage.textContent = T.errorMessage;
      }
      updateHeaderBadge();
      renderAllSongs();
      renderAlbums();
      syncPlayerUi();
    }

    /* Unified Search Dropdown */
    function closeSearchDropdown() {
      if (!searchDropdown || !searchInput) return;
      searchDropdown.hidden = true;
      searchDropdown.textContent = "";
      searchInput.setAttribute("aria-expanded", "false");
      highlightedSuggestionIdx = -1;
    }

    function renderSearchDropdown() {
      if (!searchDropdown || !searchInput) return;
      closeSortMenu(false);
      const q = searchQuery.trim();
      if (!q) {
        closeSearchDropdown();
        lastSearchResults = { songs: [], albums: [], query: "" };
        return;
      }

      lastSearchResults = searchCatalog(catalog, q, CURRENT_LANG);
      searchDropdown.textContent = "";
      highlightedSuggestionIdx = -1;

      const hasResults = lastSearchResults.songs.length > 0 || lastSearchResults.albums.length > 0;
      if (!hasResults) {
        const msg = document.createElement("p");
        msg.className = "search-no-match";
        msg.textContent = catalog.songs.length === 0 && catalog.albums.length === 0
          ? T.emptyMessage
          : T.searchNoMatch;
        searchDropdown.appendChild(msg);
      } else {
        if (lastSearchResults.songs.length > 0) {
          const h = document.createElement("p");
          h.className = "search-group-heading";
          h.textContent = T.searchSongsGroup;
          searchDropdown.appendChild(h);

          lastSearchResults.songs.slice(0, 8).forEach((song) => {
            const row = document.createElement("button");
            row.type = "button";
            row.className = "search-result-row";
            row.setAttribute("role", "option");

            const thumb = document.createElement("div");
            thumb.className = "search-result-thumb";
            renderArtwork(thumb, song.coverUrl, song.title, "fa-solid fa-music");

            const meta = document.createElement("div");
            meta.className = "search-result-meta";
            const st = document.createElement("span");
            st.className = "search-result-title";
            st.textContent = song.title;
            meta.appendChild(st);

            const subParts = [];
            if (song.artist) subParts.push(song.artist);
            if (song.albumNames.length) subParts.push(song.albumNames[0]);
            if (subParts.length) {
              const ss = document.createElement("span");
              ss.className = "search-result-sub";
              ss.textContent = subParts.join(" • ");
              meta.appendChild(ss);
            }

            const action = document.createElement("span");
            action.className = "search-result-action";
            const icon = document.createElement("i");
            icon.className = "fa-solid fa-play";
            icon.setAttribute("aria-hidden", "true");
            action.appendChild(icon);

            row.appendChild(thumb);
            row.appendChild(meta);
            row.appendChild(action);
            row.addEventListener("click", () => {
              lastTriggerEl = searchInput;
              closeSearchDropdown();
              handlePlayRequest(song, lastSearchResults.songs, "search", true);
            });
            searchDropdown.appendChild(row);
          });
        }

        if (lastSearchResults.albums.length > 0) {
          const h = document.createElement("p");
          h.className = "search-group-heading";
          h.textContent = T.searchAlbumsGroup;
          searchDropdown.appendChild(h);

          lastSearchResults.albums.slice(0, 6).forEach((album) => {
            const row = document.createElement("button");
            row.type = "button";
            row.className = "search-result-row";
            row.setAttribute("role", "option");

            const thumb = document.createElement("div");
            thumb.className = "search-result-thumb";
            renderArtwork(thumb, album.coverUrl, album.name, "fa-solid fa-compact-disc");

            const meta = document.createElement("div");
            meta.className = "search-result-meta";
            const st = document.createElement("span");
            st.className = "search-result-title";
            st.textContent = album.name;
            meta.appendChild(st);
            if (album.songIds.length > 0) {
              const ss = document.createElement("span");
              ss.className = "search-result-sub";
              ss.textContent = T.songsCount(formatLocalizedNumber(album.songIds.length, CURRENT_LANG));
              meta.appendChild(ss);
            }

            const action = document.createElement("span");
            action.className = "search-result-action";
            action.textContent = T.searchOpenAlbum;

            row.appendChild(thumb);
            row.appendChild(meta);
            row.appendChild(action);
            row.addEventListener("click", () => openAlbum(album.id));
            searchDropdown.appendChild(row);
          });
        }
      }

      searchDropdown.hidden = false;
      searchInput.setAttribute("aria-expanded", "true");
    }

    /* Playback, Queue Management & Synchronized Popup + Mini Player */
    function updateMediaSession(song) {
      if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !song) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: song.title,
          artist: song.artist || T.defaultArtist,
          album: song.albumNames[0] || T.pageTitle,
          artwork: song.coverUrl ? [{ src: song.coverUrl, sizes: "512x512" }] : []
        });
      } catch (_err) {
        // Ignore unsupported MediaMetadata errors
      }
    }

    function setPopupStatus(msg) {
      if (!popupTrackStatus) return;
      if (!msg) {
        popupTrackStatus.textContent = "";
        popupTrackStatus.hidden = true;
      } else {
        popupTrackStatus.textContent = msg;
        popupTrackStatus.hidden = false;
      }
    }

    function syncProgressUi() {
      const current = audioEl && Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
      const song = getCurrentSong();
      const rawDur = (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0)
        ? audioEl.duration
        : (song && Number.isFinite(song.durationSeconds) ? song.durationSeconds : 0);

      if (!isSeeking) {
        if (popupCurrentTime) popupCurrentTime.textContent = formatSeconds(current, CURRENT_LANG);
        if (popupSeekBar) {
          popupSeekBar.value = rawDur > 0 ? String(Math.min(100, (current / rawDur) * 100)) : "0";
        }
      }
      if (popupDuration) popupDuration.textContent = formatSeconds(rawDur, CURRENT_LANG);
      if (miniProgressFill) {
        const pct = rawDur > 0 ? Math.min(100, Math.max(0, (current / rawDur) * 100)) : 0;
        miniProgressFill.style.width = `${pct}%`;
      }
    }

    function syncVolumeUi() {
      if (!audioEl) return;
      const muted = audioEl.muted || audioEl.volume === 0;
      if (popupVolumeBar) popupVolumeBar.value = audioEl.muted ? "0" : String(audioEl.volume);
      if (popupMuteBtn) popupMuteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
      if (popupMuteIcon) {
        popupMuteIcon.className = muted ? "fa-solid fa-volume-xmark" : (audioEl.volume < 0.5 ? "fa-solid fa-volume-low" : "fa-solid fa-volume-high");
      }
    }

    function syncPlayerUi() {
      const song = getCurrentSong();
      const playIconClass = isPlaying ? "fa-solid fa-pause" : "fa-solid fa-play";
      const playLabel = isPlaying ? T.pause : T.play;

      if (popupPlayIcon) popupPlayIcon.className = playIconClass;
      if (miniPlayIcon) miniPlayIcon.className = playIconClass;
      if (popupPlayBtn) popupPlayBtn.setAttribute("aria-label", playLabel);
      if (miniPlayBtn) miniPlayBtn.setAttribute("aria-label", playLabel);

      const hasPrev = queueIndex > 0;
      const hasNext = queueIndex >= 0 && queueIndex < playbackQueue.length - 1;
      if (popupPrevBtn) popupPrevBtn.disabled = !hasPrev;
      if (miniPrevBtn) miniPrevBtn.disabled = !hasPrev;
      if (popupNextBtn) popupNextBtn.disabled = !hasNext;
      if (miniNextBtn) miniNextBtn.disabled = !hasNext;

      if (!song) {
        if (miniPlayer) miniPlayer.hidden = true;
        document.body.classList.remove("has-mini-player");
        return;
      }

      if (miniPlayer) miniPlayer.hidden = false;
      document.body.classList.add("has-mini-player");
      renderArtwork(miniPlayerCover, song.coverUrl, song.title, "fa-solid fa-music");
      renderArtwork(popupCoverWrap, song.coverUrl, song.title, "fa-solid fa-music");

      if (miniPlayerTitle) miniPlayerTitle.textContent = song.title;
      if (popupTrackTitle) popupTrackTitle.textContent = song.title;
      if (miniPlayerArtist) miniPlayerArtist.textContent = song.artist || song.albumNames[0] || "";
      if (popupTrackArtist) popupTrackArtist.textContent = song.artist || "";

      syncProgressUi();
      syncVolumeUi();
    }

    function openPopup() {
      if (!modalBackdrop || !getCurrentSong()) return;
      isPopupOpen = true;
      modalBackdrop.hidden = false;
      document.body.classList.add("player-modal-open");
      syncPlayerUi();
      if (popupCloseBtn) popupCloseBtn.focus();
    }

    /* Closing popup NEVER stops playback or hides the persistent mini-player */
    function closePopup() {
      if (!modalBackdrop || modalBackdrop.hidden) return;
      isPopupOpen = false;
      modalBackdrop.hidden = true;
      document.body.classList.remove("player-modal-open");
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
    }

    function loadAndPlaySong(song, shouldOpenPopup) {
      if (!audioEl || !song) return;
      const safeUrl = sanitizeMediaUrl(song.audioUrl);
      if (!safeUrl) {
        currentSongId = song.id;
        isPlaying = false;
        setPopupStatus(T.audioError);
        syncPlayerUi();
        if (shouldOpenPopup) openPopup();
        return;
      }

      const isSameSrc = currentSongId === song.id && audioEl.getAttribute("src") === safeUrl;
      currentSongId = song.id;
      setPopupStatus("");

      if (!isSameSrc) {
        audioEl.src = safeUrl;
        setPopupStatus(T.audioLoading);
        if (popupCurrentTime) popupCurrentTime.textContent = formatSeconds(0, CURRENT_LANG);
        if (popupDuration) popupDuration.textContent = formatSeconds(song.durationSeconds || 0, CURRENT_LANG);
        if (popupSeekBar) popupSeekBar.value = "0";
        if (miniProgressFill) miniProgressFill.style.width = "0%";
      }

      updateMediaSession(song);
      syncPlayerUi();
      if (shouldOpenPopup) openPopup();

      audioEl.play().then(() => {
        isPlaying = true;
        setPopupStatus("");
        syncPlayerUi();
        updateActiveCardStates();
      }).catch(() => {
        isPlaying = false;
        setPopupStatus(T.audioError);
        syncPlayerUi();
        updateActiveCardStates();
      });
    }

    function handlePlayRequest(song, queueList, source, openModal) {
      if (!song) return;
      const nextQueue = Array.isArray(queueList) && queueList.length ? queueList.slice() : [song];
      const idx = nextQueue.findIndex((s) => s.id === song.id);
      playbackQueue = nextQueue;
      queueSource = source || "all";
      queueIndex = idx >= 0 ? idx : 0;

      if (currentSongId === song.id && audioEl && audioEl.getAttribute("src")) {
        if (audioEl.paused) {
          audioEl.play().catch(() => setPopupStatus(T.audioError));
        } else if (!openModal) {
          audioEl.pause();
        }
        if (openModal) openPopup();
        return;
      }

      loadAndPlaySong(song, openModal);
    }

    function togglePlayPause() {
      const song = getCurrentSong();
      if (!audioEl || !song) return;
      if (audioEl.paused) {
        if (!audioEl.getAttribute("src")) {
          loadAndPlaySong(song, false);
        } else {
          audioEl.play().catch(() => setPopupStatus(T.audioError));
        }
      } else {
        audioEl.pause();
      }
    }

    function stepQueue(delta) {
      if (!playbackQueue.length || queueIndex < 0) return;
      const targetIdx = queueIndex + delta;
      if (targetIdx < 0 || targetIdx >= playbackQueue.length) {
        // Stop cleanly when no next song exists
        if (delta > 0 && audioEl) {
          audioEl.pause();
          isPlaying = false;
          syncPlayerUi();
          updateActiveCardStates();
        }
        return;
      }
      queueIndex = targetIdx;
      loadAndPlaySong(playbackQueue[queueIndex], isPopupOpen);
    }

    function updateActiveCardStates() {
      document.querySelectorAll(".song-card[data-song-id]").forEach((card) => {
        const isCurrent = card.dataset.songId === currentSongId;
        const isTrackPlaying = isCurrent && isPlaying;
        card.classList.toggle("is-active", isCurrent);
        const btn = card.querySelector(".song-card-play-btn");
        if (btn) {
          btn.setAttribute("aria-pressed", isTrackPlaying ? "true" : "false");
          const song = catalog.songsById.get(card.dataset.songId);
          btn.setAttribute("aria-label", `${song ? song.title : ""} — ${isTrackPlaying ? T.pause : T.play}`);
          const ic = btn.querySelector("i");
          if (ic) ic.className = isTrackPlaying ? "fa-solid fa-pause" : "fa-solid fa-play";
        }
      });
    }

    /* Event Listeners (attached ONCE) */
    if (tabAllSongs) tabAllSongs.addEventListener("click", () => setSection("songs", false));
    if (tabAlbums) tabAlbums.addEventListener("click", () => setSection("albums", false));

    if (albumBackBtn) {
      albumBackBtn.addEventListener("click", () => {
        activeAlbumId = "";
        updateHeaderBadge();
        renderAlbums();
      });
    }

    if (sortTrigger && sortMenu) {
      sortTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isSortOpen) closeSortMenu(false);
        else openSortMenu(e.detail === 0 ? "selected" : "mouse");
      });

      sortTrigger.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          openSortMenu("selected");
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          openSortMenu("last");
        } else if (e.key === "Escape" && isSortOpen) {
          e.preventDefault();
          closeSortMenu(true);
        }
      });

      sortOptionButtons.forEach((btn) => {
        btn.addEventListener("pointerenter", () => {
          sortHighlightIdx = -1;
          sortOptionButtons.forEach((other) => {
            other.classList.remove("is-highlighted");
            if (other !== btn && document.activeElement === other) {
              other.blur();
            }
          });
        });

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          selectSortMode(btn.dataset.sortValue);
        });
      });

      sortMenu.addEventListener("keydown", (e) => {
        const visible = getVisibleSortOptions();
        if (!visible.length) return;
        const currentIdx = Math.max(0, visible.indexOf(document.activeElement));
        if (e.key === "ArrowDown") {
          e.preventDefault();
          updateSortHighlight(currentIdx + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          updateSortHighlight(currentIdx - 1);
        } else if (e.key === "Home") {
          e.preventDefault();
          updateSortHighlight(0);
        } else if (e.key === "End") {
          e.preventDefault();
          updateSortHighlight(visible.length - 1);
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeSortMenu(true);
        } else if (e.key === "Tab") {
          closeSortMenu(false);
        }
      });
    }

    if (searchInput) {
      let searchDebounceTimer = null;
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value || "";
        if (searchClear) searchClear.hidden = !searchQuery;
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        if (!searchQuery.trim()) {
          closeSearchDropdown();
          return;
        }
        searchDebounceTimer = setTimeout(() => {
          searchDebounceTimer = null;
          renderSearchDropdown();
        }, 80);
      });

      searchInput.addEventListener("focus", () => {
        if (searchQuery.trim()) renderSearchDropdown();
      });

      searchInput.addEventListener("keydown", (e) => {
        if (!searchDropdown || searchDropdown.hidden) return;
        const rows = Array.from(searchDropdown.querySelectorAll(".search-result-row"));
        if (e.key === "Escape") {
          closeSearchDropdown();
          return;
        }
        if (!rows.length) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          highlightedSuggestionIdx = (highlightedSuggestionIdx + 1) % rows.length;
          rows.forEach((r, i) => r.classList.toggle("is-highlighted", i === highlightedSuggestionIdx));
          rows[highlightedSuggestionIdx].scrollIntoView({ block: "nearest" });
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          highlightedSuggestionIdx = (highlightedSuggestionIdx - 1 + rows.length) % rows.length;
          rows.forEach((r, i) => r.classList.toggle("is-highlighted", i === highlightedSuggestionIdx));
          rows[highlightedSuggestionIdx].scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter" && highlightedSuggestionIdx >= 0) {
          e.preventDefault();
          rows[highlightedSuggestionIdx].click();
        }
      });
    }

    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        searchQuery = searchInput.value || "";
        const trimmed = searchQuery.trim();
        if (searchClear) searchClear.hidden = !searchQuery;
        if (!trimmed) {
          closeSearchDropdown();
          searchInput.focus();
          return;
        }
        renderSearchDropdown();
        const rows = searchDropdown
          ? Array.from(searchDropdown.querySelectorAll(".search-result-row"))
          : [];
        if (highlightedSuggestionIdx >= 0 && rows[highlightedSuggestionIdx]) {
          rows[highlightedSuggestionIdx].click();
          return;
        }
        // Dismiss mobile soft keyboard so the user can immediately tap results
        if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 768px)").matches) {
          searchInput.blur();
        }
      });
    }

    if (searchDropdown) {
      searchDropdown.addEventListener("pointermove", () => {
        if (highlightedSuggestionIdx >= 0) {
          highlightedSuggestionIdx = -1;
          searchDropdown.querySelectorAll(".search-result-row.is-highlighted").forEach((r) => {
            r.classList.remove("is-highlighted");
          });
        }
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        searchClear.hidden = true;
        closeSearchDropdown();
        searchInput.focus();
      });
    }

    document.addEventListener("click", (e) => {
      if (searchWrap && !searchWrap.contains(e.target)) {
        closeSearchDropdown();
      }
      if (sortDropdown && !sortDropdown.contains(e.target)) {
        closeSortMenu(false);
      }
    });

    if (popupCloseBtn) popupCloseBtn.addEventListener("click", closePopup);
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closePopup();
      });
    }
    if (miniOpenPopupBtn) miniOpenPopupBtn.addEventListener("click", openPopup);

    if (popupPlayBtn) popupPlayBtn.addEventListener("click", togglePlayPause);
    if (miniPlayBtn) miniPlayBtn.addEventListener("click", togglePlayPause);
    if (popupPrevBtn) popupPrevBtn.addEventListener("click", () => stepQueue(-1));
    if (miniPrevBtn) miniPrevBtn.addEventListener("click", () => stepQueue(-1));
    if (popupNextBtn) popupNextBtn.addEventListener("click", () => stepQueue(1));
    if (miniNextBtn) miniNextBtn.addEventListener("click", () => stepQueue(1));

    if (popupSeekBar && audioEl) {
      popupSeekBar.addEventListener("input", () => {
        isSeeking = true;
        const song = getCurrentSong();
        const dur = (Number.isFinite(audioEl.duration) && audioEl.duration > 0)
          ? audioEl.duration
          : (song && song.durationSeconds ? song.durationSeconds : 0);
        if (dur > 0 && popupCurrentTime) {
          popupCurrentTime.textContent = formatSeconds((Number(popupSeekBar.value) / 100) * dur, CURRENT_LANG);
        }
      });
      popupSeekBar.addEventListener("change", () => {
        if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
          audioEl.currentTime = (Number(popupSeekBar.value) / 100) * audioEl.duration;
        }
        isSeeking = false;
        syncProgressUi();
      });
    }

    if (popupVolumeBar && audioEl) {
      popupVolumeBar.addEventListener("input", () => {
        const v = Math.max(0, Math.min(1, Number(popupVolumeBar.value)));
        audioEl.volume = v;
        audioEl.muted = v === 0;
        if (v > 0) lastVolume = v;
        syncVolumeUi();
      });
    }

    if (popupMuteBtn && audioEl) {
      popupMuteBtn.addEventListener("click", () => {
        if (audioEl.muted || audioEl.volume === 0) {
          audioEl.muted = false;
          if (audioEl.volume === 0) audioEl.volume = lastVolume > 0 ? lastVolume : 1;
        } else {
          lastVolume = audioEl.volume;
          audioEl.muted = true;
        }
        syncVolumeUi();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (isPopupOpen && e.key === "Escape") {
        closePopup();
      }
    });

    if (audioEl) {
      audioEl.addEventListener("waiting", () => {
        if (currentSongId) setPopupStatus(T.audioLoading);
      });
      audioEl.addEventListener("canplay", () => {
        setPopupStatus("");
      });
      audioEl.addEventListener("play", () => {
        isPlaying = true;
        setPopupStatus("");
        syncPlayerUi();
        updateActiveCardStates();
      });
      audioEl.addEventListener("pause", () => {
        isPlaying = false;
        syncPlayerUi();
        updateActiveCardStates();
      });
      audioEl.addEventListener("loadedmetadata", syncProgressUi);
      audioEl.addEventListener("durationchange", syncProgressUi);
      audioEl.addEventListener("timeupdate", syncProgressUi);
      audioEl.addEventListener("volumechange", syncVolumeUi);
      audioEl.addEventListener("ended", () => {
        if (queueIndex >= 0 && queueIndex < playbackQueue.length - 1) {
          stepQueue(1);
        } else {
          isPlaying = false;
          syncPlayerUi();
          updateActiveCardStates();
        }
      });
      audioEl.addEventListener("error", () => {
        isPlaying = false;
        setPopupStatus(T.audioError);
        syncPlayerUi();
        updateActiveCardStates();
      });
    }

    /* Backend Integration API */
    function applyData(payload) {
      isLoading = false;
      hasError = false;
      catalog = buildCatalog(payload, CURRENT_LANG);
      if (activeAlbumId && !catalog.albumsById.has(activeAlbumId)) {
        activeAlbumId = "";
      }
      renderAll();
      if (searchQuery.trim()) renderSearchDropdown();
    }

    function setLoading(flag) {
      isLoading = Boolean(flag);
      renderAll();
    }

    function setError(flag) {
      isLoading = false;
      hasError = Boolean(flag);
      renderAll();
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

    const SANGEET_ADMIN_STORAGE_KEY = "sri_mandira_sangeet_v1";

    function loadPublishedSongsFromAdminStore() {
      try {
        if (typeof localStorage === "undefined") return [];
        const raw = localStorage.getItem(SANGEET_ADMIN_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((song) => song && typeof song === "object" && song.isPublished === true && song.audioUrl);
      } catch (_err) {
        return [];
      }
    }

    function applyAdminStoreIfAvailable() {
      const songs = loadPublishedSongsFromAdminStore();
      if (songs.length) {
        applyData({ songs: songs, albums: [] });
        return true;
      }
      return false;
    }

    async function loadFromBackend() {
      const url = resolveConfiguredEndpoint();
      if (!url) {
        applyAdminStoreIfAvailable();
        return;
      }

      setLoading(true);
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
        if (!res.ok) {
          if (!applyAdminStoreIfAvailable()) setError(true);
          return;
        }
        const contentType = String(res.headers.get("content-type") || "").toLowerCase();
        if (contentType.indexOf("json") === -1) {
          if (!applyAdminStoreIfAvailable()) setError(true);
          return;
        }
        const payload = await res.json();
        applyData(payload);
        if (!catalog.songs.length) applyAdminStoreIfAvailable();
      } catch (_err) {
        if (!applyAdminStoreIfAvailable()) setError(true);
      }
    }

    window.addEventListener("storage", (e) => {
      if (e.key === SANGEET_ADMIN_STORAGE_KEY || e.key === null) {
        if (!resolveConfiguredEndpoint()) {
          applyData({ songs: loadPublishedSongsFromAdminStore(), albums: [] });
        }
      }
    });

    window.PortalSangeet = {
      lang: CURRENT_LANG,
      applyData: applyData,
      setLoading: setLoading,
      setError: setError,
      setSection: (sec) => setSection(sec, false),
      openAlbum: openAlbum,
      openPlayer: openPopup,
      closePlayer: closePopup,
      search: (q) => searchCatalog(catalog, q, CURRENT_LANG),
      sortSongs: (mode) => sortSongsList(catalog.songs, mode, CURRENT_LANG),
      getState: () => ({
        lang: CURRENT_LANG,
        activeSection: activeSection,
        activeAlbumId: activeAlbumId,
        sortMode: sortMode,
        songCount: catalog.songs.length,
        albumCount: catalog.albums.length,
        hasPlayCounts: catalog.hasPlayCounts,
        currentSongId: currentSongId,
        queueSource: queueSource,
        queueLength: playbackQueue.length,
        queueIndex: queueIndex,
        isPlaying: isPlaying,
        isPopupOpen: isPopupOpen
      })
    };

    applyLocaleUiLabels();
    setSection("songs", false);
    loadFromBackend();
  }

  /* Export pure helpers for automated Node testing (no side effects on browser global) */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      I18N: I18N,
      buildCatalog: buildCatalog,
      sortSongsList: sortSongsList,
      sortAlbumsList: sortAlbumsList,
      searchCatalog: searchCatalog,
      normalizeSearchText: normalizeSearchText,
      transliterateToLatin: transliterateToLatin,
      foldPhoneticText: foldPhoneticText,
      damerauLevenshtein: damerauLevenshtein,
      sanitizeMediaUrl: sanitizeMediaUrl,
      formatSeconds: formatSeconds
    };
    return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDomController);
  } else {
    initDomController();
  }
})();
