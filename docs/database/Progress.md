# Research checkpoint

Replace this short file after each saved batch; do not append history here. Always read current branch HEAD before applying changes. The counts below are a checkpoint, not a substitute for current recomputation.

## State — 2026-12-14 SGT

Batch 18 applied six previously verified staging points from [batch 17](OneMap-address-review-17.md). Baseline HEAD: 87bd94eae51e03e616db4b1b4288ec025d07fb5a. [Batch 18 evidence](history/2026-12-14-batch-18.md).

- Active buildings: 806; register rows: 827; coordinate pairs: 182 (+6).
- Source inventory: 145; source items: 1523 (unchanged).
- Field counts (active denominator 806): architects 790; year_researched 805; year_numeric 635; building_type 806; location 728; public_location 706; collections 798; basic_five 560; coordinates 182.
- Remaining [59 holds](OneMap-holds-18.csv): address_named_work 16; identity_conflict 2; disclosure_review 2; official_name_alias 20; site_phase_scope 19. All remain unadopted.

## Next action

1. Review the official-name/alias group (20 rows) in bounded batches, using architect project pages and operator official address/current names where needed. Start with hospitality old/current names and operator portfolios; only revisit candidate points with new independent evidence.
2. Next, address-named works (16) using official architect pages; scope (19) requires component-level verification. Keep explicit identity conflicts and disclosure holds blocked.
3. Commit verified updates and unresolved dispositions; update this checkpoint. Continue other targeted inventory/missing-field queues when bounded evidence is exhausted.

Known constraints: OneMap snapshot 2026-02-15 is not live; no footprint verification; HLB/URA footprint data unavailable. No main, publication, or production changes.
