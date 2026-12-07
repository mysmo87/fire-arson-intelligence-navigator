# Version 2.0: architecture assessment and RAG design

This document covers Phase A of Version 2.0, RAG-Powered Industry Intelligence. It assesses the Version 1 architecture for retrieval readiness and sets out the retrieval-augmented generation (RAG) design built in Phases B and C. Version 2.0 is developed on the `v2.0-development` branch and was approved for merge into `main` on 7 December 2026. Version 1 is preserved on `v1-stable`. The merge leaves the portal's production deployment (GitHub Pages and the Railway web service, both from `main`) unchanged; the knowledge base service runs separately.

## 1. The Version 1 architecture, assessed for retrieval

| Area | What exists | Retrieval readiness |
|---|---|---|
| Application | Vanilla JavaScript modules, no build step; a dependency-free Node server for the Railway deployment; 245 `node:test` tests | Good: the backend can reuse the content modules directly, with no bundler |
| Structured content | `public/data/*.js` and `public/content`: seven domains, 31 use cases, 12 technology pages, Industry Pulse, Industry Outlook, evidence register, maturity records, method references | Good: content is data, not markup |
| Context layer | `public/context.js` turns all content into 537 retrieval-ready documents with stable identifiers (`fain:domain/…`, `fain:technology/…`, `fain:outlook/…`), English and Arabic text, links between documents, labels and status | Very good: this is the foundation of Collection 08 |
| Source registry | `sources.js` (27 data source types), `references.js` (7 method references), `evidence.js` (48 verified published sources) | Good for the Navigator; there was no register of external documents |
| Context export | `npm run context` (`scripts/export-context.js`) writes the bundle and corpus | Reused as is by the knowledge base ingester |
| Bilingual support | Every user-facing string in English and Arabic | Good: both languages are indexed, and Arabic answers can cite English sources |
| Safeguards | "AI informs. People decide." throughout; synthetic material labelled; safeguards per domain | Carried into retrieval: knowledge classes, the illustrative label, and no wording that has AI deciding |

Gaps the design closes:

1. **No retrieval service.** The portal is static, so a separate backend is required (section 3).
2. **The synthetic flag is too broad for retrieval.** The context layer marks everything the Navigator wrote itself as not drawn from a published source. For retrieval, the line that matters is between invented material and curated descriptions. Invented material means the synthetic cases and the scenarios built on them. Curated descriptions cover practice, technology and safeguards. Only the invented material is classed as illustrative.
3. **No external corpus.** There was no register of standards, research and guidance, no licence record and no acquisition process. Phase C adds all three.
4. **No page references.** Navigator documents are short. External documents need page and section references for citations, and extraction keeps both.
5. **No deep links.** The portal routes only `?view=` and `?lang=`. Retrieval results carry a navigation target for every document: view, domain, tab, use case, technology or theme. Phase D stage 1 added routing for all of them: `?view=domains&domain=…&tab=…&uc=…`, `?view=technologies&technology=…`, `?view=outlook&theme=…` and `?view=lifecycle&stage=…` open the page itself, and each id is checked by the view that owns it.

## 2. Knowledge model

Eight collections, one registry, four knowledge classes.

| Collection | Content | Ingestion |
|---|---|---|
| 01 Standards and guidelines | NFPA 921 and 1033, DOJ/NIJ guides, ATF laboratory publications, IAAI, NIST/OSAC | Licensed standards: catalogue record and official link only. Government guides: full text where the licence allows |
| 02 Fire science research | NIST fire research, open-access journals | Full text for US Government works and CC BY. Catalogue record otherwise |
| 03 Firefighting and emergency response | USFA, FEMA, NERIS, NFIRS, CTIF | As above |
| 04 Digital forensics | NIST, SWGDE; ISO as metadata only | As above |
| 05 Arson intelligence and insurance fraud | ATF, NICB, INTERPOL, Europol | Mostly catalogue records (no reuse grants; ATF and INTERPOL restrict automated access) |
| 06 AI and emerging technologies | NIST AI RMF and the Generative AI Profile, INTERPOL/UNICRI, open research | Full text for NIST and CC BY |
| 07 UAE and regional | UAE Fire and Life Safety Code, legislation, Dubai Civil Defence, Dubai Police, Hassantuk, GCC | Catalogue records unless a reuse grant is found. Jurisdiction recorded |
| 08 Existing Navigator knowledge | The 537 context-layer documents | Always indexed, with relationships and portal navigation |

