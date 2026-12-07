'use strict';
/* Runtime configuration, read from environment variables so the same build runs
   locally, in Docker or on Railway. Adapted from the shared navigator framework's
   server/config.js, reduced to the settings this application uses. See .env.example. */
const path = require('path');

function str(env, name, def) {
  const v = env[name];
  return v == null || String(v).trim() === '' ? def : String(v).trim();
}
function int(env, name, def, min, max) {
  const raw = str(env, name, null);
  if (raw == null) return def;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${name} must be an integer between ${min} and ${max} (got "${raw}")`);
  return n;
}
function bool(env, name, def) {
  const raw = str(env, name, null);
  if (raw == null) return def;
  if (/^(1|true|yes|on)$/i.test(raw)) return true;
  if (/^(0|false|no|off)$/i.test(raw)) return false;
  throw new Error(`${name} must be true or false (got "${raw}")`);
}
function oneOf(env, name, def, allowed) {
  const v = str(env, name, def);
  if (!allowed.includes(v)) throw new Error(`${name} must be one of ${allowed.join(', ')} (got "${v}")`);
  return v;
}
function timezone(env, name, def) {
  const v = str(env, name, def);
  try { new Intl.DateTimeFormat('en-GB', { timeZone: v }); } catch { throw new Error(`${name} must be an IANA time zone such as Asia/Dubai (got "${v}")`); }
  return v;
}

/* The knowledge base service (rag/) the Ask panel searches: an https address, or http on this machine
   for local testing. Empty or "off" leaves the panel hidden. Only the origin and path are kept. */
function serviceUrl(env, name) {
  const v = str(env, name, '');
  if (!v || /^off$/i.test(v)) return '';
  let u;
  try { u = new URL(v); } catch { throw new Error(`${name} must be an https address such as https://kb.example.org (got "${v}")`); }
  const local = u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  if ((u.protocol !== 'https:' && !local) || u.username || u.password || u.search || u.hash) throw new Error(`${name} must be an https address such as https://kb.example.org, without credentials or query (got "${v}")`);
  return (u.origin + u.pathname).replace(/\/+$/, '');
}

function loadConfig(env = process.env) {
  const onRailway = !!(env.RAILWAY_ENVIRONMENT_NAME || env.RAILWAY_ENVIRONMENT || env.RAILWAY_PROJECT_ID);
  const cfg = {
    port: int(env, 'PORT', 3000, 1, 65535),
    host: str(env, 'HOST', '0.0.0.0'),
    logLevel: oneOf(env, 'LOG_LEVEL', 'info', ['debug', 'info', 'warn', 'error']),
    trustProxy: bool(env, 'TRUST_PROXY', onRailway),
    display: {
      timezone: timezone(env, 'DISPLAY_TIMEZONE', 'Asia/Dubai'),
      defaultLang: oneOf(env, 'DEFAULT_LANG', 'en', ['en', 'ar']),
      // Kiosk mode clears the session after inactivity (a shared screen in a foyer).
      // It is off by default: in a classroom the instructor presents without interruption.
      kioskMode: bool(env, 'KIOSK_MODE', false),
      idleWarnSeconds: int(env, 'IDLE_WARN_SECONDS', 75, 10, 3600),
      idleResetSeconds: int(env, 'IDLE_RESET_SECONDS', 90, 15, 3600)
    },
    // Industry Pulse: minutes between refreshes of the publishers' feeds (0 turns automatic refresh off;
    // the last snapshot in public/data/pulse-feed.json is then served as it is).
    pulseRefreshMinutes: int(env, 'PULSE_REFRESH_MINUTES', 30, 0, 1440),
    // Ask the knowledge base: the address of the knowledge base service. Off unless set.
    knowledgeBaseUrl: serviceUrl(env, 'KNOWLEDGE_BASE_URL'),
    activity: activity(env, onRailway)
  };
  if (cfg.display.idleResetSeconds <= cfg.display.idleWarnSeconds) throw new Error('IDLE_RESET_SECONDS must be greater than IDLE_WARN_SECONDS');
  return cfg;
}

/* Activity audit (server/activity.js): an anonymous log of visits, pages, clicks and questions.
   It is kept in DATA_DIR, which defaults to the Railway volume when one is attached, so it survives
   redeploys. The dashboard (audit.html) and its CSV need AUDIT_ADMIN_TOKEN (at least 16 characters);
   without it the log still counts, but nobody can read it. ACTIVITY_LOG=false turns counting off. */
function activity(env, onRailway) {
  const mount = str(env, 'RAILWAY_VOLUME_MOUNT_PATH', '');
  const dir = str(env, 'DATA_DIR', '');
  if (dir && dir.includes('\\')) throw new Error(`DATA_DIR must be a folder path with forward slashes, such as /data (got "${dir}")`);
  const dataDir = path.resolve(dir || mount || path.join(__dirname, '..', 'data'));
  const onVolume = !!mount && (dataDir === path.resolve(mount) || dataDir.startsWith(path.resolve(mount) + path.sep));
  const token = str(env, 'AUDIT_ADMIN_TOKEN', '');
  return {
    enabled: bool(env, 'ACTIVITY_LOG', true),
    dataDir,
    /* on Railway only a volume survives a redeploy; a local folder always does */
    persistent: onRailway ? onVolume : true,
    adminToken: token.length >= 16 ? token : '',
    tokenTooShort: !!token && token.length < 16
  };
}

module.exports = { loadConfig, serviceUrl };
