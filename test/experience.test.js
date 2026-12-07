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
  for (const f of ['public/app.js', 'public/domain.js', 'public/lifecycle.js', 'public/oversight.js', 'public/tech-view.js', 'public/pulse-view.js', 'public/outlook-view.js', 'public/ask-view.js', ...list('demos').map(f => 'public/demos/' + f)]) {
    for (const m of read(f).matchAll(/\b(?:tr|_t)\(\s*(['"])((?:\\.|(?!\1).)+)\1/g)) used.add(m[2].replace(/\\'/g, "'"));
  }
  for (const m of read('public/index.html').matchAll(/data-i18n(?:-aria|-title)?="([^"]+)"/g)) used.add(m[1].replace(/&amp;/g, '&'));
  for (const s of XP.sections) { used.add(s.title); used.add(s.text); }
  assert.ok(used.size > 20, `found ${used.size} interface strings`);
  const missing = [...used].filter(s => !Object.prototype.hasOwnProperty.call(I18N.AR, s) && !ALL.some(p => p.en === s));
  assert.deepEqual(missing, []);
});

/* Commercial wording is judged by context (server/wording.js): names from the framework's original
   product setting are held there as SHA-256 hashes and never appear, an ordinary word that is also a
   product name is allowed outside a product context, and storage or capacity words appear only in a
   sector context (battery energy storage, evidence storage, digital storage and the like). The
   portal's own voice names organisations, not suppliers, and does not brand its AI as a copilot. */
const W = require('../server/wording.js');
test('no product setting, commercial branding or product marketing; storage only in a sector context', () => {
  const voice = /\bcopilots?\b|\bvendors?\b/i;
  for (const f of SOURCES) {
    const at = path.relative(ROOT, f), text = uncommented(fs.readFileSync(f, 'utf8')), m = text.match(voice);
    assert.equal(m, null, `${at}: "${m && m[0]}"`);
    for (const line of text.split('\n')) {
      assert.equal(W.commercial(line), null, `${at}: commercial wording`);
      assert.equal(W.capacityOutOfContext(line), null, `${at}: storage outside a sector context`);
    }
  }
  for (const p of ALL) {
    assert.doesNotMatch(p.en, voice, p.at);
    assert.equal(W.commercial(p.en), null, p.at);
    assert.equal(W.capacityOutOfContext(p.en), null, p.at);
  }
});

test('the name check finds single words and two-word phrases, and ordinary words only in context', () => {
  assert.equal(W.commercial('Plain fire investigation text'), null);
  assert.equal(W.commercial('Fire behaviour in evergreen forest fuels'), null);
  assert.ok(W.commercial('Evergreen subscription for enterprise customers'));
  assert.equal(W.capacityOutOfContext('Battery energy storage systems and evidence storage'), null);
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
  for (const f of ['public/index.html', 'public/app.js', 'public/domain.js', 'public/tech-view.js', 'public/pulse-view.js', 'public/outlook-view.js', 'public/ask-view.js']) {
    for (const m of uncommented(read(f)).matchAll(/\b(?:tr|_t)\(\s*'((?:\\.|[^'])+)'/g)) assert.doesNotMatch(m[1], word, `${f}: "${m[1]}"`);
  }
  for (const m of read('public/index.html').matchAll(/>([^<>]+)</g)) assert.doesNotMatch(m[1], word, `index.html: "${m[1].trim()}"`);
});

/* What the portal itself writes never calls its output a draft: a report or summary is generated,
   proposed or prepared for human review. Published source titles are cited exactly as written, so
   the evidence register's titles are outside this rule. The internal review status may stay in the data. */
test('no draft wording in what visitors see, and source titles kept as published', () => {
  const EV = require('../public/data/evidence.js'), MAT = require('../public/data/maturity.js');
  const extra = [...pairs(EV.items.map(({ title, ...rest }) => rest), 'evidence'), ...pairs(MAT, 'maturity')];
  for (const p of [...ALL, ...extra]) {
    assert.doesNotMatch(p.en, /\bdraft/i, `${p.at}: "${p.en}"`);
    assert.doesNotMatch(p.ar || '', /مسود|مسوّد/, `${p.at}: Arabic`);
  }
  for (const [k, v] of Object.entries(I18N.AR)) { assert.doesNotMatch(k, /\bdraft/i, k); assert.doesNotMatch(v, /مسود|مسوّد/, k); }
  for (const f of SOURCES) {
    for (const m of uncommented(fs.readFileSync(f, 'utf8')).matchAll(/\b(?:tr|_t)\(\s*'((?:\\.|[^'])+)'/g)) assert.doesNotMatch(m[1], /\bdraft/i, `${path.relative(ROOT, f)}: "${m[1]}"`);
  }
  for (const m of read('public/index.html').matchAll(/>([^<>]+)</g)) assert.doesNotMatch(m[1], /\bdraft/i, `index.html: "${m[1].trim()}"`);
  assert.equal(EV.byId('ev-ca-sb524').title, 'California requires transparency in AI-drafted police reports (Senate Bill 524)', 'a published title is not reworded');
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
    'demos/kit.js', ...domainOrder.map(d => `demos/${d}.js`), 'context.js', 'domain.js', 'lifecycle.js', 'oversight.js', 'tech-view.js', 'pulse-view.js', 'outlook-view.js', 'ask-view.js', 'app.js'];
  assert.equal(list('demos').length, domainOrder.length + 1, 'the kit and one demonstration file per domain');
  const at = order.map(s => html.indexOf(`<script src="${s}"></script>`));
  for (const [i, s] of order.entries()) assert.ok(at[i] > 0, `${s} not loaded`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'scripts out of order');
  for (const css of ['styles.css', 'domain.css', 'lifecycle.css', 'content.css', 'portal.css', ...domainOrder.filter(d => d !== 'origin-cause').map(d => `demos/${d}.css`)]) assert.match(html, new RegExp(`href="${css}"`));
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, 'no inline scripts (CSP)');
  assert.doesNotMatch(html, /https?:\/\/(?!www\.w3\.org)/, 'no remote resources');
});

