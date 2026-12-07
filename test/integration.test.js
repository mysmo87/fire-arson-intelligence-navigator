'use strict';
/* The application as a whole: the developed domains, their synthetic cases, stylesheets and
   demonstrations fit together without collisions, every case is traceable to a domain, and every
   demonstration is presented as a simulation, with no live AI in this phase. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PUB, src, list, CONTENT, CASES, demos } = require('./helpers');
const D = require(path.join(PUB, 'data/domains.js'));
const OV = require(path.join(PUB, 'data/oversight.js'));
const XP = require(path.join(PUB, 'data/experience.js'));
const { corpus } = require('../scripts/export-context.js');

const developed = Object.keys(CONTENT);

test('every catalogue domain is developed, with its own case, content version and demonstrations', () => {
  assert.equal(developed.length, D.domains.length, 'all seven domains have content');
  const versions = developed.map(id => CONTENT[id].version);
  assert.equal(new Set(versions).size, versions.length, 'content versions are unique');
  for (const id of developed) {
    assert.ok(fs.existsSync(path.join(PUB, 'demos', `${id}.js`)), `${id}: demonstrations`);
    assert.ok(demos(id).exported.length >= CONTENT[id].useCases.length, `${id}: one demonstration per use case at least`);
  }
});

test('synthetic cases: unique ids and references, each traceable to a developed domain', () => {
  const cases = Object.values(CASES);
  assert.equal(new Set(cases.map(k => k.id)).size, cases.length, 'case ids are unique');
  assert.equal(new Set(cases.map(k => k.ref)).size, cases.length, 'case references are unique');
  const used = new Set(developed.map(id => CONTENT[id].case));
  for (const k of cases) {
    assert.equal(k.synthetic, true, `${k.id}: synthetic`);
    assert.ok(k.domains.length >= 1 && k.domains.every(d => D.domains.some(m => m.id === d)), `${k.id}: names real domains`);
    assert.ok(used.has(k.id), `${k.id}: used as the synthetic case of a developed domain`);
    if (k.related) assert.ok(CASES[k.related], `${k.id}: related case ${k.related} exists`);
  }
  /* each case file is named after its id */
  for (const f of list('cases').filter(f => f !== 'district.js')) assert.ok(CASES[f.replace(/\.js$/, '')], `cases/${f} is named after its case id`);
});

