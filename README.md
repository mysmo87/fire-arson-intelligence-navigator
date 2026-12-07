# Fire & Arson Intelligence Navigator

**Explore the Industry. Discover the Technology. Envision the Future.**

**Version 1.2** (7 December 2026). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

**Live site:** [mysmo87.github.io/fire-arson-intelligence-navigator](https://mysmo87.github.io/fire-arson-intelligence-navigator/). It is a static build of `public/` on GitHub Pages. Industry Pulse refreshes every 6 hours. The showcases run on synthetic data, and no AI runs.

The navigator is a portal on how AI, advanced analytics and emerging technologies support:

- fire investigation
- firefighting
- forensic science
- law enforcement
- emergency response

It adds dated industry intelligence and an evidence-graded view of where the field is heading. It is introduced during an international fire investigation programme and remains a long-term reference for professionals afterwards. It is an industry portal rather than a training application, simulator or assessment, and it recommends no product or supplier. Professional, firefighter and investigator training is covered where it is part of the subject, for example as an implementation consideration.

All four journeys are live. The seven domains hold 31 use cases, each with an interactive showcase. Visitors see no review or approval labels: the content's internal validation status stays in the data (each domain's `status` and the context layer) for reviewers, and is never shown on screen. The plan, decisions and open items are in [docs/REPOSITIONING.md](docs/REPOSITIONING.md), and the content held back for later releases (events awaiting verification, primary sources to seek) is in [docs/MAINTENANCE.md](docs/MAINTENANCE.md).

These rules apply everywhere:

- **Nothing is invented.** Every news item, publication, implementation, standard and Outlook statement shows three things:
  - its source;
  - its date;
  - how it reached the portal: an automatic feed, or curated and verified on a stated date.

  Where nothing verified exists, the portal says so.
- **No statistics without a source.** There are no adoption figures, maturity scores or market projections. Evidence is assessed in words, and every grade cites the sources behind it.
- **Organisations, not products.** The portal names organisations, such as agencies, institutes and standards bodies. It never names commercial products or suppliers, and it ranks nothing.
- **AI informs. People decide.** AI and analytics output is shown as an **indication** for the responsible person to verify. A named role makes every decision.
- **Illustrative where it must be.** The showcases use synthetic cases and simulated AI, and a line across the top of every screen says so. The disclosures are kept short: synthetic data, illustrative scenario, interactive simulation, human verification required.
- **Four kinds of example, never mixed up.** Every real-world example is labelled as an operational deployment, a pilot project or research and experimental application, and the portal's own showcases are labelled as illustrative.

## The four journeys

| Journey | What it offers |
|---|---|
| **Explore Use Cases** | Seven domains and 31 use cases, browsed by domain, investigation stage or technology. Each use case page has five sections:<br>1. Operational overview: the operational challenges, current industry practice and potential operational outcomes, on one tab<br>2. How technology can help<br>3. Data and evidence<br>4. Interactive technology showcases, with the step-by-step scenario<br>5. Verified real-world applications, grouped as operational, pilot or research, with the maturity of each use case |
| **Discover Technologies** | Twelve technologies. Each page covers:<br>- what the technology is<br>- how it works, as a flow that ends with a person deciding<br>- why it matters<br>- where the evidence stands<br>- practical applications<br>- implementation considerations<br>- the showcases that demonstrate it<br>- related Pulse items and Outlook themes |
| **Industry Pulse** | Industry intelligence, not incident news, in five categories:<br>- Industry News<br>- Emerging Use Cases<br>- Research & Innovation<br>- Global Technology Implementations<br>- Events & Standards<br><br>Automatic items come from publishers' own feeds and official APIs; curated items are verified by hand. Every item has its publication date, a link to the original source and its provenance. Upcoming events are listed once the organiser has published the dates on its own site.<br><br>A news bar across the top of every screen carries the ten latest headlines; it can be paused, and stays still with reduced motion. |
| **Industry Outlook** | Twelve themes, each assessed application by application on three horizons: established now, emerging next and experimental beyond. Applications without enough evidence are listed as such. Predictive wildfire risk and predictive structural fire risk are separate themes. Each theme states:<br>- what the sources show<br>- what they do not yet show<br>- the opportunities and challenges<br>- what would change the assessment |

Responsible AI is a reference page in the header. The investigation lifecycle is a way to browse use cases by stage.

