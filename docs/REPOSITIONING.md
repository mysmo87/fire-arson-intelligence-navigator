# Repositioning: from training environment to industry intelligence portal

**Fire & Arson Intelligence Navigator · Version 1.0 · 7 December 2026**

> **Status:** the direction and concepts 09 to 13 were approved in principle, and phases B to I are implemented and deployed to the public site as Version 1.0. The technology and Outlook grades and the new use case content still go through subject matter expert validation (section 9); that validation is internal and is not shown to visitors.

The platform is introduced and demonstrated during an international fire investigation programme, but it is not positioned as a training application, a learning management system or a training simulator. It becomes a living industry intelligence and technology exploration portal and a long-term reference that professionals return to after the event. This document sets out the positioning, the information architecture, the content model, how Industry Pulse stays current without invented content, what changes in the existing application, and the phases with their approval gates.

## 1. Positioning

| | |
|---|---|
| Name | Fire & Arson Intelligence Navigator |
| Tagline | Explore the Industry. Discover the Technology. Envision the Future. |
| What it is | A portal on how AI, advanced analytics and emerging technologies support fire investigation, firefighting, forensic science, law enforcement and emergency response, with live industry intelligence and a forward view |
| What it is not | A training application, course, simulator, assessment or certification. It recommends no product or supplier. Professional, firefighter and investigator training remains a legitimate topic where it is part of the subject |
| Audience | Fire investigators, firefighting professionals, forensic specialists, law enforcement officers, emergency response professionals and industry decision-makers |
| Reason to return | Industry Pulse refreshes automatically, curated research, events and standards are added in dated releases, and the Outlook is reviewed against new evidence |

Principles, carried into every journey:

1. **Evidence-led.** Nothing is invented. Every news item, publication, implementation, event, standard and outlook statement shows its source, its date and how it reached the portal (automatic feed or curated and verified on a stated date).
2. **Organisations, not products.** The portal names organisations (agencies, institutes, universities, standards bodies), never commercial products or suppliers, and ranks nothing.
3. **AI informs. People decide.** Every AI or analytics output is shown as an indication for the responsible person; every decision is made by a named role.
4. **Illustrative where it must be.** The interactive showcases run on synthetic cases and simulated AI, and say so in one quiet line. Real-world claims appear only where a published source supports them.
5. **Bilingual and presentable.** English and Arabic throughout, readable on a 1920 × 1080 stage and on a phone.

## 2. Information architecture

Main navigation: **Home · Explore Use Cases · Discover Technologies · Industry Pulse · Industry Outlook.** Responsible AI is a reference page linked from the header and from every showcase. Language, presentation mode and the clock stay in the header.

| Journey | Purpose | Contents | Browse by |
|---|---|---|---|
| Home | Orient and invite return | The tagline, the four journeys, the latest Pulse items, one Outlook theme, "new this week" from dates (nothing is stored about the visitor) | |
| Explore Use Cases | How technology addresses real operational problems | The seven operational domains and their 29 use cases, each with an interactive technology showcase | Domain · investigation stage (the current lifecycle) · technology |
| Discover Technologies | Understand the technologies themselves | Twelve technologies: what each is, how it works, relevance, maturity, practical applications, considerations, linked use cases and Pulse items | Technology · maturity · domain |
| Industry Pulse | Stay informed | Latest news (automatic), research and publications, real-world implementations, events and conferences, standards and regulation, technology innovations (curated) | Category · source · technology · domain · date |
| Industry Outlook | Understand where the industry is heading | Themes assessed application by application on three horizons (established now, emerging next, experimental beyond), a cross-reference by technology, opportunities and challenges, each statement sourced | Horizon · theme · technology |

Every page links across journeys: a use case lists its technologies and recent Pulse items; a technology lists its use cases and Outlook themes; a Pulse item and an Outlook theme carry technology and domain tags that open the related pages.

### The twelve technologies

Artificial intelligence and machine learning · Generative AI · Agentic AI · Retrieval-augmented generation (RAG) · Predictive analytics · Computer vision · Digital twins · IoT and smart sensors · Robotics and drones · Geographic intelligence · Network and relationship analytics · Digital forensics.

Each technology page: what it is (plain language) · how it works (one diagram) · relevance to the industry · maturity, graded per application as established, emerging, experimental or insufficient evidence, with sources · practical operational applications · implementation considerations (data, skills, governance, legal, integration) · related use cases (opening their showcases) · related Pulse items and Outlook themes · sources.

### Use case page: eight sections

