# Fire & Arson Intelligence Navigator

**Explore the Industry. Discover the Technology. Envision the Future.**

**Live site:** [mysmo87.github.io/fire-arson-intelligence-navigator](https://mysmo87.github.io/fire-arson-intelligence-navigator/). It is a static build of `public/` on GitHub Pages. Industry Pulse refreshes every 6 hours. The showcases run on synthetic data, and no AI runs.

The navigator is a vendor-neutral portal on how AI, advanced analytics and emerging technologies support:

- fire investigation
- firefighting
- forensic science
- law enforcement
- emergency response

It adds dated industry intelligence and an evidence-graded view of where the field is heading. It is introduced during an international fire investigation programme and remains a long-term reference for professionals afterwards. It is not a training platform, simulator or assessment, and it recommends no product or supplier.

> **Status: repositioned portal, a draft for subject matter expert review.** All four journeys are live. The seven domains hold 31 use cases, each with an interactive showcase. The technology grades, the Outlook grades and the domain content are drafts awaiting that review. The plan, decisions and open items are in [docs/REPOSITIONING.md](docs/REPOSITIONING.md).

These rules apply everywhere:

- **Nothing is invented.** Every news item, publication, implementation, standard and Outlook statement shows three things:
  - its source;
  - its date;
  - how it reached the portal: an automatic feed, or curated and verified on a stated date.

  Where nothing verified exists, the portal says so.
- **No statistics without a source.** There are no adoption figures, maturity scores or market projections. Evidence is assessed in words, and every grade cites the sources behind it.
- **Vendor-neutral.** The portal names organisations, such as agencies, institutes and standards bodies. It never names commercial products or suppliers, and it ranks nothing.
- **AI informs. People decide.** AI and analytics output is shown as an **indication** for the responsible person to verify. A named role makes every decision.
- **Illustrative where it must be.** The showcases use synthetic cases and simulated AI, and a line across the top of every screen says so. Illustrative showcases and verified real-world implementations always carry different labels.

## The four journeys

| Journey | What it offers |
|---|---|
| **Explore Use Cases** | Seven domains and 31 use cases, browsed by domain, investigation stage or technology. Each use case page has eight sections:<br>1. Operational challenges<br>2. Current practice<br>3. How technology can help<br>4. Data and evidence<br>5. Interactive technology showcases, with the step-by-step scenario<br>6. Verified real-world applications<br>7. Outcomes<br>8. Implementation considerations, with safeguards |
| **Discover Technologies** | Twelve technologies. Each page covers:<br>- what the technology is<br>- how it works, as a flow that ends with a person deciding<br>- why it matters<br>- where the evidence stands<br>- practical applications<br>- implementation considerations<br>- the showcases that demonstrate it<br>- related Pulse items and Outlook themes |
| **Industry Pulse** | Industry intelligence, not incident news, in five categories:<br>- Industry News<br>- Emerging Use Cases<br>- Research & Innovation<br>- Global Technology Implementations<br>- Events & Standards<br><br>Automatic items come from permitted public feeds; curated items are verified by hand. Every item has its publication date, a link to the original source and its provenance. |
| **Industry Outlook** | Eleven themes on three horizons, set by the evidence: proven now, emerging next and speculative beyond. Each theme states:<br>- what the sources show<br>- what they do not yet show<br>- the opportunities and challenges<br>- what would change the assessment |

Responsible AI is a reference page in the header. The investigation lifecycle is a way to browse use cases by stage.

### Evidence grades

| Grade | Horizon | Meaning |
|---|---|---|
| Proven | Now | In routine operational use, shown by published evidence |
| Emerging | Next | Pilots, trials, early deployments or strong research results |
| Speculative | Beyond | Concepts, policy intentions or foresight, marked as such |
| No verified evidence yet | | Shown on technology pages where no published source has been verified |

Every grade cites entries in the evidence register, `public/data/evidence.js`. Each entry gives the organisation, the publication date, a link and the date it was verified. Sources reported through a secondary newsletter are named as such.

### Generative AI and drones showcases

Two showcases are new:

- Domain 01 includes a drone reconnaissance showcase.
- Domain 07 includes a generative AI showcase for statement analysis.

Both run on synthetic cases with simulated AI, and each is labelled as an illustrative demonstration. Verified real-world implementations are listed separately beneath them, each with its organisation, source and date.

## Industry Pulse: how it stays current

| | |
|---|---|
| Public site | A GitHub Action runs every 6 hours (`.github/workflows/pages.yml`). It starts from the last deployed snapshot, reads the permitted feeds and publishes `data/pulse-feed.json` with the site. |
| Self-hosted | The Node server refreshes every 30 minutes (`PULSE_REFRESH_MINUTES`) and serves `GET /api/pulse`. |
| Opened from disk | Curated items only. |
| Sources | Fire investigation, firefighting, forensic science and emergency response bodies come first. Law enforcement and climate sources appear only for directly relevant items. Sources without permitted automated access are curated. |
| Relevance | Each item must match the industry topic. Sources outside the fire sector must also mention a technology. Incident reports, recruitment, product announcements and similar items are filtered out. |
| Duplicates | Items with the same canonical link, or with nearly identical titles, count as one. |
| Failure | If a source fails, its last verified items are kept and marked. The page shows the time of the last successful refresh. |

The engine is `server/pulse.js`, which has no dependencies. `scripts/pulse-refresh.js` runs it from the command line.

## What is simulated and what is real

| Real | Simulated |
|---|---|
| Navigation, language switch, presentation mode, the step-by-step scenarios | Every AI or analytics output in a showcase: indications, scores, suggested links, flags, model runs, agent plans and drafts |
| The visitor's decisions, recorded on screen for the session | The data behind them: every case, record, reading, person and organisation is synthetic |
| Industry Pulse, the technology evidence and the Outlook: published sources, linked and dated | Anything in a showcase presented as learned, predicted, retrieved or generated |

There is no language model, retrieval, chat interface or external AI service. Live retrieval, language models and assistant integrations are disabled. The architecture is ready for them: see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run it

You need Node 20 or later. There are no dependencies to install.

```bash
npm start                      # http://localhost:3000
npm test                       # all suites
npm run context                # export the content as retrieval-ready documents (JSON, or -- --jsonl)
node scripts/pulse-refresh.js  # refresh Industry Pulse once and print each source's status
```

You can also open `public/index.html` straight from disk. It falls back to the default settings.

Two query parameters are available:

- `?lang=ar` starts in Arabic.
- `?view=domains|technologies|pulse|outlook|lifecycle|oversight` opens a journey directly.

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

## Deploy

- **GitHub Pages**: `.github/workflows/pages.yml` runs on every push to `main` and every 6 hours. It runs the tests, refreshes Industry Pulse and publishes `public/` with a static `api/config`. It uses no secrets.
- **Railway**: `railway.json` builds with Railpack, starts with `npm start` and checks `/api/health`.

## Project structure

The layers and data models are described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```
server/              HTTP server (no dependencies): config, app, logging, the Pulse engine (pulse.js)
public/
  index.html         shell, home, views, overlays; loads the layers in order
  data/              portal content
    experience.js    identity, the four journeys, the disclosure line
    domains.js       the seven domains, the eight use case sections, content labels, status
    lifecycle.js     the seven investigation stages and their use cases
    oversight.js     Responsible AI: principles, roles, decision gate, label meanings
    sources.js       the data source catalogue (fain.sources/1)
    references.js    method references (fain.references/1)
    evidence.js      the evidence register: verified published sources (fain.evidence/1)
    pulse.js         Pulse categories, sources, relevance rules and curated items (fain.pulse/1)
    pulse-feed.json  the latest automatic snapshot (written by the scheduled refresh)
    technologies.js  the twelve technologies and their graded evidence (fain.technologies/1)
    industry.js      current practice and implementation considerations per domain (fain.industry/1)
    outlook.js       Outlook themes, grades and lenses (fain.outlook/1)
  cases/             synthetic cases (fain.case/1) and the synthetic district (district.js)
  content/           one module per domain (fain.domain/1)
  demos/             the shared showcase kit (kit.js) and each domain's showcases and styles
  context.js         the context layer: retrieval-ready documents and what is on screen
  app.js             shell, home, navigation, language, presentation mode
  domain.js          Explore Use Cases
  tech-view.js       Discover Technologies
  pulse-view.js      Industry Pulse
  outlook-view.js    Industry Outlook
  lifecycle.js       browse by investigation stage
  oversight.js       Responsible AI reference page
  i18n.js            interface strings (English keys, Arabic values)
  styles.css, domain.css, lifecycle.css, content.css, portal.css
scripts/
  export-context.js  writes the context corpus for indexing
  pulse-refresh.js   refreshes Industry Pulse from the command line
docs/
  REPOSITIONING.md   positioning, information architecture, phases and open items
  ARCHITECTURE.md    layers, data models and the seam for a later AI layer
  REVIEW.md          the application-level review of the domains
test/                node:test suites
```

## Language

The interface and all portal content are in English and Arabic, with full right-to-left mirroring. The Arabic is a meaning-based adaptation and is provisional until reviewed. The English uses British spelling.

Automatic Pulse headlines appear in the publisher's language, usually English. The categories, curated summaries and interface are in both languages.

## Branding

No organisation's logo or emblem is used, and the portal ships no images. Its own emblem is an original, generic mark and represents no organisation.
