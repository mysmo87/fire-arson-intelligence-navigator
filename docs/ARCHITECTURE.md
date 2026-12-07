# Architecture

The Fire & Arson Intelligence Navigator is a static, self-contained industry intelligence portal:
vanilla JavaScript served from `public/`, a Node server with no dependencies, and no build step. This
note describes how it is layered, the data models it follows, how Industry Pulse refreshes, and the
seam where a shared retrieval (RAG) and agentic AI layer can be added later without redesigning the
application.

The portal itself holds **no language model, no AI provider key and no chat history**. Since
Version 2.0 it can query the knowledge base service (`rag/`, see
[docs/v2/ARCHITECTURE.md](v2/ARCHITECTURE.md)) from the **Ask the knowledge base** panel
(`public/ask-view.js`) when `KNOWLEDGE_BASE_URL` is set: the service returns passages quoted from their
sources, with references, and, when its written answers are switched on (stage 2), a short answer that
Claude writes from those passages only, on the service, with the key and the daily limit kept there. Every
"indication" in a showcase is scripted synthetic data, labelled as such. Industry Pulse, the technology
evidence and the Outlook are the opposite: published sources only, each linked, dated and attributed.

### What is simulated and what is real in this phase

| Real (runs in the application) | Simulated (scripted showcases) |
|---|---|
| Navigation, language switch, presentation mode, the step-by-step scenarios | Every AI or analytics output in a showcase: indications, scores, suggested links, flags, model runs, agent plans, generated reports |
| The visitor's own decisions, recorded on screen for the session | The data behind them: every case, record, reading and person is synthetic |
| Simple arithmetic shown on screen (coverage percentages, totals, completeness counts), computed in the browser from the synthetic data | Anything presented as learned, predicted, retrieved or generated |
| Industry Pulse items, technology evidence and Outlook sources: published, linked and dated | |

Each live showcase sits under a notice labelled **Interactive showcase · synthetic data · AI simulated**,
the disclosure line on every screen says that AI is simulated, and the context layer marks
every use case document with the `simulation` label and `meta.demoMode: 'simulation'`, so a later index
can never mistake a scripted indication for model output. A test (`integration.test.js`) keeps it so.

## 1. Layers

Each layer has one job and depends only on the layers above it in this list.

| Layer | Folder | Holds | Knows nothing about |
|---|---|---|---|
| Programme content | `public/data/` | Identity and the four journeys, the domain catalogue, lifecycle stages, oversight principles, the **source catalogue** (`sources.js`) and **method references** (`references.js`) | Cases, demonstrations, the interface |
| Portal content | `public/data/` | The **evidence register** (`evidence.js`) with its verified implementations, the **maturity** of each use case (`maturity.js`), Industry Pulse sources, rules, curated items and events (`pulse.js`, with the automatic snapshot in `pulse-feed.json`), the twelve **technologies** (`technologies.js`), current industry practice per domain (`industry.js`) and the **Outlook** (`outlook.js`) | Cases, demonstrations, the interface |
| Synthetic data | `public/cases/` | One record per synthetic case (`fain.case/1`) and the shared synthetic district (`district.js`) | How it is displayed |
| Domain content | `public/content/` | One module per domain (`fain.domain/1`): challenges, data sources, use cases, scenario, outcomes, safeguards, demonstration strings | Layout and behaviour |
| Demonstrations | `public/demos/` | Interactive use case demonstrations, built on a shared kit (`kit.js`), with one stylesheet per domain | Where content comes from beyond its own domain |
| Context layer | `public/context.js` | A read-only view of all of the above as retrieval-ready documents, and a description of what is on screen | The views' internals |
| Views | `public/domain.js`, `tech-view.js`, `pulse-view.js`, `outlook-view.js`, `lifecycle.js`, `oversight.js`, `app.js` | Rendering, navigation, language | The content of any particular domain |
| Server | `server/` | Static serving, `/api/health`, `/api/config`, `/api/pulse`, the Pulse engine (`pulse.js`), and the anonymous activity log (`activity.js`) behind `/api/events` and the staff-only `/api/audit` | The interface |

Files are UMD modules: in the browser they register a global (`FAIN_DOMAIN_CONTENT[id]`,
`FAIN_CASES[id]`, `FAIN_DEMOS[id]`, `FAIN_CONTEXT`); in Node they export the same object, so tests and
scripts read exactly what the browser reads. `public/index.html` loads them in layer order.

## 2. Data models

All user-visible text is bilingual: `{ en, ar }`. Arabic is written for meaning, not translated
word for word.

### Source catalogue (`fain.sources/1`)

Every kind of data a domain draws on, with a stable id (`dispatch`, `cctv`, `lab-results`,
`custody-records`, ...), its kind, whether it holds **personal data**, whether it is **evidential**,
and how it is handled. Domains reference these ids; they do not redefine them.

