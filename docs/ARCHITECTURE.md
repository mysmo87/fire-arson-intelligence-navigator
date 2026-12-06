# Architecture

The Fire & Arson Intelligence Navigator is a static, self-contained industry intelligence portal:
vanilla JavaScript served from `public/`, a Node server with no dependencies, and no build step. This
note describes how it is layered, the data models it follows, how Industry Pulse refreshes, and the
seam where a shared retrieval (RAG) and agentic AI layer can be added later without redesigning the
application.

There is **no AI in the application today**: no language model, no retrieval, no external AI service,
no chat interface. Live retrieval, language model and assistant integrations stay disabled. Every
"indication" in a showcase is scripted synthetic data, labelled as such. Industry Pulse, the technology
evidence and the Outlook are the opposite: published sources only, each linked, dated and attributed.

### What is simulated and what is real in this phase

| Real (runs in the application) | Simulated (scripted showcases) |
|---|---|
| Navigation, language switch, presentation mode, the step-by-step scenarios | Every AI or analytics output in a showcase: indications, scores, suggested links, flags, model runs, agent plans, drafts |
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
| Portal content | `public/data/` | The **evidence register** (`evidence.js`), Industry Pulse sources, rules and curated items (`pulse.js`, with the automatic snapshot in `pulse-feed.json`), the twelve **technologies** (`technologies.js`), current practice and implementation considerations per domain (`industry.js`) and the **Outlook** (`outlook.js`) | Cases, demonstrations, the interface |
| Synthetic data | `public/cases/` | One record per synthetic case (`fain.case/1`) and the shared synthetic district (`district.js`) | How it is displayed |
| Domain content | `public/content/` | One module per domain (`fain.domain/1`): challenges, data sources, use cases, scenario, outcomes, safeguards, demonstration strings | Layout and behaviour |
| Demonstrations | `public/demos/` | Interactive use case demonstrations, built on a shared kit (`kit.js`), with one stylesheet per domain | Where content comes from beyond its own domain |
| Context layer | `public/context.js` | A read-only view of all of the above as retrieval-ready documents, and a description of what is on screen | The views' internals |
| Views | `public/domain.js`, `tech-view.js`, `pulse-view.js`, `outlook-view.js`, `lifecycle.js`, `oversight.js`, `app.js` | Rendering, navigation, language | The content of any particular domain |
| Server | `server/` | Static serving, `/api/health`, `/api/config`, `/api/pulse`, and the Pulse engine (`pulse.js`) | The interface |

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
{ id: 'ev-nypd-dfr', kind, date, org, title, url, via, verified }
```

Every published source the portal cites: the organisation, the publication date, the original link,
`via` when it was reported through a secondary source (named as such wherever it is shown), and the
date it was verified for the portal. Technology assessments, Outlook themes and curated Pulse items
cite these ids; tests check that every citation resolves.

### Technologies (`fain.technologies/1`)

```
{ id, icon, title, short, what, how: [steps, the last one a person deciding], relevance,
  evidence: [{ application, grade: 'proven' | 'emerging' | 'speculative' | 'unreviewed', assessment, sources }],
  applications, considerations: [{ area, text }], useCases: [{ domain, uc }] }
```

Grades are qualitative and backed by evidence ids; `unreviewed` has no sources and says so. Only years
appear as numbers in the text (tested), so no adoption counts, scores or projections can slip in.

### Industry Pulse (`fain.pulse/1` and `fain.pulse-feed/1`)

`pulse.js` holds the five categories, the sources (each with a priority, `access: 'feed' | 'curated'`,
its scope and its feeds), the relevance rules and the curated items (each citing an evidence id, with
technology and domain tags and the use cases it relates to). `pulse-feed.json` is the automatic
snapshot:

```
{ schema, generatedAt, lastSuccessfulRefresh, status: 'live' | 'partial' | 'cached' | 'empty',
  sources: [{ id, status: 'ok' | 'cached' | 'failed' | 'curated', lastAttempt, lastSuccess, kept, error }],
  items: [{ id, source, publisher, title, url, date, category, tags, cached }] }
```

The engine (`server/pulse.js`) parses RSS, Atom and RDF, discovers a publisher's feed from its page,
applies the relevance rules (industry topic; a technology signal for sources outside the fire sector;
exclusions for incidents, recruitment and product announcements), categorises each item, removes
duplicates (same canonical link, or near-identical titles), keeps the last 120 days (widened to a year
when there are too few items), and caps each source. A source that fails keeps its last verified
items, marked as cached; `lastSuccessfulRefresh` carries forward. It runs every 6 hours in the Pages
workflow, starting from the deployed snapshot, and every `PULSE_REFRESH_MINUTES` in the server.

### Industry and Outlook (`fain.industry/1`, `fain.outlook/1`)

`industry.js` gives each domain its current practice (with method references) and five
implementation considerations by area (data, skills, governance, legal, integration). `outlook.js`
gives the grades with their horizons (Now, Next, Beyond), five lenses and the themes: statement,
limits, opportunities, challenges, what would change the assessment, sources and technologies.
The cross-reference by technology lists themes, never counts.

## 3. The context layer: the seam for a future AI layer

`public/context.js` is the single integration point. It contains no AI and makes no calls.

**`documents()`** composes the loaded content into documents, one per domain, use case, challenge,
evidence source, scenario, outcome, safeguard, case, lifecycle stage, principle, source type and
method reference; and one per practice, implementation consideration, technology, technology
assessment, curated Pulse item, Outlook theme and evidence register entry. The portal documents are
marked `synthetic: false`; automatic Pulse items are not indexed, since they change every refresh:

```
{ id: 'fain:domain/origin-cause/use-case/correlation', type: 'use-case', domain, status, version,
  title: { en, ar }, text: { en, ar }, labels: ['synthetic', 'indication', ...],
  links: ['fain:case/fc-0147', 'fain:domain/origin-cause/source/cctv', ...], synthetic, meta }
```

Global ids follow `fain:domain/<domain>[/<type>/<id>]`, `fain:case/<id>`, `fain:lifecycle/<stage>`,
`fain:principle/<id>`, `fain:source/<id>`, `fain:reference/<id>`, `fain:technology/<id>[/assessment/<n>]`,
`fain:pulse/<id>`, `fain:outlook/<id>` and `fain:evidence/<id>`. Links resolve to other documents
(tested), so a retriever can expand from a use case to its case, sources and safeguards, and to the lifecycle
stages where it is practised; each lifecycle stage links back to its use cases. Each
document carries the review status of its domain, so approved and draft content can be told apart.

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
content rules across all files (`experience.test.js`: bilingual strings, no em dashes, no product
references, AI never worded as determining, no training wording). The portal suites check the evidence
register and Pulse engine (`pulse.test.js`: parsing, relevance, categories, duplicates, cached
retention, the 6-hour schedule), the technologies (`technologies.test.js`) and the Outlook
(`outlook.test.js`): every grade cites resolvable evidence, and no statistic, score or projection appears. Each domain has its own suite for its synthetic case and
its demonstration safeguards.