### Maturity by application

Maturity is assessed for each application or use case, never for a technology as a whole: the same technology can be established in one application and experimental in another.

| Grade | Horizon | Meaning |
|---|---|---|
| Established | Now | In routine operational use for this application, shown by published evidence from the organisation that runs it or a public authority |
| Emerging | Next | Pilots, trials or early deployments of this application, or routine use known only from a secondary report |
| Experimental | Beyond | Research, concepts, policy intentions or foresight, or a pilot known only from a secondary report |
| Insufficient evidence | | No verified published source yet; a gap in the verified sources is not a finding about practice |

The grades are words, not scores. Every grade cites entries in the evidence register, `public/data/evidence.js`. Each entry gives the organisation, the publication date, a link and the date it was verified. Sources reported through a secondary newsletter are named as such, and uncertain grades say why. A secondary report counts one level lower until the operating organisation confirms it; the tests apply this rule to every grade.

Version 1.0 grades the 31 use cases as follows: 8 established, 6 emerging, 13 experimental and 4 with insufficient evidence. All 31 are kept, including those without verified real-world evidence.

### Kinds of real-world example

| Kind | Meaning |
|---|---|
| Operational deployment | In service with a named organisation |
| Pilot project | A trial, proof of concept or limited roll-out |
| Research and experimental application | A study, prototype or funded research project |
| Illustrative showcase | The portal's own demonstration on synthetic data |

The kind of each verified implementation is recorded as `impl` in the evidence register, with the use cases it informs (`uses`) and, where one source shows a different kind for one use case, `implFor`. The maturity of each use case is in `public/data/maturity.js`.

### Generative AI and drones showcases

Two showcases are new:

- Domain 01 includes a drone reconnaissance showcase.
- Domain 07 includes a generative AI showcase for statement analysis.

Both run on synthetic cases with simulated AI, and each is labelled as an illustrative demonstration. Each section of a use case page stands alone. A showcase holds only its framing and the demonstration; verified real-world implementations appear only in the Real-world applications section, each with its organisation, source and date.

## Industry Pulse: how it stays current

| | |
|---|---|
| Public site | A GitHub Action runs every 6 hours (`.github/workflows/pages.yml`). It starts from the last deployed snapshot, reads the permitted feeds and publishes `data/pulse-feed.json` with the site. |
| Self-hosted | The Node server refreshes every 30 minutes (`PULSE_REFRESH_MINUTES`) and serves `GET /api/pulse`. |
| Opened from disk | Curated items only. |
| Sources | Fire investigation, firefighting, forensic science and emergency response bodies come first, then peer-reviewed fire and forensic journals. Law enforcement and climate sources appear only for directly relevant items. |
| Ingestion | Each source is read by a permitted route through its adapter: `feed` (the publisher's own RSS, Atom, RDF or JSON Feed), `crossref` (the Crossref REST API, by ISSN or DOI prefix, linked through doi.org), `json` (an official JSON endpoint on the publisher's own domain) or `curated` (no permitted automated access: no feed, the site refuses automated requests, or its terms forbid them; items are verified by hand and the site is never polled). Nothing is scraped and no access restriction is bypassed. |
| Source health | Each source is healthy, degraded after a failure, or down after three consecutive failures, and healthy again on its next success. The scheduled run logs every source, what it kept and why items were filtered. |
| Relevance | Each item must match the industry topic. Sources outside the fire sector must also mention a technology, and journal articles need a technology or innovation signal in the title. Incident reports, recruitment, product announcements and similar items are filtered out. Filtering is by context, never by a generic technical word: a headline on battery energy storage, evidence storage or digital storage is judged on its subject. Unrelated commercial branding and product marketing are kept out (`server/wording.js`). |
| Duplicates | Items with the same canonical link, or with nearly identical titles, count as one. |
| Failure | If a source fails, its last verified items are kept and marked. The page shows each source's health and the time of the last successful refresh. |
| Events | Upcoming conferences and symposia are added by hand only once the organiser has published the dates on its own site, with the date that was verified. |

The engine is `server/pulse.js`, which has no dependencies. `scripts/pulse-refresh.js` runs it from the command line.

## What is simulated and what is real

