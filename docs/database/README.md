# Singapore Archimap — Architecture Register

## Start here

**Canonical rules:** Selection, Records, Common data decision principles, Location disclosure and access policy, and Research operating protocol in this file. Work only on `data/collection-register-v1`; do not change main, the published app or existing IDs. Later explicit user decisions override older proposals. This file is for durable rules, not batch reports.

- [Progress.md](Progress.md): short, replaceable checkpoint and next action. Read this and branch HEAD first on every handover.
- [FirstRelease.csv](FirstRelease.csv): compact, generated internal shortlist. Filter out `excluded_*` rows for current work. Never deploy this CSV.
- [Architecture.csv](Architecture.csv): source of record for edits, evidence and historical rows. Regenerate the shortlist after edits using [Workflow.md](Workflow.md).
- [Collections.csv](Collections.csv): collection scope and research progress.
- [SourceInventory.csv](SourceInventory.csv): source-level processing queue (historical summaries distinguished from newly captured lists).
- [SourceItems.csv](SourceItems.csv): enumerated source entries, match and detail status. Not a public building list.
- [history/](history/README.md): evidence and past decisions. Open only the relevant section when an issue recurs.
- [Workflow.md](Workflow.md): bounded data access, commands, and AI/code division.

## Selection

First release (2026-12-27). Include realised, extant architecture in Singapore through either route, subject to the shared checks below.

- Works recognised by the President's Design Award (PDA), SIA Architectural Design Awards (SIA) or Architectural Heritage Awards (AHA).
- Works designed by Pritzker laureates' practices with documented architectural design credits.

Exclude individual private dwellings, including individual residential interiors, even when awarded. Collective housing remains eligible. Classify converted former homes by current use. Do not research private addresses.

Keep the broader register as research history. Architect B, National Monuments, AEP and everyday-space lists do not independently qualify a site. Retain works that also qualify through an active route. Revisit Docomomo Singapore after a working version is ready and check permissions before inclusion. No discretionary additions.


Shared checks: realised and extant architectural works, substantive architectural design scope, identifiable location, site/phase reconciliation, and appropriate disclosure. No subjective merit score or quota. Uncertain eligibility, minor incidental work or uncertain survival/scope remains in research review rather than automatically published. Awards and practice affiliation alone do not certify current public access. Preserve existing candidate data and IDs until reviewed; do not automatically remove or publish candidates. Confirm scope before declaring coverage complete.

## Records

Public-facing essentials: name, architects, completion year, category, location. Collections explain why a record is included. Perspectives provide independent editorial views (Inclusive, Nature, Hospitality, Culture, Climate, Mobility; provisional vocabulary).

Keep sources and URLs in the internal research record. Do not expose research links by default at launch. Preserve attribution and links required by any applicable licence, including map and coordinate credits. Verify reuse and linking terms before adding optional links. Use independently verified facts, original descriptions and images. Do not republish award lists, official copy, photos or logos.

A verified award may be stated in plain text with its year and category where known. Distinguish the awarded work or phase from the entire building and the award year from completion. A practice connection to a Pritzker laureate is not an award for the building. Do not infer a public award claim from a provisional tag. Keep all existing IDs and research fields.

Launch with free access and no ads. Optional support without benefits is deferred. Recheck terms before introducing support.

## Common data decision principles (current)

Purpose: consistent, useful architectural discovery, not exhaustive scholarly cataloguing. Resolve ordinary source discrepancies using reusable defaults rather than repeated bespoke investigations.

