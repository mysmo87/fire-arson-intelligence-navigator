'use strict';
/* Structured logging (one JSON object per line). No question text, IP address or personal data is
   written: clients are identified by a salted hash that changes daily, and question text is logged
   only when LOG_QUERIES is switched on, truncated. */
const crypto = require('node:crypto');
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
let min = LEVELS.info;
const salt = crypto.randomBytes(16).toString('hex');

function setLevel(l) { min = LEVELS[l] || LEVELS.info; }
function write(level, msg, fields = {}) {
  if (LEVELS[level] < min) return;
  const line = { t: new Date().toISOString(), level, msg, ...fields };
  (level === 'error' || level === 'warn' ? process.stderr : process.stdout).write(JSON.stringify(line) + '\n');
}
function clientId(ip) {
  const day = new Date().toISOString().slice(0, 10);
  return crypto.createHash('sha256').update(salt + day + String(ip || '')).digest('hex').slice(0, 12);
}
module.exports = {
  setLevel, clientId,
  debug: (m, f) => write('debug', m, f), info: (m, f) => write('info', m, f),
  warn: (m, f) => write('warn', m, f), error: (m, f) => write('error', m, f)
};
