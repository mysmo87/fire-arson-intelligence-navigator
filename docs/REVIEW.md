# Application-level review: Phase 2

**Fire & Arson Intelligence Navigator · all seven domains integrated · 6 December 2026**

This review covers the complete application now that the seven investigation domains are developed and integrated. It is written to support two next steps: visual refinement, and final content approval domain by domain. Both come before any AI intelligence layer is introduced.

RAG, LLM integration, an AI assistant and external AI APIs are out of scope for this phase. Nothing in the application calls any of them, and the tests enforce this.

## Update: programme decisions applied (6 December 2026)

The programme team approved the functional development of all seven domains in concept. Formal forensic and operational validation remains with subject matter experts. Six decisions were applied after this review:

| # | Decision | What changed |
|---|---|---|
| 1 | Adopt "AI informs. People decide." | Applied to the training notice, the landing page, the oversight view and the shared labels ("Human decision point", "AI indication · requires human verification"). Domains name their own deciding role where one person decides. |
| 2 | Make the lifecycle interactive | Each stage links to the use cases practised in it, with who decides and a direct route to the live demonstration and back. Each gate names its decider. The mapping is proposed for SME review. |
| 3 | Lock recorded decisions in 05 and 06 | All eight demonstrations lock once recorded. Only a supervising role can reopen, with a reason, and a change record keeps every version and lists what changed. |
| 4 | Enforce sharing restrictions in 03 | Every dissemination is checked against handling codes H1 to H3. A breach is refused with compliant routes: a sanitised summary, the permitted group, or a request to the originator that is never granted automatically. Every attempt is audited. |
| 5 | Remove placeholder references in 07 | The placeholder library identifiers are gone. Published standards are cited by name and title only. Internal documents are illustrative (ILL- codes) and labelled "Illustrative reference · pending validation". |
| 6 | Keep partner branding placeholders | Kept until approved assets are provided. |

After these changes, 122 automated tests in 14 suites pass and the context layer exports 258 documents with 646 links. Each change was clicked through in a browser in English and Arabic, at phone and 1920 × 1080 sizes, with no page or console errors and no page-level overflow. A full browser sweep then opened all 29 demonstrations in both languages at phone, tablet, laptop, desktop and 1920 × 1080 sizes and made 1,920 clicks across them, with no errors and no page-level overflow. Open items 3, 4, 5, 6 and 9 are closed in section 9. The visual refinement concepts for approval are in [design/concepts](../design/concepts/README.md).

## 1. Overall assessment

| Dimension | Status | Summary |
|---|---|---|
| Seven domains and their demonstrations | Ready for content review | 7 domains, 29 interactive simulations and 7 decision-support scenarios. All work in English and Arabic. Every decision is made by a person and none is preset. |
| Visual consistency and quality | Ready for visual refinement | One design system across all domains, with consistent labels, gates and type. The remaining differences are refinements rather than defects (section 3). |
| English and Arabic, including RTL | Ready for native-speaker review | Full mirroring, Arabic typography and isolated Latin codes inside Arabic text. The Arabic is meaning-based and still needs native and terminology review. |
| Desktop, presentation screen and mobile | Passed | No page-level overflow on any view at phone, tablet, laptop, desktop or 1920 × 1080 stage sizes, in either language. Wide charts scroll inside their own frames on phones. |
| Synthetic case consistency and evidence traceability | Passed, with SME validation pending | Seven synthetic cases with unique identifiers. Every evidence source traces to the shared catalogue, and every use case traces to its case, sources and safeguards. |
| Technical tests and regression | Passed | 122 automated tests in 14 suites. A browser sweep clicked through every demonstration in both languages with no errors. |
| Modular, RAG-ready architecture | Preserved | Content, cases, sources, logic and views are separate. A context layer exports 258 structured documents with 646 links. No AI is wired in. |
| Simulation distinguished from real AI | Implemented | Every demonstration carries an "Interactive simulation · no live AI" notice. The training banner says AI is simulated, and the context metadata marks each demonstration as a simulation. |

The application is ready for the two review tracks. The open items in section 9 are refinements and decisions for the programme team. None of them blocks review.

