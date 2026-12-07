# Version 2.0, RAG-Powered Industry Intelligence: Phases A to C report

Fire & Arson Intelligence Navigator. Status at 7 December 2026.

**Update, 7 December 2026:** you approved this report's recommendations and asked for immediate publication. Version 2.0 was merged into `main` through pull request 1. The merge added only `rag/` and `docs/`: the portal's code, GitHub Pages content and the Railway web service are unchanged at Version 1.2.0. The knowledge base service was then created on Railway as a separate service (section 10). Phase D continues on `v2.0-development`.

Companion documents:
- `docs/v2/ARCHITECTURE.md`: the full architecture assessment and RAG design.
- `rag/knowledge/reports/acquisition-report.md`: every registered document with its original link, licence and acquisition result.
- `rag/README.md`: how to run, index and query the service.

## 1. Executive summary

| # | Key message |
|---|---|
| 1 | **Version 1 is preserved.** `v1-stable` and `main` both point at the live Version 1.2.0 commit (`0937753`). The tags and the GitHub release are prepared, but you need to create them, because this session's GitHub access refuses tag and release writes (section 13). |
| 2 | **A retrieval service is built and tested, separate from the portal.** It lives in `rag/`, a Node.js 22 service with hybrid keyword and vector search, citations, filters, English and Arabic, and portal deep links. It also has secured admin ingestion that is not publicly accessible. It is not deployed, and it has incurred no cost. |
| 3 | **280 external documents are registered** across Collections 01 to 07. Each has verified bibliographic metadata, its official link, a recorded licence and an ingestion decision. Collection 08 indexes the Navigator's own 537 documents. |
| 4 | **86 external documents are acquired, screened and indexed as full text (22,650 passages, with page references).** 28 need a licence, and 87 are held as catalogue records (metadata and reference only). 79 are openly licensed but unavailable for automated acquisition, because their hosts refuse automated clients or sit behind publisher platforms and sign-in gates. A supervised upload route now lets a person add these. |
| 5 | **Retrieval quality is good on development sets, with one weak spot.** Recall@5 is 0.92 on 51 Navigator questions and 0.90 on 30 external-document questions; each layer searched on its own reaches 0.94 and 1.00. The weak spot is Arabic questions answered from English-only sources, at 0.67. Query translation in Phase D is the planned fix. |
| 6 | **Governance is enforced in code, not only in policy.** Licensed standards (NFPA, ASTM, ISO, the UAE Fire and Life Safety Code) cannot be marked for full text. Hosts that restrict automated access are never fetched. Every acquired document is screened for protective markings and instruction-like text, and anything flagged waits for a person. The review queue is empty today. |
| 7 | **The main gaps are regional and academic.** No UAE or Arabic-language document is held as full text yet. Most peer-reviewed research is reachable only through publisher platforms, which need licensed text-mining access or manual download. |
| 8 | **Seven decisions are needed from you** (section 14). The most important are approval to deploy the service on Railway, the licence route for NFPA 921 and 1033, and the review queue rulings. |

## 2. Version 1 preservation

| Item | Status |
|---|---|
| `v1-stable` branch | Pushed. Points at `0937753` (Version 1.2.0), identical to `main` |
| `v2.0-development` branch | Pushed. Holds all Version 2.0 work: `08791dc` (Phases A and B), `a883198` (extraction and image size), `9b9100f` (Phase C registry, acquisition and upload) and the commit carrying this report. Merged into `main` through pull request 1 |
| Tag `v1.0.0` (`f9a3f20`) and tag `v1.2.0` (`0937753`) | Created in this session's clone. Pushing them was refused by the session's GitHub proxy. Commands are in section 13 |
| GitHub release Version 1.2.0 | Prepared: notes in `docs/releases/v1.2.0.md`. Creation needs the same access as the tags |
| Production | `main` unchanged since `0937753`. The Railway health endpoint reports version 1.2.0. GitHub Pages deploys only from `main`. The Version 2.0 commits trigger no deployment |
| Portal code | No file under `public/`, `src/`, `server.js` or the root `package.json` differs from `main`. The portal's 245 tests pass |

## 3. Existing architecture assessment

Version 1 was built to be retrieval-ready, and the assessment confirms it. Detail is in `ARCHITECTURE.md` section 1.

| Area | Finding | Readiness |
|---|---|---|
| Content as data | Seven domains, 31 use cases, 12 technology pages, Pulse, Outlook, evidence register and maturity records are JavaScript data modules, not markup | Good |
| Context layer | `public/context.js` already produces 537 documents with stable identifiers, English and Arabic text, links and status | Very good: becomes Collection 08 unchanged |
| Bilingual | Every user-facing string exists in English and Arabic | Good |
| Safeguards | "AI informs. People decide." throughout; synthetic material labelled | Carried into retrieval as knowledge classes |
| Hosting | Static portal plus a dependency-free Node server | A separate backend is required for retrieval |

Gaps closed in Phases B and C:
- no retrieval service;
- a synthetic flag too broad for retrieval;
- no external corpus, registry or licence record;
- no page references;
- no deep links below view level.

## 4. Proposed RAG architecture and recommended stack

```
GitHub Pages portal (unchanged)  ── POST /v1/retrieve (Phase D: /v1/ask) ──▶  Railway: knowledge base service (rag/)
                                                                             CORS allowlist, rate limits, daily cap,
                                                                             size limits, input cleaning
   question ─▶ glossary expansion (EN↔AR) ─▶ BM25 keyword + vector search per knowledge layer
            ─▶ document-level RRF fusion ─▶ rerank: page context, authority, currency, jurisdiction,
               language, per-document cap ─▶ interleave Navigator and external layers
            ─▶ citations (publisher, edition, pages, link) + portal navigation + related use cases
            ─▶ Phase D: delimited evidence block ─▶ Claude ─▶ grounded answer with citations

Admin (token, never browsers): registry ─▶ permission check ─▶ polite fetch (robots.txt, no gates)
   or supervised upload ─▶ checksum ─▶ PDF/HTML extraction ─▶ screening (markings, injection, quality)
   ─▶ review queue or structure-aware chunking ─▶ embeddings ─▶ store (atomic build switch)
```

| Layer | Recommendation | Why | Alternative held in reserve |
|---|---|---|---|
| Runtime | Node.js 22, `node:http`, four dependencies | Same style as Version 1; reuses the portal's content modules directly | None needed |
| Embeddings | `multilingual-e5-small`, run locally (384 dimensions) | English and Arabic in one vector space; no per-call cost; no document text leaves the service | `multilingual-e5-base` locally, or a hosted embeddings API behind the same three-function interface |
| Keyword search | BM25 with the service's own tokeniser (English stemming, Arabic normalisation) plus a bilingual glossary of 94 terms | Exact terms (standard numbers, acronyms) and cross-language recall | n/a |
| Store | In-process index on a Railway volume, with the last three builds kept and an atomic switch | 23,918 passages today; retrieval measured at 60 to 90 ms; free | PostgreSQL with pgvector (implemented and tested: HNSW, SQL filters, 78% top-8 overlap). Move when the corpus passes about 50,000 passages or several replicas are needed |
| Retrieval across layers | Candidates per knowledge layer, at most three passages per document, document-level fusion, then the Navigator and external layers interleaved when both are relevant | Long external reports cannot crowd out the Navigator's curated knowledge, and answers draw on both | n/a |
| Reranking | Heuristic stage now (page context, authority, currency, jurisdiction, language) | Fast and explainable | Multilingual cross-encoder or a model rerank of the top 20 (the next quality step) |
| Answer generation (Phase D) | Claude through the official Anthropic SDK, behind a provider interface | Grounded, cited answers in the visitor's language | Another provider can be added without changes elsewhere |
| Hosting | A second Railway service from the same repository, branch `main` | The Version 1 web service is untouched | n/a |

