# Release coordinate review R1 · 27 December 2026

Base 1221304099f9640e8904f5fd4a587a4a5310bfc3. [Decisions for all 69 sites](2026-12-27-coordinates.csv) follow the original release-queue order. Match by register name, not row number. No raw third-party dataset is committed.

Of the 69 exact-mode candidates with a location label and no point, 63 gained a representative site location and six remain blank. Use the decision ledger together with existing register evidence. A point can mark a named component of a complex or the host of an intervention. It does not mark an entrance, prove public access or verify survival of a specific fit-out. Paired designs have one anchor, not an artificial midpoint. Later R1 decisions supersede earlier coordinate holds only.

## Provenance and limits

- 56 points from Singapore Land Authority, OneMap Search, [15 February 2026 snapshot via dhanyyudi](https://github.com/dhanyyudi/onemap-building-sg/blob/7ff07ccb7699ea38979d1e865bf9ae7fbce62c32/data/onemap_15022026.csv). SHA-256 674d1167697029029691438f44a495c59925b2c006e05e49248c82bf16594797 verified, 142,042 data rows. L numbers include the header as line 1. Coordinates rounded to six decimals. [OneMap terms](https://www.onemap.gov.sg/legal/apitermsofservice.html) and [Singapore Open Data Licence](https://www.onemap.gov.sg/legal/opendatalicence.html). Not a live response.
- The address helper matched 26 of 67 eligible rows before manual checks. Reviewed the other two industrial sites separately at publicly documented building level only. Additional checks used named components, former names, distinct street numbers, current operators and exact address evidence. For Expo DT35 and Marina Bay CE2, the OneMap positions fall inside [URA rail station layer](https://data.gov.sg/datasets/d_6f5107a8cf6c9a32439cffbfa9013423/view) polygons 246 and 204 respectively. [Pinned source mirror](https://github.com/cheeaun/sgraildata/blob/0534c8dae96e169b72fc4efe9bb60a3ab47c21e9/data/raw/master-plan-2025-rail-station-layer-geojson.geojson). Credit URA under the Singapore Open Data Licence. Planning geometry only.
- Seven named features from © OpenStreetMap contributors via Mapcarta. Refer to the object IDs and register URLs. Use the displayed representative points, not boundary geometry. [Copyright and ODbL](https://www.openstreetmap.org/copyright). Preserve provenance and assess attribution and database sharing obligations before any public distribution. Review the original Jurong Eco-Garden phase separately following its redesign.
- Keep the two Asian Civilisations Museum records distinct for now. The host and its wings are about 15 m apart and should be checked for display overlap. No identical pairs in the first release.

## Verification

Only latitude, longitude, reference and reconciliation changed in 63 source rows. No IDs, public labels, selection tags, availability or publication flags changed. Regenerated FirstRelease.csv differs only in the two coordinate fields. 193/326 have points, including 26 still subject to disclosure review. The conservative export preview still returns 21 rows. No publication or export approval.