## 2. Domains and interactive demonstrations

| Domain | Synthetic case | Demonstrations | Scenario |
|---|---|---|---|
| 01 Firefighting & Emergency Response | FI-2291, warehouse fire | Incident command, resource cover, response times, incident monitoring | 7 steps |
| 02 Fire Origin & Cause Investigation | FC-0147, apartment fire, Unit 3B | Scene documentation, evidence correlation, hypothesis matrix, reconstruction | 7 steps |
| 03 Arson & Criminal Intelligence | SR-0310, series of 12 small fires | Cross-case linkage, network, geographic and temporal patterns, intelligence integration | 7 steps |
| 04 Digital & Forensic Intelligence | DF-0412, car park vehicle fire | Phone extraction, CCTV, laboratory findings, evidence timeline | 7 steps |
| 05 Insurance & Financial Fraud | CL-7730, textile unit G-14 | Claims triage, financial motive, risk indicators, entity connections | 7 steps |
| 06 Fire Prevention & Risk Assessment | RP-2027, 44 premises | Risk map, building profiles, inspection week, historical patterns | 7 steps |
| 07 AI & Agentic Investigation | CF-0147, the case file of FC-0147 | Task plan, case file review, chain of custody, knowledge register, report generation | 7 steps |

**What every demonstration does the same way**

- Analytic output is labelled as an indication. Each choice is labelled as a decision point for the named role: the incident commander, dispatcher, analyst, examiner, claims handler, planner, inspector, evidence officer or investigator.
- Decisions change only when the trainee clicks. Nothing is chosen automatically.
- A gate closes each demonstration once every item is decided.
- Each indication shows its basis (the data it draws on) and its limits.
- Determinations, such as cause, responsibility, referral or sign-off, are left to a person. The scenario tests check that every determination passes through human steps only.

**How it was checked**

- An automated browser sweep opened all 29 demonstrations in English and Arabic.
- It clicked every control and confirmed each one responded.
- No page or console errors were recorded.
- The scenarios were played end to end.

**Domain-specific observations for content review** (confirm or adjust)

- **03:** a dissemination outside the handling code is now refused, with compliant routes and a session audit (it was flagged but not blocked when reviewed). Case similarity uses seven equally weighted features with a fixed 55% threshold. The density layer is a drawn illustration, not a computed surface.
- **04:** the CCTV scrubber moves in 3-second steps. On phones the car park plan is small and best viewed in landscape.
- **05:** a recorded referral now locks its inputs until a supervising role reopens it (when reviewed, it cleared if an indicator changed afterwards). A few network lines pass behind labels.
- **06:** approving the week now locks its controls until a supervising role reopens it (when reviewed, they stayed active). Pin labels on the risk map are small on phones.
- **07:** published standards are now cited by name and title only, and internal documents are illustrative and labelled pending validation (when reviewed, the register used placeholder library identifiers). The knowledge register uses the generic decision label rather than a role-specific one.
- **02:** this demonstration predates the shared kit. It behaves the same way, but its code is structured differently from the other six.

## 3. Visual consistency and quality

**Consistent across the application**

- Colour, type scale, cards, tabs, chips and buttons, with one shared kit for all demonstrations.
- The same content labels everywhere: synthetic data, simulation, indication, decision, illustrative.
- The same visual language for gates and decision states.
- Charts and plans share axis, legend and annotation styles.
- Each domain's styles are scoped to its own prefix, so no domain can change another (tested).

**Refinement candidates for the visual pass**

1. Information density varies. Domains 04 and 07 are the densest, and domain 01 is the most visual. A pass to balance the amount of text per card would help on the presentation screen.
2. On phones and tablets the wordmark shows only its first line ("Fire & Arson" in English, "مستكشف ذكاء الحرائق" in Arabic). Decide whether a compact form of the full name is wanted.
3. Small labels in SVG plans (map pins, network nodes) are legible on the stage but small on phones.
4. Partner logos are still placeholders until the approved marks are supplied.

## 4. English and Arabic experience

