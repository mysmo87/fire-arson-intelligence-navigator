'use strict';
/* The experience as a whole: the identity from the programme brief, the landing sections,
   both languages everywhere, and the content rules (no remnants of the framework's original product setting,
   no em dashes, no AI wording that reads as a determination). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const XP = require('../public/data/experience.js');
const DOMAINS = require('../public/data/domains.js');
const LIFECYCLE = require('../public/data/lifecycle.js');
const OVERSIGHT = require('../public/data/oversight.js');
const { CONTENT, CASES, WORLD, list } = require('./helpers');
const I18N = require('../public/i18n.js');
const DATA = { experience: XP, domains: DOMAINS, lifecycle: LIFECYCLE, oversight: OVERSIGHT, sources: require('../public/data/sources.js'), references: require('../public/data/references.js'), world: WORLD,
  pulse: require('../public/data/pulse.js'), technologies: require('../public/data/technologies.js'), industry: require('../public/data/industry.js'), outlook: require('../public/data/outlook.js'),
  ...Object.fromEntries(Object.entries(CONTENT).map(([k, v]) => ['content.' + k, v])), ...Object.fromEntries(Object.entries(CASES).map(([k, v]) => ['case.' + k, v])) };

/* every { en, ar } pair in a data tree, with its path */
function pairs(node, at = '', out = []) {
  if (node && typeof node === 'object') {
    if (typeof node.en === 'string') out.push({ at, en: node.en, ar: node.ar });
    else for (const [k, v] of Object.entries(node)) pairs(v, at ? `${at}.${k}` : k, out);
  }
  return out;
}
const ALL = Object.entries(DATA).flatMap(([name, d]) => pairs(d, name));
/* application text files, and the same text with code comments removed (what a visitor can see) */
function files(dir, exts) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p, exts) : exts.includes(path.extname(e.name)) ? [p] : [];
  });
}
const SOURCES = files(PUB, ['.js', '.html', '.css']);
const uncommented = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([;,{}()])\s*\/\/ .*$/gm, '$1');

test('identity matches the repositioned portal', () => {
  assert.equal(XP.identity.name.en, 'Fire & Arson Intelligence Navigator');
  assert.equal(XP.identity.tagline.en, 'Explore the Industry. Discover the Technology. Envision the Future.');
  assert.equal(XP.identity.taglineParts.map(p => p.en).join(' '), XP.identity.tagline.en, 'the tagline in three weighted parts');
  assert.equal(XP.identity.kicker, undefined, 'the home page carries no positioning badge above the tagline');
  assert.doesNotMatch(read('public/index.html'), /js-kicker|vendor-neutral/i);
  assert.equal(XP.signature.en, 'AI informs. People decide.');
  assert.match(read('public/index.html'), /<title>Fire &amp; Arson Intelligence Navigator<\/title>/);
});

test('the portal carries no partner branding or logos', () => {
  assert.equal(XP.partners, undefined, 'no partner strip');
  assert.doesNotMatch(read('public/index.html'), /hm-partners|prog-badge/);
  const images = files(PUB, ['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif']);
  assert.deepEqual(images, [], 'no images or logos are shipped');
});

test('the landing page offers the four journeys, and every view has its section', () => {
  assert.deepEqual(XP.sections.map(s => s.view), ['domains', 'technologies', 'pulse', 'outlook']);
  const html = read('public/index.html');
  for (const v of ['home', 'domains', 'technologies', 'pulse', 'outlook', 'lifecycle', 'oversight']) assert.match(html, new RegExp(`id="view-${v}"`));
});

test('every content string has English and Arabic', () => {
  assert.ok(ALL.length > 500, `found ${ALL.length} strings`);
  for (const p of ALL) {
    assert.ok(p.en.trim(), `${p.at}: English missing`);
    assert.ok(typeof p.ar === 'string' && p.ar.trim(), `${p.at}: Arabic missing`);
    assert.match(p.ar, /[؀-ۿ]/, `${p.at}: Arabic text expected`);
    const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(p.ar), ph(p.en), `${p.at}: placeholders differ between languages`);
  }
});

