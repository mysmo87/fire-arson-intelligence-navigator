'use strict';
/* Entry point: `npm start`. Binds to $PORT on 0.0.0.0. */

const http = require('http');
const path = require('path');
const { loadConfig } = require('./config');
const { createLogger } = require('./log');
const { createApp } = require('./app');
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
const server = http.createServer(createApp({ config, logger, publicDir, version }));
server.requestTimeout = 30000;
server.headersTimeout = 20000;
server.keepAliveTimeout = 65000;

server.listen(config.port, config.host, () => {
  logger.info('server_started', { port: config.port, version, trustProxy: config.trustProxy, kioskMode: config.display.kioskMode });
});

function shutdown(signal) {
  logger.info('shutting_down', { signal });
  server.close(() => process.exit(0));
  server.closeIdleConnections && server.closeIdleConnections();
  setTimeout(() => process.exit(0), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
