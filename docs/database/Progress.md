# Research checkpoint

Replace this short file after each saved batch; do not append history here. Always read current branch HEAD before applying changes. Counts below are a checkpoint, not a substitute for current recomputation.

## State — 2026-12-14 SGT

Batch 21 reviewed nine component/phase works; three points applied. Baseline HEAD: 6edb6394145c625875b9d29974f1986ee223ad5a. [Evidence](history/2026-12-14-batch-21.md) / [review](OneMap-scope-review-21.csv).

- Active buildings: 806; register rows: 827; coordinate pairs: 200 (+3).
- Source inventory: 145; source items: 1523 (unchanged).
- Field counts (active denominator 806): architects 790; year_researched 805; year_numeric 635; building_type 806; location 728; public_location 706; collections 798; basic_five 560; coordinates 200.
- Remaining [41 holds](OneMap-holds-21.csv): site_phase_scope 24; identity_conflict 4; unnamed_point 11; disclosure_review 2. 19 untouched scope cases; five reviewed scope cases await new evidence.

## Next action

1. Continue 19 untouched scope cases in bounded batches, starting with Apple stores, Asian Civilisations Museum wings, Crowne Plaza extension, Temasek Shophouse, South Beach and Vista. Reuse official site/phase evidence and named source points; do not adopt host points for distinct components.
2. Reconcile the duplicate 2011 WOHA work at 77 Bencoolen Street / Space Furniture showroom: inspect SourceItems mappings and collection union first, preserve existing IDs and audit history; no automatic 2024 addition.
3. Unnamed points and previously reviewed scope cases require new independent evidence; identity and disclosure holds stay blocked. Continue other targeted official inventories/missing-field queues when bounded evidence is exhausted.

Known constraints: OneMap snapshot 2026-02-15 not live, no footprint verification, HLB/URA footprint layer not obtained. No production changes.