Provider independence: embeddings, store and language model each sit behind a small interface selected by environment variable (`EMBEDDING_PROVIDER`, `RAG_STORE`, `LLM_PROVIDER`). The index records its embedding model and rebuilds itself if the model changes.

## 5. Knowledge collection inventory

| Collection | Registered | Acquired (full text) | Licence required | Metadata and reference only | Unavailable for automated acquisition | Principal sources |
|---|---|---|---|---|---|---|
| 01 Standards and guidelines | 34 | 6 | 18 | 7 | 3 | NIJ guides; UK Forensic Science Regulator; NFPA and ASTM (catalogue only) |
| 02 Fire science research | 60 | 20 | 1 | 23 | 16 | NIST fire research (NCSTAR, technical notes, FDS and CFAST); Grenfell Inquiry; Hackitt review; OPSS |
| 03 Firefighting and emergency response | 48 | 25 | 0 | 8 | 15 | USFA (NERIS, NFIRS); NIOSH fatality investigations; NIST smart firefighting; MHCLG fire statistics; Copernicus |
| 04 Digital forensics | 39 | 11 | 6 | 17 | 5 | NIST (SP 800-86, 800-101, IR 8354, 8387, CFTT); DOJ CCIPS; NIJ; Dstl; SWGDE and ISO (catalogue only) |
| 05 Arson intelligence and insurance fraud | 29 | 9 | 0 | 5 | 15 | FBI NCAVC; Europol; INTERPOL and UNICRI; HM Treasury taskforce; NIJ Forensic Intelligence Framework |
| 06 AI and emerging technologies | 42 | 15 | 2 | 6 | 19 | NIST AI RMF, Generative AI Profile, AI 100-4, IR 8312, 8280; UNICRI toolkit; Europol foresight |
| 07 UAE and regional | 28 | 0 | 1 | 21 | 6 | UAE legislation, Dubai Civil Defence, UAE FLSC 2018 (catalogue only); Gulf research |
| **01 to 07 total** | **280** | **86** | **28** | **87** | **79** | |
| 08 Existing Navigator knowledge | 537 documents | Always indexed | n/a | n/a | n/a | Use cases, technologies, Pulse, Outlook, evidence register, safeguards |

Status definitions, as requested:

| Status | Meaning |
|---|---|
| Acquired and authorised | Open licence that allows reuse, with the evidence recorded. Full text acquired, screened and indexed |
| Licence required | Copyrighted or licensed (standards, codes, paywalled articles). A catalogue record and the official link only |
| Metadata and reference only | Readable, but no reuse grant was found, or the licence needs a person's ruling (review queue). A catalogue record only |
| Unavailable | The document cannot be obtained by automated acquisition. All 79 such documents have open licences, so a person can add them (section 8.3) |

## 6. Verified documentation

How each entry was verified:
- **Publisher's own record.** Each entry was checked against the publisher's own page, or against the DOI record through Crossref or OpenAlex.
- **Recorded metadata.** Title, edition, date, authors and licence wording were taken from that record. The registry stores how and when each entry was verified.
- **Unreachable sites.** Where a site could not be reached from this session, the entry says so and stays a catalogue record.
- **No invented records.** No title, citation or link was invented. Where a record could not be confirmed, the entry was dropped. One near-duplicate pair was separated after checking (NIST TN 2074 and TN 2245 are distinct publications).
- **Validation.** Registry validation (`rag/src/registry`) checks every entry's schema, vocabulary and governance rules. All 280 entries pass; none is rejected.
- **Confirmed links.** The acquisition run also confirms the link for every acquired document. Four download links were corrected to the official files, found through the GOV.UK content API and NIST's DOI record.

The complete list of 280 documents, each with its original link, publisher, edition, licence and result, is in `rag/knowledge/reports/acquisition-report.md` (machine-readable: `.json`).

## 7. Acquired and indexed documents (86)

The 86 documents produced 22,650 passages, all with page or section references. By source type:

| Source type | Documents |
|---|---|
| US Government: NIST (35); USFA (7); NIJ (6); NIOSH (4); DOJ CCIPS (1); FBI (1) | 54 |
| UK Government: Grenfell Inquiry, MHCLG, Home Office, HM Treasury, OPSS, Forensic Science Regulator, Dstl | 15 |
| European and international: Europol (6), UNICRI and INTERPOL (7), EU JRC and Copernicus (2) | 15 |
| Open-access research: Frontiers (CC BY), arXiv | 2 |

