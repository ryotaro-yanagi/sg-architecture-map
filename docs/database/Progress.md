# Research checkpoint

Replace this short file after each saved batch; do not append history here. Always read current branch HEAD before applying changes. Counts below are a checkpoint, not a substitute for current recomputation.

## State — 2026-12-14 SGT

Batch 20 reviewed 16 address-named works and applied seven supported coordinates. Baseline HEAD: 72d79dbcc8c93fb4289a3362d9c3059de5d3cf62. [Evidence](history/2026-12-14-batch-20.md) / [review](OneMap-address-named-review-20.csv).

- Active buildings: 806; register rows: 827; coordinate pairs: 197 (+7).
- Source inventory: 145; source items: 1523 (unchanged).
- Field counts (active denominator 806): architects 790; year_researched 805; year_numeric 635; building_type 806; location 728; public_location 706; collections 798; basic_five 560; coordinates 197.
- Remaining [44 holds](OneMap-holds-20.csv): unnamed_point 12; site_phase_scope 28; identity_conflict 2; disclosure_review 2.

## Next action

1. Review component/phase scope (28) in bounded batches, prioritizing explicit official site maps, component identity and heritage evidence. Check possible phase overlap of 77 Bencoolen Street and Space Furniture showroom, preserving IDs pending resolution. Reuse saved source lines; do not adopt host points for distinct components.
2. Unnamed points (12) require new independent point evidence; official WOHA map redirects could not be resolved. Two identity conflicts and two disclosure cases remain blocked pending specific evidence.
3. Continue targeted official inventories/missing-field queues when bounded evidence is exhausted; update checkpoint and save validated results to existing data branch.

Known constraints: snapshot 2026-02-15 not live, no footprint verification, HLB/URA footprint layer not obtained. Connector-side range filtering works. No production changes.