### Method references (`fain.references/1`)

Standards and guides referred to by the content (NFPA 921, NFPA 1033, NFPA 1710, NFPA 1730,
ASTM E1618, ISO/IEC 17025, ISO/IEC 27037): code, publisher, title and scope only. No standard's text
is reproduced.

### Synthetic case (`fain.case/1`)

```
{ schema, id, ref, synthetic: true, domains: [domain ids], title, summary, ...case data }
```

All case data a demonstration needs (entities, records, series, indications and the options offered
to the decision-maker) lives in the case file, not in the demonstration code. Every person, company,
address, vehicle and record is invented; people and organisations carry pseudonymous labels.

### Domain content (`fain.domain/1`)

```
{ schema, id, version, status: 'draft' | 'review' | 'approved', reviewed, case, references,
  challenges, evidence, useCases, scenario, outcomes, oversight, ui }
```

- Every item has an id unique within its list.
- Domains whose demonstrations lock a recorded decision (05 and 06) add
  `reopen: { roles: [{ id, demos, name }], reasons: [{ id, name }] }`: the supervising roles that may
  reopen each demonstration and the scripted reasons, and `lk*` strings in `ui` for the record.
- Evidence rows name a source type from the catalogue (`source`) and the use cases they feed (`uses`).
- One use case per focus area, each in the five-part structure (challenge, data, capability,
  investigator decision, outcome), with its limits and the demonstration that shows it (`demo`).
- The scenario is a workflow for the shared flow engine; every determination passes through human
  nodes only (enforced by a test).
- `ui` holds every string the demonstrations show.

### Evidence register (`fain.evidence/1`)

```
{ id: 'ev-nypd-dfr', kind, date, org, title, url, via, verified,
  impl: 'operational' | 'pilot' | 'research', implFor: { 'domain/use-case': impl }, country,
  uses: ['domain/use-case'], summary: { en, ar } }
```

Every published source the portal cites: the organisation, the publication date, the original link,
`via` when it was reported through a secondary source (named as such wherever it is shown), and the
date it was verified for the portal. Technology assessments, Outlook applications, use case maturity
and curated Pulse items cite these ids; tests check that every citation resolves.

An entry that shows a real-world application also carries `impl`, the kind of implementation
(operational deployment, pilot project, or research and experimental application), the country, the
use cases it informs and a bilingual summary. The use case page groups its verified implementations by
kind, and the portal's own showcases are always labelled as the fourth kind, illustrative. The labels
and their meanings are `impl` in `domains.js`. `implFor` records a different kind for one use case
where the same source shows it (a police drone pilot that also reports routine scene documentation).

### Use case maturity (`fain.maturity/1`)

```
{ levels: { established, emerging, experimental, insufficient },
  items: [{ uc: 'domain/use-case', level, application: { en, ar }, assessment: { en, ar }, sources }] }
```

One assessment per use case, of its real-world application, made only on the evidence register items
that show that application. `insufficient` cites nothing and says that a gap in the verified sources is
not a finding about practice.

The same rule holds for every grade (use cases, technologies, Outlook): established needs evidence from
the organisation that runs the application or a public authority, and a source with `via` counts one
level lower until the operator confirms it (operational use reported that way supports emerging at
most, a pilot reported that way experimental at most). `maturity.test.js` checks every grade against it.

### Technologies (`fain.technologies/1`)

```
{ id, icon, title, short, what, how: [steps, the last one a person deciding], relevance,
  evidence: [{ application, grade: 'established' | 'emerging' | 'experimental' | 'insufficient',
               assessment, sources, useCases }],
  applications, considerations: [{ area, text }], useCases: [{ domain, uc }] }
```

Maturity is graded per application, never per technology: one technology can be established in one
application and experimental in another. Grades are qualitative and backed by evidence ids;
`insufficient` has no sources and says so. A policy intention or a forward view is graded
`experimental`, and an `established` grade is never worded as a pilot, trial or research (tested).
Only years appear as numbers in the text (tested), so no adoption counts, scores or projections can
slip in.

### Industry Pulse (`fain.pulse/1` and `fain.pulse-feed/1`)