The seven domains, their cases and all 29 interactive demonstrations are preserved. The domain page moves from six tabs to eight sections:

| New section | From the current page | New content needed |
|---|---|---|
| Operational challenges | Operational Challenges | Light rewording |
| Current industry practice | | How the work is done today, from published practice and standards |
| How AI and technology can help | AI & Analytics Capabilities (the explanatory part) | Technology tags linking to Discover Technologies |
| Data and evidence sources | Data & Evidence Sources | Light rewording |
| Interactive technology showcases | The 29 demonstrations and the decision-support scenarios | Reframed as showcases: "try it" rather than exercises; the decision points stay |
| Real-world applications | | Only published, verified implementations, naming the organisation and the source; otherwise the section says none is verified yet |
| Potential operational outcomes | Operational Outcomes | Reworded as potential, not promised |
| Implementation considerations | Responsible AI & Oversight, plus the limits of each capability | Data, skills, governance, legal, integration and safeguards |

## 3. Content model

| File | Holds | Notes |
|---|---|---|
| `public/data/technologies.js` | The twelve technologies | `{ id, title, what, how, relevance, evidence: [{ application, grade, assessment, sources, useCases }], applications, considerations, useCases: [{ domain, uc }] }` |
| `public/content/<domain>.js` | Existing domain content plus `practice`, `applications`, `considerations` | `applications` items need `{ org, url, date, verifiedOn }` |
| `public/data/pulse-curated.js` | Curated Pulse items | `{ id, category, title, org, date, url, summary, tags: { technologies, domains }, verifiedOn }` |
| `pulse.json` (generated) | Automatic Pulse items | Written by the news engine: headline, publisher, date, link, category, tags; no article text |
| `public/data/outlook.js` | Outlook themes | `{ id, title, statement, limits, opportunities, challenges, watch, applications: [{ id, title, grade: 'established' | 'emerging' | 'experimental' | 'insufficient', note, sources }], sources, technologies, domains, lenses }` |
| `public/context.js` | The retrieval-ready corpus | Gains `technology`, `pulse-item` and `outlook-theme` documents with links, ready for the later AI phase. No AI is switched on |

## 4. Industry Pulse: staying current without inventing anything

**One engine, reused.** The news engine from the earlier navigator is reused and retargeted: a dependency-free reader of publishers' own RSS and Atom feeds, run on the server, never in the browser.

- **Topics:** fire investigation, firefighting and rescue, fire research, emergency management, and AI and technology in those fields.
- **Rules carried over:** an item is kept only with a valid date and a link on the publisher's own domain; duplicates are removed; recent items come first and the window widens when there are too few; when a source fails its last verified items stay; when all fail, the last good result is shown and marked as cached with its time.
- **Neutrality:** headlines that are product announcements are filtered out, as are sport, celebrity, politics and conflict.

**Two runtimes.**

| Where | How it refreshes | Endpoint |
|---|---|---|
| Self-hosted Node server | Every 30 minutes | `GET /api/pulse` and `GET /api/pulse/sources` |
| Public site on GitHub Pages | A scheduled GitHub Action every 6 hours runs the same engine, writes `pulse.json` and redeploys | `pulse.json` |

**Sources.** Only official and reputable publishers, chosen from a verified list: standards bodies, government research and agencies, professional associations, research institutes, academic publishers and established trade press. Candidates include IAAI, ATF, NFPA, NIST, USFA, the UL Fire Safety Research Institute and international bodies. A source is enabled only after its feed is confirmed to return dated items. The verified list goes to the programme team for approval before Phase D ships.

**Verification so far (6 December 2026).** 31 candidate organisations were checked. Only one official feed is confirmed current: the European Commission press corner, which needs a fire keyword filter. Most fire-sector publishers (IAAI, ATF, NFPA, NIST, USFA, UL FSRI, CTIF, IFE, IAFC, the trade press and journal publishers) could not be reached from the build environment's restricted network, so their feeds are unconfirmed, not absent. Phase D verifies them either from the scheduled GitHub Action, which has open internet access, or after those exact hosts are allowed in the build environment. Where a publisher offers no feed, its items are curated by hand.

**Seed content verified so far.** 26 curated items (European Commission, WMO, Copernicus, Europol, INTERPOL) and 11 graded Outlook themes, all opened and checked on 6 December 2026; concept boards 09 to 13 use only these. Twelve items come from INTERPOL Innovation Snapshots, which does not authenticate its contents: they are labelled as reported by INTERPOL and are replaced by the operating agency's own page where possible. No fire-sector event for 2027 is verified yet; 20 search leads (including FDIC, AAFS, the IAAI training conference and Intersec) are held back until each is checked at its source.