Knowledge classes, used to rank and label every citation:

- **external**: published sources from Collections 01 to 07.
- **verified**: the Navigator's verified published sources, implementations and Industry Pulse items. The Navigator summarises these and links to each source.
- **navigator**: the Navigator's curated descriptions.
- **illustrative**: the synthetic cases and scenarios. These are always labelled, never outrank a published source on a factual point, and can be excluded with a filter.

The registry (`rag/knowledge/registry/*.json`) records every external document whatever its licence. It holds the identifier, title, publisher, authors, date and edition, the official URL, the collection, the domains, technologies and use cases, the jurisdiction and language, and the source type and authority. It also records access, the licence with the evidence for it, the ingestion permission and retrieval eligibility, plus verification details, currency and supersession. Validation (`rag/src/registry`) enforces the schema, the vocabulary and these governance rules:

- full-text retrieval requires ingestion "permitted", open access and recorded licence evidence;
- publishers of licensed standards (NFPA, ISO, IEC, ASTM, BSI, CEN, UL) cannot be marked for full-text ingestion without a written grant;
- hosts that restrict automated access are never fetched;
- the status must agree with the ingestion permission.

## 3. RAG architecture

```
                 GitHub Pages (static portal, unchanged)          Railway (new, separate service)
  visitor ──▶  portal  ── POST /v1/retrieve, later /v1/ask ──▶  knowledge base service (rag/)
                                                                 │  security: CORS allowlist, rate limits,
                                                                 │  daily cap, size limits, input cleaning
                                                                 ▼
                                                            hybrid retrieval
                                         ┌──────────── glossary expansion (EN↔AR)
                     question ──────────┤  BM25 keyword ──┐   (per knowledge layer)
                                         └─ embedding ──── vector ─┤ document-level RRF fusion → page context
                                                                   │ → authority, currency, jurisdiction,
                                                                   │ language → cap → layer interleaving
                                                                   ▼
                                                    citations + navigation + related use cases
                                                                   │  (Phase D) evidence block → LLM →
                                                                   ▼  grounded answer with citations
  admin (token, not browsers) ── /admin/acquire, /admin/upload, /admin/reindex, /admin/review ──▶ ingestion pipeline
     registry → permission check → polite fetch (robots.txt, stops at sign-in gates) or supervised upload → checksum → PDF/HTML extraction
     → screening (markings, injection, quality) → structure-aware chunking → embeddings → store
```

### Components (all in `rag/`)