/* found at the Version 1.0 review: rules left from an earlier, longer disclosure line hid its first item
   below 1400 px, and with it the synthetic data disclosure on laptops and phones */
test('the synthetic data disclosure is never hidden by a width rule', () => {
  const css = ['public/styles.css', 'public/portal.css'].map(read).join('\n');
  assert.doesNotMatch(css, /\.nt-items span:(?:nth-child\(1\)|first-child)[^{]*\{[^}]*display:\s*none/, 'the first disclosure item stays visible');
  assert.equal(XP.notice.length, 2, 'two disclosure items: synthetic data, simulated AI');
  assert.match(XP.notice[0].en, /synthetic data/i, 'synthetic data comes first, so it is the item phones show');
});

/* the news bar: the latest Industry Pulse headlines on every screen, from the same merged list as the
   Industry Pulse page, linking to the originals, and never moving without a way to stop it */
test('the news bar carries the latest headlines on every screen, links to the originals and can be stopped', () => {
  const html = read('public/index.html'), app = read('public/app.js'), css = read('public/portal.css'), base = read('public/styles.css');
  const at = n => html.indexOf(n);
  assert.ok(at('id="notice"') < at('id="newsbar"') && at('id="newsbar"') < at('<header class="top"'), 'below the disclosure line, above the header');
  assert.match(html, /id="newsbar"[^>]*data-i18n-aria="Latest in Industry Pulse"/, 'a named region, in both languages');
  assert.match(base, /grid-template-rows:var\(--tick\) var\(--news\) var\(--hdr\)/, 'its own row in the page grid');
  assert.match(app, /PV\.latest\(NEWS_COUNT\)/, 'the same merged list as Industry Pulse, newest first');
  assert.match(app, /target="_blank" rel="noopener noreferrer" title="\$\{esc\(x\.publisher\)\}"/, 'each headline opens the original safely, with its publisher');
  assert.match(app, /aria-hidden="true"/, 'the loop copy is hidden from assistive technology');
  assert.match(app, /tabindex="-1"/, 'and from the keyboard');
  assert.match(app, /'news-toggle'/, 'a button pauses and resumes the movement');
  assert.match(css, /\.newsbar\.paused \.nb-track,\.newsbar:hover \.nb-track\{animation-play-state:paused\}/, 'paused by the button and on hover');
  assert.match(css, /\.nb-view:has\(:focus-visible\) \.nb-track\{animation-play-state:paused\}/, 'and while a headline has keyboard focus');
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{ \.nb-track\{animation:none\} \}/, 'still with reduced motion');
  assert.match(css, /html\[dir="rtl"\] \.nb-track\{animation-name:nb-scroll-rtl\}/, 'moving in the reading direction in Arabic');
});

/* found by a visitor: the building risk scoring showcase called the parts of a score "drivers", which
   read as vehicle drivers. The parts of a score are risk factors; "driver" means a vehicle's driver only */
test('a driver is a vehicle driver; the parts of a risk score are called risk factors', () => {
  const misread = [];
  for (const p of ALL) {
    for (const m of p.en.matchAll(/\bdrivers?\b/gi)) if (!/^(?:['’]s)?\s+(?:door|footwell|window|seat|side)\b/i.test(p.en.slice(m.index + m[0].length))) misread.push(`${p.at}: ${p.en.slice(0, 90)}`);
    if (/محرّكات|محركات/.test(p.ar || '')) misread.push(`${p.at} (ar): ${p.ar.slice(0, 90)}`);
  }
  assert.deepEqual(misread, []);
  const PR = CONTENT['prevention-risk'];
  assert.match(JSON.stringify(PR), /Risk factors behind the score/, 'the risk map names the parts of a score as risk factors');
});

test('content labels wrap on phones rather than widening the page', () => {
  const css = read('public/styles.css');
  const phone = css.slice(css.indexOf('@media (max-width:760px){'));
  assert.match(phone.slice(0, phone.indexOf('\n}')), /\.kind\{[^}]*max-width:100%[^}]*flex-shrink:1[^}]*white-space:normal/, 'labels such as the showcase disclosure can wrap within a 360 px screen');
});