**Curated content.** Research, implementations, events, standards and innovations are researched and checked by hand. Each item carries its source link, its publication or event date and the date it was verified. Items are reviewed in dated content releases: past events move to an archive, and research older than two years is archived unless it remains a reference.

**Labels the visitor sees.** "Automatic · from the publisher's feed · refreshed 14:30" or "Curated · verified 6 Dec 2026". Every item links to the original source and names the publisher. Headlines from feeds appear in their original language; categories and the interface are bilingual, and curated summaries are written in both languages.

## 5. Industry Outlook: maturity by application

Maturity is assessed for each application, never for a technology or a theme as a whole, and the grade sets the horizon:

| Grade | Meaning | Horizon |
|---|---|---|
| Established | In routine operational use for this application, with published evidence | Now |
| Emerging | Pilots, trials or early deployments of this application | Next |
| Experimental | Research, concepts, policy intentions or foresight, clearly marked as such | Beyond |
| Insufficient evidence | No verified published source yet; this is a gap in the sources, not a finding about practice | |

Predictive wildfire risk and predictive structural fire risk are assessed separately: the verified predictive evidence concerns wildfires, and it is not carried over to buildings.

Themes: emerging industry trends · the future of firefighting · the evolution of fire and arson investigation · AI-powered investigative intelligence · autonomous and connected emergency response · predictive fire prevention · technology adoption and maturity · opportunities and operational challenges. The adoption map places each technology by grade and links to its page.

## 6. What changes in the existing application

| Today | Becomes |
|---|---|
| "Training environment" banner on every screen | One quiet line: "Interactive showcases use synthetic data · AI is simulated" |
| Programme partners strip (IAAI, ATF, Dubai Police, Dubai Civil Defence) | Removed. Those organisations, NFPA, NIST, USFA and UL FSRI appear as attributed sources in Industry Pulse |
| "Interactive simulation · no live AI" on each demonstration | "Interactive showcase · synthetic data · AI simulated" |
| Training case | Illustrative case (synthetic) |
| Trainee, training, exercise in interface text (about 120 uses) | Visitor-neutral wording ("try it", "you decide"); a content test keeps them out. "Laboratory" keeps its forensic meaning |
| Investigation Domains, Lifecycle, Responsible AI in the main navigation | Explore Use Cases (browse by domain or by investigation stage) and a Responsible AI reference page |
| Six tabs per domain | Eight sections (section 2) |
| Phase and review status in the header | Removed from the visitor-facing experience; the validation status stays in the data for reviewers |
| Approved visual concepts 00 to 08 | The visual language stands; the copy follows the new positioning, and five new boards (09 to 13) cover the new home, the use case page and the three new journeys |

Preserved without change in function: the seven domains, the synthetic cases, all 29 interactive demonstrations and seven scenarios, the decision locks, the sharing rules, every safeguard, the tests, the retrieval-ready architecture and both languages. RAG, language models, an assistant and external AI services stay out until their own phase.

## 7. Phases and gates

| Phase | Scope | Gate | Status |
|---|---|---|---|
| A. Positioning and architecture | This plan; concept boards 09 to 13 for the home page, the use case page, Discover Technologies, Industry Pulse and Industry Outlook | Your approval | Approved in principle |
| B. Reposition what exists | New navigation and home, the slim disclosure, the eight-section use case page using existing content, removal of training wording, Responsible AI reference page | Review in the browser | Done |
| C. Discover Technologies | Twelve technology pages, qualitative evidence grades with sources, links to use cases | Subject matter expert review of the grades | Done; grades under validation |
| D. Industry Pulse | Engine, verified source list, curated seed items, scheduled refresh on GitHub Pages | Your approval of the source list | Done; first automatic refreshes run in the Pages workflow |
| E. Industry Outlook | Themes on three horizons, a cross-reference by technology (themes, not counts), sources | Subject matter expert review | Done; grades under validation |
| F. New use case content | Current practice, verified real-world applications and implementation considerations; the drones (domain 01) and generative AI (domain 07) showcases, bringing the use cases to 31 | Subject matter expert review | Done; content under validation |
| G. Visual refinement | The approved concepts applied across all journeys, presentation mode, phone and Arabic | Your approval in the browser | Done |
| H. Polish and evidence depth | Draft and review labels removed from the visitor-facing experience; hybrid Pulse ingestion (feeds, the Crossref API, official JSON endpoints, curated) with source health; maturity per application and per use case; verified implementations as operational, pilot or research; verified upcoming events | Review in the browser | Done |
| I. Version 1.0 | No draft wording in generated content; context-based filtering in place of banned words; grades resting on secondary reports moved down; final review of every journey, layout and link | Approval of the release | Released 7 December 2026 |

