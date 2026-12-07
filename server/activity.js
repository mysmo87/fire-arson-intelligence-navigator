'use strict';
/* Activity audit: an anonymous log of how the portal is used, so the team can see visits, the pages
   and sections people open, what they click and what they ask, and report on it.

   - Append-only JSON Lines file (activity.jsonl) in DATA_DIR (on Railway, the volume's mount path).
   - Nothing about the person: never a name, an address, an IP address, a device identifier, a cookie
     or the text of a question. Each event is a type, a time and only the fields listed below, and
     every value is checked against the portal's own content (domains, use cases, technologies,
     stages, themes, categories) or a fixed list. Anything else is dropped.
   - Read only with the staff key (AUDIT_ADMIN_TOKEN): totals, rankings and a CSV of every event.
     Only the staff reset empties the log. */

const fs = require('fs');
const path = require('path');

const FILE = 'activity.jsonl';
const MAX_BYTES = 50 * 1024 * 1024; // a guard against a runaway client: recording stops at 50 MB

const VIEWS = ['home', 'domains', 'technologies', 'pulse', 'outlook', 'lifecycle', 'oversight'];
const VIEW_NAME = { home: 'Home', domains: 'Explore Use Cases', technologies: 'Discover Technologies', pulse: 'Industry Pulse', outlook: 'Industry Outlook', lifecycle: 'Investigation lifecycle', oversight: 'Responsible AI' };
const TAB_NAME = { overview: 'Operational overview', help: 'How AI can help', evidence: 'Data and evidence', capabilities: 'Use cases and showcases', applications: 'Real-world applications' };
const COLLECTION = { '01': 'Standards and guidelines', '02': 'Fire science research', '03': 'Firefighting and emergency response', '04': 'Digital forensics', '05': 'Arson intelligence and insurance fraud', '06': 'AI and emerging technologies', '07': 'UAE and regional', '08': 'Navigator knowledge' };
const RESULT = { answered: 'Answer written', passages: 'Passages only (answers off)', 'no-passages': 'Nothing relevant found', 'answer-cap': 'Daily answer limit reached', 'answer-limit': 'Visitor answer limit reached', 'answer-declined': 'Answer declined', 'answer-unavailable': 'Answer unavailable', error: 'Search failed' };
const COVERAGE = { good: 'Strong match', partial: 'Partial match', thin: 'Few close matches', none: 'No close matches' };
const ENDED = { left: 'Left the page', idle: 'Cleared after inactivity', reset: 'Reset button' };
const WHERE = { pulse: 'Industry Pulse page', home: 'Home page', ticker: 'Headline ticker', domain: 'Use case pages', technology: 'Technology pages', outlook: 'Industry Outlook', other: 'Elsewhere' };
const DEVICE = { phone: 'Phone', tablet: 'Tablet', desktop: 'Desktop or large screen' };
const CITE = { navigator: 'Opened the Navigator page', publisher: "Opened the publisher's page", reference: 'Followed a reference in the answer', related: 'Opened a related use case or technology' };
const LANG = { en: 'English', ar: 'Arabic' };

const text = o => (o == null ? '' : typeof o === 'string' ? o : o.en || '');