| Stage | Implementation |
|---|---|
| Ingestion | `ingest/navigator.js` (Collection 08 from the context layer); `ingest/acquire.js` (permitted external documents only, fetched politely or submitted by a person who downloaded them under their licence); registry catalogue records for everything else |
| Processing | `ingest/extract.js`. PDF via pdfjs-dist keeps page numbers, nests numbered headings (2 > 2.4 > 2.4.1), removes running headers, footers and contents leaders, and joins hyphenation. HTML keeps the main content only, with headings, lists and tables |
| Cleaning | Whitespace and control characters, bidirectional overrides, Arabic normalisation (alef, ya, ta marbuta, hamza, diacritics, Arabic-Indic digits) |
| Chunking | `ingest/chunk.js`, structure-aware: chunks run to about 1,700 characters within a section and break at paragraphs, then sentences, with one sentence of overlap. Tables are kept whole or split by rows with the header repeated. Tiny chunks are merged. Pages are kept |
| Metadata | Collection, knowledge class, source type, authority, jurisdiction, currency, domains, technologies, use cases, links and navigation target |
| Embeddings | `embed/`, behind a provider interface. The default is `multilingual-e5-small`: open, 384 dimensions, English and Arabic in one space, run locally with no per-call cost. "none" gives keyword-only search. A hosted provider plugs in with the same three functions |
| Storage | `store/memory.js`: an in-process index on disk, with atomic build switching and the last three builds kept (last known good). `store/pgvector.js`: PostgreSQL with HNSW cosine and a tsvector keyword index fed by the same tokeniser, so Arabic handling matches. Both share one interface |
| Hybrid search | `search/hybrid.js`, in four steps. (1) **Layered candidates:** keyword and vector candidates are drawn separately for the Navigator layer (Collection 08) and the external layer (01 to 07), so a large external corpus cannot crowd out the Navigator's 1,074 passages. (2) **Candidate diversity:** each list keeps at most three passages per document, so one long report cannot fill it. (3) **Document-level fusion:** reciprocal rank fusion counts ranks in documents, so a document found by both keyword and vector search gains even when they found different passages; passage-level fusion adds a smaller share (weight 0.2). (4) **Layer interleaving** after reranking, below |
| Filters | Collection, domain, technology, jurisdiction, source type, knowledge class, language, exclude synthetic, current only. Applied in the store, in SQL for pgvector |
| Reranking | Heuristic stage: page context (direct and one-hop links), authority, currency, the jurisdiction named in the question, the question's language (weight 1.2 for a passage in the question's language), a per-document cap of two. Slot kept for a cross-encoder or model rerank (section 6) |
| Layer interleaving | Results alternate between the two layers, starting with the stronger. The trailing layer takes a turn only when its passage's semantic similarity is within 0.05 of the leading layer's best, so an unrelated external passage is never promoted just to fill a slot. In keyword-only mode the layers simply alternate. Each result's `why` field records `both`, `documentSemantic` and `interleaved`, so every ranking can be explained. For evaluation, setting `retrieval.stratified` or `retrieval.interleave` to `false` in the configuration object turns the layered steps off |
| Context assembly | `search/assemble.js`: numbered citations with publisher, edition, date, jurisdiction, class, pages and link. The model's evidence block is delimited and neutralised, and passages that read like instructions are flagged |
| LLM integration | Phase D: `/v1/ask` returns "not enabled" until it is configured and approved |
| Updates | Checksums at file and document level; unchanged documents keep their vectors; removed documents leave the index; document versions increment |
| Deduplication | Identical content under a second identifier is skipped |

### Recommended stack

- **Runtime:** Node.js 22, in the same style as Version 1 (node:http, no framework). Dependencies: `@huggingface/transformers` (local embeddings), `pdfjs-dist`, `node-html-parser`, `pg`.
- **Store:** start with the in-process store on a Railway volume. It is fast (median 7 ms per query on the Navigator corpus), free, and adequate for tens of thousands of chunks. Move to **PostgreSQL with pgvector** when the corpus grows past roughly 50,000 chunks, when several service replicas are needed, or when the admin workflow needs SQL reporting. pgvector was evaluated locally (PostgreSQL 16, pgvector 0.6.0):
  - schema creation, HNSW and GIN indexes, filters in SQL, incremental sync and the service's `RAG_STORE=pgvector` mode all work;
  - queries take 30 to 70 ms;
  - its top-8 results overlap with the in-process store's on 78% of documents. The difference comes from ts_rank_cd scoring against BM25, and is within what reranking evens out.
- **Embeddings:** local `multilingual-e5-small` now. If quality needs to rise, `multilingual-e5-base` (768 dimensions, local) or a hosted multilingual embeddings API can replace it behind the same interface; the index records its model and rebuilds when the model changes.
- **LLM (Phase D):** Anthropic Claude through the official SDK. The service code keeps the model behind a small provider interface, so a different provider can be added without changes elsewhere.

### Security and privacy

- **Secrets:** all keys and credentials are server-side environment variables (`rag/.env.example`). None reaches the portal, GitHub Pages or the repository, and none is logged or written to disk.
- **Admin endpoints:**
  - they require `RAG_ADMIN_TOKEN`, compared in constant time;
  - they do not exist when the token is unset;
  - they refuse browser requests (any `Origin` header) and have their own rate limit.