| Real | Simulated |
|---|---|
| Navigation, language switch, presentation mode, the step-by-step scenarios | Every AI or analytics output in a showcase: indications, scores, suggested links, flags, model runs, agent plans and generated reports |
| The visitor's decisions, recorded on screen for the session | The data behind them: every case, record, reading, person and organisation is synthetic |
| Industry Pulse, the technology evidence and the Outlook: published sources, linked and dated | Anything in a showcase presented as learned, predicted, retrieved or generated |

**Ask the knowledge base** searches the Version 2.0 knowledge base service (`rag/`) when one is configured (`KNOWLEDGE_BASE_URL`). It returns passages quoted from the Navigator and from openly licensed publications, each with its source, publisher, date, pages and links. When the service has written answers switched on, a short answer written by Claude from those passages appears above them, with `[S1]`-style references that lead to the passages, labelled as written by AI. The model, its key and the daily limit (75 answers by default) live on the knowledge base service: the portal itself holds no language model, key or AI provider, and shows the passages alone when answers are off or a limit is reached. **New question** beside the question box clears the question, answer and passages, and stops an answer still being written. Without a configured service the panel and its buttons are hidden. The architecture is described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Activity audit (staff)

The portal counts how it is used, for the team: visits and how long they last, the pages and sections opened, the use cases, interactive showcases, technologies, stages, Outlook themes and Pulse items opened, the filters used, and how questions to the knowledge base end. The counts are anonymous: no cookie, no identifier, no name, no IP address and never the text of a question. Each event is a type plus ids from the portal's own content, and the server drops anything else. Events are kept in an append-only file, `activity.jsonl`, in `DATA_DIR`.

Staff open **`/audit.html`** on the portal's own server and enter the staff key (`AUDIT_ADMIN_TOKEN`). The page shows:

- totals and today: visits, average visit, pages, use cases, showcases, questions, answers written, Pulse items;
- two journeys, counted as visits that reached each step: Explore Use Cases, and Ask the knowledge base;
- visits by language, screen, first page, how they ended and time of day (Dubai time);
- the most opened pages, home cards, domains, sections, use cases, showcases, scenarios, technologies, stages, Pulse items and Outlook themes;
- for questions: typed or example, outcome, match quality, topic of the best passage, the page asked from and what people did next;
- a table by day.

**Download CSV** exports every event with readable names. **Reset counts** empties the log once RESET is typed. The page is not linked from the portal and shows nothing without the key; without a key set, `/api/audit` answers 503. The GitHub Pages preview counts nothing and has no staff page.

## Run it

You need Node 20 or later. There are no dependencies to install.

```bash
npm start                      # http://localhost:3000
npm test                       # all suites
npm run context                # export the content as retrieval-ready documents (JSON, or -- --jsonl)
node scripts/pulse-refresh.js  # refresh Industry Pulse once and print each source's health
node scripts/pulse-refresh.js --verbose --only nist,fire-safety-journal  # check sources (dry run)
```

You can also open `public/index.html` straight from disk. It falls back to the default settings.

Two query parameters are available:

- `?lang=ar` starts in Arabic.
- `?view=domains|technologies|pulse|outlook|lifecycle|oversight` opens a journey directly.
- With `view`, the parameters `domain`, `tab`, `uc`, `technology`, `theme` and `stage` open a specific page, for example `?view=domains&domain=origin-cause&tab=capabilities&uc=<use case id>` or `?view=outlook&theme=drones-robotics`. The knowledge base uses these links for its passages.

### Configuration

All settings are optional. See `.env.example`.

| Variable | Default | Purpose |
|---|---|---|
| `PORT`, `HOST` | `3000`, `0.0.0.0` | Where the server listens |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `TRUST_PROXY` | on when running on Railway | Trust `X-Forwarded-*` headers (HSTS behind HTTPS) |
| `DISPLAY_TIMEZONE` | `Asia/Dubai` | Time zone of the clock |
| `DEFAULT_LANG` | `en` | Starting language, `en` or `ar` |
| `PULSE_REFRESH_MINUTES` | `30` | How often the server refreshes Industry Pulse; `0` turns automatic refresh off |
| `KIOSK_MODE` | `false` | When `true`, clears the session after inactivity, for an unattended screen |
| `IDLE_WARN_SECONDS`, `IDLE_RESET_SECONDS` | `75`, `90` | Kiosk timings. Reset must be greater than warn. |
| `ACTIVITY_LOG` | `true` | Counts anonymous activity for the staff audit; `false` turns counting off |
| `DATA_DIR` | the Railway volume, else `./data` | Folder for the activity log. On Railway, attach a volume (for example at `/data`) so the counts survive deploys. Forward slashes only. |
| `AUDIT_ADMIN_TOKEN` | none | Staff key for `/audit.html`, 16 characters or more. Without it the audit stays locked. Keep it in Railway's variables, never in the repository. |
| `KNOWLEDGE_BASE_URL` | off | Address of the knowledge base service for **Ask the knowledge base**, for example `https://kb.example.org`. https only (http for localhost). The security policy lets the page call this address and no other. The service must list the portal's address in its `CORS_ORIGINS`. |