`pulse.js` holds the five categories, the sources, the relevance rules, the curated items (each
citing an evidence id, with technology and domain tags and the use cases it relates to) and the
upcoming events (each verified on the organiser's own site, with the date of that check).

Each source names how it is read, always by a permitted route:

| `access` | `adapter` | Reads | Source fields |
|---|---|---|---|
| `feed` | `feed` | The publisher's own RSS, Atom, RDF or JSON Feed, or one discovered from its page | `feeds`, `discover`, `allFeeds` |
| `api` | `crossref` | The Crossref REST API, which publishers deposit their articles with, linked through doi.org | `issn` or `prefix` |
| `api` | `json` | An official JSON endpoint on the publisher's own domain, mapped field by field | `endpoints`, `map` |
| `curated` | | Nothing: no feed, the site refuses automated requests, or its terms forbid them. Items are verified by hand | `note` (why, in both languages) |

Every source also has `priority`, `scope` (`industry` or `general`), `requireTech` (`true`, or
`'strict'` for a technology signal in the title), `category`, `fixedCategory`, `match`, `perSource` and
`domains` (an item must link to one of them). New adapters are added to `ADAPTERS` in the engine; every
adapter's items then pass the same rules. `pulse-feed.json` is the automatic snapshot:

```
{ schema, generatedAt, lastSuccessfulRefresh, status: 'live' | 'partial' | 'cached' | 'empty',
  health: { healthy, degraded, down, curated },
  sources: [{ id, adapter, endpoint, status: 'ok' | 'cached' | 'failed' | 'curated',
              health: 'healthy' | 'degraded' | 'down' | 'curated', consecutiveFailures,
              lastAttempt, lastSuccess, kept, filtered, error }],
  items: [{ id, source, publisher, title, url, date, category, tags, route, cached }] }
```

The engine (`server/pulse.js`) reads each source through its adapter, applies the relevance rules (industry topic; a technology signal for sources outside the fire sector;
exclusions for incidents, recruitment and product announcements; unrelated commercial branding and
product marketing dropped by context in `server/wording.js`, never for a generic technical word such as
storage), categorises each item, removes
duplicates (same canonical link, or near-identical titles), keeps the last 120 days (widened to a year
when there are too few items), and caps each source. A source that fails keeps its last verified
items, marked as cached; `lastSuccessfulRefresh` carries forward. Source health carries from one
refresh to the next: degraded after a failure, down after three in a row (`DOWN_AFTER`), healthy again
on success. It runs every 6 hours in the Pages workflow, starting from the deployed snapshot, and
every `PULSE_REFRESH_MINUTES` in the server; `scripts/pulse-refresh.js --verbose` logs each source's
endpoint, what it kept and why items were filtered.

In the browser, `pulse-view.js` merges the curated items with the feed (`all()`, newest first,
duplicates dropped in favour of the curated item). The Industry Pulse page, the home page's latest
items and the news bar across the top of every screen (`renderNews` in `app.js`, the ten newest
headlines) all read that one list. The page re-reads the feed every 30 minutes for the news bar and
the home page; an open Industry Pulse page is not redrawn under the reader, and a failed read keeps
the last feed.

### Industry and Outlook (`fain.industry/1`, `fain.outlook/1`)

`industry.js` gives each domain its current practice (with method references), shown in the
operational overview of the use case page, and the five areas (data, skills, governance, legal,
integration) that group each technology's implementation considerations. `outlook.js`
gives the grades with their horizons (established now, emerging next, experimental beyond, and
insufficient evidence with no horizon), five lenses and twelve themes: statement, limits,
opportunities, challenges, what would change the assessment, technologies, and the applications, each
`{ id, title, grade, note, sources }`. A theme has no grade of its own: it appears on each horizon
where one of its applications does, and its sources are exactly those of its applications. Predictive
wildfire risk and predictive structural fire risk are separate themes. The cross-reference by
technology lists themes, never counts.

## 3. The context layer: the seam for a future AI layer

`public/context.js` is the single integration point. It contains no AI and makes no calls.

**`documents()`** composes the loaded content into documents, one per domain, use case, challenge,
evidence source, scenario, outcome, safeguard, case, lifecycle stage, principle, source type and
method reference; and one per practice item, technology, technology
assessment, curated Pulse item, upcoming event, Outlook theme, Outlook application, use case maturity
and evidence register entry. The portal documents are
marked `synthetic: false`; automatic Pulse items are not indexed, since they change every refresh:

```
{ id: 'fain:domain/origin-cause/use-case/correlation', type: 'use-case', domain, status, version,
  title: { en, ar }, text: { en, ar }, labels: ['synthetic', 'indication', ...],
  links: ['fain:case/fc-0147', 'fain:domain/origin-cause/source/cctv', ...], synthetic, meta }
```

Global ids follow `fain:domain/<domain>[/<type>/<id>]`, `fain:case/<id>`, `fain:lifecycle/<stage>`,
`fain:principle/<id>`, `fain:source/<id>`, `fain:reference/<id>`, `fain:technology/<id>[/assessment/<n>]`,
`fain:domain/<domain>/maturity/<use case>`, `fain:pulse/<id>`, `fain:event/<id>`,
`fain:outlook/<id>[/application/<id>]` and `fain:evidence/<id>`. Links resolve to other documents
(tested), so a retriever can expand from a use case to its case, sources and safeguards, and to the lifecycle
stages where it is practised; each lifecycle stage links back to its use cases. Each
document carries the review status of its domain, so approved content can be told apart from
content still awaiting validation. The status is internal: it is never shown to visitors.

**`current()`** describes what the user is looking at: view, language, domain, section, open use
case, lifecycle stage, technology, Pulse category or Outlook lens, and the ids of the documents that
frame it. **`publish()`** announces it as a
`fain:context` event on `window` whenever the view changes. A later assistant can follow the session
by listening for that event; the views do not need to know the assistant exists.

**Export:** `npm run context` writes the whole corpus as JSON (or `-- --jsonl`, one document per line)
for indexing. The corpus is rebuilt from the content files every time.

### How a shared RAG and agentic layer would attach (later phase)

1. **Index** the exported corpus (or call `FAIN_CONTEXT.documents()` in the browser) into the chosen
   retrieval service. Filter on `status` and `labels` so only approved content is retrieved for
   operational use.
2. **Ground** each request with `FAIN_CONTEXT.current()`: the documents on screen are the starting
   context; links widen it.
3. **Cite** document ids in every answer, so each statement traces back to a content item and its
   version. Domain 07's knowledge source register shows the governance this relies on.
4. **Act** only through the same decision points the demonstrations already model: an assistant may
   propose, check and draft; the investigator approves, decides and signs. Domain 07 shows these
   controls (approval per step, data scope, audit log, sign-off).
5. **Add** the assistant as a new view module and a server route; no existing layer changes.

### Activity audit

`public/activity.js` listens to what the views already announce: page changes from `app.js`, the
`fain:context` event from the context layer (domain, section, use case, technology, stage), clicks on
known controls, and the Ask panel's own events (`ask-view.js`). It sends each as a type and content ids
(`POST /api/events`, a few at a time, `keepalive` when the page closes). The first time an action happens
in a visit it carries `first: true`, a yes or no rather than an identifier, so the journeys count visits.
`server/activity.js` checks every field against the portal's content (`scripts/export-context.js`
`bundle()` plus `public/data/ask-examples.js`), drops anything else, appends one JSON line per event to
`activity.jsonl` in `DATA_DIR`, and builds the staff summary and CSV. `/api/audit` and
`/api/audit/reset` need `AUDIT_ADMIN_TOKEN` as a Bearer header; `public/audit.html` reads them.