- Architect credit: prefer architect's official project credit, then award/public authority credit only. Use named architectural design practices from these sources; no exhaustive joint-designer, consultant or construction-history research. Preserve historical practice names where appropriate.
- Year: prefer explicit completion year, then construction completion/handover, then opening/occupation, then project year explicitly associated with a realized work. Within the same tier prefer the architect's project record; explicit Completed YYYY outranks an ambiguous Year label. For renovation use the year of the selected intervention. Ordinary 1–2 year differences do not warrant additional research: prefer the architect's official completion information for the same phase and retain the source. Do not investigate detailed design/construction history solely to resolve minor differences. Do not treat award year or design-start year as completion without evidence. If equally authoritative sources conflict materially and no reasonable choice exists, use unknown.
- Year field convention: numeric year = available (including reasonable proxy); em dash (—) = investigated, unavailable; empty = pending. Public display for both missing states is —. An investigated-unavailable value is provisionally input-complete for workflow, not a verified fact. Other descriptive fields may likewise use — after bounded accepted-source research; do not equate unknown eligibility, identity, realization, disclosure or coordinates with publication readiness. Unknown year alone is not a publication blocker. Do not invent a year. Once suitable practice-level sources have been checked and do not provide a usable year, move on rather than repeatedly searching. Revisit only when new evidence becomes available.
- Maintain separate metrics for numerical year coverage, investigated-unavailable years and pending years; unknown is resolved for workflow but not factual coverage. Location disclosure, building identity and safe publication checks remain independent and are not relaxed by this rule.
- When a recurring ambiguity appears, add one short general rule here only if existing rules do not cover it. Avoid per-building policy proliferation.

Implementation: update preview to accept investigated-unavailable year as null, not a fabricated number. Existing numeric records retained unless evidence warrants change. Historical dashboards count nonempty year fields and must be regenerated with the new distinction once dash values are introduced.

## Location disclosure and access policy (current)

Separate architecture selection from location disclosure and access permission. Inclusion, a map marker, an award or a public-facing building type never implies permission to enter or visit.

- exact: publish building-level location for suitable publicly identified facilities and developments after disclosure review; this is not an access classification.
- approximate: publish only a suitably broad street, neighbourhood or district for non-private-house sensitive or uncertain cases. Do not expose house numbers, precise coordinates, or navigation links to the property. Use an area representation, not a misleading precise pin. Increase area size if the street alone identifies the residence.
- withheld: retain architectural information internally without a map location when even an approximate location would create undue privacy or safety risk, or the location cannot be substantiated. **Individual private houses, including eligible award-winning houses, default to non-public in all app surfaces** (unlisted, withheld, no public location, no pin). Do not publish a house merely because it received an award or has appeared in a publication. Reconsider publication only after an explicit request/permission from the relevant rights-holder/owner and a separate disclosure review; do not assume a request authorizes precise location or navigation. Do not expose private-house records through public search, lists, sharing, exports or raw public JSON.

Do not independently certify visitability. Where useful, show an official visitor-information link and explicitly attributed access information, otherwise leave access unspecified. Respect posted signs, property boundaries and current operator rules. Residential estates and public housing are not automatically open to all visitors; distinguish public spaces from residential/private areas. Do not seek unpublished home addresses. Exact private-house coordinates are not required for completeness; approximate and withheld records should have a separate disclosure-aware readiness check. Suppression must apply to public JSON, exports, search, sharing, external navigation and map markers, not only visual presentation. Review existing data before public integration. This is a project editorial policy, not a legal determination. Implementation and row-level classification remain pending; no production edits made in this increment.

### Building-type defaults (internal editorial classification)

Use building type internally to determine the expected public-facing character and location disclosure default, without asserting actual permission to visit. Public/cultural facilities, stations, shops and hotels: exact by default, subject to review. Offices, collective housing (including HDB and condominiums), schools, healthcare and religious facilities: review the publicly identified building or complex location; do not imply access to private areas. Individual private houses are out of scope. Keep historical records internal. Unknown or sensitive types: review, withhold if needed. Distinguish individual houses from collective housing internally; a generic residential type alone is insufficient. These are defaults with exceptions, not access certifications. Do not add a public visitability badge by default. For permitted non-private-house approximate map locations, represent the street/area, not an individual dwelling; use a stable area geometry or area-level anchor with clearly approximate rendering. Do not include exact house coordinates in public data or infer them for research. If a project name itself contains a private house number, redact it in public presentation where necessary. Row-level classification and implementation remain pending.

## Research operating protocol — start here on every handover

