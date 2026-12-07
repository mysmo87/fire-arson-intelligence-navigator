# Knowledge base and retrieval service (Version 2.0)

The retrieval backend for the Fire & Arson Intelligence Navigator. It runs separately from the public portal. It indexes the Navigator's own knowledge (Collection 08) and the external documents in the registry (Collections 01 to 07). It also serves hybrid English and Arabic retrieval, with citations and links back into the portal. Design: [docs/v2/ARCHITECTURE.md](../docs/v2/ARCHITECTURE.md).

## Run locally

```bash
cd rag
npm ci
npm run index          # builds data/index (downloads the embedding model on first run, about 130 MB)
npm start              # http://localhost:8790/health
npm test               # unit and service tests
npm run eval           # retrieval quality on eval/retrieval-set.json
npm run eval -- --set external-set.json   # questions answered by external documents
```

Behind an HTTPS proxy, Node's fetch needs `NODE_USE_ENV_PROXY=1` (and `NODE_EXTRA_CA_CERTS` if the proxy uses its own certificate authority).

Configuration comes from environment variables only: see [.env.example](.env.example).

## Endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | public | Liveness, index size, embedding model |
| GET | `/v1/meta` | public | Documents by collection and knowledge class |
| POST | `/v1/retrieve` | public | `{ question, lang?, context?: { view, domain, useCase, technology, theme }, filters?, topK? }`, returning citations, related use cases, technologies and domains, and coverage |
| GET | `/v1/documents/:id` | public | Catalogue details of one document (no full text) |
| POST | `/v1/ask` | public | The same request as `/v1/retrieve`. Streams server-sent events: `passages` (the `/v1/retrieve` response), then `delta` (`{ t }`, the answer as it is written) and `done` (`{ answer, refs, lang, truncated }`), or `notice` (`{ code }`: `no-evidence`, `answer-cap`, `answer-limit`, `answer-declined`, `answer-unavailable`) when no answer is written. Returns 503 `copilot-not-enabled` while answers are off |
| GET | `/admin/stats` | admin | Store statistics |
| GET | `/admin/registry` | admin | Registry counts and validation rejections |
| GET | `/admin/review` | admin | Documents held for licence or content review |
| POST | `/admin/acquire` | admin | Fetch permitted documents (`{ "ids": [...] }`, `{ "dryRun": true }`) |
| POST | `/admin/review/approve` | admin | Release a held document after a person has read it (`{ "id": "..." }`) |
| POST | `/admin/upload/:id` | admin | Submit a file a person downloaded under its licence (body: the PDF, HTML or text, with its content type) |
| POST | `/admin/reindex` | admin | Update the index (`{ "full": true }` to rebuild) |

Admin requests need `Authorization: Bearer $RAG_ADMIN_TOKEN`. They are refused from browsers, and the endpoints do not exist when no token is set. For example:

```bash
curl -s -H "Authorization: Bearer $RAG_ADMIN_TOKEN" -X POST -H 'content-type: application/json' -d '{}' https://<service>/admin/reindex
```

## Adding external documents

1. Register the document in `knowledge/registry/*.json` with its verified details, licence and the evidence for that licence. `npm test` validates every entry.
2. Only entries with `ingestion: "permitted"` (open access with a licence that allows reuse) are fetched: `npm run acquire`. Everything else becomes a catalogue record: verified bibliographic details, a summary and the official link.
3. Some open documents sit on hosts that refuse automated clients or behind sign-in or cookie gates; the fetcher records the cause and does not work around it. A person can download such a file under its licence and add it: `npm run submit -- --id <id> --file <path>` (or `POST /admin/upload/:id`). The same permission check and screening apply, and a file whose text does not match the registry title is held.
4. Acquired documents with protective markings, instruction-like text or a non-matching title are held in `data/review/` until a person approves them.
5. `npm run index` embeds only new or changed documents. `npm run report` writes `knowledge/reports/acquisition-report.md`.

`data/` (index, raw files, model cache) is not committed.
