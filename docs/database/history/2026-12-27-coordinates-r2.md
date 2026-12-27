# Release coordinate review R2 · 27 December 2026

Base bc853acc4808ad3b05de74206019a304760b76b6. [26 decisions and supplementary sources](2026-12-27-coordinates-r2.csv). Original evidence remains in Architecture.csv. Take the 32 exact-mode records with no coordinates and subtract the six unresolved names in [R1](2026-12-27-coordinates.csv). The result contains 24 collective housing sites, one pavilion and one shop. Three lacked a public location label, including one housing development.

## Method and evidence

[OneMap Search address snapshot via dhanyyudi](https://github.com/dhanyyudi/onemap-building-sg/blob/7ff07ccb7699ea38979d1e865bf9ae7fbce62c32/data/onemap_15022026.csv), dated 15 February 2026. Verified 142,042 rows and SHA-256 674d1167697029029691438f44a495c59925b2c006e05e49248c82bf16594797. Credit Singapore Land Authority (OneMap). Retain [OneMap terms](https://www.onemap.gov.sg/legal/apitermsofservice.html) and [Singapore Open Data Licence](https://www.onemap.gov.sg/legal/opendatalicence.html). No live geocoding or raw source import into GitHub.

- The general address helper excludes housing. Reviewed named complexes separately, normalizing case, apostrophes, punctuation and abbreviated names. 169 matching named rows across 24 projects after excluding namesakes. L numbers include the header. Adopted one genuine source point per project, rounded to six decimals. No inferred unit, route or visitor entrance.
- Prefer documented project address, street or relevant phase. For grouped sites without a preferred point, use an actual central named component (minimum sum of straight-line distances, restricted where appropriate to numbered blocks or the documented street). No invented midpoint between projects. Do not infer site access.
- Balmoral Crest gained a street-level label supported by a unique OneMap name. For The Marq, the developer and OneMap assign the same postcode to different blocks in the same estate. Keep the original source address internally and omit the postcode in the public label.
- AirMesh Pavilion was described as temporary. The Gardens' 2021 mention near Bayfront Plaza does not verify present survival. The Shop Downstairs is an optical retail fit-out without a confirmed storefront address. Both remain blank.

## Validation

24 previously blank coordinate pairs added. Only those 24 rows changed. Names, IDs, awards, eligibility, disclosure and publication flags unchanged. No duplicate pairs in 217 populated records. The nearest other project to any new point is about 76 m away. Regeneration check and all four release tests passed. Staging preview byte-identical to R1, with no housing exported. No public deployment.
