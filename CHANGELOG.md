# Changelog

## Activity audit (unreleased)

### Added

- **Anonymous activity counting:** the portal counts visits and their length, pages, home cards, domains and their sections, use cases, scenarios, interactive showcases, browse modes, technologies, investigation stages, Outlook themes and filters, Pulse filters, Pulse items and other source links opened, presentation mode, language switches and, for Ask the knowledge base, the panel opened, questions asked (typed or example, never the text), their outcome, match quality and topic, and what people followed next. No cookie, identifier, name or IP address is recorded. Events are sent a few at a time (`POST /api/events`), only by the portal's own server, and the GitHub Pages preview sends nothing (`public/activity.js`).
- **Validation on the server:** each event is checked against the portal's own content lists; unknown events, unknown ids and free text are dropped. Only same-origin JSON in small batches is accepted, with a rate limit per address that is not stored. The log is an append-only file in `DATA_DIR`, capped at 50 MB (`server/activity.js`).
- **Staff activity audit page (`/audit.html`):** totals and today, two journeys counted by visit, visits by language, screen, first page, ending and hour in Dubai time, the most opened pages, sections, use cases, showcases, technologies, stages, Pulse items and Outlook themes, the outcomes of questions, and a table by day. It needs the staff key (`AUDIT_ADMIN_TOKEN`, sent as a Bearer header and kept for the browser tab only); the key is compared in constant time and guesses are rate-limited. **Download CSV** exports every event with readable names and spreadsheet-safe cells; **Reset counts** needs RESET typed. The page is removed from the GitHub Pages build.
- **Settings:** `AUDIT_ADMIN_TOKEN` (16 characters or more), `DATA_DIR` (defaults to the Railway volume when one is attached; a path with backslashes is refused) and `ACTIVITY_LOG` (on by default). `/api/config` reports `activity`.

### Changed

- The Ask panel's example questions moved to `public/data/ask-examples.js`, so the audit can name them.
- Discover Technologies reports whether a technology was chosen, so the one shown by default when the page opens is not counted as viewed.

## Ask the knowledge base: New question (unreleased)

### Added

- **New question:** a button beside "Your question" clears the question, the answer and the passages in one tap and shows the example questions again. If an answer is still being written it stops, and the service stops writing it. The "Prioritise this page" choice is kept. The button appears once there is something to clear (`public/ask-view.js`, `public/portal.css`, Arabic in `public/i18n.js`).

## Phase D stage 2: written answers (unreleased)

### Added

- **Written answers in Ask the knowledge base:** when the knowledge base service has answers switched on, a short answer appears above the passages as it is written, in the language of the question, with `[S1]`-style references that scroll to the passage they cite. It is labelled "Written by AI from the passages below. AI informs. People decide." When no answer can be written (daily limit, visitor limit, declined, unavailable), a one-line notice says why and the passages stay (`public/ask-view.js`).
- **`POST /v1/ask` on the knowledge base service:** retrieves the passages, then streams an answer written by Claude Sonnet 5.5 from those passages only, as server-sent events. Passages are wrapped as data, the model has no tools, and references are checked against the passages given (`rag/src/answer/index.js`).
- **Cost controls:** off unless `COPILOT_ENABLED=true` and `ANTHROPIC_API_KEY` are set on the service; 75 answers a day across all visitors (`ANSWER_DAILY_CAP`) and 25 per visitor (`ANSWER_PER_VISITOR_DAILY`), counted in Dubai time and kept on the data volume across restarts. The key stays on the service and never reaches the portal.

### Changed

- `/health` on the service reports `answers.enabled`. The portal asks it once when the panel opens and, when answers are off, searches passages only, as before.
- The search service skips the unused GPU download when it is installed (`rag/.npmrc`).

## Phase D stage 1: Ask the knowledge base (unreleased)

### Added

