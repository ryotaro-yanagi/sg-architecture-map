# Research checkpoint

Replace this short file after each saved batch; do not append history here. Always read current branch HEAD before applying changes. The counts below are a checkpoint, not a substitute for current recomputation.

## State — 2026-12-14 SGT

Baseline data commit: [bad5dce](https://github.com/ryotaro-yanagi/sg-architecture-map/commit/bad5dcee6a56f49eebebd304123b550ba86cb07a). The workflow-only refactor does not change data.

- Active buildings: 806; register rows: 827; coordinate pairs: 176.
- Source inventory: 145; source items: 1523.
- Latest staging batch: [OneMap address review 17](OneMap-address-review-17.md) / [queue](OneMap-address-review-17.csv): 65 candidates, 6 verified-identity staging rows, 59 holds. None applied to Architecture.csv.
- Field counts (active denominator 806): architects 790; year_researched 805; year_numeric 635; building_type 806; location 728; public_location 706; collections 798; basic_five 560; coordinates 176.

## Next action

1. Apply the six verified staging coordinates from batch 17 only after confirming current HEAD, exact row identity, supporting evidence, representative point scope and unchanged blank coordinate pair. Do not change existing coordinates, IDs, disclosure mode, or publication. Save as a separate validated data commit.
2. Carry the 59 holds forward; revisit only with new independent evidence. First group official aliases and old names separately from complex/component ambiguity; don't repeat the raw snapshot join unnecessarily.
3. Continue from targeted inventory/missing-field queues, not the previous chat text.

Known constraints: OneMap third-party snapshot dated 2026-02-15, not live; no building footprint verification. See batch 17 for attribution and pinned source. HLB/URA footprint data not obtained. No production changes. Previous 60 unsaved candidates cannot be recovered as an identical list.