## 4. Demonstrations

`public/demos/kit.js` provides the building blocks every demonstration uses: the lifecycle (mount,
delegated events, timers that stop on destroy), headers with content labels, segmented controls,
decision buttons, gates, legends, a play-and-scrub player, the synthetic district map, link charts,
bars, stacked columns, heat tables and sparklines. Conventions:

- Every analytic output is labelled as an **indication**; every choice is labelled as a **decision**
  and changes only in response to the user's own action.
- No demonstration calls a service or stores anything; state lasts for the session on screen.
- A recorded decision can be locked with `FAIN_KIT.recordLock`: the decision controls lock once the
  person records, reopen only through an inline panel that needs a supervising role and a reason, and
  an append-only change record (`recordLock.ledger`, testable without a page) keeps every version and
  lists only what changed. The kit holds no text; every string comes from the domain content.
- Maps and charts are laid out left to right in both languages; Arabic labels inside SVG are
  isolated (`FAIN_KIT.iso`) so they keep their own order.

## 5. Tests

`npm test` runs the suites in `test/`. Shared suites check every developed domain against the data
model (`content.test.js`), the context layer's ids, links and coverage (`context.test.js`), and the
content rules across all files (`experience.test.js`: bilingual strings, no em dashes, no commercial
branding or product marketing judged by context in `server/wording.js`, storage words only in a sector
context, AI never worded as determining, no draft wording or review labels on screen with published
source titles kept as written, the disclosure line visible at every width, not positioned as a training
application). The portal suites check the evidence register and Pulse engine
(`pulse.test.js`: parsing, relevance, categories, duplicates, cached retention, the 6-hour schedule),
the adapters and source health (`pulse-adapters.test.js`), the events (`events.test.js`), use case
maturity and implementations (`maturity.test.js`), the technologies (`technologies.test.js`) and the
Outlook (`outlook.test.js`): every grade cites resolvable evidence, and no statistic, score or
projection appears. Each domain has its own suite for its synthetic case and
its demonstration safeguards. `activity.test.js` checks the activity audit: only known events and ids are
kept, the summary, journeys and CSV, the staff key, reset and rate limits, the settings, and the browser
counting (batches, visits, kiosk resets, what is counted on screen, nothing on the static preview).