/* the portal's own lists, from the same content modules the browser loads */
function contentLists(b) {
  const domains = new Map((b.domains.domains || []).map(d => [d.id, text(d.title)]));
  const useCases = new Map();
  for (const [id, c] of Object.entries(b.content || {})) {
    const dom = (b.domains.domains || []).find(d => d.id === id) || {};
    /* a use case's title is its domain's focus area in the same position (domain.js capabilitiesHTML) */
    (c.useCases || []).forEach((u, i) => useCases.set(`${id}/${u.id}`, `${text(dom.title) || id}: ${text(u.title) || text((dom.focus || [])[i]) || u.id}`));
  }
  return {
    domains, useCases,
    tabs: new Map((b.domains.tabs || []).map(t => [t.id, TAB_NAME[t.id] || text(t.title)])),
    technologies: new Map((b.technologies.items || []).map(t => [t.id, text(t.title)])),
    stages: new Map((b.lifecycle.stages || []).map(s => [s.id, text(s.title)])),
    themes: new Map((b.outlook.themes || []).map(t => [t.id, text(t.title)])),
    lenses: new Map((b.outlook.lenses || []).map(l => [l.id, text(l.title)])),
    categories: new Map((b.pulse.categories || []).map(c => [c.id, text(c.title)])),
    curated: new Map((b.pulse.curated || []).map(c => { const ev = b.evidence && b.evidence.byId ? b.evidence.byId(c.evidence) : null; return [c.id, text(ev && ev.title) || c.id]; })),
    examples: new Map((b.examples || []).map((x, i) => [i, text(x)]))
  };
}

/* type -> the fields it may carry; every value is checked */
function schema(lists) {
  const one = map => v => (typeof v === 'string' && map.has(v) ? v : undefined);
  const pick = allowed => v => (allowed.includes(v) ? v : undefined);
  const bool = v => (v === true || v === false ? v : undefined);
  const int = (min, max) => v => (Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : undefined);
  const lang = pick(['en', 'ar']), view = pick(VIEWS);
  return {
    /* visits */
    visit_started: { lang, entry: view, device: pick(Object.keys(DEVICE)), kiosk: bool },
    visit_ended: { reason: pick(Object.keys(ENDED)), seconds: int(0, 14400), views: int(0, 2000), lang },
    lang_switched: { lang },
    /* pages and sections */
    page_viewed: { page: view, first: bool },
    home_card: { page: view },
    domain_viewed: { domain: one(lists.domains) },
    domain_section: { domain: one(lists.domains), tab: one(lists.tabs) },
    use_case_viewed: { domain: one(lists.domains), useCase: v => v, first: bool },
    scenario_viewed: { domain: one(lists.domains) },
    showcase_used: { domain: one(lists.domains), useCase: v => v, first: bool },
    browse_mode: { mode: pick(['domain', 'stage', 'tech']) },
    technology_viewed: { technology: one(lists.technologies) },
    stage_viewed: { stage: one(lists.stages) },
    outlook_theme: { theme: one(lists.themes) },
    outlook_lens: { lens: one(lists.lenses) },
    pulse_filter: { category: one(lists.categories), technology: one(lists.technologies), domain: one(lists.domains) },
    /* clicks */
    pulse_item_opened: { where: pick(Object.keys(WHERE)), kind: pick(['curated', 'auto']), category: one(lists.categories), item: one(lists.curated) },
    link_opened: { where: pick(Object.keys(WHERE)) },
    presentation_mode: {},
    /* Ask the knowledge base (never the text of a question) */
    ask_opened: { page: view, first: bool },
    question_asked: { how: pick(['typed', 'example']), example: v => (Number.isInteger(v) && lists.examples.has(v) ? v : undefined), lang, page: view, scoped: bool, first: bool },
    question_result: { result: pick(Object.keys(RESULT)), coverage: pick(Object.keys(COVERAGE)), passages: int(0, 20), refs: int(0, 20), topic: pick(Object.keys(COLLECTION)), first: bool },
    citation_opened: { kind: pick(Object.keys(CITE)), first: bool },
    new_question: {}
  };
}

const LABELS = {
  visit_started: 'Visits', visit_ended: 'Visits ended', lang_switched: 'Language switches',
  page_viewed: 'Pages viewed', home_card: 'Home cards tapped', domain_viewed: 'Domains viewed', domain_section: 'Domain sections viewed',
  use_case_viewed: 'Use cases opened', scenario_viewed: 'Scenarios opened', showcase_used: 'Interactive showcases used', browse_mode: 'Browse mode changes',
  technology_viewed: 'Technologies viewed', stage_viewed: 'Lifecycle stages viewed', outlook_theme: 'Outlook themes opened', outlook_lens: 'Outlook filters used',
  pulse_filter: 'Industry Pulse filters used', pulse_item_opened: 'Industry Pulse items opened', link_opened: 'Other source links opened', presentation_mode: 'Presentation mode used',
  ask_opened: 'Ask panel opened', question_asked: 'Questions asked', question_result: 'Questions answered or searched', citation_opened: 'Passages and references followed', new_question: 'New question pressed'
};

