# Shri-Jagannatha

Static multi-page web portal for Shri Jagannatha Dham, Puri, compatible with GitHub Pages and served locally by Express (`server.js`).

## Project Structure

- `index.html` — Landing intro page redirecting to `webpages/odia/home.html`.
- `webpages/`
  - `odia/` — Active Odia pages (`home.html`, utility pages, and `admin/admin.html`).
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

1. Place new pages inside `webpages/odia/`, `webpages/hindi/`, or `webpages/english/` with `<html lang="or|hi|en">`.
2. Reuse shared stylesheets and scripts with relative paths (e.g., `../../css/common.css`, `../../js/portal-config.js`, `../../js/portal-api.js`, `../../js/portal-nav.js`, and optionally `../../css/garuda.css` and `../../js/garuda.js`).
3. Keep all private API keys and backend credentials on the server environment only — never in frontend files.

## Local Development

```bash
npm install
npm run lint
npm start
```