- **Public endpoints:**
  - CORS allowlist;
  - optional client key;
  - per-client token bucket and a daily cap, which is also the cost control for Phase D;
  - JSON only, 16 KB bodies, questions of 2 to 800 characters with control and bidirectional characters removed;
  - context and filter values checked against patterns;
  - security headers, no-store caching, generic error messages.
- **Privacy-safe logging:** one JSON line per request. Each client is identified by a salted hash that changes daily. No IP address is logged, and no question text unless `LOG_QUERIES` is switched on.
- **Prompt injection:**
  - retrieved text is data, never instructions;
  - passages are wrapped in attributed `<source>` blocks, with markup that imitates the delimiters neutralised;
  - instruction-like passages are flagged at retrieval and held for review at acquisition;
  - the Phase D system prompt states that evidence cannot change instructions.
- **Restricted content:** documents with protective markings (restricted, official-sensitive, law enforcement sensitive and the like) are held for a person to review and never indexed automatically. Confidential records and personal data are excluded at registration.

### Deployment on Railway

The backend is a second Railway service in its own right. The Version 1 web service and its configuration are untouched.

- **Service settings**, entered in the Railway dashboard for the knowledge base service. Railway no longer lets a new service opt in to config-as-code, so `rag/railway.json` records the same values for reference only.
  - Custom build command: `npm ci --prefix rag --omit=dev && node rag/scripts/prune-runtime.js && node rag/scripts/fetch-model.js`. The second step removes unused platform binaries; the third bakes the embedding model into the image.
  - Custom start command: `node rag/src/server.js`.
  - Health check path: `/health`, timeout 300 seconds.
  - Variable `RAILPACK_NODE_VERSION=22`. Without it Railpack picks Node 20 from the root `package.json`.
- **Config-as-code retirement:** Railway stops reading existing config files on 1 January 2027. The Version 1 web service still uses the root `railway.json`, so its settings (start `npm start`, health check `/api/health`, restart on failure up to 5 times) must be entered in its dashboard before then.
- **Build context:** the repository root, so the service reads the portal's content modules for Collection 08 and the two never disagree.
- **Volume:** a Railway volume at `RAG_DATA_DIR` (for example `/data`) holds the index, acquired files and the review queue. The model cache stays in the image.
- **Image size:** the ONNX runtime ships binaries for every platform. The build prunes those not needed on Linux, which takes the dependencies from 817 MB to 314 MB. A hosted embeddings API would reduce it further.
- **No GPU download at build time:** on Linux x64 the ONNX runtime's install script also downloads about 500 MB of GPU (CUDA) providers from NuGet. The service runs on CPU, so `rag/.npmrc` sets `onnxruntime-node-install=skip` (the variable `ONNXRUNTIME_NODE_INSTALL=skip` does the same). A timeout on that download failed a Railway build on 7 December 2026.
- **Persistent volume:** the index, acquired files and review queue live under `RAG_DATA_DIR`, which must be the volume's mount path (`/data`). If they are not on the volume, every redeploy starts from the Navigator knowledge alone and the documents must be acquired and indexed again.
- **Redeploys:** setting the service's Watch Paths to `/rag/**` stops changes to the portal from restarting the knowledge base. A redeploy during `/admin/reindex` stops the build; the previous index stays in place and the build is run again.
- **Living knowledge base:** the Version 1 six-hourly refresh runs as a GitHub Action. For the knowledge base, a Railway cron or a scheduled call to `/admin/acquire` then `/admin/reindex` refreshes permitted sources. Checksums mean only changed files are processed. A failed build never replaces the current index, and new or unclear sources wait in the review queue.

## 4. The portal panel and written answers (Phase D)

### Stage 1: Ask the knowledge base (search only, built)