test('domain stylesheets: each is linked, scoped to its own prefix and shares no prefix with another', () => {
  const html = src('index.html'), prefixes = new Map();
  for (const f of fs.readdirSync(path.join(PUB, 'demos')).filter(f => f.endsWith('.css'))) {
    const id = f.replace(/\.css$/, '');
    assert.ok(html.includes(`href="demos/${f}"`), `${f} is linked in index.html`);
    const css = fs.readFileSync(path.join(PUB, 'demos', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/@media[^{]*\{/g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
    const selectors = css.split('}').map(b => b.split('{')[0].trim()).filter(s => s && !s.startsWith('@') && !/^(from|to|\d+%)/.test(s));
    if (!selectors.length) continue;
    const count = {};
    for (const s of selectors) for (const m of s.matchAll(/\.([a-z]+)-[\w-]+/g)) count[m[1]] = (count[m[1]] || 0) + 1;
    const shared = new Set(['kt', 'dm', 'km', 'nw', 'cv', 'mx', 'dx', 'k', 's', 'r', 't', 'l', 'f', 'b']);
    const own = Object.entries(count).filter(([p]) => !shared.has(p)).sort((a, b) => b[1] - a[1])[0][0];
    assert.ok(!prefixes.has(own), `${f}: prefix "${own}-" is also used by ${prefixes.get(own)}`);
    prefixes.set(own, f);
    for (const s of selectors) for (const one of s.split(',')) assert.match(one, new RegExp(`\\.${own}(-|\\b)`), `${f}: "${one.trim()}" is scoped to .${own}-`);
  }
});

test('every demonstration is presented as an interactive simulation, with no live AI', () => {
  assert.ok(D.kinds.simulation && /showcase/i.test(D.kinds.simulation.en) && /AI simulated/i.test(D.kinds.simulation.en), 'a simulation label exists');
  assert.ok(OV.kindNotes.simulation && /no AI model/i.test(OV.kindNotes.simulation.en), 'and is explained');
  assert.match(D.ui.simText.en, /No AI model, retrieval or external service runs\./);
  assert.match(src('domain.js'), /class="dx-sim">\$\{kindTag\('simulation'\)\}/, 'the notice sits above every live demonstration');
  assert.ok(XP.notice.some(n => /simulated/i.test(n.en)), 'the disclosure line says AI is simulated');
  const docs = corpus().documents();
  for (const d of docs.filter(x => x.type === 'use-case')) {
    assert.ok(d.labels.includes('simulation'), `${d.id}: labelled as a simulation for any later index`);
    assert.equal(d.meta.demoMode, 'simulation', `${d.id}: demonstration mode`);
  }
});

/* found by a visitor: real-world implementations, and then a pointer to them, followed the showcase inside the
   same card, as if they were part of it, and a limits note closed it. Each section stands alone: a showcase
   holds only its own framing and the synthetic demonstration; real-world evidence lives only in Real-world
   applications */
test('a showcase holds only the showcase: nothing about real-world applications, no closing note', () => {
  const dom = src('domain.js');
  const body = name => { const at = dom.indexOf(`function ${name}(`); assert.ok(at > 0, `${name} exists`); return dom.slice(at, dom.indexOf('\n  }\n', at)); };
  const live = body('ucLiveHTML');
  assert.match(live, /class="dx-uc-live"[^\n]*<\/div>\n    <\/article>`;$/, 'the showcase ends with the demonstration itself');
  assert.doesNotMatch(live, /fl-limits|uc\.limits/, 'with no limits note under it');
  assert.doesNotMatch(live, /appsOf|appRow|cx-app|dx-mat|maturityOf|levelTag|real/i, 'and names no real-world example, maturity or evidence');
  assert.doesNotMatch(dom, /data-dx-real|realLink|realFocus/, 'no pointer from a showcase to the evidence');
  assert.match(body('applicationsHTML'), /appsOf\(m\.id\)[\s\S]*maturityHTML\(m\)/, 'the evidence and maturity stay in Real-world applications');
  for (const k of ['verifiedImpl', 'realTitle', 'realApart', 'realSee']) assert.equal(D.ui[k], undefined, `${k} is gone`);
});

/* asked by the programme owner: no limits, limitations or closing notes anywhere on a use case page */
test('use case pages carry no limits, limitations or closing notes', () => {
  const dom = src('domain.js');
  const body = name => { const at = dom.indexOf(`function ${name}(`); assert.ok(at > 0, `${name} exists`); return dom.slice(at, dom.indexOf('\n  }\n', at)); };
  for (const f of ['ucLiveHTML', 'helpHTML', 'scenarioHTML', 'outcomesHTML']) assert.doesNotMatch(body(f), /fl-limits|cx-help-lim|class="note"|\.limits\b|\.limitations\b|o\.note/, `${f}: no note`);
  assert.equal(D.ui.templateNote, undefined, 'the scenario template note is gone');
});

/* asked by the programme owner: fewer tabs. Challenges, practice and outcomes share one tab, and
   implementation considerations are removed from the use case page */
test('the use case page has five tabs: one overview of challenges, practice and outcomes, and no implementation considerations', () => {
  const dom = src('domain.js');
  const body = name => { const at = dom.indexOf(`function ${name}(`); assert.ok(at > 0, `${name} exists`); return dom.slice(at, dom.indexOf('\n  }\n', at)); };
  assert.equal(D.tabs.length, 5);
  const ov = body('overviewHTML');
  assert.match(ov, /challengesHTML\(c\)[\s\S]*practiceHTML\(m\)[\s\S]*outcomesHTML\(c\)/, 'the overview shows the challenges, then practice, then outcomes');
  assert.match(ov, /class="dx-part-h"/, 'each part under its own heading');
  assert.match(body('panelHTML'), /S\.tab === 'overview'\) return overviewHTML\(m, c\)/);
  assert.match(dom, /const fresh = \(\) => \(\{ id: null, tab: 'overview'/, 'a use case page opens on the overview');
  assert.match(dom, /const tabOf = t => \(TAB_IDS\.includes\(t\) \? t : 'overview'\)/, 'an earlier section id opens the overview');
  assert.doesNotMatch(dom, /considerationsHTML|oversightHTML|principlesHTML|data-dx-oversight|dxOversight|safeguardsTitle|\.considerations\b/, 'the considerations section is gone');
  for (const f of ['content.css', 'portal.css', 'domain.css']) assert.doesNotMatch(src(f), /\.cx-ov|\.cx-cons?\b|\.dx-pr\b|\.dx-pr-|\.sk-check/, `${f}: its styles are gone`);
  for (const m of Object.values(require(path.join(PUB, 'data/industry.js')).domains)) assert.equal(m.considerations, undefined, 'and its data');
});

test('a domain may rename who decides on its labels, never the meaning of a label', () => {
  for (const id of developed) for (const [k, v] of Object.entries(CONTENT[id].ui)) {
    const m = k.match(/^kind([A-Z]\w*)$/); if (!m) continue;
    const kind = m[1][0].toLowerCase() + m[1].slice(1);
    assert.ok(['decision', 'indication'].includes(kind), `${id}.ui.${k}: only the decision and indication labels can be renamed`);
    if (kind === 'decision') assert.match(v.en, /decision point$/i, `${id}.ui.${k}: still a decision point`);
    if (kind === 'decision') assert.doesNotMatch(v.en, /\b(AI|model|system|assistant)\b/i, `${id}.ui.${k}: a person decides`);
    if (kind === 'indication') assert.match(v.en, /^AI indication · requires .*(verification|review)$/, `${id}.ui.${k}: still an indication needing review`);
  }
});

test('no chat, assistant box or model call anywhere in the application', () => {
  const files = ['index.html', 'app.js', 'domain.js', 'lifecycle.js', 'oversight.js', 'context.js', 'flow.js',
    ...list('demos').map(f => 'demos/' + f), ...list('content').map(f => 'content/' + f)];
  for (const f of files) {
    const s = src(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(s, /<textarea[^>]*(chat|prompt|ask)/i, `${f}: no chat box`);
    assert.doesNotMatch(s, /\b(openai|anthropic|api\.claude|generativelanguage|bedrock|completions|chat\/|\/v1\/messages)\b/i, `${f}: no model service`);
    /* the shell reads its own runtime settings (api/config) and nothing else */
    const calls = [...s.matchAll(/fetch\(\s*'([^']*)'/g)].map(m => m[1]);
    assert.ok(calls.every(u => u === 'api/config'), `${f}: no network call beyond the runtime settings`);
    assert.doesNotMatch(s, /XMLHttpRequest|WebSocket|EventSource/, `${f}: no other network channel`);
  }
});
