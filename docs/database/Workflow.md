# Research workflow — code first

## Responsibilities

ChatGPT owns the research process: plan each batch, interpret primary sources, resolve architectural identity/phase/credit, assess eligibility and disclosure, decide whether a coordinate is supported, and review exceptions. Code handles loading files, normalization, indexing, joins, duplicate detection, row-width/ID checks, metrics and export preview. GitHub is the durable state, not a chat history. No separate conversational agent is required. Do not assume background execution: each requested turn saves verified progress before reporting.

## Bounded data access

- Start with README, Progress.md and HEAD. Read historical evidence only for a recurring issue or a specific batch.
- Read large CSVs, JSON or external snapshots inside a local execution environment (repository checkout, Node/Python) or a connector-side program that filters before returning to the model. Never paste full CSVs, base64 blobs, giant diffs, raw API results or long logs into conversation. Do not use a connector action that emits the whole file to the model when a bounded path is available.
- Return counts and only the fields necessary for judgment, normally 20–50 rows per query. Query by exact source ID or building identity, not broad history. Large machine outputs stay in local files; keep raw third-party datasets out of GitHub unless expressly authorized and licensed. Store only relevant evidence, verified fields and unresolved dispositions in the staging branch.
- If local execution is unavailable, use bounded connector reads or connector-side computation without exposing raw results. If neither is possible, stop that bulk operation and state the blocker rather than expanding raw data into chat.
- Save candidate queues before expensive judgment; commit each meaningful validated batch and update Progress.md. Avoid refetching the same data unless HEAD/source version changes. Confirm expected HEAD and use a non-destructive commit; do not force-push over concurrent work.
- Reuse existing scripts before writing new ones. Keep any new code read-only by default; separate candidate generation from canonical application. Before a write compare before/after row widths, IDs, duplicate identities, changed fields, disclosure, allowed status and counts. Do not auto-adopt fuzzy or address-only matches.

## First release

Start with `FirstRelease.csv` for day-to-day review. This internal view keeps only the first-release tags and the fields needed for identification, display and location review. Its final excluded rows document the difference between the original shortlist and the working set. Never import it directly into the app. Provisional tags are not verified award titles or years. Existing IDs stay intact, blank IDs are unassigned. The preview still requires an existing app ID and the original disclosure checks.

```sh
node docs/database/research-query.mjs release
node docs/database/research-query.mjs release-queue --field coordinates --limit 20
```

Edit only the source register for data corrections. Regenerate and check before committing. Review the diff, especially changed status, new interiors and multi-phase sites. Never merge by street address alone.

```sh
node docs/database/first-release.mjs --write
node docs/database/first-release.mjs --check
node --test docs/database/first-release.test.mjs
```

The original summary, queue and progress commands still cover the broad research register. The staging preview now reads the compact shortlist.

## Research priority and stopping rule

- Exclude private dwellings and single-home interiors, including awarded works. Keep multi-unit projects separate from individual units. No private address research. Historical SourceItems dispositions remain an audit trail, not current eligibility; join to current Architecture.csv and check the complete source history before choosing a new source.
- Prefer unexplored eligible official lists over repeated individual gap searches. Reconcile the whole visible list in one bounded batch when feasible; count existing matches, overseas, exclusions and holds as processed entries, not new buildings. Selected lists do not prove whole-oeuvre completeness.
- Treat an enumerated source as processed within its observed scope, even if whole-oeuvre completeness is unprovable. A historic `partial` summary alone is not an unprocessed task. Separate new source discovery, basic-field gaps, mapping and exceptions; reopen holds only with genuinely new evidence.
- Reuse one primary source for all supported fields. After the practice record and, where useful, one authoritative corroborating source, record the best supported value or explicit hold/unknown and move on. Additional searches only for material identity, eligibility, contradictory credit/phase or disclosure issues, or when a genuinely new source is available. This is a default, not a rigid per-building search cap.
- A map pin is a representative place, not a survey point. For exact-eligible named public buildings/sites, adopt reliable named building/address matches if scope is consistent. A small offset within the same site or operator-selected public visitor anchor is acceptable; no independent centroid/entrance/footprint proof is required for such a representative point. For large complexes, a clearly identified public component can represent the whole design if it is genuinely part of the scope; state the anchor type. Hold wrong-building, materially conflicting, ambiguous phase or sensitive-location matches. Do not change README disclosure rules, use private property pins, or imply access.
- Track list-processing coverage separately from new additions, field completeness and coordinate counts. Report exact/review/approximate/withheld coordinate denominators separately; a 100% precise-pin target for all records is inappropriate. Do not count reviewed unresolved entries as factual field completion.

## Commands (Node 18+, from repository root)

```sh
node docs/database/research-query.mjs summary
node docs/database/research-query.mjs queue --field coordinates --limit 20 --offset 0
node docs/database/research-query.mjs queue --field completion_year --limit 20
node docs/database/research-query.mjs queue --field name --name "Example" --limit 20
node docs/database/research-query.mjs inventory --limit 20
node docs/database/research-query.mjs source --id SOURCE_ID --limit 20
node docs/database/progress.mjs
node docs/database/progress.mjs /tmp/before.csv docs/database/Architecture.csv
node docs/database/coordinate-candidates.mjs /tmp/source.geojson > /tmp/geo-candidates.json
node docs/database/onemap-address-candidates.mjs /tmp/onemap.csv /tmp/address-candidates.json
node docs/database/export-preview.mjs > /tmp/archimap-preview.json
```

The query helper returns bounded identity/status projections; it deliberately omits raw notes and sensitive locations/names. Use narrow internal reads of relevant records only when needed. The OneMap helper generates **unverified** candidates and writes a new local JSON file, not a register update. It matches normalized block/street and postal code and flags exact names; aliases and multi-component scope require separate evidence. It excludes residential, education, healthcare and industrial types in this pilot, requires exact disclosure and blank coordinate pairs. It is a reusable conservative candidate generator, not a claim to reproduce the batch 17 algorithm exactly. Check the input SHA-256 against the pinned source in [batch 17](OneMap-address-review-17.md) and retain attribution. GeoJSON and export helpers are staging only; do not deploy their output. If a filename already exists, use a new local output path rather than overwriting prior evidence.

## Documentation lifecycle

README = durable rules only; Progress.md = current replaceable checkpoint; Workflow.md = execution methods; history = immutable chronological evidence. New batches add a short dated history entry and replace Progress.md. Link batch-specific evidence files rather than duplicating them. Keep README/Progress concise; review their growth when adding durable rules. For the original chronology see [history index](history/README.md). The main branch, public map, collection rules and existing IDs remain unchanged.
