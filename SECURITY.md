# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in the Shri-Jagannatha web portal, please report it privately to the repository maintainer instead of opening a public issue:

- **Contact:** Open a private security advisory through GitHub Security Advisories on the repository, or contact the maintainer directly.
- **What to include:** A brief description of the issue, steps to reproduce, the affected page or endpoint, and any suggested fix.
- **Do not include:** Real user credentials, session cookies, API keys, or personal data in public reports.

## Security Practices

- **No secrets in frontend code:** Private API keys (such as Gemini or Groq keys), database credentials, passwords, and signing keys must never be placed in HTML, CSS, JavaScript, or committed to this repository.
- **Server-side credentials only:** All AI provider keys, database credentials, and authentication logic are maintained strictly on the backend server environment.
- **Version control hygiene:** `.env` files, private keys, certificates, credentials, and local logs are excluded via `.gitignore`.
- **External links & inputs:** User-supplied URLs and backend outputs rendered in the frontend are validated and escaped before insertion into the DOM.
- **Static hosting safety:** This frontend is compatible with static hosting (such as GitHub Pages) and does not expose server configuration or secrets.