- Full right-to-left mirroring covers navigation, tabs, cards, flows and the order of controls.
- Charts and plans keep a left-to-right time axis by design. Their Arabic labels are rendered in Arabic.
- Latin codes such as case numbers, units and standards are isolated, so they do not reorder Arabic sentences.
- Arabic uses IBM Plex Sans Arabic, with adjusted size and line height.
- Every Arabic content value is tested to contain Arabic script.
- Both languages were swept on phone, desktop and stage. There were no overflows or layout errors.

**Needs native review**

- The Arabic is meaning-based rather than literal. It should be reviewed by a native-speaking subject matter expert for operational terminology across the two services: fire investigation, civil defence, police intelligence, insurance and forensic laboratory terms.
- The Arabic form of the programme name in the header is two lines: "مستكشف ذكاء الحرائق" over "وجرائم الحرق العمد". Please confirm the preferred official form.

## 5. Desktop, presentation screen and mobile

| Viewport | Size | Languages | Result |
|---|---|---|---|
| Phone | 390 × 844, also checked at 360 | English, Arabic | No page overflow; header fits |
| Tablet | 820 × 1180 | English | No overflow |
| Laptop | 1280 × 760 and 1366 × 768 | English | No overflow |
| Desktop | 1600 × 1000 | English, Arabic | No overflow |
| Presentation stage | 1920 × 1080 | English, Arabic | No overflow; presentation mode with the `F` key |

On phones, wide charts and tables scroll inside their own frames. The page itself never scrolls sideways, and the active tab is always kept in view.

## 6. Synthetic case consistency and evidence traceability

- **Unique cases.** There are seven synthetic cases, each with a unique identifier and reference (tested).
  - CF-0147 in domain 07 is deliberately the case file of FC-0147 in domain 02, and is linked to it.
  - Each case file is named after its identifier.
- **Sources.** Every evidence source a domain uses comes from the shared source catalogue of 26 source types. A use case can only name sources that exist (tested).
  - During the review, vehicle registration was added to the catalogue as its own source. Domain 03 had been borrowing another source's entry for it.
- **Traceability chain.** For each use case the content records:
  - the case it uses
  - the sources it draws on
  - the decision point and who owns it
  - the outcome it supports
  - the safeguards that cover it

  The context export turns this chain into explicit links.
- **Within-case consistency.** In each demonstration, every identifier, time, quantity and name is drawn from that domain's case file. No demonstration invents facts outside it.
- **Synthetic only.** No real case, person, address or organisational record appears. People in domains 03 and 05 are pseudonymous.

**Needs SME validation:** the case facts, timings and indicator logic in each domain, with domain 02 first, as it is conceptually approved pending this validation.

## 7. Technical tests and regression

- `npm test` runs 104 tests in 13 suites, and all pass:
  - server and security headers
  - content rules
  - the data model
  - the context layer
  - the experience shell
  - integration
  - one suite per domain
- The content rules cover:
  - no em dashes
  - no banned terms in public code or strings
  - AI never worded as determining, deciding, confirming, proving, concluding or establishing
  - Arabic script in every Arabic value
- The integration suite checks:
  - all seven domains are developed and have demonstrations
  - cases are unique and used, and their links resolve
  - every domain stylesheet is linked, scoped and has a unique prefix
  - the simulation labelling is present
  - label overrides use only allowed wording
  - there is no chat interface, model service or network call other than the application's own configuration
- The browser sweep loaded every view in both languages at five viewport sizes and clicked through all 29 demonstrations. It found no page errors, no console errors and no overflows.

**Issues found and fixed during this review**

- A page overflow on phones in domain 02's grids and in domain 06's inspection week.
- The phone header overflowed in Arabic.
- The training notice hid its most important item at 1280 px.
- A stylesheet rule from one domain was not scoped.
- Domain 07 repeated its "no AI model" note.
- Decision labels said "investigator" in domains where another role decides.
- The active tab could scroll out of view on phones.

## 8. Architecture and the line between simulation and real AI

**The modular, RAG-ready structure is preserved**