- **Ask the knowledge base:** an **Ask** button in the header and on the home page opens a side panel. A question in English or Arabic returns up to eight passages from the knowledge base service, each with its reference, knowledge class, title, publisher, date, pages and section, plus links to the Navigator page or the publisher's page, and related use cases and technologies. On a domain, use case or technology page the search favours that page. Nothing is generated and no AI provider is used (`public/ask-view.js`).
- **Deep links:** `?view=` now also takes `domain`, `tab`, `uc`, `technology`, `theme` and `stage`, so a passage's link opens the exact page.
- **Setting:** `KNOWLEDGE_BASE_URL` (off by default). The page's security policy allows that address and no other; without it the panel stays hidden. The GitHub Pages preview names the knowledge base service in its static `api/config`.

## Version 2.0 foundations (7 December 2026)

The portal is unchanged and stays at version 1.2.0. This release adds the Version 2.0 knowledge base, which runs as a separate service.

### Added

- **Knowledge base service (`rag/`):** keyword and semantic search in English and Arabic over the Navigator's own 537 documents and 86 openly licensed external documents (22,650 passages with page references), with citations, filters and portal links. Admin ingestion is protected by a token and cannot be reached from a browser. It is not deployed until its Railway service is created; see `docs/v2/REPORT-PHASES-A-C.md`, section 10.
- **Document registry:** 280 verified external documents with official links, licences and ingestion decisions, plus an acquisition report (`rag/knowledge/reports/`).
- **Documents:** `docs/v2/ARCHITECTURE.md` and `docs/v2/REPORT-PHASES-A-C.md`.

## 1.2.0 (7 December 2026)

### Changed

- **Five tabs on every use case page, in place of eight:** "Operational challenges", "Current industry practice" and "Potential operational outcomes" now sit together on one tab, "Operational overview" (نظرة تشغيلية عامة), as three parts, each under its own heading. The other tabs are unchanged: How AI and technology can help, Data and evidence sources, Interactive technology showcases and Real-world applications. A use case page opens on the overview, and a link that names an earlier tab opens it too.

### Removed

- **Implementation considerations:** the tab is removed from every use case page, with the five considerations per domain (data, skills, governance, legal and integration), the safeguards list and the six principles panel that it showed, and their strings and styles. The considerations data is removed from `industry.js` and from the context corpus. The Responsible AI & Oversight view is unchanged, and each domain's risk and safeguard records stay in its content file and the corpus, where the showcases' locking and sharing rules are checked against them. Each technology page keeps its own implementation considerations.

## 1.1.5 (7 December 2026)

### Changed

- **No notes on use case pages:** the limit line under each capability in "How AI and technology can help", the "Limitations" box under each scenario, and the closing line of "Potential operational outcomes" are removed, as is the unused scenario template note. The text stays in the content and the exported corpus. A test keeps use case pages free of these notes.

## 1.1.4 (7 December 2026)

### Changed

- **No closing note under a showcase:** the "Limits of this capability" box is removed from every interactive showcase, which now ends with the demonstration itself. The limits text stays in the content and in the exported corpus.

## 1.1.3 (7 December 2026)

### Changed

- **Each use case section stands alone:** an interactive showcase now ends with its limits, with no pointer to real-world evidence. Verified implementations and maturity appear only in Real-world applications. The short-lived pointer from 1.1.2, and the single-use-case view it opened, are removed. A test keeps every showcase free of real-world content.

## 1.1.2 (7 December 2026)

### Changed

- **Showcases and real-world evidence kept apart:** verified real-world implementations no longer appear inside an interactive showcase, where they read as part of the simulation. Each showcase now ends with its limits and a short pointer that gives the real-world maturity and the number of verified implementations. The pointer opens Real-world applications on that use case alone, with a way back to the showcase and a link to every application in the domain. A test keeps the showcase free of real-world examples.

## 1.1.1 (7 December 2026)

### Changed

