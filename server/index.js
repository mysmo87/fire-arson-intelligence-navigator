'use strict';
/* Entry point: `npm start`. Binds to $PORT on 0.0.0.0. */

const http = require('http');
const path = require('path');
const { loadConfig } = require('./config');
const { createLogger } = require('./log');
const { createApp } = require('./app');
const pulseEngine = require('./pulse');
const { createActivityLog } = require('./activity');
const { version } = require('../package.json');

let config;
try {
  config = loadConfig();
} catch (err) {
  process.stderr.write(JSON.stringify({ level: 'error', msg: 'invalid_configuration', detail: err.message }) + '\n');
  process.exit(1);
}
const logger = createLogger(config.logLevel);
const publicDir = path.join(__dirname, '..', 'public');
/* Industry Pulse: refreshed from the publishers' feeds every PULSE_REFRESH_MINUTES, starting from the
   snapshot shipped in public/data/pulse-feed.json; a failed source keeps its last verified items */
const pulse = (() => {
  let snap = null; let running = false;
  const run = async () => {
    if (running) return; running = true;
    try {
      const previous = snap || (await pulseEngine.loadPrevious(path.join(publicDir, 'data', 'pulse-feed.json')));
      snap = await pulseEngine.refresh({ previous });
      logger.info('pulse_refreshed', { status: snap.status, items: snap.items.length, ok: snap.sources.filter(s => s.status === 'ok').length });
    } catch (err) { logger.warn('pulse_refresh_failed', { detail: String(err && err.message).slice(0, 200) }); } finally { running = false; }
  };
  if (config.pulseRefreshMinutes > 0) { setTimeout(run, 5000).unref(); setInterval(run, config.pulseRefreshMinutes * 60000).unref(); }
  return { snapshot: () => snap };
})();
/* Activity audit: anonymous counts of visits, pages, clicks and questions (server/activity.js) */
const activity = (() => {
  const a = config.activity;
  if (!a.enabled) return null;
  try {
    const bundle = require('../scripts/export-context').bundle();
    bundle.examples = require('../public/data/ask-examples.js');
    const log = createActivityLog({ dir: a.dataDir, persistent: a.persistent, bundle, timezone: config.display.timezone, logger });
    if (!a.persistent) logger.warn('activity_log_not_persistent', { dataDir: a.dataDir, hint: 'attach a Railway volume so the counts survive a redeploy' });
    if (a.tokenTooShort) logger.warn('audit_token_too_short', { hint: 'AUDIT_ADMIN_TOKEN needs at least 16 characters; the dashboard stays locked' });
    return log;
  } catch (err) { logger.error('activity_log_unavailable', { detail: String(err && err.message).slice(0, 200) }); return null; }
})();
const server = http.createServer(createApp({ config, logger, publicDir, version, pulse, activity }));
server.requestTimeout = 30000;
server.headersTimeout = 20000;
server.keepAliveTimeout = 65000;

server.listen(config.port, config.host, () => {
  logger.info('server_started', { port: config.port, version, trustProxy: config.trustProxy, kioskMode: config.display.kioskMode, activity: activity ? activity.status() : { available: false }, audit: !!config.activity.adminToken });
});

function shutdown(signal) {
  logger.info('shutting_down', { signal });
  server.close(() => process.exit(0));
  server.closeIdleConnections && server.closeIdleConnections();
  setTimeout(() => process.exit(0), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