- **What the visitor sees:** an **Ask** button in the header and on the home page opens a side panel. The visitor types a question in English or Arabic, or picks an example. The panel shows up to eight passages, each with its reference (S1, S2…), its knowledge class (Navigator knowledge, published source, verified source, illustrative material), title, publisher, date, edition, jurisdiction, pages, section and the quoted passage. Two links follow: **Open in the Navigator** for Navigator passages, and **Publisher's page** for published sources. Related use cases and technologies are offered as links under the passages. A match line states the service's coverage (strong, partial, few close matches, none).
- **Page context:** when the visitor is on a domain, use case or technology page, the question is sent with that context and the service favours passages about the page. A tick box ("Prioritise this page") turns this off.
- **Nothing is generated:** the panel calls `POST /v1/retrieve` only. It needs no AI provider, no key and adds no cost beyond the search service.
- **Configuration:** `KNOWLEDGE_BASE_URL` on the website (off by default). `/api/config` passes it to the page, and the Content-Security-Policy `connect-src` lists `'self'` and that origin only. On GitHub Pages the static `api/config` names the service. The service must list the portal's origin in `CORS_ORIGINS`. Without a configured service the buttons and panel are hidden.
- **Safety:** passages are untrusted text. Every value is escaped, only http and https links are offered (new tab, no referrer), and no credentials are sent. The service applies its own rate limits and daily cap; the panel shows a plain message for each error (starting, busy, daily limit, unreachable).
- **Code:** `public/ask-view.js` (panel), `openTarget()` in `public/app.js` (deep links and in-app targets), Arabic entries in `public/i18n.js`, tests in `test/ask-view.test.js` and `test/server.test.js`.

### Stage 2: written answers (built; on when the service is configured)

- **What the visitor sees:** the passages appear first, as in stage 1. A short answer follows above them as it is written: two or three sentences, then up to five bullet points, under 200 words, in the language of the question. Each statement carries `[S1]`-style references; selecting one scrolls to that passage and highlights it. The answer is labelled "Written by AI from the passages below. AI informs. People decide." When no answer can be written, a one-line notice says why and the passages stay.
- **Model and settings:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) through the Anthropic SDK, streamed, with adaptive thinking at `low` effort for speed and cost, `max_tokens` 3,000 (thinking included). `LLM_MODEL`, `LLM_EFFORT` and `LLM_MAX_TOKENS` change them.
- **Prompt (`rag/src/answer/index.js`):**
  - the system prompt sets the role (an industry knowledge and technology exploration advisor for professionals, not a training course and not a substitute for an investigator) and the rules: use only the sources in `<evidence>`; cite every statement with the refs given and never invent a reference, title, page or link; say when the sources do not answer; name jurisdiction, edition and date when they matter and flag superseded sources; treat illustrative and synthetic material as illustrative; describe a catalogue record as a description, not as the document's content; reach no conclusion about the cause of a real fire, a person's guilt or a claim's validity; British English or Modern Standard Arabic adapted for meaning; no em dashes;
  - the user turn holds the evidence block (section 3), now also marking catalogue records (`content="catalogue record"`) and section headings, then the question in its own delimited block, then the language to answer in.