- **Building risk scoring:** the parts of a risk score are now called risk factors (occupancy, height, building age, fire protection, inspection history, incidents, complaints and hazardous materials). They had been labelled "drivers", which read as vehicle drivers. The Arabic, which already said factors, now says so everywhere: one passage had used a word that reads as engines.
- The same wording applies to the predictive analytics technology page and the prevention skills note. "Driver" now appears only in its vehicle sense, as in the digital forensics case, and a test keeps it so.

## 1.1.0 (7 December 2026)

### Added

- **News bar:** the latest ten Industry Pulse headlines move slowly across the top of every screen, below the disclosure line, in English and Arabic.
  - Each headline shows its date and publisher, and opens the original in a new tab. The label opens Industry Pulse.
  - The bar pauses with its button, on hover, and while a headline has keyboard focus. With reduced motion the headlines stay still and can be scrolled by hand.
  - A screen left open re-reads the feed every 30 minutes, so the headlines stay current without reloading the page.
  - In Arabic the headlines move in the reading direction. On phones long publisher names are shortened, with the full name shown on hover.

### Changed

- If a later feed read fails, Industry Pulse keeps the last feed it read instead of reporting that automatic feeds are unavailable.

## 1.0.0 (7 December 2026)

The first full release of the Fire & Arson Intelligence Navigator: an industry intelligence and technology exploration portal for fire investigation, firefighting, forensic science, law enforcement and emergency response, in English and Arabic.

### In this release

- **Four journeys:**
  - **Explore Use Cases:** seven domains and 31 use cases, each with an interactive showcase on synthetic data.
  - **Discover Technologies:** twelve technologies, graded by application with cited evidence.
  - **Industry Pulse:** refreshed every 6 hours from publishers' feeds and the Crossref API, with curated, verified items and events.
  - **Industry Outlook:** themes on three horizons.
- **Evidence:** a register of 48 verified sources. Every real-world statement, grade and curated item cites it.
- **Maturity by application:**
  - The 31 use cases are graded 8 established, 6 emerging, 13 experimental and 4 with insufficient evidence.
  - Real examples are labelled operational, pilot or research, and kept apart from the illustrative showcases.
- **Safeguards:**
  - AI informs, people decide: every AI output is an indication for a named person to verify.
  - A short disclosure line appears on every screen.
  - The Responsible AI reference page explains the safeguards.
- **Architecture:**
  - A context layer and exported corpus ready for a later retrieval layer, with release 1.0 recorded in the corpus.
  - Live retrieval, language model, assistant and agent integrations stay disabled.

### Final refinements

- **Draft wording:**
  - Generated reports and summaries are described as generated, proposed or prepared for human review, in English and Arabic.
  - The use case formerly titled "Automated report drafting with human approval" is now "Automated report generation with human approval".
  - Published source titles are kept as written, and internal validation states stay invisible to visitors.
- **Context-based filtering:**
  - The Pulse engine and the content checks no longer drop text for a generic technical word. Battery energy storage, evidence storage and digital storage are legitimate subjects.
  - Unrelated commercial branding and product marketing are still kept out (`server/wording.js`).
  - NIST's public safety feed now passes only items on fire, forensic science, rescue or public safety. Off-topic measurement science is left out.
- **Maturity:**
  - A source reported only through a secondary publication now counts one level lower until the operating organisation confirms it.
  - Nineteen grades covering nine applications moved down: 6 use case, 7 technology and 6 Outlook grades.
  - The tests apply the rule to every grade.
- **Events:** five 2027 events verified on the organisers' own sites are published. Sixteen further leads stay unpublished until verified (`docs/MAINTENANCE.md`).
- **Layout:**
  - The synthetic data disclosure now shows on laptops and phones; an older rule had hidden it below 1400 px.
  - The Responsible AI page no longer overflows on phones, and the landing page has no empty band at the bottom on phones.
  - Content labels, such as the showcase disclosure on each use case page, wrap on phones instead of widening the page.
- **Links:** the NIST feeds page link was updated after the old address returned 404.
