'use strict';
/* Activity audit dashboard (audit.html): reads GET api/audit with the staff key and shows the
   counts. The key is kept in this tab's session storage only and sent as a Bearer header; it is
   never put in an address. Every value from the server is escaped before it is shown. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('en-GB');
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const KEY = 'fain-audit-key';
  let key = sessionStorage.getItem(KEY) || '', data = null;

  function duration(s) {
    if (s == null) return '–';
    const m = Math.floor(s / 60), r = s % 60;
    return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : m ? `${m} min ${r} s` : `${r} s`;
  }
  async function call(path, opts = {}) {
    const res = await fetch(path, { ...opts, cache: 'no-store', credentials: 'same-origin', headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + key } });
    if (res.status === 401) { lock('The staff key is not correct.'); throw new Error('unauthorized'); }
    if (!res.ok) { let m = ''; try { m = (await res.json()).error; } catch (e) { /* not JSON */ } throw new Error(m || `The server answered ${res.status}.`); }
    return res;
  }
  function lock(message) {
    key = ''; sessionStorage.removeItem(KEY); data = null;
    $('#report').hidden = true; $('#report').innerHTML = ''; $('#acts').hidden = true; $('#lock').hidden = false;
    const m = $('#lockMsg'); m.hidden = !message; m.textContent = message || '';
    $('#key').value = ''; $('#key').focus();
  }
  async function load() {
    try {
      data = await (await call('api/audit')).json();
      sessionStorage.setItem(KEY, key);
      $('#lock').hidden = true; $('#acts').hidden = false; $('#report').hidden = false;
      render();
    } catch (e) {
      if (e.message !== 'unauthorized') {
        if (!data) { $('#lock').hidden = false; const m = $('#lockMsg'); m.hidden = false; m.textContent = /Failed to fetch|NetworkError/.test(e.message) ? 'The audit is only available on the portal\'s own server.' : e.message; }
        else alert(e.message);
      }
    }
  }

  /* ---------- building blocks */
  const tile = (label, value, sub, hero) => `<div class="tile${hero ? ' hero' : ''}"><small>${esc(label)}</small><b>${esc(value)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
  function ranked(title, obj, { wide = false, limit = 12 } = {}) {
    const rows = Object.entries(obj || {}).filter(([k]) => k && k !== 'undefined').sort((a, b) => b[1] - a[1]);
    const total = rows.reduce((a, [, v]) => a + v, 0), max = rows.length ? rows[0][1] : 1;
    const body = rows.length ? rows.slice(0, limit).map(([k, v]) => `<div class="row" title="${esc(k)}"><span class="l">${esc(k)}</span><span class="v">${num(v)}<em>${pct(v, total)}%</em></span><span class="bar"><i style="width:${Math.max(2, v / max * 100)}%"></i></span></div>`).join('')
      + (rows.length > limit ? `<p class="empty">and ${rows.length - limit} more in the CSV</p>` : '')
      : '<p class="empty">Nothing yet.</p>';
    return `<div class="box${wide ? ' wide' : ''}"><h3>${esc(title)}</h3>${body}</div>`;
  }
  function funnel(title, steps) {
    const first = steps.length ? steps[0].count : 0;
    return `<div class="box"><h3>${esc(title)}</h3>${steps.map(s => `<div class="step"><span>${esc(s.label)}</span><span class="v">${num(s.count)}<em> ${pct(s.count, first)}%</em></span><span class="bar"><i style="width:${first ? Math.max(1, s.count / first * 100) : 0}%"></i></span></div>`).join('')}</div>`;
  }
  function hours(h, basis) {
    const max = Math.max(1, ...h);
    return `<div class="box wide"><h3>Time of day (${esc(basis)}, ${esc(data.timezone)})</h3>
      <div class="hours">${h.map((v, i) => `<div style="height:${v / max * 100}%" title="${String(i).padStart(2, '0')}:00 · ${num(v)}"></div>`).join('')}</div>
      <div class="hlab">${h.map((_, i) => `<span>${i % 3 === 0 ? String(i).padStart(2, '0') : ''}</span>`).join('')}</div></div>`;
  }
  function days(list) {
    const cols = [['visit_started', 'Visits'], ['page_viewed', 'Pages'], ['use_case_viewed', 'Use cases'], ['showcase_used', 'Showcases'], ['technology_viewed', 'Technologies'], ['pulse_item_opened', 'Pulse items'], ['question_asked', 'Questions'], ['citation_opened', 'Follow-ups']];
    if (!list.length) return '<p class="empty">Nothing yet.</p>';
    return `<div class="scroll"><table><thead><tr><th>Date</th>${cols.map(([, l]) => `<th class="n">${esc(l)}</th>`).join('')}</tr></thead>
      <tbody>${list.map(d => `<tr><td>${esc(d.date)}</td>${cols.map(([k]) => `<td class="n">${num(d[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function render() {
    const d = data, t = d.totals || {}, td = d.todayTotals || {}, v = d.visits || {}, a = d.ask || {}, top = d.top || {};
    const answered = (a.results || {})['Answer written'] || 0;
    $('#report').innerHTML = `
      ${d.log && d.log.persistent === false ? '<p class="note">These counts are not kept between deploys yet: a redeploy of the portal clears them. Attach a Railway volume to the portal service so they are kept.</p>' : ''}
      <p class="meta"><span>Today: <b>${esc(d.today)}</b></span><span>Time zone: <b>${esc(d.timezone)}</b></span><span>Events recorded: <b>${num(d.total)}</b></span><span>Updated: <b>${esc(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: d.timezone }))}</b></span></p>
      <div class="tiles">
        ${tile('Visits', num(v.count), `${num(td.visit_started)} today`, true)}
        ${tile('Average visit', duration(v.averageSeconds), v.medianSeconds != null ? `median ${duration(v.medianSeconds)}` : '')}
        ${tile('Pages viewed', num(t.page_viewed), v.count ? `${(t.page_viewed / v.count).toFixed(1)} per visit` : '')}
        ${tile('Use cases opened', num(t.use_case_viewed), `${num(td.use_case_viewed)} today`)}
        ${tile('Showcases used', num(t.showcase_used), `${num(td.showcase_used)} today`)}
        ${tile('Questions asked', num(a.asked), `${num(td.question_asked)} today`, true)}
        ${tile('Answers written', num(answered), a.answerRate != null ? `${a.answerRate}% of questions` : '')}
        ${tile('Pulse items opened', num(t.pulse_item_opened), `${num(td.pulse_item_opened)} today`)}
      </div>

      <h2 class="sec">Journeys <i>visits that reached each step</i></h2>
      <div class="funnels">${funnel('Explore use cases', (d.funnel || {}).explore || [])}${funnel('Ask the knowledge base', (d.funnel || {}).ask || [])}</div>

      <h2 class="sec">Visits</h2>
      <div class="grid">
        ${ranked('Language', v.byLang)}
        ${ranked('Screen', v.byDevice)}
        ${ranked('First page', top.entries)}
        ${ranked('How visits ended', v.byReason)}
        ${hours(d.hours || [], d.hoursBasis || 'visits')}
      </div>

      <h2 class="sec">Pages and sections</h2>
      <div class="grid">
        ${ranked('Pages', top.pages)}
        ${ranked('Home cards', top.homeCards)}
        ${ranked('Domains', top.domains)}
        ${ranked('Domain sections', top.sections)}
        ${ranked('Use cases', top.useCases, { wide: true, limit: 15 })}
        ${ranked('Interactive showcases used', top.showcases)}
        ${ranked('Scenarios opened', top.scenarios)}
        ${ranked('Browse by', top.browse)}
        ${ranked('Technologies', top.technologies)}
        ${ranked('Investigation stages', top.stages)}
      </div>

      <h2 class="sec">Industry intelligence</h2>
      <div class="grid">
        ${ranked('Industry Pulse items opened', top.pulseItems, { wide: true, limit: 15 })}
        ${ranked('Where Pulse items were opened', top.pulseWhere)}
        ${ranked('Industry Pulse filters', top.pulseCategories)}
        ${ranked('Industry Outlook themes', top.themes)}
        ${ranked('Industry Outlook filters', top.lenses)}
        ${ranked('Other source links opened', top.links)}
      </div>

      <h2 class="sec">Ask the knowledge base <i>never the text of a question</i></h2>
      <div class="grid">
        ${ranked('How questions were asked', { Typed: a.typed, 'Example question': a.example })}
        ${ranked('Example questions chosen', a.examples)}
        ${ranked('Outcome', a.results)}
        ${ranked('Match quality', a.coverage)}
        ${ranked('Topic of the best passage', a.topics)}
        ${ranked('Asked from', a.fromPages)}
        ${ranked('Language of the question', a.byLang)}
        ${ranked('After the answer', { ...(a.followed || {}), 'Pressed New question': a.newQuestions })}
      </div>

      <h2 class="sec">By day</h2>
      ${days(d.byDay || [])}
      <footer>Anonymous counts: no names, addresses, IP addresses, cookies or question text are recorded, only which pages, sections and items were opened. Language switches: ${num(v.languageSwitches)}. Presentation mode: ${num(t.presentation_mode)}. Kiosk visits: ${num(v.kiosk)}.</footer>`;
  }

  async function downloadCsv() {
    try {
      const blob = await (await call('api/audit?format=csv')).blob();
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = `navigator-activity-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { if (e.message !== 'unauthorized') alert(e.message); }
  }
  async function doReset() {
    const m = $('#confirmMsg');
    if ($('#confirmText').value.trim() !== 'RESET') { m.hidden = false; m.textContent = 'Type RESET in capitals.'; return; }
    try {
      const r = await (await call('api/audit/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: 'RESET' }) })).json();
      $('#confirm').close(); load();
      setTimeout(() => alert(`${num(r.removed)} events removed.`), 50);
    } catch (e) { if (e.message !== 'unauthorized') { m.hidden = false; m.textContent = e.message; } }
  }

  $('#keyForm').addEventListener('submit', e => { e.preventDefault(); key = $('#key').value.trim(); $('#lockMsg').hidden = true; load(); });
  $('#refresh').addEventListener('click', load);
  $('#csv').addEventListener('click', downloadCsv);
  $('#out').addEventListener('click', () => lock(''));
  $('#reset').addEventListener('click', () => { $('#confirmText').value = ''; $('#confirmMsg').hidden = true; $('#confirm').showModal(); $('#confirmText').focus(); });
  $('#cancel').addEventListener('click', () => $('#confirm').close());
  $('#doReset').addEventListener('click', doReset);
  if (key) load(); else $('#key').focus();
})();