function createActivityLog({ dir, persistent = true, bundle, timezone = 'Asia/Dubai', logger, now = () => new Date() }) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, FILE);
  const lists = contentLists(bundle);
  const types = schema(lists);
  const useCase = (domain, uc) => (domain && typeof uc === 'string' && lists.useCases.has(`${domain}/${uc}`) ? uc : undefined);
  let queue = Promise.resolve(); // appends are serialised so lines never interleave
  let size = 0; try { size = fs.statSync(file).size; } catch { /* no log yet */ }

  function clean(type, props = {}) {
    const fields = types[type];
    if (!fields) return null;
    const out = { at: now().toISOString(), type };
    for (const [k, check] of Object.entries(fields)) {
      const v = k === 'useCase' ? useCase(out.domain, props[k]) : check(props[k]);
      if (v !== undefined) out[k] = v;
    }
    /* an event about a use case or a domain section needs both of its parts */
    if (/^(use_case_viewed|showcase_used)$/.test(type) && !out.useCase) return null;
    if (type === 'domain_section' && !(out.domain && out.tab)) return null;
    return out;
  }

  /* fire-and-forget: a logging problem never reaches the visitor */
  function record(type, props) {
    const ev = clean(type, props);
    if (!ev) return false;
    const line = JSON.stringify(ev) + '\n';
    if (size + line.length > MAX_BYTES) { logger && logger.warn('activity_log_full', { bytes: size }); return false; }
    size += line.length;
    queue = queue.then(() => fs.promises.appendFile(file, line))
      .catch(err => logger && logger.warn('activity_log_failed', { detail: String(err.message).slice(0, 200) }));
    return true;
  }

  async function list() {
    await queue;
    let raw = '';
    try { raw = await fs.promises.readFile(file, 'utf8'); } catch (err) { if (err.code !== 'ENOENT') throw err; }
    const out = [];
    for (const line of raw.split('\n')) {
      if (!line) continue;
      try { const ev = JSON.parse(line); if (ev && types[ev.type]) out.push(ev); } catch { /* skip a damaged line */ }
    }
    return out;
  }

  const fmtDay = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' });
  const fmtHour = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', hourCycle: 'h23' });
  const dayOf = iso => fmtDay.format(new Date(iso));
  const hourOf = iso => Number(fmtHour.format(new Date(iso)));
  const name = (map, id) => (id != null && map.get(id)) || id;
  const ucName = ev => lists.useCases.get(`${ev.domain}/${ev.useCase}`) || ev.useCase;

  /* readable values of one event, for the CSV and the dashboard */
  function describe(ev) {
    return {
      language: LANG[ev.lang] || '', page: VIEW_NAME[ev.page] || VIEW_NAME[ev.entry] || '', device: DEVICE[ev.device] || '', kiosk: ev.kiosk === true ? 'yes' : ev.kiosk === false ? 'no' : '',
      endedBy: ENDED[ev.reason] || '', seconds: ev.seconds != null ? String(ev.seconds) : '', pagesInVisit: ev.views != null ? String(ev.views) : '',
      domain: ev.domain ? name(lists.domains, ev.domain) : '', section: ev.tab ? name(lists.tabs, ev.tab) : '', useCase: ev.useCase ? ucName(ev) : '',
      browseBy: { domain: 'Domain', stage: 'Investigation stage', tech: 'Technology' }[ev.mode] || '',
      technology: ev.technology ? name(lists.technologies, ev.technology) : '', stage: ev.stage ? name(lists.stages, ev.stage) : '',
      theme: ev.theme ? name(lists.themes, ev.theme) : '', lens: ev.lens ? name(lists.lenses, ev.lens) : '',
      category: ev.category ? name(lists.categories, ev.category) : '', where: WHERE[ev.where] || '',
      item: ev.item ? name(lists.curated, ev.item) : ev.kind === 'auto' ? 'Automatic headline' : '',
      askedBy: ev.how === 'example' ? 'Example question' : ev.how === 'typed' ? 'Typed' : '', example: ev.example != null ? name(lists.examples, ev.example) : '',
      favouredPage: ev.scoped === true ? 'yes' : ev.scoped === false ? 'no' : '',
      result: RESULT[ev.result] || '', coverage: COVERAGE[ev.coverage] || '', passages: ev.passages != null ? String(ev.passages) : '', references: ev.refs != null ? String(ev.refs) : '',
      topic: COLLECTION[ev.topic] || '', followed: CITE[ev.kind] || ''
    };
  }

  async function summary() {
    const events = await list(), today = dayOf(now().toISOString());
    const totals = {}, todayTotals = {}, byDay = {}, hours = Array(24).fill(0), hoursAll = Array(24).fill(0);
    const tally = (obj, k) => { if (k) obj[k] = (obj[k] || 0) + 1; };
    const top = { pages: {}, entries: {}, homeCards: {}, domains: {}, sections: {}, useCases: {}, scenarios: {}, showcases: {}, browse: {}, technologies: {}, stages: {}, themes: {}, lenses: {}, pulseCategories: {}, pulseItems: {}, pulseWhere: {}, links: {} };
    const visits = { started: 0, seconds: [], byLang: {}, byDevice: {}, byReason: {}, kiosk: 0, switches: 0 };
    const ask = { opened: 0, asked: 0, typed: 0, example: 0, scoped: 0, byLang: {}, examples: {}, fromPages: {}, results: {}, coverage: {}, topics: {}, followed: {}, newQuestions: 0, openedFrom: {} };
    for (const ev of events) {
      const d = dayOf(ev.at), h = hourOf(ev.at);
      tally(totals, ev.type); if (d === today) tally(todayTotals, ev.type);
      byDay[d] = byDay[d] || {}; tally(byDay[d], ev.type);
      hoursAll[h] += 1;
      const x = describe(ev);
      switch (ev.type) {
        case 'visit_started': visits.started += 1; hours[h] += 1; tally(visits.byDevice, x.device); tally(top.entries, x.page); if (ev.kiosk) visits.kiosk += 1; if (!ev.lang) break; tally(visits.byLang, x.language); break;
        case 'visit_ended': if (ev.seconds != null) visits.seconds.push(ev.seconds); tally(visits.byReason, x.endedBy); break;
        case 'lang_switched': visits.switches += 1; break;
        case 'page_viewed': tally(top.pages, x.page); break;
        case 'home_card': tally(top.homeCards, x.page); break;
        case 'domain_viewed': tally(top.domains, x.domain); break;
        case 'domain_section': tally(top.sections, x.section); break;
        case 'use_case_viewed': tally(top.useCases, x.useCase); break;
        case 'scenario_viewed': tally(top.scenarios, x.domain); break;
        case 'showcase_used': tally(top.showcases, x.useCase); break;
        case 'browse_mode': tally(top.browse, x.browseBy); break;
        case 'technology_viewed': tally(top.technologies, x.technology); break;
        case 'stage_viewed': tally(top.stages, x.stage); break;
        case 'outlook_theme': tally(top.themes, x.theme); break;
        case 'outlook_lens': tally(top.lenses, x.lens); break;
        case 'pulse_filter': tally(top.pulseCategories, x.category || (x.technology && `Technology: ${x.technology}`) || (x.domain && `Domain: ${x.domain}`)); break;
        case 'pulse_item_opened': tally(top.pulseItems, x.item || 'Automatic headline'); tally(top.pulseWhere, x.where); break;
        case 'link_opened': tally(top.links, x.where); break;
        case 'ask_opened': ask.opened += 1; tally(ask.openedFrom, x.page); break;
        case 'question_asked': ask.asked += 1; if (ev.how) ask[ev.how] += 1; if (ev.scoped) ask.scoped += 1; tally(ask.byLang, x.language); tally(ask.examples, x.example); tally(ask.fromPages, x.page); break;
        case 'question_result': tally(ask.results, x.result); tally(ask.coverage, x.coverage); tally(ask.topics, x.topic); break;
        case 'citation_opened': tally(ask.followed, x.followed); break;
        case 'new_question': ask.newQuestions += 1; break;
      }
    }
    const secs = visits.seconds.slice().sort((a, b) => a - b);
    const answered = ask.results[RESULT.answered] || 0, searched = Object.values(ask.results).reduce((a, b) => a + b, 0);
    /* the journeys count visits: each step is the number of visits that reached it at least once */
    const reached = (type, test = () => true) => events.filter(e => e.type === type && e.first === true && test(e)).length;
    const funnel = {
      explore: [['Visits', visits.started], ['Opened Explore Use Cases', reached('page_viewed', e => e.page === 'domains')], ['Opened a use case', reached('use_case_viewed')], ['Used an interactive showcase', reached('showcase_used')]],
      ask: [['Opened the Ask panel', reached('ask_opened')], ['Asked a question', reached('question_asked')], ['Got an answer written', reached('question_result', e => e.result === 'answered')], ['Followed a passage or reference', reached('citation_opened')]]
    };
    for (const k of Object.keys(funnel)) funnel[k] = funnel[k].map(([label, count]) => ({ label, count }));
    return {
      timezone, today, total: events.length, labels: LABELS, totals, todayTotals,
      visits: { count: visits.started, kiosk: visits.kiosk, averageSeconds: secs.length ? Math.round(secs.reduce((a, s) => a + s, 0) / secs.length) : null, medianSeconds: secs.length ? secs[Math.floor(secs.length / 2)] : null,
        byLang: visits.byLang, byDevice: visits.byDevice, byReason: visits.byReason, languageSwitches: visits.switches },
      ask: { ...ask, answerRate: searched ? Math.round(answered / searched * 100) : null },
      funnel, top,
      hours: visits.started ? hours : hoursAll, hoursBasis: visits.started ? 'visits' : 'all events',
      byDay: Object.keys(byDay).sort().reverse().map(date => ({ date, ...byDay[date] }))
    };
  }

  const CSV_COLS = ['time', 'event', 'language', 'page', 'device', 'kiosk', 'endedBy', 'seconds', 'pagesInVisit', 'domain', 'section', 'useCase', 'browseBy', 'technology', 'stage', 'theme', 'lens', 'category', 'where', 'item', 'askedBy', 'example', 'favouredPage', 'result', 'coverage', 'passages', 'references', 'topic', 'followed'];
  const fmtLocal = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const local = iso => { const p = Object.fromEntries(fmtLocal.formatToParts(new Date(iso)).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`; };
  /* a cell a spreadsheet will not run as a formula */
  const cell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  async function csv() {
    const rows = (await list()).map(ev => ({ time: local(ev.at), event: LABELS[ev.type] || ev.type, ...describe(ev) }));
    return '﻿' + [CSV_COLS.join(','), ...rows.map(r => CSV_COLS.map(c => cell(r[c])).join(','))].join('\r\n') + '\r\n';
  }

  /* the staff reset empties the log and returns how many events it held */
  async function clearAll() {
    const n = (await list()).length;
    queue = queue.then(() => fs.promises.rm(file, { force: true }));
    await queue; size = 0;
    logger && logger.info('activity_log', { op: 'clear', removed: n });
    return n;
  }

  return { record, list, summary, csv, clearAll, status: () => ({ available: true, persistent }) };
}

module.exports = { createActivityLog, contentLists, LABELS, VIEWS };