| Coll. | Document (official link) | Publisher | Year | Pages |
|---|---|---|---|---|
| 01 | [A Guide for Explosion and Bombing Scene Investigation](https://nij.ojp.gov/library/publications/guide-explosion-and-bombing-scene-investigation) | National Institute of Justice (US Department of Justice) | 2000 | 64 |
| 01 | [A Guide for Investigating Fire and Arson](https://nij.ojp.gov/topics/articles/guide-investigating-fire-and-arson) | National Institute of Justice (US Department of Justice) | 2009 | web |
| 01 | [Fire and Arson Scene Evidence: A Guide for Public Safety Personnel](https://nij.ojp.gov/library/publications/fire-and-arson-scene-evidence-guide-public-safety-personnel) | National Institute of Justice (US Department of Justice) | 2000 | 73 |
| 01 | [Fire Dynamics Simulator User's Guide, Sixth Edition](https://www.nist.gov/publications/fire-dynamics-simulator-users-guide-sixth-edition) | National Institute of Standards and Technology | 2013 | 105 |
| 01 | [Forensic science activities: statutory code of practice - version 2](https://www.gov.uk/government/publications/forensic-science-activities-statutory-code-of-practice-version-2) | Forensic Science Regulator and Home Office | 2025 | web |
| 01 | [Incident scene examination (FSR-GUI-0006)](https://www.gov.uk/government/publications/incident-scene-examination-fsr-gui-0006) | Forensic Science Regulator | 2026 | web |
| 02 | [A Case Study of the Camp Fire – Fire Progression Timeline](https://www.nist.gov/publications/case-study-camp-fire-fire-progression-timeline) | National Institute of Standards and Technology (NIST) | 2021 | 421 |
| 02 | [CFAST – Consolidated Fire and Smoke Transport (Version 7), Volume 1: Technical Reference Guide](https://doi.org/10.6028/NIST.TN.1889v1) | National Institute of Standards and Technology (NIST) | 2015 | 54 |
| 02 | [CFAST – Consolidated Model of Fire Growth and Smoke Transport (Version 7), Volume 3: Software Development and Model Evaluation Guide](https://doi.org/10.6028/NIST.TN.1889v3) | National Institute of Standards and Technology (NIST) | 2015 | 336 |
| 02 | [Evaluation of Image Quality of Thermal Imagers Used by the Fire Service](https://doi.org/10.6028/NIST.TN.1630) | National Institute of Standards and Technology (NIST) | 2009 | 38 |
| 02 | [Final Report on the Collapse of the World Trade Center Towers (Federal Building and Fire Safety Investigation of the World Trade Center Disaster)](https://doi.org/10.6028/NIST.NCSTAR.1) | National Institute of Standards and Technology (NIST) | 2005 | 302 |
| 02 | [Final Report on the Collapse of World Trade Center Building 7 (Federal Building and Fire Safety Investigation of the World Trade Center Disaster)](https://doi.org/10.6028/NIST.NCSTAR.1a) | National Institute of Standards and Technology (NIST) | 2008 | 130 |
| 02 | [Fire Dynamics Simulator Technical Reference Guide, Volume 1: Mathematical Model](https://www.nist.gov/publications/fire-dynamics-simulator-technical-reference-guide-volume-1-mathematical-model) | National Institute of Standards and Technology (NIST) | 2013 | 173 |
| 02 | [Grenfell Tower Inquiry: Phase 1 Report](https://www.gov.uk/government/publications/publication-of-the-grenfell-tower-inquiry-phase-2-report) | Grenfell Tower Inquiry (HC 49) | 2019 | 82 |
| 02 | [Grenfell Tower Inquiry: Phase 2 Report](https://www.gov.uk/government/publications/publication-of-the-grenfell-tower-inquiry-phase-2-report) | Grenfell Tower Inquiry (HC 19) | 2024 | 232 |
| 02 | [Independent Review of Building Regulations and Fire Safety: final report](https://www.gov.uk/government/publications/independent-review-of-building-regulations-and-fire-safety-final-report) | Ministry of Housing, Communities and Local Government | 2018 | 159 |
| 02 | [Measuring Water Flow Rate for a Fire Hose Using a Wireless Sensor Network for Smart Fire Fighting](https://doi.org/10.6028/NIST.TN.2074) | National Institute of Standards and Technology (NIST) | 2019 | 34 |
| 02 | [NIST Scientific Foundation Reviews](https://doi.org/10.6028/NIST.IR.8225) | National Institute of Standards and Technology (NIST) | 2020 | 29 |
| 02 | [Occupant Behavior in a High-rise Office Building Fire](https://doi.org/10.6028/NIST.TN.1664) | National Institute of Standards and Technology (NIST) | 2010 | 28 |
| 02 | [Personal light electric vehicle (PLEV) battery safety research](https://www.gov.uk/government/publications/personal-light-electric-vehicle-plev-battery-safety-research) | Office for Product Safety and Standards (prepared by WMG, University of Warwick) | 2025 | 361 |
| 02 | [Report of the Technical Investigation of The Station Nightclub Fire](https://doi.org/10.6028/NIST.NCSTAR.2v1) | National Institute of Standards and Technology (NIST) | 2005 | 252 |
| 02 | [Strategic Opportunities to Advance Forensic Science in the United States: A Path Forward Through Research and Standards](https://www.nist.gov/publications/strategic-opportunities-advance-forensic-science-united-states-path-forward-through) | National Institute of Standards and Technology (NIST) | 2024 | 50 |
| 02 | [Technical Study of the Sofa Super Store Fire - South Carolina, June 18, 2007 (Volume 1)](https://doi.org/10.6028/NIST.SP.1118v1) | National Institute of Standards and Technology (NIST) | 2011 | 220 |
| 02 | [Thermal Exposure of Objects Near Burning Electrical Enclosures](https://www.nist.gov/publications/thermal-exposure-objects-near-burning-electrical-enclosures) | National Institute of Standards and Technology (NIST) | 2024 | 95 |
| 02 | [Thermal Exposure Sensor for Fire Fighters - Full-Scale Performance Experiments](https://doi.org/10.6028/NIST.TN.1804) | National Institute of Standards and Technology (NIST) | 2016 | 61 |
| 02 | [Understanding the Risk of Lithium-Ion Battery Fires: Multi-Source Data Analysis](https://doi.org/10.6028/NIST.TN.2365) | National Institute of Standards and Technology (NIST) | 2026 | 35 |
| 03 | [About the National Emergency Response Information System (NERIS)](https://www.usfa.fema.gov/nfirs/neris/about-neris/) | U.S. Fire Administration (FEMA) | 2026 | web |
| 03 | [Career Captain and Career Firefighter Die After Running Out of Air During a Search in a Public Library – California](https://www.cdc.gov/niosh/firefighters/programs/pdfs/face202010.pdf) | National Institute for Occupational Safety and Health (CDC) | 2022 | web |
| 03 | [Career Firefighter Dies during Warehouse Fire at Unpermitted Film Studio – Georgia](https://www.cdc.gov/niosh/firefighters/programs/pdfs/f202509.pdf) | National Institute for Occupational Safety and Health (CDC) | 2026 | web |
| 03 | [Community Risk Ratings for the FireCARES System](https://doi.org/10.6028/NIST.TN.2028) | National Institute of Standards and Technology | 2018 | web |
| 03 | [Detailed analysis of fires and response times to fires attended by fire and rescue services, England, year ending March 2026](https://www.gov.uk/government/statistics/detailed-analysis-of-fires-england-year-ending-march-2026) | Ministry of Housing, Communities and Local Government | 2026 | web |
| 03 | [Emergency Vehicle Safety Initiative](https://www.usfa.fema.gov/downloads/pdf/publications/fa_336.pdf) | U.S. Fire Administration (FEMA) | 2014 | web |
| 03 | [Fire and rescue incident statistics, year ending June 2026](https://www.gov.uk/government/statistics/fire-and-rescue-incident-statistics-year-ending-june-2026) | Ministry of Housing, Communities and Local Government | 2026 | web |
| 03 | [Fire and Rescue National Framework for England](https://www.gov.uk/government/publications/fire-and-rescue-national-framework-for-england--2) | Home Office | 2018 | 31 |
| 03 | [Fire Fighter Fatality Investigation and Prevention Program Reports](https://www.cdc.gov/niosh/firefighters/fffipp/index.html) | National Institute for Occupational Safety and Health (CDC) | 2024 | web |
| 03 | [Fire statistics definitions](https://www.gov.uk/government/publications/fire-statistics-guidance/fire-statistics-definitions) | Ministry of Housing, Communities and Local Government | 2021 | web |
| 03 | [Fire statistics incident level datasets](https://www.gov.uk/government/statistics/fire-statistics-incident-level-datasets) | Ministry of Housing, Communities and Local Government | 2021 | web |
| 03 | [Forest Fires in Europe, Middle East and North Africa 2025](https://doi.org/10.2760/3888324) | European Commission, Joint Research Centre | 2026 | 317 |
| 03 | [Lieutenant and Probationary Firefighter Die after experiencing Thermal Degradation of Self-Contained Breathing Apparatus Facepiece Lenses – Maryland](https://www.cdc.gov/niosh/firefighters/programs/pdfs/face202311.pdf) | National Institute for Occupational Safety and Health (CDC) | 2025 | web |
| 03 | [Measuring water flow rate for a fire hose using a wireless sensor network for smart fire fighting: an update using various hose conditions](https://doi.org/10.6028/NIST.TN.2245) | National Institute of Standards and Technology | 2023 | web |
| 03 | [National Emergency Response Information System (NERIS)](https://www.usfa.fema.gov/neris/) | U.S. Fire Administration (FEMA) | 2026 | web |
| 03 | [National Fire Incident Reporting System (NFIRS)](https://www.usfa.fema.gov/data-insights/nfirs/) | U.S. Fire Administration (FEMA) | 2026 | web |
| 03 | [National Fire Incident Reporting System Version 5.0 Complete Reference Guide](https://www.usfa.fema.gov/nfirs/documentation/) | U.S. Fire Administration (FEMA) | 2015 | web |
| 03 | [National Fire Incident Reporting System Version 5.0 Fire Data Analysis Guidelines and Issues](https://www.usfa.fema.gov/nfirs/documentation/) | U.S. Fire Administration (FEMA) | 2011 | web |
| 03 | [NERIS Public](https://www.usfa.fema.gov/neris/public/) | U.S. Fire Administration (FEMA) | 2026 | web |
| 03 | [Report on High-Rise Fireground Field Experiments](https://doi.org/10.6028/NIST.TN.1797) | National Institute of Standards and Technology | 2013 | web |
| 03 | [Report on Residential Fireground Field Experiments](https://doi.org/10.6028/NIST.TN.1661) | National Institute of Standards and Technology | 2010 | web |
| 03 | [Research Roadmap for Smart Fire Fighting](https://doi.org/10.6028/NIST.SP.1191) | National Institute of Standards and Technology | 2015 | web |
| 03 | [Security Guidance for First Responder Mobile and Wearable Devices](https://doi.org/10.6028/NIST.IR.8235) | National Institute of Standards and Technology | 2022 | web |
| 03 | [Smart Firefighting Workshop Summary Report: March 24-25, 2014, Arlington, Virginia](https://doi.org/10.6028/NIST.SP.1174) | National Institute of Standards and Technology | 2014 | web |
| 03 | [The Copernicus Emergency Management Service](https://emergency.copernicus.eu/about/) | European Commission, Joint Research Centre (Copernicus Emergency Management Service) | 2024 | web |
| 04 | [Digital Evidence Preservation: Considerations for Evidence Handlers](https://www.nist.gov/publications/digital-evidence-preservation-considerations-evidence-handlers) | National Institute of Standards and Technology | 2022 | 22 |
| 04 | [Digital Investigation Techniques: A NIST Scientific Foundation Review](https://www.nist.gov/publications/digital-investigation-techniques-nist-scientific-foundation-review) | National Institute of Standards and Technology | 2022 | 84 |
| 04 | [Electronic Crime Scene Investigation: A Guide for First Responders, Second Edition](https://nij.ojp.gov/library/publications/electronic-crime-scene-investigation-guide-first-responders-second-edition) | National Institute of Justice (US Department of Justice) | 2008 | 74 |
| 04 | [Forensic Examination of Digital Evidence: A Guide for Law Enforcement](https://nij.ojp.gov/library/publications/forensic-examination-digital-evidence-guide-law-enforcement) | National Institute of Justice (US Department of Justice) | 2004 | 91 |
| 04 | [Guide to Integrating Forensic Techniques into Incident Response](https://www.nist.gov/publications/guide-integrating-forensic-techniques-incident-response) | National Institute of Standards and Technology | 2006 | 121 |
| 04 | [Guidelines on Mobile Device Forensics](https://www.nist.gov/publications/guidelines-mobile-device-forensics) | National Institute of Standards and Technology | 2014 | 85 |
| 04 | [Method validation in digital forensics (FSR-G-218)](https://www.gov.uk/government/publications/method-validation-in-digital-forensics) | Forensic Science Regulator | 2016 | web |
| 04 | [Mobile Device Forensic Tool Specification, Test Assertions and Test Cases](https://www.nist.gov/document/mobile-device-forensic-tool-test-specification-v33) | National Institute of Standards and Technology, Computer Forensics Tool Testing Program | 2025 | 22 |
| 04 | [Recovery and Acquisition of Video Evidence v3.0](https://www.gov.uk/government/publications/recovery-and-acquisition-of-video-evidence) | Defence Science and Technology Laboratory (Dstl) | 2022 | web |
| 04 | [Searching and Seizing Computers and Obtaining Electronic Evidence in Criminal Investigations](https://www.justice.gov/d9/criminal-ccips/legacy/2015/01/14/ssmanual2009_002.pdf) | US Department of Justice, Criminal Division, Computer Crime and Intellectual Property Section (Office of Legal Education) | 2009 | 299 |
| 04 | [UK police requirements for CCTV systems](https://www.gov.uk/government/publications/uk-police-requirements-for-cctv-systems) | Defence Science and Technology Laboratory (Dstl) | 2022 | web |
| 05 | [AI and policing: The benefits and challenges of artificial intelligence for law enforcement](https://www.europol.europa.eu/publication-events/main-reports/ai-and-policing) | Europol (European Union Agency for Law Enforcement Cooperation) | 2024 | web |
| 05 | [ChatGPT: The impact of Large Language Models on Law Enforcement](https://www.europol.europa.eu/publications-events/publications/chatgpt-impact-of-large-language-models-law-enforcement) | Europol (European Union Agency for Law Enforcement Cooperation) | 2023 | web |
| 05 | [EU Serious and Organised Crime Threat Assessment 2025: The changing DNA of serious and organised crime](https://www.europol.europa.eu/publication-events/main-reports/changing-dna-of-serious-and-organised-crime) | Europol (European Union Agency for Law Enforcement Cooperation) | 2025 | web |
| 05 | [Insurance Fraud Taskforce final report](https://www.gov.uk/government/publications/insurance-fraud-taskforce-final-report) | HM Treasury | 2016 | 92 |
| 05 | [Internet Organised Crime Threat Assessment (IOCTA) 2026: The evolving threat landscape. How encryption, proxies and AI are expanding cybercrime](https://www.europol.europa.eu/cms/sites/default/files/documents/IOCTA-2026.pdf) | Europol (European Union Agency for Law Enforcement Cooperation) | 2026 | web |
| 05 | [Introducing the NIJ Forensic Intelligence Framework: Pillars and Guiding Principles for Successful Implementation](https://nij.ojp.gov/library/publications/introducing-nij-forensic-intelligence-framework-pillars-and-guiding-principles) | National Institute of Justice | 2024 | web |
| 05 | [Principles for Responsible AI Innovation](https://unicri.org/node/3632) | INTERPOL and UNICRI (United Nations Interregional Crime and Justice Research Institute) | 2024 | web |
| 05 | [Report of Essential Findings From a Study of Serial Arsonists](https://www.ojp.gov/ncjrs/virtual-library/abstracts/report-essential-findings-study-serial-arsonists) | Federal Bureau of Investigation, National Center for the Analysis of Violent Crime | 1994 | web |
| 05 | [Toolkit for Responsible AI Innovation in Law Enforcement](https://unicri.org/node/3632) | INTERPOL and UNICRI (United Nations Interregional Crime and Justice Research Institute) | 2024 | web |
| 06 | [Artificial Intelligence Risk Management Framework (AI RMF 1.0)](https://www.nist.gov/itl/ai-risk-management-framework) | National Institute of Standards and Technology (NIST) | 2023 | web |
| 06 | [Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile](https://doi.org/10.6028/NIST.AI.600-1) | National Institute of Standards and Technology (NIST) | 2024 | web |
| 06 | [Exploring the Potential of Large Language Models for Improving Digital Forensic Investigation Efficiency](https://arxiv.org/abs/2402.19366) | arXiv (preprint; published version in Forensic Science International: Digital Investigation) | 2024 | web |
| 06 | [Face Recognition Vendor Test (FRVT) Part 3: Demographic Effects](https://doi.org/10.6028/NIST.IR.8280) | National Institute of Standards and Technology (NIST) | 2019 | web |
| 06 | [Facing reality? Law enforcement and the challenge of deepfakes](https://www.europol.europa.eu/publications-events/publications/facing-reality-law-enforcement-and-challenge-of-deepfakes) | Europol (European Union Agency for Law Enforcement Cooperation), Innovation Lab | 2022 | web |
| 06 | [Four Principles of Explainable Artificial Intelligence](https://doi.org/10.6028/NIST.IR.8312) | National Institute of Standards and Technology (NIST) | 2021 | web |
| 06 | [Meaningful human control and variable autonomy in human-robot teams for firefighting](https://doi.org/10.3389/frobt.2024.1323980) | Frontiers Media (Frontiers in Robotics and AI) | 2024 | web |
| 06 | [NIST AI RMF Playbook](https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook) | National Institute of Standards and Technology (NIST) | 2023 | web |
| 06 | [Organizational Readiness Assessment Questionnaire](https://unicri.org/node/3952) | United Nations Interregional Crime and Justice Research Institute (UNICRI) and INTERPOL | 2024 | web |
| 06 | [Organizational Roadmap](https://unicri.org/node/3952) | United Nations Interregional Crime and Justice Research Institute (UNICRI) and INTERPOL | 2024 | web |
| 06 | [Reducing Risks Posed by Synthetic Content: An Overview of Technical Approaches to Digital Content Transparency](https://doi.org/10.6028/NIST.AI.100-4) | National Institute of Standards and Technology (NIST) | 2024 | web |
| 06 | [Responsible AI Innovation in Action Workbook](https://unicri.org/node/3952) | United Nations Interregional Crime and Justice Research Institute (UNICRI) and INTERPOL | 2024 | web |
| 06 | [Risk Assessment Questionnaire](https://unicri.org/node/3952) | United Nations Interregional Crime and Justice Research Institute (UNICRI) and INTERPOL | 2024 | web |
| 06 | [Technical Reference Book](https://unicri.org/node/3952) | United Nations Interregional Crime and Justice Research Institute (UNICRI) and INTERPOL | 2024 | web |
| 06 | [The Unmanned Future(s): The impact of robotics and unmanned systems on law enforcement](https://www.europol.europa.eu/cms/sites/default/files/documents/The-Unmanned-Future-Report.pdf) | Europol (European Union Agency for Law Enforcement Cooperation), Innovation Lab | 2025 | web |

"web" means an HTML publication, indexed by section rather than by page.

## 8. Documents needing a licence or authorisation

### 8.1 Licence required (28)

These remain catalogue records: the copilot can name them, describe their scope and link to the official source, but cannot quote them.

| Coll. | Document | Publisher | Edition |
|---|---|---|---|
| 01 | [NFPA 1033, Standard for Professional Qualifications for Fire Investigator](https://www.nfpa.org/codes-and-standards/nfpa-1033-standard-development/1033) | National Fire Protection Association | 2027 edition |
| 01 | [NFPA 1321, Standard for Fire Investigation Units](https://www.nfpa.org/codes-and-standards/nfpa-1321-standard-development/1321) | National Fire Protection Association | 2025 edition |
| 01 | [NFPA 921, Guide for Fire and Explosion Investigations](https://www.nfpa.org/codes-and-standards/nfpa-921-standard-development/921) | National Fire Protection Association | 2024 edition |
| 01 | [Standard Guide for Systematic Approach to the Extraction, Analysis, and Classification of Ignitable Liquids and Ignitable Liquid Residues in Fire Debris Samples](https://doi.org/10.1520/E3245-20E01) | ASTM International | ASTM E3245-20e1 |
| 01 | [Standard Practice for Collection and Preservation of Information and Physical Items by a Technical Investigator](https://doi.org/10.1520/E1188-23) | ASTM International | ASTM E1188-23 |
| 01 | [Standard Practice for Establishing an Examination Scheme for Explosive Residues](https://doi.org/10.1520/E3329-21E01) | ASTM International | ASTM E3329-21e1 |
| 01 | [Standard Practice for Establishing an Examination Scheme for Intact Explosives](https://doi.org/10.1520/E3253-21) | ASTM International | ASTM E3253-21 |
| 01 | [Standard Practice for Examining and Preparing Items That Are or May Become Involved in Criminal or Civil Litigation](https://doi.org/10.1520/E0860-22) | ASTM International | ASTM E860-22 |
| 01 | [Standard Practice for Preserving Ignitable Liquids and Ignitable Liquid Residue Extracts from Fire Debris Samples](https://doi.org/10.1520/E2451-21) | ASTM International | ASTM E2451-21 |
| 01 | [Standard Practice for Reporting Opinions of Scientific or Technical Experts](https://doi.org/10.1520/E0620-18) | ASTM International | ASTM E620-18 |
| 01 | [Standard Practice for Separation of Ignitable Liquid Residues from Fire Debris Samples by Dynamic Headspace Concentration onto an Adsorbent Tube](https://doi.org/10.1520/E1413-19) | ASTM International | ASTM E1413-19 |
| 01 | [Standard Practice for Separation of Ignitable Liquid Residues from Fire Debris Samples by Passive Headspace Concentration with Activated Charcoal](https://doi.org/10.1520/E1412-19) | ASTM International | ASTM E1412-19 |
| 01 | [Standard Practice for Separation of Ignitable Liquid Residues from Fire Debris Samples by Solvent Extraction](https://doi.org/10.1520/E1386-23) | ASTM International | ASTM E1386-23 |
| 01 | [Standard Practice for Separation of Ignitable Liquid Residues from Fire Debris Samples by Static Headspace Concentration onto an Adsorbent Tube](https://doi.org/10.1520/E3189-19) | ASTM International | ASTM E3189-19 |
| 01 | [Standard Practice for Static Headspace Sampling of Vapors from Fire Debris Samples](https://doi.org/10.1520/E1388-24) | ASTM International | ASTM E1388-24 |
| 01 | [Standard Terminology Relating to Examination of Fire Debris](https://doi.org/10.1520/E3197-23) | ASTM International | ASTM E3197-23 |
| 01 | [Standard Test Method for Extraction and Derivatization of Vegetable Oils and Fats from Fire Debris and Liquid Samples with Analysis by Gas Chromatography-Mass Spectrometry](https://doi.org/10.1520/E2881-25) | ASTM International | ASTM E2881-25 |
| 01 | [Standard Test Method for Identification of Ignitable Liquids in Fire Debris Analysis by Gas Chromatography-Mass Spectrometry](https://doi.org/10.1520/E1618-25) | ASTM International | ASTM E1618-25 |
| 02 | [P-Flash – A machine learning-based model for flashover prediction using recovered temperature data](https://doi.org/10.1016/j.firesaf.2021.103341) | Elsevier (Fire Safety Journal, vol. 122, art. 103341) | 2021-06 |
| 04 | [Forensic sciences - Part 2: Recognition, recording, collecting, transport and storage of items](https://www.iso.org/standard/72041.html) | ISO/TC 272 | ISO 21043-2:2018 (first edition) |
| 04 | [Information technology - Security techniques - Guidance on assuring suitability and adequacy of incident investigative method](https://www.iso.org/standard/44405.html) | ISO/IEC JTC 1/SC 27 | ISO/IEC 27041:2015 |
| 04 | [Information technology - Security techniques - Guidelines for identification, collection, acquisition and preservation of digital evidence](https://www.iso.org/standard/44381.html) | ISO/IEC JTC 1/SC 27 | ISO/IEC 27037:2012 |
| 04 | [Information technology - Security techniques - Guidelines for the analysis and interpretation of digital evidence](https://www.iso.org/standard/44406.html) | ISO/IEC JTC 1/SC 27 | ISO/IEC 27042:2015 |
| 04 | [Information technology - Security techniques - Incident investigation principles and processes](https://www.iso.org/standard/44407.html) | ISO/IEC JTC 1/SC 27 | ISO/IEC 27043:2015 |
| 04 | [Standard Practice for Receiving, Documenting, Storing, and Retrieving Evidence by a Forensic Service Provider](https://doi.org/10.1520/E1492-25) | ASTM International | ASTM E1492-25 |
| 06 | [Towards Fire Digital Twin: Deep Learning Approach to Predicting Spatiotemporal Distribution of Fire Hazard Information](https://doi.org/10.1007/s10694-026-01918-y) | Springer (Fire Technology) | 2026-05-25 |
| 06 | [Using Multimodal Large Language Models for False Alarm Reduction in Image-Based Fire Detection](https://doi.org/10.1007/s10694-026-02000-3) | Springer (Fire Technology) | 2026-09-19 |
| 07 | [UAE Fire and Life Safety Code of Practice](https://www.dcd.gov.ae/portal/en/preventive-safety/rules-regulations/uae-fire-and-life-safety-code-of-practice.jsp) | UAE Civil Defence (listed and distributed by the General Command of Dubai Civil Defence) | 2018 edition (Sep-2018) |

Priority recommendation:
- **NFPA 921 and NFPA 1033.** These are the core references for fire investigation practice. NFPA sells reader subscriptions (NFPA LiNK). Full-text use in a knowledge base needs a written licence from NFPA, not just a reader subscription.
- **UAE Fire and Life Safety Code 2018.** This is the key regional code. Dubai Civil Defence distributes it, but no reuse grant was found. A written request is the route.

### 8.2 Authorisation or licence ruling needed before ingestion (87 catalogue records)

| Group | Count | Why it is not ingested | Recommended ruling |
|---|---|---|---|
| SWGDE best practices | 13 | Redistribution allowed only if the cover page and disclaimer are kept intact | Ask SWGDE for written permission covering passage-level retrieval, or keep as catalogue records |
| UAE and Dubai legislation, u.ae content | 13 | Official, but no reuse grant found; u.ae states all rights reserved | Request permission from the issuing authorities. Meanwhile, catalogue records give jurisdiction-aware pointers |
| Presumed US Government works, not yet confirmed | 13 | Mixed authorship (for example NIST with contractors) or no statement | Confirm authorship, then ingest |
| CC BY-NC-ND articles | 12 | No derivatives: chunking and embedding may count as adaptation | Keep as catalogue records unless the author or publisher grants permission |
| NIJ-funded grant reports | 8 | Written by grantees, not by the US Government, so not automatically public domain | Rule case by case; all can be cited and linked |
| UL Research Institutes and FSRI | 7 | Reuse terms not confirmed; FSRI also restricts automated access | Request permission from FSRI |
| CC BY-NC | 5 | Non-commercial use only | Your ruling on the portal's commercial status |
| Open licence stated only by OpenAlex | 4 | CC BY or CC BY-SA according to OpenAlex, not yet confirmed on the publisher's page | Confirm on the publisher's page, then ingest |
| UNICRI publications with partial reproduction | 2 | Reproduction in part permitted with acknowledgement | Your ruling on whether passage-level retrieval counts as "in part" |
| EU legal text (the EU AI Act) | 1 | Commission Decision 2011/833/EU permits reuse | Approve: it can be ingested |
| All rights reserved or not verifiable | 9 | IAAI, National Academies, AAAS, NFPA Research Foundation, CTIF, INTERPOL and others | Keep as catalogue records |

The admin endpoint `GET /admin/review` lists the 50 entries in the licence review queue. Approving an entry means changing its registry record (ingestion "permitted", with the licence evidence). Validation then enforces the rules again.

### 8.3 Unavailable for automated acquisition (79, all openly licensed)

| Cause | Documents | What it means |
|---|---|---|
| Host refuses automated access | 41 | MDPI (38 articles), EIOPA (2) and BMJ Open (1) return refusals or bot protection. The fetcher does not retry or work around them |
| Host not reachable from the build environment | 29 | Mostly publisher platforms: Elsevier ScienceDirect (15), IEEE Xplore (7), Wiley (3), Taylor & Francis (2), SAGE (1), The Lancet (1). These publishers route automated access through licensed text-and-data-mining APIs |
| Sign-in or cookie gate | 7 | Springer (5) and Nature (2) open-access PDFs redirect to an identity provider first. The fetcher stops at the gate |
| Scanned PDF | 1 | NIJ Report 601-97 has no text layer and needs OCR |
| Landing page | 1 | The link leads to a landing page, not the document |

How to add them:
- **Manual submission.** A person downloads the file from the publisher under its open licence and submits it with `npm run submit -- --id <id> --file <path>`, or `POST /admin/upload/:id` with the admin token. The service applies the same registry permission check and screening as for fetched files. A file whose text does not match the registry title is held for review. Effort is about 2 to 3 minutes per document, so roughly 3 to 4 hours for all 79.
- **Publisher text-mining APIs.** Elsevier, Springer Nature and Wiley offer these. Each needs an API key and acceptance of the publisher's terms, so it is a decision for you, not a default.

## 9. Coverage gaps

| Gap | Evidence | Impact | Recommendation |
|---|---|---|---|
| UAE and regional (Collection 07) | 0 of 28 held as full text; 21 catalogue records, 6 unavailable, 1 licensed | UAE questions are answered from catalogue records and the Navigator's own content, with the jurisdiction stated | Request reuse grants from Dubai Civil Defence and the issuing authorities. Add the 6 open regional articles manually |
| Arabic-language sources | 6 Arabic or bilingual entries, all catalogue records (including the Arabic translation of the NIST AI RMF, made by a contractor, so its reuse rights are unconfirmed) | Arabic questions are answered from English sources through the multilingual model; answers are in Arabic | Confirm rights for the NIST Arabic translation. Look for CC BY Arabic journals |
| Peer-reviewed research | 2 of 86 full-text documents are journal articles; 77 open articles are unavailable to automation | Research evidence is thinner than government guidance | Manual submission (section 8.3) or publisher text-mining APIs |
| Core standards | NFPA 921 and 1033, ASTM E1618 and the ISO 27037 family are catalogue only | The copilot can point to them but cannot quote them | Licence route for NFPA 921 and 1033 first |
| Use cases with no full-text external source | Insurance fraud: entity resolution. AI and agentic: statement analysis | These rely on Navigator content only | Both have registered articles that are unavailable to automation; submit them manually |
| Technology with no full-text source | Retrieval-augmented generation (both registered papers are on publisher platforms) | Thin evidence for the RAG technology page | Manual submission |
| Insurance fraud bodies | NICB and the Insurance Fraud Bureau refuse automated access; EIOPA too | Few industry fraud sources | Request permission, or add documents manually where licences allow |

## 10. Required API keys and environment variables

None of these is needed by the portal. They belong to the knowledge base service only and are set as Railway service variables. They never go in the repository, GitHub Pages or frontend code. The full list with defaults is in `rag/.env.example`.

| Variable | Needed for | Secret | How to obtain or set |
|---|---|---|---|
| `RAG_ADMIN_TOKEN` | Admin endpoints (acquire, upload, reindex, review) | Yes | Generate a random value: `openssl rand -hex 32`. The admin endpoints do not exist while it is unset |
| `CORS_ORIGINS` | Which sites may call the service | No | `https://mysmo87.github.io` (add a custom domain if one is used later) |
| `RAG_DATA_DIR` | Index, acquired files, review queue | No | Mount a Railway volume (for example at `/data`) and set `RAG_DATA_DIR=/data` |
| `PORTAL_URL` | Links from results back into the portal | No | `https://mysmo87.github.io/fire-arson-intelligence-navigator` |
| `EMBEDDING_ALLOW_DOWNLOAD` | Stops model downloads at runtime | No | `false` in production (the build step bakes the model into the image) |
| `EMBEDDING_BATCH` | Memory peak during a large index build | No | Default 16; lower it (for example 8) on a small instance |
| `RAILPACK_NODE_VERSION` | The Node.js version Railway builds with | No | `22`. Without it Railway picks Node 20 from the root `package.json` |
| `RAG_STORE`, `DATABASE_URL` | Only if PostgreSQL with pgvector is chosen | `DATABASE_URL`: yes | Add Railway's PostgreSQL service, run `CREATE EXTENSION vector`, set `RAG_STORE=pgvector` and `DATABASE_URL=${{Postgres.DATABASE_URL}}` |
| `RAG_PUBLIC_KEY` | Optional light gate on public endpoints | Low | Any random string. The portal sends it as `X-Client-Key`, so it is visible in the portal's code: CORS, rate limits and the daily cap remain the real controls |
| `RATE_LIMIT_PER_MINUTE`, `RATE_LIMIT_BURST`, `DAILY_REQUEST_CAP`, `MAX_BODY_BYTES` | Abuse and cost controls | No | Defaults 30, 10, 5000 and 16384 |
| `ANTHROPIC_API_KEY` | Phase D answer generation only | Yes | Claude Console (console.anthropic.com) > API keys > Create key. Set a monthly spend limit in the Console at the same time. Not needed for Phases A to C |
| `COPILOT_ENABLED`, `LLM_PROVIDER`, `LLM_MODEL` | Phase D only | No | `false` until approved; then `true`, `anthropic` and the chosen model (section 11) |

No other API key is needed: embeddings run locally with an open model, and acquisition uses only open, unauthenticated sources. Publisher text-mining API keys (section 8.3) are optional and would be added only on your instruction.

Setting up the Railway service:
1. In the existing Railway project, add a new service from the same GitHub repository, on branch `main`. Leave its root directory empty. The existing web service is not changed.
2. In the new service's settings, enter the build and deploy values from `rag/railway.json`: custom build command `npm ci --prefix rag --omit=dev && node rag/scripts/prune-runtime.js && node rag/scripts/fetch-model.js`, custom start command `node rag/src/server.js`, health check path `/health`. Railway no longer lets a new service opt in to config-as-code, so the file path cannot be used.
3. Add a volume to the new service, mounted at `/data`.
4. Set the variables above: at least `RAILPACK_NODE_VERSION=22`, `RAG_ADMIN_TOKEN`, `RAG_DATA_DIR=/data`, `CORS_ORIGINS` and `EMBEDDING_ALLOW_DOWNLOAD=false`.
5. Deploy. On first start the service builds the Navigator index, which takes about a minute.
6. Call `POST /admin/acquire`, then `POST /admin/reindex`, with the admin token. This loads the external documents. Railway's network is not restricted the way this session's is, so some of the 29 "not reachable" documents may succeed there.
7. Check `GET /health`.

## 11. Estimated infrastructure and API costs

Prices are as published. Railway prices come from Railway's pricing pages, retrieved by search, because its documentation site could not be opened from this session. Claude prices come from Anthropic's published model pricing. Confirm both before activating anything. Nothing has been activated, and no cost has been incurred.

**Infrastructure (Railway)**

| Item | Basis | Estimate per month |
|---|---|---|
| Knowledge base service memory | About 0.7 GB measured with the full index loaded (817 documents, 23,918 passages). A full rebuild uses more for about 25 minutes, and is billed only for that time, at $10 per GB-month | $7 to $9 |
| CPU | Mostly idle. About 60 to 90 ms per retrieval, plus occasional index builds (a full build of the current corpus takes about 26 minutes of 4 vCPU), at $20 per vCPU-month, usage-based | $1 to $3 |
| Volume | 1 to 2 GB (index and acquired files), at $0.15 per GB-month | under $0.50 |
| Egress | Small JSON responses, at $0.05 per GB | under $0.50 |
| PostgreSQL with pgvector (optional) | About 0.25 to 0.5 GB of memory plus storage | $3 to $6 |
| **Total for the new service** | Without PostgreSQL / with PostgreSQL | **about $9 to $13 / $12 to $19** |

The plan fee counts towards usage (Hobby $5 including $5 of usage; Pro $20 including $20), and the existing web service shares it. Hobby volumes are capped at 5 GB, which is enough.

**Embeddings:** the local model has no per-call cost. A hosted embeddings API would add a small cost per million tokens and send document text to that provider. It is not needed.

**Answer generation (Phase D, not active):** about 6,000 input tokens per answer (instructions, about eight evidence passages and the question) and 600 to 1,000 output tokens.

| Claude model tier | Price per million tokens (input / output) | Per answer | 1,000 answers a month | 10,000 answers a month |
|---|---|---|---|---|
| Most capable | $4 / $20 | about $0.04 | about $40 | about $400 |
| Balanced | $2 / $10 | about $0.02 | about $20 | about $200 |
| Fastest, lowest cost | $0.10 / $0.50 | about $0.001 | about $1 | about $10 |

Prompt caching of the fixed instructions lowers input cost a little. A separate daily cap on answers, for example 300 a day, bounds the worst case at about $12 a day on the most capable tier, or $6 on the balanced tier. The recommendation is to evaluate the balanced and most capable tiers on the answer evaluation set, then choose on groundedness, citation precision and Arabic quality.

## 12. Implementation progress

| Phase | Scope | Status |
|---|---|---|
| A | Preserve Version 1; branches; architecture assessment; RAG design | Done. Tags and release await your action (section 13) |
| B | Knowledge model; Collection 08 ingestion; chunking; local embeddings; hybrid search; filters; reranking; citations; deep links; secured service; pgvector evaluation; Railway configuration; evaluation framework | Done |
| C | Registry of 280 verified documents; governance validation; polite acquisition (robots.txt, refusals, gates); PDF and HTML extraction with page references; screening; review queue; supervised upload; incremental index with deduplication and versioning; acquisition report | Done |
| D | Copilot user experience in the portal; `/v1/ask` answer generation with Claude; answer evaluation | Not started; needs approval (section 14) |
| E and F | Living knowledge base on Railway (scheduled acquire and reindex with review); operations | Designed; needs the Railway service |

Quality and testing:
- Portal: 245 tests pass.
- Knowledge base: 29 tests pass. They cover the registry rules, the Navigator ingestion, the store, the service and its security, acquisition screening, sign-in gate detection and supervised upload.

Retrieval evaluation (k=5, hybrid). Both are development sets, written by the same people who tuned the pipeline.

| Set | Questions | Recall@5 | MRR | nDCG@5 | English recall | Arabic recall |
|---|---|---|---|---|---|---|
| Navigator (`eval/retrieval-set.json`) | 51 | 0.922 | 0.582 | 0.532 | 0.889 | 0.958 |
| External documents (`eval/external-set.json`) | 30 | 0.900 | 0.708 | 0.627 | 0.958 | 0.667 |
| Navigator layer only (`--collections 08`) | 51 | 0.941 | 0.815 | 0.798 | 0.926 | 0.958 |
| External layer only (`--collections 01,...,07`) | 30 | 1.000 | 0.814 | 0.773 | 1.000 | 1.000 |
| Keyword-only fallback, Navigator / external | 51 / 30 | 0.902 / 0.867 | | | | |

How to read these figures:
- **Interleaving lowers MRR and nDCG on the Navigator set by design.** Results interleave the two knowledge layers, so roughly half the top slots carry external sources, and the Navigator set does not list those as relevant. Searched on its own, the Navigator layer scores 0.941 recall and 0.815 MRR, against 0.961 and 0.822 before the external documents were added.
- **The weakest point is Arabic questions about English-only documents.** Recall@5 is 0.667 (4 of 6) with the layers mixed. The right document is in the external layer's top five for all six questions, but it competes with the Navigator's Arabic text. Rewriting the question into English for the external search in Phase D, plus a cross-encoder rerank, is the planned fix.
- **Retrieval was redesigned after the external documents arrived.** Adding 22,650 external passages first lowered Navigator recall from 0.961 to 0.882, because long external reports crowded out the Navigator's 1,074 passages. Five changes followed:
  - candidates are drawn per knowledge layer;
  - each document contributes at most three passages to a candidate list;
  - fusion is at document level;
  - the layers are interleaved, with a turn for the trailing layer only when its passage is within 0.05 cosine similarity of the leading layer's best (set from the measured gap between relevant and unrelated passages);
  - a passage in the question's language is weighted 1.2.
- **These are development figures.** All of the above was tuned on these same sets, so a held-out set written by someone else should confirm them before launch.

Security controls in place:
- Secrets are held server-side only.
- Admin endpoints need a token, are absent without one and refuse browsers.
- Public endpoints have a CORS allowlist, per-client and daily limits, and size and input limits.
- Logs are privacy-safe: no IP addresses, and no question text by default.
- Retrieved text is treated as untrusted data, with delimited and neutralised evidence.
- Instruction-like passages and protective markings are screened at acquisition.
- Licensed standards and refusing hosts are blocked in validation.

Changes made in this stage:
- **Network allowlist and links.** Six open-licence hosts were added to this session's network allowlist, with your approval, and four links were corrected. Together these added 11 documents.
- **Supervised upload.** `npm run submit` and `POST /admin/upload/:id` let a person add an openly licensed document that automation cannot reach, with the same permission check and screening.
- **Retrieval redesign.** Layered candidates, per-document limits, document-level fusion and layer interleaving, as described under the evaluation above. Without them, the external corpus pushed the Navigator's own knowledge out of the top results.
- **Index build.** A full build of 817 documents took 26 minutes on 4 vCPU, with a memory peak of about 2.7 GB, and produced a 59 MB index. `EMBEDDING_BATCH` lowers the peak on a smaller instance; incremental builds embed only new or changed documents.
- **Injection screen.** The screen was narrowed after review. It had held nine government reports on ordinary phrases: a Treasury report saying claims firms "pretend to be organisations", and reports with phrases such as "act as a RIT" or "act as routers". All were released after re-screening.

## 13. Creating the Version 1 tags and release

Run these from a clone of the repository:

```bash
git fetch origin
git tag -a v1.0.0 f9a3f20 -m "Version 1.0: Fire & Arson Intelligence Navigator"
git tag -a v1.2.0 0937753 -m "Version 1.2.0: five-tab use case pages"
git push origin v1.0.0 v1.2.0
gh release create v1.2.0 --title "Version 1.2.0" --notes-file docs/releases/v1.2.0.md --verify-tag
```

The notes file is in the repository at `docs/releases/v1.2.0.md`.

## 14. Decisions needed

| # | Decision | Recommendation | Consequence of waiting |
|---|---|---|---|
| 1 | Create the Version 1 tags and release | Run section 13 | Version 1 stays preserved on `v1-stable`; only the tags are missing |
| 2 | Deploy the knowledge base service on Railway (new service, branch `main`, volume, variables) | Approve: about $9 to $13 a month for the new service. On Pro, the $20 of included usage, shared with the web service, absorbs much of it | Phase D can still be built and tested locally |
| 3 | Licence route for NFPA 921 and 1033, and a reuse request for the UAE Fire and Life Safety Code | Pursue NFPA first; send a written request to Dubai Civil Defence | They remain catalogue records with official links |
| 4 | Rulings on the catalogue records (SWGDE, UAE legislation, unconfirmed US Government works, CC BY-NC-ND, CC BY-NC, NIJ grant reports, the EU AI Act) | As in section 8.2; the portal's commercial status decides the CC BY-NC group | 87 documents remain catalogue records |
| 5 | Manual submission of the 79 open documents, and whether to register for publisher text-mining APIs | Submit manually, starting with Collections 05, 06 and 07, which are the thinnest; defer the APIs | Research coverage stays thinner than government guidance |
| 6 | Phase D answer generation: model, Anthropic API key and spend cap | Evaluate the balanced and most capable tiers; daily cap of 300 answers; Console spend limit | `/v1/ask` stays switched off (it returns "not enabled") |
| 7 | Proceed to Phase D (copilot user experience) on the `v2.0-development` branch | Approve; production is unaffected until you approve a merge | No visible change to the portal |
