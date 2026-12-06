# Visual and experience refinement: concepts for approval

These boards set the visual direction for the next phase. The programme team approved them on 6 December 2026 for implementation; the boards themselves still carry their review-time "Proposal for approval" labels. They are design references, not part of the application. The application in `public/` is unchanged by this folder.

## The boards

| Board | Proposal |
|---|---|
| [00 Direction](00-direction.html) | Principles, colour meanings, type, motion rules, what we avoid, and what is preserved |
| [01 Landing](01-landing.html) | A cinematic, authoritative entry: the training district, the full title, one primary action |
| [02 Domain navigation](02-domains.html) | One district, seven ways to investigate it: each domain shown on its own case |
| [03 Domain page](03-domain-page.html) | Led by its case, read as a story, entered through its simulations |
| [04 Lab bench](04-lab-bench.html) | One simulation in three zones with details on demand (domain 04) |
| [05 Domain 07 with less text](05-agentic.html) | The plan as a sequence and the case file as a map |
| [06 Map and network legibility](06-legibility.html) | Label what matters, cluster the rest, focus and context, readable edges |
| [07 Presentation](07-presentation.html) | A presentation mode for 1920 × 1080 screens: one thing at a time |
| [08 Phone and Arabic](08-mobile-rtl.html) | A phone layout of its own and a right-to-left layout that mirrors the page, not the data |

`renders/` holds a PNG of each board (00 to 13) at 1920 × 1080 for review without a server. `current/` holds screenshots of the application as it is today, after the six programme decisions were applied, numbered to match the boards they compare with (for example `04-d04-digital-evidence.jpg` against board 04, and the three `08` phone screens against board 08).

## Portal repositioning: concepts 09 to 13 (proposal for approval)

These boards follow the repositioning plan in [`docs/REPOSITIONING.md`](../../docs/REPOSITIONING.md): the platform becomes a vendor-neutral industry intelligence and technology exploration portal. They keep the approved visual language of boards 00 to 08 and change the navigation, the copy and the journeys.

| Board | Proposal |
|---|---|
| [09 Home](09-home.html) | The tagline leads, four journeys follow, and the latest intelligence gives a reason to return |
| [10 Use case page](10-use-case.html) | Eight sections, scannable first, with the interactive showcase at the centre (domain 06, predictive fire risk analytics) |
| [11 Discover Technologies](11-technologies.html) | Twelve technologies: what each is, how it works, maturity per application with sources, and where to see it (computer vision) |
| [12 Industry Pulse](12-pulse.html) | Real items from official sources, each dated, attributed and labelled by how it arrived |
| [13 Industry Outlook](13-outlook.html) | Three horizons tied to evidence grades, every statement sourced and dated |

**Content on these boards is real.** Every Pulse item, Outlook statement, maturity source and standard shown comes from `seed.js`, and each was opened and checked on 6 December 2026. Two things are illustrative and say so on the board: the grade counts per technology (pending subject matter expert review) and the interface clock. Where nothing could be verified, the boards say so (for example, real-world applications of predictive inspection targeting on board 10).

**Limits of the verification.** The research environment could not reach several key publishers (IAAI, ATF, NFPA, NIST, USFA, UL FSRI), so the verified items lean towards European Commission, WMO, Copernicus, Europol and INTERPOL sources, and no fire-sector event for 2027 could yet be confirmed. Twelve items come from INTERPOL Innovation Snapshots, a newsletter that does not authenticate its contents; they are labelled "reported by INTERPOL" and will be replaced by the operating agency's own page where possible.

The shared chrome for the new navigation (`CX.chrome`) and the extra icons live in `concept.js`; components shared by the new boards live in `portal.css`.

## Opening the boards

Serve the project folder and open a board in a browser at 1920 × 1080:

```
python3 -m http.server 4330 --bind 127.0.0.1
# then open http://127.0.0.1:4330/design/concepts/00-direction.html
```

Boards 01 to 05 and 07 also open as the proposed screen alone at full size: add `?bare` to the address.

## Ground rules the boards follow

- Synthetic data only, taken from the application's own case files (`public/cases/`).
- Every proposed full screen keeps the training notice and the AI indication and human decision labels. At desktop and stage sizes the notice carries the signature "AI informs. People decide."; on a phone it condenses to one line that opens the full notice.
- No AI service, language model or assistant is shown as active. Every AI element is labelled as simulated.
- Partner marks stay as placeholders until approved assets are provided.
- Forensic and operational content remains subject to subject-matter expert validation.
