# Shri-Jagannatha

Static multi-page web portal for Shri Jagannatha Dham, Puri, compatible with GitHub Pages and served locally by Express (`server.js`).

## Project Structure

- `index.html` — Landing intro page redirecting to `webpages/odia/html/home.html`.
- `webpages/`
  - `odia/`
    - `html/` — Active Odia HTML pages (`home.html`, `niti.html`, `mahaprasada.html`, utility pages).
    - `css/` — Page-specific Odia stylesheets (one `.css` file per page).
    - `js/` — Page-specific Odia scripts (one `.js` file per page).
    - `admin/`
      - `html/admin.html` — Admin dashboard HTML.
      - `css/admin.css` — Admin dashboard stylesheet.
      - `js/admin.js` — Admin dashboard script.
  - `hindi/` & `english/` — Reserved directories for future Hindi and English pages.
- `css/`
  - `common.css` — Shared portal theme styles for subpages.
  - `garuda.css` — Scoped styles for the Garuda chatbot widget.
- `js/`
  - `portal-config.js` — Centralized config (backend API base URL, endpoint paths, language registry, and relative path resolver).
  - `portal-api.js` — API client helper for public and admin backend routes.
  - `portal-nav.js` — Shared accessible navbar and dropdown controller (`window.PortalNav`).
  - `garuda.js` — Garuda chatbot frontend (`POST /api/garuda/chat`).
- `images/`
  - `logo/garuda-logo.jpg` — Garuda emblem image used by the chatbot widget.
  - `logo/srimandir.jpg` — Primary temple image and fallback image.
  - *(Other site images are placed directly inside `images/`.)*
- `audio/`
  - `intro_song.mp3` — Background audio referenced by `index.html`.
- `.gitignore` — Excludes secrets, `.env` files, keys, logs, `node_modules/`, and editor files.
- `SECURITY.md` — Vulnerability reporting guidelines and basic security practices.

## Adding Future Pages or Languages

1. Place each page's files under `webpages/<language>/html/`, `webpages/<language>/css/`, and `webpages/<language>/js/` (and `admin/{html,css,js}/` if applicable).
2. Reference page-specific assets via `../css/<page>.css` and `../js/<page>.js`, and shared root assets via `../../../css/...`, `../../../js/...`, and `../../../images/...` (`../../../../` for `admin/html/admin.html`).
3. Keep all private API keys and backend credentials on the server environment only — never in frontend files.

## Local Development

```bash
npm install
npm run lint
npm start
```