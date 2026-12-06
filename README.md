# Fire & Arson Intelligence Navigator

**From Incident Response to Investigative Intelligence**

**Live preview:** [mysmo87.github.io/fire-arson-intelligence-navigator](https://mysmo87.github.io/fire-arson-intelligence-navigator/) (a static build of `public/` on GitHub Pages, with default settings; synthetic data only, and no AI runs)

An interactive training environment for the international IAAI · ATF fire investigation training programme. It shows how AI, advanced analytics and intelligent decisioning can support fire investigation, forensic intelligence and emergency response. The audience is fire investigators, forensic specialists, law enforcement officers and emergency responders from Dubai Police and Dubai Civil Defence.

> **Status: Phase 2, all seven domains developed as drafts for review.** Every domain has its six sections, one interactive demonstration per focus area and a step-by-step scenario on its own synthetic training case. The functional development of all seven domains is conceptually approved; formal forensic and operational content validation is pending subject matter expert review. The visual refinement concepts in [design/concepts](design/concepts/README.md) are approved for implementation. No AI runs in this phase: every demonstration is an **interactive simulation** on scripted synthetic data (see below).

Content rules that apply everywhere:

- Data is synthetic and sanitised. No real case, person, address or organisational record appears.
- AI outputs are shown as **indications** that need verification by the responsible person: the investigator, examiner, analyst, commander, planner or inspector. They are never presented as verified forensic findings or as a determination of criminal responsibility.
- **AI informs. People decide.** A named role holds the decision at every stage of the lifecycle and at every decision point in the simulations.
- The content describes outcomes. It does not name vendors.
- In this phase AI is **simulated**. Every demonstration is labelled "Interactive simulation · no live AI", and the training notice on every screen says so.

## What is in Phase 1

| Area | What it does |
|---|---|
| Landing page | A 16:9 stage with the identity, the programme partners (logo placeholders) and three entry points. The background is a synthetic incident grid: isotherm contours around a hypothesised area of origin, numbered evidence markers and a north arrow and scale. The origin is labelled as a hypothesis awaiting investigator review. |
| Investigation Domains | The selection page lists the seven domains and the lifecycle. Each domain page uses one data-driven template: a hero with the brief's focus areas, the lifecycle stages it leads or supports, and six sections (operational challenges, data and evidence sources, AI and analytics capabilities, decision-support scenario, outcomes, responsible AI). Sections without approved content show a blueprint of what they will contain. Each focus area is a use case card with the five-part structure every use case will follow. |
| Investigation Lifecycle | The seven agreed stages, each closed by a decision gate held by a named role (the incident commander, examiners, analyst or investigator), with play, pause, previous and next controls. For each stage it shows the purpose, what AI may support, what remains a human decision and the gate. "Practised in this stage" lists the use cases mapped to the stage, grouped by domain with leads first, each with who decides and buttons to open its live demonstration or its domain; a domain opened from here offers the way back to the stage. The domains × stages matrix shows lead or support and the number of use cases: selecting a cell opens that domain's use cases, and selecting a domain follows it across the stages. Status: draft for review; the mapping is proposed for subject matter expert review. |
| Responsible AI & Oversight | Six principles, with NFPA 921 as the methodological reference. A side-by-side view of what AI may do and what always remains with the investigator. The decision-gate pattern as an animated, step-by-step workflow. The six content labels and what each means. |
| Shell | English and Arabic with full right-to-left mirroring, presentation mode (full screen, `F` key), a persistent training notice, an optional kiosk reset, a clock in Dubai time, and reduced-motion support. |

## Phase 2 progress

| Domain | Status | Training case (synthetic) | Interactive demonstrations | Method references |
|---|---|---|---|---|
| 01 Firefighting & Emergency Response | Draft for review | FI-2291, warehouse fire, Industrial Road | 4 | NFPA 1710 |
| 02 Fire Origin & Cause Investigation | Conceptually approved, pending SME validation | FC-0147, apartment fire, Unit 3B | 4 | NFPA 921, NFPA 1033, ASTM E1618 |
| 03 Arson & Criminal Intelligence | Draft for review | SR-0310, series of small deliberate fires, Sectors C and D | 4 | NFPA 921 |
| 04 Digital & Forensic Intelligence | Draft for review | DF-0412, vehicle fire, multi-storey car park | 4 | ISO/IEC 27037, ASTM E1618, ISO/IEC 17025, NFPA 921 |
| 05 Insurance & Financial Fraud Investigation | Draft for review | CL-7730, fire claim, textile trading unit G-14 | 4 | NFPA 921 |
| 06 Fire Prevention & Risk Assessment | Draft for review | RP-2027, risk-based inspection programme 2027 | 4 | NFPA 1730 |
| 07 AI & Agentic Investigation | Draft for review | CF-0147, the case file of FC-0147 | 5 | NFPA 921, NFPA 1033, ISO/IEC 27037, ISO/IEC 17025 |

The catalogue keeps domain 02 at `draft` until the programme team records the approval; the tests allow no domain to be `approved` before sign-off.

### What every developed domain contains

| Section | Content |
|---|---|
| Operational challenges | Four challenges, each with what is at stake |
| Data and evidence sources | Eight or nine sources from the shared source catalogue: what each provides, how it is handled (integrity, custody, lawful basis for personal data) and which use cases draw on it |
| AI and analytics capabilities | One use case per focus area in the five-part structure (challenge, data, capability, decision point, outcome), its limits, and a live interactive simulation |
| Decision-support scenario | The training case in seven steps on the shared workflow engine. Every determination passes through human steps only (tested) |
| Operational outcomes | Four shifts from current practice, each with a measure a service could track, and the preconditions |
| Responsible AI and oversight | Six or seven domain risks, each with its safeguard and the use cases it covers, then the six programme principles |

### The interactive demonstrations

Each demonstration labels analytic output as an **indication** and every choice as a **decision**. No decision is preset or made automatically: decisions change only when the trainee acts, and a gate closes each demonstration once every item is decided. In domains 05 and 06 a recorded decision locks: the decision controls stay readable but cannot change until a supervising role reopens them with a reason, and a change record keeps each version (v1, the reopening, v2 with only what changed). Decisions and their records last for the session on screen; nothing is stored.

| Domain | Use case | What the demonstration shows | Who decides |
|---|---|---|---|
| 01 | Incident command and situational awareness | Site plan with fire spread over 40 minutes, hazards on record, units arriving, wind and plume; time-stamped indications | The incident commander sets the exclusion zone and tactical mode and answers each indication; every answer is logged |
| 01 | Emergency resource optimisation | District cover while appliances are committed, with three move-up options and their trade-offs; population or area weighting | The dispatcher chooses a move-up (or none) and confirms it |
| 01 | Response time analytics | Twelve months of call handling, turnout and travel by station, with flagged patterns and outliers | The service manager decides each flag and explains or refers each outlier |
| 01 | Fire incident monitoring | Roof temperature, radiant heat and CO with alert levels, a sensor dropout, and crew air | The commander answers each alert; withdrawal follows the commander's answer, never a threshold |
| 02 | Fire scene documentation | Capture coverage on the plan, with gaps by room; suggested annotations stay hidden until the investigator records their own observations | The investigator captures or sets aside each gap and confirms documentation is complete |
| 02 | Evidence correlation | Six sources on one timeline; a suggested CCTV clock offset, a timing conflict and an ordering flag | The investigator accepts or declines the offset and chooses each follow-up |
| 02 | Investigative hypothesis assessment | The evidence × hypothesis matrix with completeness and balance checks, and the NFPA 921 negative-corpus warning | The investigator records the hypothesis, or undetermined, with a rationale |
| 02 | Incident reconstruction | Fire model runs for two origins and two door positions against the observed detector sequence, with input status | The investigator judges the inputs and what the comparison means |
| 03 | Cross-case linkage analysis | Pairwise comparison of incidents on recorded features, with suggested links | The analyst confirms or rejects each link |
| 03 | Relationship and network analysis | Pseudonymous people, vehicles, phones and addresses linked to incidents, each link with its provenance | The analyst decides each proposed link |
| 03 | Geographic and temporal patterns | Incidents on the district map and by time of day and weekday | The analyst chooses where to focus prevention and CCTV review |
| 03 | Criminal intelligence integration | Graded intelligence reports matched to incidents and entities; the summary is built only from the analyst's decisions. Dissemination is checked against each report's handling code: a breach is refused with compliant routes (a sanitised summary, the permitted group, or a request to the originator that is never granted automatically), and every attempt is audited | The analyst accepts or sets aside each match and chooses a compliant route for each sharing; the investigator tasks the series |
| 04 | Digital evidence analysis | A phone extraction within its legal authority: hashes, the authorised window and categories, withheld items counted only, suggested artefacts | The examiner tags each suggestion relevant, not relevant or for legal review, then releases reviewed items |
| 04 | CCTV and multimedia intelligence | Six cameras on the car park plan and a detection timeline; appearance-based re-identification (not identification, not facial recognition) and recorder clock offsets | The analyst decides each re-identification and each offset |
| 04 | Forensic laboratory findings | The exhibit register by status, results shown only once validated, the laboratory's ISO/IEC 17025 scope | The investigator records each validated finding against each hypothesis, with a reason |
| 04 | Evidence timeline reconstruction | Phone, CCTV, site logs, telematics and the emergency call on one clock, with uncertainty, gaps and conflicts | The investigator accepts each offset, chooses each follow-up and releases the timeline |
| 05 | Suspicious insurance claims | Ten claims in notification order, each flag with its reason and data; nationality, area and business type never used | The claims handler decides proceed, request information or refer for each claim |
| 05 | Financial motive analysis | Twenty-four months of revenue, borrowing and arrears with eight dated events around the fire | The investigator marks each event and records the innocent explanation considered |
| 05 | Fraud risk indicators | Eleven indicators in four groups with an illustrative total and no threshold | The investigator sets each indicator and records the referral decision with a rationale |
| 05 | Connections between entities and historical incidents | The network around the policyholder with proposed links, one a partial match | The analyst confirms or rejects each link; past incidents connect only through confirmed links |
| 06 | Predictive fire risk analytics | A district map of 44 premises with score drivers, data confidence, calibration and a fairness note | The planner sets the programme focus with a rationale |
| 06 | Building and facility risk profiling | Four building profiles with systems, history, drivers and the age of every record | The inspector confirms, corrects or visits each flagged record and sets the category; overrides are logged |
| 06 | Inspection prioritisation | A suggested inspection week within capacity, with checks on high-risk coverage, statutory dues and sector spread | The planner adds or removes buildings with reasons and approves the week |
| 06 | Historical incident pattern analysis | Three years of incidents by month, cause and sector with three flagged patterns | The planner chooses campaign themes and target sectors |
| 07 | AI-powered investigation assistants | A proposed six-step plan with tool, data scope and risk for each step; scripted results | The investigator approves, narrows or declines each step, can stop the run, and records or sets aside each result |
| 07 | Intelligent case file review | The file against the case file standard, and inconsistencies between documents side by side | The investigator turns each gap into a task or notes it, and decides each flag |
| 07 | Chain-of-custody verification support | Every exhibit's custody on one timeline with fixed checks for continuity, gaps, seals, hashes and signatures | The evidence officer resolves, escalates or records each flag; the log is never altered |
| 07 | Investigative knowledge assistants | The governed register of sources a future assistant would be bound to, with eligibility and the citation rule. Published standards are cited by name and title only; internal procedures, forms and templates are illustrative (ILL- codes) and labelled "Illustrative reference · pending validation" | The knowledge manager approves, suspends or sends each source for review |
| 07 | Automated report drafting with human approval | Report sections filled by a fixed template from recorded decisions, each sentence linked to its source; the determination stays blank | The investigator approves each section, writes the determination and signs off |

### What is simulated and what is real

| Real (runs in the application) | Simulated (scripted for training) |
|---|---|
| Navigation, language switch, presentation mode, the step-by-step scenarios | Every AI or analytics output: indications, scores, suggested links, flags, model runs, agent plans and results |
| The trainee's decisions, recorded on screen for the session | The data behind them: every case, record, reading, person and organisation is synthetic |
| Arithmetic shown to the trainee (coverage, totals, completeness counts), computed in the browser from the synthetic data | Anything presented as learned, predicted, retrieved or generated |

There is no language model, retrieval, chat interface or external AI service in this phase. The architecture is ready for one: see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

**For the review:** please confirm or correct, domain by domain, the case facts, the indications and their wording, who decides at each point, the outcome measures and the Arabic terminology. Once agreed, a domain moves to `review` and then `approved`. The consolidated application-level review, with the open items register, is in [docs/REVIEW.md](docs/REVIEW.md).

## Built on a shared navigator framework

This is an independent project. Its interface framework was adapted from an earlier interactive navigator application; it shares no code with that application at run time. These parts were adapted:

| Reused | Adapted for this application |
|---|---|
| App shell (`app.js`): view navigation, card-to-page reveal, overlays, toast, language switch, clock, inactivity reset | Added the training notice, partner placeholders and presentation mode. Kiosk reset is now off unless configured. |
| Industry template, now the domain template (`domain.js`, `domain.css`): selection grid, hero, domain switcher, tabs, cards that expand across their row | Phase-gated blueprints in place of finished content. Focus areas become use case cards. Lifecycle stage links added. |
| Workflow engine (`flow.js`): zones, nodes, routed edges, steps, playback, selectable components | The icon set was changed for investigation work. Used for the decision-gate pattern and as the scenario template. |
| Bilingual framework (`i18n.js`, `{ en, ar }` content) | All new interface and content strings, in British spelling with meaning-based Arabic. |
| Server (`server/`): static serving, gzip, security headers, path-traversal guard, configuration | Removed the news feed and the assistant integration, with all their keys. The API is now `/api/health` and `/api/config` only. |
| Fonts | Inter and IBM Plex Sans Arabic, served locally (OFL licences included). |

Not carried over: the original branding and product messaging, the news ticker, the assistant, the original industries and their content, and photography.

## Run it

Node 20 or later. There are no dependencies to install.

```bash
npm start         # http://localhost:3000
npm test          # all suites: server, content rules, data model, context layer, integration, one suite per domain
npm run context   # export the content as retrieval-ready documents (JSON, or -- --jsonl)
```

You can also open `public/index.html` straight from disk. It falls back to the default settings.

Query parameters: `?lang=ar` starts in Arabic, and `?view=domains|lifecycle|oversight` opens a section directly.

### Configuration

All settings are optional. See `.env.example`.

| Variable | Default | Purpose |
|---|---|---|
| `PORT`, `HOST` | `3000`, `0.0.0.0` | Where the server listens |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `TRUST_PROXY` | on when running on Railway | Trust `X-Forwarded-*` headers (HSTS behind HTTPS) |
| `DISPLAY_TIMEZONE` | `Asia/Dubai` | Time zone of the clock |
| `DEFAULT_LANG` | `en` | Starting language, `en` or `ar` |
| `KIOSK_MODE` | `false` | When `true`, clears the session after inactivity. Use this for an unattended screen. Leave it off in a classroom so the session doesn't reset while an instructor is presenting. |
| `IDLE_WARN_SECONDS`, `IDLE_RESET_SECONDS` | `75`, `90` | Kiosk timings. Reset must be greater than warn. |

## Deploy

- **Railway**: `railway.json` builds with Railpack, starts with `npm start` and checks `/api/health`.
- **GitHub Pages (static preview)**: `.github/workflows/pages.yml` runs the tests and publishes `public/` with a static `api/config`. It uses no secrets. GitHub only runs workflows from a repository's root, so this workflow takes effect once the folder is its own repository.

## Project structure

The layers and data models are described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```
server/              HTTP server (no dependencies): config, app, logging
public/
  index.html         shell, landing page, views, overlays; loads the layers in order
  data/              programme content
    experience.js    identity, programme, partners, sections, training notice
    domains.js       the seven domains, sections, blueprints, content labels, status
    lifecycle.js     the seven stages, their use cases and the domain mapping
    oversight.js     principles, roles, decision-gate workflow, label meanings
    sources.js       the source catalogue (fain.sources/1)
    references.js    method references (fain.references/1)
  cases/             synthetic training cases (fain.case/1) and the training district (district.js)
  content/           one module per domain (fain.domain/1): six sections, scenario, demonstration strings
  demos/
    kit.js           the shared demonstration kit
    <domain>.js      the interactive demonstrations of each domain
    <domain>.css     their styles, scoped to the domain's prefix
  context.js         the context layer: retrieval-ready documents and what is on screen
  app.js             shell behaviour, identity, navigation, language, presentation mode
  i18n.js            interface strings (English keys, Arabic values)
  home-fx.js         landing background: isotherms, evidence markers, scan signal
  motifs.js          line drawings for the seven domains
  flow.js            icons and the step-by-step workflow engine
  domain.js          domain selection page and domain template
  lifecycle.js       investigation lifecycle view
  oversight.js       responsible AI & oversight view
  styles.css         design tokens, shell, landing page
  domain.css         domain template, workflow engine, motifs
  lifecycle.css      lifecycle and oversight views
  content.css        developed domain sections and the shared demonstration styles
scripts/
  export-context.js  writes the context corpus for indexing
docs/
  ARCHITECTURE.md    layers, data models and the seam for a later AI layer
test/                node:test suites
```

## Phase 2: developing and approving each domain

Each domain is developed and approved on its own. Its synthetic case goes in `public/cases/<case>.js`, its content in `public/content/<id>.js` and its demonstrations in `public/demos/<id>.js` and `<id>.css`; the domain template shows the developed sections in place of the blueprints as soon as the content file is loaded, and the context layer picks the content up without further work.

1. **Agree the content** of the six sections with subject matter experts: challenges, data and evidence sources, the use case behind each focus area (challenge, data, AI capability, investigator decision point, outcome), the decision-support scenario, outcomes, and domain-specific oversight.
2. **Build the interactive demonstration** for each use case on synthetic data, such as a map, timeline, network, building twin or dashboard. Each scenario is a workflow in the `flow.js` format. Until a domain's scenario is approved, the decision-gate pattern stands in for it.
3. **Label everything.** AI output is labelled `indication`, human steps `decision`, data `synthetic`, and every demonstration sits under the `simulation` notice. A domain may name its own decision-maker on these labels (`ui.kindDecision`, `ui.kindIndication`), for example the commander or the planner.
4. **Move the domain's `status`** in `public/data/domains.js` from `framework` through `draft` and `review` to `approved`. The status is shown on the domain page. The tests keep every domain without a content file at `framework`, and allow no domain to be `approved` until the programme team signs it off.
5. Review the lifecycle stage texts, the use case mapping (`useCases` in `public/data/lifecycle.js`) and the domain lists together with the domains. The tests keep the domain lists in agreement with the mapping.

The test suite checks that the focus areas and stage names keep the brief's wording, that every string has English and Arabic, and that no AI output is worded as a determination.

## Branding

No organisation's logo or emblem is used. The landing page shows a placeholder for each partner: IAAI, ATF, Dubai Police and Dubai Civil Defence. When an approved asset is provided:

1. Add the file under `public/assets/partners/`.
2. Set that partner's `logo` in `public/data/experience.js` to the path, for example `assets/partners/iaai.svg`.

The tests allow image files only when an approved partner logo references them. The application's own emblem is an original, generic mark (a badge with rising contours from an origin point) and represents no organisation.

## Language

The interface is in English and Arabic. The Arabic is a meaning-based adaptation and is provisional until the programme team reviews it. The organisation acronyms IAAI and ATF stay in Latin script. The English uses British spelling, for example "Dubai Civil Defence" and "organisation".
