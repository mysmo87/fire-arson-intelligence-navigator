'use strict';
/* Shared helpers for the test suites: paths, the icon set, and the developed domain content. */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const src = f => fs.readFileSync(path.join(PUB, f), 'utf8');
const list = dir => fs.readdirSync(path.join(PUB, dir)).filter(f => f.endsWith('.js')).sort();
const load = f => require(path.join(PUB, f));

/* icon names defined by the shell and the shared components */
const ICONS = new Set(['aispark',
  ...[...src('app.js').matchAll(/^\s{2}(\w+):\s*'</gm)].map(m => m[1]),
  ...[...src('flow.js').matchAll(/^\s{4}(\w+):\s*'</gm)].map(m => m[1])]);

/* developed domain content and synthetic cases (placeholder files export null) */
const CONTENT = Object.fromEntries(list('content').map(f => [f.replace(/\.js$/, ''), load('content/' + f)]).filter(([, c]) => c));
const CASES = Object.fromEntries(list('cases').filter(f => f !== 'district.js').map(f => load('cases/' + f)).filter(Boolean).map(k => [k.id, k]));
const WORLD = load('cases/district.js');

/* the demonstrations a domain's demo file exports, and the strings it asks for */
function demos(id) {
  const s = src(`demos/${id}.js`);
  const m = s.match(new RegExp(`FAIN_DEMOS\\['${id}'\\]\\s*=\\s*\\{([^}]*)\\}`));
  return { source: s, exported: m ? m[1].split(',').map(x => x.trim().split(':')[0].trim()).filter(Boolean) : [] };
}
const both = (assert, o, at) => assert.ok(o && typeof o.en === 'string' && o.en.trim() && typeof o.ar === 'string' && o.ar.trim(), `${at}: English and Arabic`);

module.exports = { ROOT, PUB, src, list, load, ICONS, CONTENT, CASES, WORLD, demos, both };