| Layer | Location | Holds |
|---|---|---|
| Programme data | `public/data/` | Domains, lifecycle, oversight, sources, references, interface text |
| Cases | `public/cases/` | One synthetic case per domain (`fain.case/1`) |
| Content | `public/content/` | One file per domain (`fain.domain/1`) |
| Logic | `public/demos/` | A shared kit with no domain content (tested), plus one demonstration and stylesheet per domain |
| Context | `public/context.js` | Turns everything above into identified documents with metadata and links, and publishes what is on screen |
| Views | `app.js`, `domain.js`, `lifecycle.js`, `oversight.js` | Presentation only |

Each demonstration reads only its own domain's content and case. The context layer exports 258 documents with 646 links. Each document has a stable identifier, a type, language variants, labels and metadata. These are the documents a future retrieval layer would index, and the current-screen context a future assistant would receive. Details are in [ARCHITECTURE.md](ARCHITECTURE.md).

**What is simulated, and how the user is told**

- Every demonstration opens with an "Interactive simulation · no live AI" notice. It says that the demonstration is scripted on synthetic data, and that no AI model, retrieval or external service runs in this phase.
- The training banner on every screen includes "AI is simulated in this phase".
- The content labels on the Responsible AI page add a "simulation" label and explain it.
- In the context export, every demonstration is labelled `simulation`, with `demoMode: 'simulation'`. A future AI layer can therefore tell scripted examples apart from evidence.

**What is real:** navigation, the language switch, presentation mode, the scenarios, arithmetic computed from the synthetic data, and the trainee's own decisions for the session. Nothing is stored or sent anywhere.

## 9. Open items register

| # | Area | Item | Recommendation | For |
|---|---|---|---|---|
| 1 | Content | All seven domains need subject matter expert validation of case facts, indicators and decision ownership | Validate domain 02 first, then the rest domain by domain | SMEs |
| 2 | Arabic | Meaning-based Arabic needs native and terminology review | One reviewer each from Dubai Police and Dubai Civil Defence | Programme team |
| 3 | Content | The training banner and landing tagline say "investigator", but in domains 01 and 06 the commander or planner decides | **Closed:** "AI informs. People decide." adopted across the application | Programme team |
| 4 | Lifecycle | The lifecycle view is still framework-level and does not link to the 29 developed use cases | **Closed:** each stage links to its use cases and their demonstrations; confirm the mapping | SMEs |
| 5 | Interaction | In domains 05 and 06, recorded decisions do not lock their inputs | **Closed:** locked once recorded, with authorised reopening and a change record | Design |
| 6 | Interaction | Domain 03 flags a dissemination outside the handling code but does not block it | **Closed:** enforced in the simulation; confirm the illustrative handling rules H1 to H3 | SMEs |
| 7 | Visual | Text density varies across domains; SVG labels are small on phones | Run a density pass for the stage, and enlarge labels or use a landscape hint on phones (proposed in concepts 04 to 08, for approval) | Design |
| 8 | Visual | Wordmark shortened on phones and tablets | Approve a compact full-name form (proposed in concept 08, for approval) | Programme team |
| 9 | Content | Placeholder library identifiers in domain 07 | **Closed:** placeholders removed; confirm the edition held of each standard and replace the illustrative internal documents | Programme team |
| 10 | Engineering | Domain 02's demonstration predates the shared kit | Port it to the kit after its content is validated, so the change can be checked against approved behaviour | Engineering |
| 11 | Brand | Partner logos are placeholders | Kept as placeholders by decision; supply approved marks and usage rules | Programme team |

## 10. Proposed sequence

1. **Content approval, domain by domain.**
   - Confirm or correct the case facts, the indications and their wording, who decides at each point, the outcome measures and the Arabic.
   - Each domain moves from `draft` to `review`, then to `approved`. The tests prevent any domain from being marked approved before sign-off.
2. **Visual refinement** on items 7 and 8 above, following the approved concepts in `design/concepts`, and any others from the review, checked again on the stage screen and on phones.
3. **AI intelligence layer, as a separate phase.** It builds on the context layer.
   - It indexes the approved documents only.
   - It keeps the simulation labels apart from evidence.
   - It keeps every output labelled as an indication with a human decision point.
