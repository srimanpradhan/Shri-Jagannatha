import express from 'express';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const HOST = '0.0.0.0';
const BACKEND_BASE_URL = (process.env.BACKEND_BASE_URL || 'https://shri-jagannatha-backend.onrender.com').replace(/\/+$/, '');
const BACKEND_URL = new URL(BACKEND_BASE_URL);
const PROXY_PREFIXES = ['/api/', '/login', '/logout'];
const HTTPS_AGENT = new https.Agent({ keepAlive: true, maxSockets: 24, keepAliveMsecs: 30000 });
const HTTP_AGENT = new http.Agent({ keepAlive: true, maxSockets: 24, keepAliveMsecs: 30000 });

const BLOCKED_ROOT_FILES = new Set([
  '/server.js',
  '/package.json',
  '/bun.lock',
  '/metadata.json',
  '/README.md'
]);

function isAllowedProxyPath(reqPath) {
  if (!reqPath || typeof reqPath !== 'string') return false;
  if (reqPath === '/login' || reqPath === '/logout') return true;
  return PROXY_PREFIXES.some((prefix) => reqPath.startsWith(prefix));
}

function isPlainHttpLocal(req) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || '').toLowerCase();
  const host = String(req.headers.host || '').toLowerCase();
  return proto !== 'https' && (host.startsWith('localhost') || host.startsWith('127.0.0.1'));
}

function rewriteSetCookie(cookieValue, stripSecure) {
  let updated = String(cookieValue || '').replace(/;\s*Domain=[^;]*/gi, '');
  if (stripSecure) {
    updated = updated.replace(/;\s*Secure/gi, '');
    updated = updated.replace(/;\s*SameSite=None/gi, '; SameSite=Lax');
  } else {
    // Inside HTTPS iframes (preview / embedded browser), SameSite=Lax drops session cookies on fetches.
    if (/;\s*SameSite=/i.test(updated)) {
      updated = updated.replace(/;\s*SameSite=(Lax|Strict)/gi, '; SameSite=None');
    } else {
      updated += '; SameSite=None';
    }
    if (!/;\s*Secure\b/i.test(updated)) {
      updated += '; Secure';
    }
  }
  return updated;
}

function rewriteLocation(locationValue) {
  if (!locationValue) return locationValue;
  try {
    const parsed = new URL(locationValue, BACKEND_BASE_URL);
    if (parsed.origin === BACKEND_URL.origin) {
      return parsed.pathname + parsed.search + parsed.hash;
    }
  } catch {
    // Keep original relative header
  }
  return locationValue;
}

function proxyToBackend(req, res) {
  const rawUrl = req.originalUrl || req.url || '/';
  const pathname = rawUrl.split('?')[0];
  if (!isAllowedProxyPath(pathname)) {
    return res.status(404).end();
  }

  const targetUrl = new URL(rawUrl, BACKEND_BASE_URL);
  if (targetUrl.origin !== BACKEND_URL.origin) {
    return res.status(400).json({ success: false, error: 'Invalid proxy target' });
  }

  const isHttps = targetUrl.protocol === 'https:';
  const transport = isHttps ? https : http;

  const forwardHeaders = {
    host: targetUrl.host,
    accept: req.headers.accept || '*/*'
  };

  const passThroughHeaders = [
    'content-type',
    'content-length',
    'cookie',
    'x-csrf-token',
    'x-xsrf-token',
    'accept-language',
    'user-agent',
    'cache-control'
  ];

  for (const name of passThroughHeaders) {
    if (req.headers[name] !== undefined) {
      forwardHeaders[name] = req.headers[name];
    }
  }

  // Forward as same-origin request to avoid cross-origin CSRF/CORS rejections
  // while preserving Spring Security session cookies and CSRF tokens verbatim.
  const proxyReq = transport.request(
    {
      protocol: targetUrl.protocol,
      hostname: targetUrl.hostname,
      port: targetUrl.port || (isHttps ? 443 : 80),
      path: targetUrl.pathname + targetUrl.search,
      method: req.method,
      headers: forwardHeaders,
      agent: isHttps ? HTTPS_AGENT : HTTP_AGENT,
      timeout: 65000
    },
    (proxyRes) => {
      const stripSecure = isPlainHttpLocal(req);
      const outHeaders = {};

      for (const [key, val] of Object.entries(proxyRes.headers)) {
        const lower = key.toLowerCase();
        if (lower === 'transfer-encoding' || lower === 'connection' || lower === 'keep-alive') {
          continue;
        }
        if (lower === 'set-cookie' && Array.isArray(val)) {
          outHeaders[key] = val.map((c) => rewriteSetCookie(c, stripSecure));
        } else if (lower === 'set-cookie' && typeof val === 'string') {
          outHeaders[key] = rewriteSetCookie(val, stripSecure);
        } else if (lower === 'location' && typeof val === 'string') {
          outHeaders[key] = rewriteLocation(val);
        } else {
          outHeaders[key] = val;
        }
      }

      res.writeHead(proxyRes.statusCode || 502, outHeaders);
      proxyRes.pipe(res);
    }
  );

  proxyReq.on('timeout', () => {
    proxyReq.destroy(new Error('Backend request timed out'));
  });

  proxyReq.on('error', (err) => {
    if (res.headersSent) {
      res.end();
      return;
    }
    const status = /timed out/i.test(err.message) ? 504 : 502;
    res.status(status).json({
      success: false,
      error: status === 504 ? 'Backend timeout' : 'Backend unreachable'
    });
  });

  req.pipe(proxyReq);
}

app.use((req, res, next) => {
  if (BLOCKED_ROOT_FILES.has(req.path)) {
    return res.status(404).end();
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Transparent reverse proxy for existing Spring Boot API, login, and logout endpoints
app.use(['/api', '/login', '/logout'], (req, res, next) => {
  const pathname = (req.originalUrl || req.url || '').split('?')[0];
  if (isAllowedProxyPath(pathname)) {
    proxyToBackend(req, res);
    return;
  }
  next();
});

app.use(express.static(__dirname, {
  dotfiles: 'ignore',
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(css|js|jpg|jpeg|png|webp|svg|ico|mp3|mp4|woff2?)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  }
}));

app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Shri Jagannatha server running at http://${HOST}:${PORT} (proxying backend -> ${BACKEND_BASE_URL})`);
});
