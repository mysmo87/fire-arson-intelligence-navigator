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

`renders/` holds a PNG of each board at 1920 × 1080 for review without a server. `current/` holds screenshots of the application as it is today, after the six programme decisions were applied, numbered to match the boards they compare with (for example `04-d04-digital-evidence.jpg` against board 04, and the three `08` phone screens against board 08).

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
