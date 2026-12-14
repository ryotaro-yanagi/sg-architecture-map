# Research checkpoint

Replace this short file after each saved batch; do not append history here. Read current branch HEAD before applying changes. Recompute counts from data.

## State — 2026-12-14 SGT

Batch 30: exact civic/cultural/community gaps triaged; one named library point, six new holds, 13 prior holds skipped. Baseline HEAD: 2035f28ee0fe749245af1f0b168e0370d1368887. [Evidence](history/2026-12-14-batch-30.md).

- Active buildings: 805; register rows: 827; coordinate pairs: 236 (+1).
- Source inventory: 157; source items: 1583.
- Field counts (active denominator 805): architects 789; year_researched 804; year_numeric 634; building_type 805; location 727; public_location 703; collections 797; basic_five 559; coordinates 236.
- Exact civic/cultural/community gaps: 19, all held. Religious review gaps: 11 held. Earlier [36 holds](OneMap-holds-23.csv) unchanged. Do not reopen absent new evidence.

## Next action

1. New official source: NLB Name Authorities Attributes (NLB-AUTHORITY-GEO-LEAD-30). Test bounded datastore_search for GeoBuildings/Geographics and existing missing-coordinate architectural names; check current scope and Open Data Licence attribution. No full raw results in model text.
2. NParks Park Facilities (NPARKS-FACILITIES-LEAD-30): test official download and code-first name matching against landscape and held civic works; no generic park point substitution. If unavailable, move to other exact non-residential gaps (retail, hospitality, office, commercial), skipping holds.
3. NUS campus map and URA monument geometry access remain deferred. Avoid private dwellings, childcare and other sensitive facilities.

No main, existing IDs, selection rules or production changes.