test('every interface string has an Arabic entry', () => {
  const used = new Set();
  for (const f of ['public/app.js', 'public/domain.js', 'public/lifecycle.js', 'public/oversight.js', 'public/tech-view.js', 'public/pulse-view.js', 'public/outlook-view.js', ...list('demos').map(f => 'public/demos/' + f)]) {
    for (const m of read(f).matchAll(/\b(?:tr|_t)\(\s*(['"])((?:\\.|(?!\1).)+)\1/g)) used.add(m[2].replace(/\\'/g, "'"));
  }
  for (const m of read('public/index.html').matchAll(/data-i18n(?:-aria|-title)?="([^"]+)"/g)) used.add(m[1].replace(/&amp;/g, '&'));
  for (const s of XP.sections) { used.add(s.title); used.add(s.text); }
  assert.ok(used.size > 20, `found ${used.size} interface strings`);
  const missing = [...used].filter(s => !Object.prototype.hasOwnProperty.call(I18N.AR, s) && !ALL.some(p => p.en === s));
  assert.deepEqual(missing, []);
});

/* Product and event names from the framework's original setting are held as SHA-256 hashes, so
   this test does not repeat them; every word and every two-word phrase is checked against them. */
const HIDDEN = new Set([
  'df420c8a5ac849943c774ed3fa37d3d39bf4d4a1b207f3b1e5872168cd8414df',
  'b66e6d4870faf59277dc92e3fc6d5eee336e07e911718602f543f658d0745f2c',
  '9a280bb7b8bd88df575a10639257899b7316060b8070b41f005652d06cdaefc8',
  '9ea3231b362043831f4b87081b3bea6a3861ac56a92ef97f3b72e622989520f5',
  '35647fea57137aa5aef8ddc9537c882dacc3bf21ec949a1d593999e2f26ab62b',
  '1fd3030ceee7daafd3148e5002226493a4a1957dd85703d549ce82b41b8e866e',
  '8177ce452fe4d68b5b44b177c3a6a8e9061e3f5b7e1ed4d1ac98af70c1703e4e',
  '678bbdac177e2961cc7f656f2803f09dbbd4fcf779b884f31afa88cd98ae6382',
  '1ccc5212a30a1256c10c9d20c658c1099cd1a3d437b8a00add1e968bdcf7bd1c',
  '6007b44327a48d4678d7161535ebf32a69d054c9a5d0b321eb1190f89a317d8a',
  '127511d6dc2719ce104fd4105e376c4041e4daeabc4be5b991bc096670d5a17c'
]);
const sha = s => require('node:crypto').createHash('sha256').update(s).digest('hex');
function hidden(text) {
  const w = String(text).toLowerCase().match(/[a-z]+/g) || [];
  for (let i = 0; i < w.length; i++) {
    if (HIDDEN.has(sha(w[i]))) return w[i];
    if (i + 1 < w.length && HIDDEN.has(sha(w[i] + ' ' + w[i + 1]))) return w[i] + ' ' + w[i + 1];
  }
  return null;
}

test('no product setting, storage or commercial references remain', () => {
  const generic = /\bstorage\b|\bterabytes?\b|\bpetabytes?\b|\bcopilot\b|\bvendors?\b/i; // the portal names organisations; it does not advertise its independence either
  for (const f of SOURCES) {
    const text = uncommented(fs.readFileSync(f, 'utf8')), m = text.match(generic), h = hidden(text);
    assert.equal(m, null, `${path.relative(ROOT, f)}: "${m && m[0]}"`);
    assert.equal(h, null, `${path.relative(ROOT, f)}: a name from the original product setting`);
  }
  for (const p of ALL) { assert.doesNotMatch(p.en, generic, p.at); assert.equal(hidden(p.en), null, p.at); }
});

test('the hashed name check finds single words and two-word phrases', () => {
  assert.equal(hidden('Plain fire investigation text'), null);
  for (const h of HIDDEN) assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(HIDDEN.size, 11);
});

test('no em dashes in any text', () => {
  const EM = String.fromCharCode(0x2014);
  const targets = [...SOURCES, ...files(path.join(ROOT, 'server'), ['.js']), ...files(path.join(ROOT, 'test'), ['.js']), ...files(path.join(ROOT, 'scripts'), ['.js']), ...files(path.join(ROOT, 'docs'), ['.md']), path.join(ROOT, 'README.md'), path.join(ROOT, '.env.example')];
  for (const f of targets) {
    if (!fs.existsSync(f)) continue;
    assert.ok(!fs.readFileSync(f, 'utf8').includes(EM), `${path.relative(ROOT, f)} contains an em dash`);
  }
  for (const p of ALL) assert.ok(!p.en.includes(EM) && !p.ar.includes(EM), p.at);
});

test('maturity is worded with the current grades: established, emerging, experimental', () => {
  const old = /\bproven\b|\bspeculative\b/i; // the grades before maturity was assessed per application
  for (const f of SOURCES) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), old, path.relative(ROOT, f));
});

test('AI is never worded as making a determination', () => {
  const determinative = [
    /\b(?:AI|the model|the system|the algorithm|analytics)\s+(?:determines|decides|confirms|proves|concludes|establishes|identifies the (?:arsonist|suspect|offender|culprit))\b/i,
    /\b(?:guilty|culprit|confirmed arson|proven arson|the arsonist is)\b/i,
    /\bAI (?:finding|verdict|determination)s?\b/i
  ];
  for (const p of ALL) for (const re of determinative) assert.doesNotMatch(p.en, re, `${p.at}: "${p.en}"`);
  for (const [k, v] of Object.entries(I18N.AR)) for (const re of determinative) assert.doesNotMatch(k, re, k + ' / ' + v);
});

test('the disclosure line states the content rules', () => {
  const notice = XP.notice.map(n => n.en).join(' ');
  assert.match(notice, /synthetic data/i);
  assert.match(notice, /AI is simulated/i);
  assert.match(DOMAINS.kinds.indication.en, /requires human verification/i, 'indications, not findings, are labelled where they appear');
});

/* Professional, staff, firefighter and investigator training are legitimate industry topics and may be named.
   What the portal never does is present itself as a training product: no training platform, trainees, learners or courses. */
test('the portal never presents itself as a training product', () => {
  const word = /\b(?:training (?:platform|application|app|tool|session|draft|mode|module|portal|programme)s?|trainees?|learners?|e-?learning|courses?)\b/i;
  for (const p of ALL) assert.doesNotMatch(p.en, word, `${p.at}: "${p.en}"`);
  for (const k of Object.keys(I18N.AR)) assert.doesNotMatch(k, word, k);
  for (const f of ['public/index.html', 'public/app.js', 'public/domain.js', 'public/tech-view.js', 'public/pulse-view.js', 'public/outlook-view.js']) {
    for (const m of uncommented(read(f)).matchAll(/\b(?:tr|_t)\(\s*'((?:\\.|[^'])+)'/g)) assert.doesNotMatch(m[1], word, `${f}: "${m[1]}"`);
  }
  for (const m of read('public/index.html').matchAll(/>([^<>]+)</g)) assert.doesNotMatch(m[1], word, `index.html: "${m[1].trim()}"`);
});

test('kiosk reset is off unless configured', () => {
  assert.match(read('public/app.js'), /kioskMode:\s*false/);
  assert.match(read('.env.example'), /^KIOSK_MODE=false$/m);
});

test('the static preview workflow uses no secrets and deploys only public/', () => {
  const wf = read('.github/workflows/pages.yml');
  assert.doesNotMatch(wf, /secrets\./);
  assert.doesNotMatch(wf, /(?<!id-)(api[_-]?key|token|password)\s*:/i); // id-token is the Pages deployment permission
  assert.match(wf, /cp -R public\/\. _site\//);
  assert.match(wf, /"kioskMode":false/);
});

test('every script is loaded, in layers: content, cases, domain content, engines, demonstrations, context, views', () => {
  const html = read('public/index.html');
  const domainOrder = ['emergency-response', 'origin-cause', 'arson-intelligence', 'digital-forensics', 'insurance-fraud', 'prevention-risk', 'ai-agentic'];
  assert.deepEqual(list('content').map(f => f.replace('.js', '')).sort(), [...domainOrder].sort(), 'one content file per domain');
  const order = ['data/experience.js', 'data/domains.js', 'data/lifecycle.js', 'data/oversight.js', 'data/sources.js', 'data/references.js',
    'data/evidence.js', 'data/maturity.js', 'data/pulse.js', 'data/technologies.js', 'data/industry.js', 'data/outlook.js',
    'cases/district.js', ...list('cases').filter(f => f !== 'district.js').map(f => 'cases/' + f).sort((a, b) => html.indexOf(a) - html.indexOf(b)),
    ...domainOrder.map(d => `content/${d}.js`), 'i18n.js', 'home-fx.js', 'motifs.js', 'flow.js',
    'demos/kit.js', ...domainOrder.map(d => `demos/${d}.js`), 'context.js', 'domain.js', 'lifecycle.js', 'oversight.js', 'tech-view.js', 'pulse-view.js', 'outlook-view.js', 'app.js'];
  assert.equal(list('demos').length, domainOrder.length + 1, 'the kit and one demonstration file per domain');
  const at = order.map(s => html.indexOf(`<script src="${s}"></script>`));
  for (const [i, s] of order.entries()) assert.ok(at[i] > 0, `${s} not loaded`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'scripts out of order');
  for (const css of ['styles.css', 'domain.css', 'lifecycle.css', 'content.css', 'portal.css', ...domainOrder.filter(d => d !== 'origin-cause').map(d => `demos/${d}.css`)]) assert.match(html, new RegExp(`href="${css}"`));
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, 'no inline scripts (CSP)');
  assert.doesNotMatch(html, /https?:\/\/(?!www\.w3\.org)/, 'no remote resources');
});