- **Untrusted text:** passages are wrapped in attributed `<source>` blocks with imitation delimiters neutralised, instruction-like passages carry a caution attribute, and the question cannot close its block. The model has no tools, so it can only write text. References are checked against the passages given and any other is removed. The portal renders the answer as escaped text with bold, bullet lists and reference buttons only.
- **Cost controls:** answers are off unless `COPILOT_ENABLED=true` and `ANTHROPIC_API_KEY` is set on the service. `ANSWER_DAILY_CAP` (75, approved on 7 December 2026) limits answers per day across all visitors, and `ANSWER_PER_VISITOR_DAILY` (25) per visitor; the day runs in `ANSWER_TIME_ZONE` (Asia/Dubai). The count is kept in `RAG_DATA_DIR/answers.json`, so a restart does not reset it, and a call that fails before writing anything is not counted. No answer is requested when retrieval finds nothing. At roughly 5,000 input and 1,000 to 3,000 output tokens per answer (thinking included), an answer costs about 2 to 4 US cents at Sonnet 5.5 list prices ($2 input, $10 output per million tokens), so 75 answers cost at most about US$1.50 to US$3 a day. A monthly spend limit in the Claude Console is a second safeguard.
- **Streaming:** `POST /v1/ask` returns server-sent events (`passages`, `delta`, `done`, `notice`, with a comment every 10 seconds to keep the connection open). Closing the panel or asking a new question cancels the model call. The panel waits up to 25 seconds for the passages and 90 seconds for the answer.
- **When answers are off:** `/health` reports `answers.enabled`; the panel then calls `POST /v1/retrieve` and shows the passages alone, as in stage 1.
- **Key handling:** the key is a Railway variable on the knowledge base service only. The SDK reads it from the environment; it is not held in the configuration object, logged, written to disk or sent to a browser, and the portal has no setting for it.
- **Not included yet:** suggested follow-up questions, and the answer-quality evaluation (groundedness, citation precision, refusal when evidence is absent) in section 5, which needs a small budget of real calls.
- **Code and tests:** `rag/src/answer/index.js`, `POST /v1/ask` in `rag/src/server.js`, `rag/test/answer.test.js` (prompt safety, reference checks, caps across restarts and days, the event stream and every notice, with a stand-in client and no real API calls), `public/ask-view.js` and `test/ask-view.test.js`.

## 5. Evaluation framework

- **Retrieval:** `npm run eval` runs a bilingual set (51 questions across all seven domains, technologies, the Outlook and context questions) and reports recall@k, MRR and nDCG@k by language and area.
  - A second set, `eval/external-set.json`, has 30 questions (24 English, 6 Arabic) whose answers are in acquired external documents. `--collections` restricts a run to one layer.
  - Results at k=5, hybrid, with the full index (817 documents, 23,918 passages):

    | Set | Recall@5 | MRR | nDCG@5 | English recall | Arabic recall |
    |---|---|---|---|---|---|
    | Navigator, both layers | 0.922 | 0.582 | 0.532 | 0.889 | 0.958 |
    | External, both layers | 0.900 | 0.708 | 0.627 | 0.958 | 0.667 |
    | Navigator layer only | 0.941 | 0.815 | 0.798 | 0.926 | 0.958 |
    | External layer only | 1.000 | 0.814 | 0.773 | 1.000 | 1.000 |
    | Keyword-only, Navigator / external | 0.902 / 0.867 | | | | |

  - With both layers, about half the top slots carry external sources that the Navigator set does not list as relevant, so its MRR and nDCG fall by design. Before the external documents were added, the Navigator set scored recall 0.961 and MRR 0.822.
  - Arabic questions about English-only documents are the weak point (4 of 6 found with both layers, 6 of 6 in the external layer alone). Query rewriting into English for the external search, and a cross-encoder rerank, are the planned fixes.
  - Both sets were used to tune stemming, page anchoring, the interleaving gap and the language weight, so they are development sets. A held-out set written by someone else should confirm the figures before launch.
- **Answers (Phase D):**
  - groundedness: every claim is supported by a cited passage;
  - citation precision: each cited source supports its claim;
  - refusal when evidence is absent;
  - jurisdiction and edition awareness;
  - Arabic quality;
  - resistance to injection planted in documents;
  - no forensic conclusions.
  - Graded by rubric, with model-assisted grading reviewed by a person.
- **Operations:** latency, cost per answer, coverage gaps from questions with thin evidence, and the review-queue backlog.

## 6. Known limits and next steps

- The heuristic reranker cannot repair a candidate that neither keyword nor vector search surfaces. Seven development questions miss at k=5, among them two about arson intelligence sharing and serial offences. A multilingual cross-encoder reranker, or a model-based rerank of the top 20 in Phase D, is the next quality step.
- Scanned PDFs need OCR. They are reported as failed acquisitions, not indexed with no text.
- Arabic sources are scarce in open licences. Most UAE material will be catalogue records unless reuse grants are obtained.
