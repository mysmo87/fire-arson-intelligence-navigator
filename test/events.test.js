'use strict';
/* Upcoming industry events: only events whose organiser has published the dates on its own site,
   verified there on a stated date, linked to that site, with a bilingual place and summary. */
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../public/data/pulse.js');
const engine = require('../server/pulse.js');

const ARABIC = /[؀-ۿ]/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
/* each organiser's own domain: an event links only there */
const ORGANISER_DOMAINS = {
  'National Institute of Standards and Technology (NIST)': ['nist.gov'],
  'U.S. Fire Administration, National Fire Academy': ['usfa.fema.gov'],
  'International Association of Arson Investigators (IAAI)': ['firearson.com', 'iaaiitc.com'],
  'National Fire Protection Association (NFPA)': ['nfpa.org']
};

test('every event is dated by its organiser, verified on its own site, and bilingual', () => {
  const ids = P.events.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
  for (const e of P.events) {
    assert.match(e.start, ISO, e.id); assert.match(e.end, ISO, e.id);
    assert.ok(e.start <= e.end, `${e.id}: starts before it ends`);
    assert.match(e.verified, ISO, e.id);
    assert.ok(e.verified < e.start, `${e.id}: verified ahead of the event`);
    assert.ok(e.name && e.organiser, e.id);
    const doms = ORGANISER_DOMAINS[e.organiser];
    assert.ok(doms, `${e.id}: a known organiser`);
    assert.ok(engine.onDomain(e.url, doms), `${e.id}: links to the organiser's own site`);
    assert.match(e.url, /^https:\/\//, e.id);
    for (const k of ['place', 'summary']) { assert.ok(e[k].en, `${e.id}.${k}.en`); assert.match(e[k].ar, ARABIC, `${e.id}.${k}.ar`); }
    assert.equal(e.category, 'events-standards');
    assert.ok(Array.isArray(e.tags.technologies) && Array.isArray(e.tags.domains), e.id);
    assert.doesNotMatch(JSON.stringify(e), /[\u2014\u2013]/, `${e.id}: no long dashes`);
  }
});

test('the events note says how events are added, in both languages', () => {
  assert.match(P.eventsNote.en, /organiser/);
  assert.match(P.eventsNote.ar, ARABIC);
});