Read HEAD, this README and Progress.md, not the entire history or full CSVs as model text. Inspect relevant source/record subsets and reuse successful methods; update durable rules only when existing rules do not cover a recurring ambiguity. The user has designated large retrieved data and growing documentation as the operational cause to mitigate; internal ChatGPT limit logs are not available to prove the root cause. Use code-first processing and checkpoints independent of chat length.

| Recurring problem | Reuse the established response |
|---|---|
| Building-by-building searching duplicates work | Enumerate an official source once, save all visible items and URLs, normalize names/aliases and compare with the entire register; review mismatches and missing fields in batches. DP 83 and RSP 100 are examples. Reuse checked entries and already retrieved facts. |
| Dynamic, partial, blocked or paginated portfolio | Use accessible official filters, paginated archives, category navigation or official project sidebars (RSP, ARC), indexed official pages, institutional award profiles or archives (CSYA). Do not confuse visible count with total oeuvre. Do not retry the same blocked route without a new access method. |
| Uncertain credit, date, location or realization | First practice official work pages, then award/public institutional sources; owner/operator primary records only as necessary for completion/location, not a broad media search. Record the distinction between explicit completion, opening/TOP proxy, project-caption proxy, and conflict; no award date or generic design year as completion. Do not infer domestic location from practice nationality. |
| Same name, renamed building, mixed-use complex, renovation phase | Compare official project URL, location, design scope and phase; reuse existing record and ID where same identity (e.g. Gaia, RSP T1). Preserve distinct legitimate interventions pending site review. Never merge merely by name. |
| Overseas, unbuilt, demolished, engineering-only or ambiguous work | Apply existing Selection rules uniformly; clearly evidenced exclusions go to source disposition, uncertain cases to hold with reason. Do not change eligibility to adjust count. Retain previous records and IDs for audit. |
| Private residential location and coordinates | Private houses are excluded; no public location, house-level pin, private-address lookup, or links revealing it. Reuse licensed bulk institutional coordinates (NHB preview), match identity and distinguish building point from entrance; do not invent points or bypass required attribution. |
| Too much effort for one missing field | Perform a bounded official-source follow-up. Blank = pending research; em dash = researched but unresolved year. Keep the evidence and move to the next source; reopen only on new evidence. Prioritize missing essentials in already eligible award/heritage and existing practice records alongside unprocessed official inventories. |

### Batch loop and reporting

1. Read branch HEAD and compare current data with the last saved state; never rely on a chat's stale totals. Choose the next unprocessed official source or a shared missing-field batch from Progress.md and a bounded inventory query.
2. Capture list and scope; reconcile aliases and existing records in bulk with code. A name match is not detailed verification. Preserve unresolved entries and source evidence. Fetch relevant details once, apply across records/fields. Keep raw data outside model text; return summaries and bounded decision queues.
3. Check row widths, unchanged existing IDs, duplicates and allowed status; reconcile source dispositions and counts. Update only relevant staging CSVs, Progress.md and a separate history entry with source URLs, material decisions, unresolved issues and next specific source. Do not append batch logs to README. Commit to the existing data branch; no main, production or publication-status changes. Save candidate results before lengthy judgment; if interrupted, resume from saved state. Never claim a commit was saved until HEAD is verified.
4. Recompute before/after metrics with `node docs/database/progress.mjs [previous-Architecture.csv] [current-Architecture.csv]` (no arguments reads current register). Count active candidates excluding excluded statuses; distinguish numeric year data (including legacy .0 values) from investigated year including dash, specific research location from public location, and basic five with numeric year and specific research location from publication readiness. Numeric years include recorded proxies; not all are verified completion. Coordinates count populated pairs, not independently verified entrances. Percentages use each snapshot's active denominator; delta is count difference and percentage-point difference. Source counts are separate from unique buildings.
5. User report: 01 target, 02 changes, 03 full progress with two headline counts and all nine field bars (prior amount + new increment, denominator, delta and percent), 04 saved commit, unresolved issues and next source. Keep it compact; no repetitive policy commentary. If no data changes, explicitly say so.

For the division of responsibility, execution modes and limits see [Workflow.md](Workflow.md). The same ChatGPT research workflow owns the work; no external conversational agent or repeated cross-chat prompting is required.