## Deploy

- **GitHub Pages**: `.github/workflows/pages.yml` runs on every push to `main` and every 6 hours. It runs the tests, refreshes Industry Pulse and publishes `public/` with a static `api/config`, which names the knowledge base service for the Ask panel. It uses no secrets.
- **Railway**: `railway.json` builds with Railpack, starts with `npm start` and checks `/api/health`.

## Project structure

The layers and data models are described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```
server/              HTTP server (no dependencies): config, app, logging, the Pulse engine and its adapters (pulse.js), context-based wording rules (wording.js), the anonymous activity log (activity.js)
public/
  index.html         shell, home, views, overlays; loads the layers in order
  data/              portal content
    experience.js    identity, the four journeys, the disclosure line
    domains.js       the seven domains, the five use case sections, content labels, kinds of example, status
    lifecycle.js     the seven investigation stages and their use cases
    oversight.js     Responsible AI: principles, roles, decision gate, label meanings
    sources.js       the data source catalogue (fain.sources/1)
    references.js    method references (fain.references/1)
    evidence.js      the evidence register: verified published sources and implementations (fain.evidence/1)
    maturity.js      maturity of each use case's real-world application (fain.maturity/1)
    pulse.js         Pulse categories, sources and adapters, relevance rules, curated items, events (fain.pulse/1)
    pulse-feed.json  the latest automatic snapshot (written by the scheduled refresh)
    technologies.js  the twelve technologies and the graded evidence for each application (fain.technologies/1)
    industry.js      current industry practice per domain, and the areas of the technology considerations (fain.industry/1)
    outlook.js       Outlook themes, their graded applications and lenses (fain.outlook/1)
    ask-examples.js  the example questions in the Ask panel (the audit counts them by position)
  cases/             synthetic cases (fain.case/1) and the synthetic district (district.js)
  content/           one module per domain (fain.domain/1)
  demos/             the shared showcase kit (kit.js) and each domain's showcases and styles
  context.js         the context layer: retrieval-ready documents and what is on screen
  app.js             shell, home, navigation, language, presentation mode
  domain.js          Explore Use Cases
  tech-view.js       Discover Technologies
  pulse-view.js      Industry Pulse
  outlook-view.js    Industry Outlook
  ask-view.js        Ask the knowledge base: passages with their sources, from the rag/ service
  activity.js        anonymous activity counting for the staff audit (portal server only)
  audit.html, audit.js  the staff activity audit page (not published to GitHub Pages)
  lifecycle.js       browse by investigation stage
  oversight.js       Responsible AI reference page
  i18n.js            interface strings (English keys, Arabic values)
  styles.css, domain.css, lifecycle.css, content.css, portal.css
scripts/
  export-context.js  writes the context corpus for indexing
  pulse-refresh.js   refreshes Industry Pulse from the command line
docs/
  REPOSITIONING.md   positioning, information architecture, phases and open items
  MAINTENANCE.md     content held back for later releases: events and primary sources to verify
  ARCHITECTURE.md    layers, data models and the seam for a later AI layer
  REVIEW.md          the application-level review of the domains
test/                node:test suites
```

## Language

The interface and all portal content are in English and Arabic, with full right-to-left mirroring. The Arabic is a meaning-based adaptation and is provisional until reviewed. The English uses British spelling.

Automatic Pulse headlines appear in the publisher's language, usually English. The categories, curated summaries and interface are in both languages.

## Branding

No organisation's logo or emblem is used, and the portal ships no images. Its own emblem is an original, generic mark and represents no organisation.
