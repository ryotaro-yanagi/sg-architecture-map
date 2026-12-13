# Research checkpoint

Replace this short file after each saved batch; do not append history here. Always read current branch HEAD before applying changes. Counts below are a checkpoint, not a substitute for current recomputation.

## State — 2026-12-14 SGT

Batch 22 reviewed remaining 19 scope cases; four points applied. Baseline HEAD: 58b5b07d9c8e81aa19d0398d78781d158b5735ff. [Evidence](history/2026-12-14-batch-22.md) / [review](OneMap-scope-review-22.csv).

- Active buildings: 806; register rows: 827; coordinate pairs: 204 (+4).
- Source inventory: 145; source items: 1523 (unchanged).
- Field counts (active denominator 806): architects 790; year_researched 805; year_numeric 635; building_type 806; location 728; public_location 706; collections 798; basic_five 560; coordinates 204.
- Remaining [37 holds](OneMap-holds-22.csv): site_phase_scope 20; identity_conflict 4; unnamed_point 11; disclosure_review 2. All 20 remaining scope holds have completed a bounded review; reopen only with new evidence.

## Next action

1. Reconcile 77 Bencoolen Street / Space Furniture showroom (2011 WOHA): inspect exact SourceItems mappings, union collection memberships and reference evidence, preserve IDs and audit history; if duplicate confirmed, retain excluded row rather than delete. No automatic 2024 addition.
2. Review the two other identity conflicts and two disclosure cases with targeted official evidence; do not add coordinates to sensitive residential cases.
3. Unnamed points (11) and reviewed scope (20) require new independent point evidence. Prefer a new institutional dataset or official coordinate-bearing map over repeating the snapshot. Continue other targeted inventory/missing-field queues when bounded evidence is exhausted.

Known constraints: OneMap snapshot 2026-02-15 not live; no footprint verification, HLB/URA footprint layer not obtained. No production changes.