Each phase ends with the full test suite, a browser sweep in English and Arabic across phone, laptop and stage sizes, and a push to the private branch and the public repository.

## 8. Decisions taken

1. The training framing is replaced by one slim disclosure, and the partner strip is removed.
2. Lifecycle becomes a way to browse use cases; Responsible AI becomes a reference page.
3. Industry Pulse combines automatic feeds (every 6 hours on the public site, every 30 minutes self-hosted) with curated, verified items.
4. Neutrality: the portal names organisations, never products or suppliers. It carries no neutrality badge or label; the rule shows in the content.
5. Industry Pulse is industry intelligence, not an incident news aggregator: innovation, research, technology adoption, standards and events, in five categories (Industry News, Emerging Use Cases, Research & Innovation, Global Technology Implementations, Events & Standards). Fire investigation, firefighting, forensic science and emergency response sources come first; law enforcement and climate sources only where directly relevant.
6. No invented adoption statistics, maturity scores or market projections anywhere. Evidence is assessed in words, and every grade cites the evidence register.
7. Generative AI and drones get their own showcases (domain 07 statement analysis, domain 01 drone reconnaissance), labelled as illustrative and kept apart from verified real-world implementations.
8. Live retrieval, language model and assistant integrations stay disabled; the context layer remains the seam for them.
9. Visitors see no draft, review or approval labels. Disclosures stay short: synthetic data, illustrative scenario, interactive simulation, human verification required.
10. Industry Pulse ingestion is hybrid and modular: each source is read through an adapter by a permitted route (the publisher's feed, an official API, an official JSON endpoint), or curated by hand where no permitted automated access exists. Nothing is scraped and no access restriction is bypassed.
11. Maturity is assessed per application and per use case, not per technology; verified implementations are labelled as operational deployments, pilot projects or research and experimental applications, and kept apart from the illustrative showcases.
12. Training is a legitimate topic (for example staff, firefighter and investigator training as an implementation consideration); the portal itself is not positioned as a training application.
13. Application-generated content never calls its output a draft: reports and summaries are generated, proposed or prepared for human review. Published source titles are cited exactly as written.
14. Content is filtered by context, not by banned words. Battery energy storage, evidence storage and digital storage are legitimate subjects; unrelated commercial branding and product marketing are kept out (`server/wording.js`).
15. A source reported only through a secondary publication counts one level lower until the operating organisation confirms it: routine use reported that way supports Emerging at most, and a pilot reported that way Experimental at most.

## 9. Open items

| # | Item | For |
|---|---|---|
| 1 | Approve the verified source list for automatic feeds | Programme team |
| 2 | Many use cases may have no published, verifiable implementation yet; the section then says so rather than filling the gap | Programme team |
| 3 | Maturity grades for the technologies and the Outlook need subject matter expert review | SMEs |
| 4 | Automatic headlines are mostly in English; Arabic covers the interface, categories and curated summaries | Programme team |
| 5 | Domain content still needs the formal forensic and operational validation already pending | SMEs |
| 6 | Fire-sector feeds and the Crossref API are read by the scheduled GitHub Action; any source that cannot be reached there shows as degraded or down in the Pulse source list and keeps its last verified items. Five 2027 events are verified on the organisers' own sites. Sixteen further leads stay unpublished until verified there, listed in `docs/MAINTENANCE.md` | Programme team |
| 7 | Current grades reflect only the evidence that could be opened and verified; many applications are graded insufficient evidence, and several (camera networks, battery and EV fires, digital forensics in fire investigation, IoT, building risk models) are likely to move once fire-sector implementations are verified | SMEs |
| 8 | UL FSRI's terms of use do not permit automated access to its site: it is never polled and its items are curated by hand. Reading its registered publications through the Crossref API by DOI prefix was tried on the runner and returned no dated works | Programme team |
| 9 | USFA's bulletin service answers automated requests with HTTP 406, so it is not polled; its blog feed is read but is rarely updated. USFA items are therefore mostly curated by hand | Programme team |
| 10 | Nineteen grades (6 use case, 7 technology and 6 Outlook grades, covering 9 applications) were moved down in Version 1.0 because they rested only on secondary reports; each can return to its earlier level once the operating organisation's own publication confirms it. The primary sources to seek are listed in `docs/MAINTENANCE.md` | Programme team |
