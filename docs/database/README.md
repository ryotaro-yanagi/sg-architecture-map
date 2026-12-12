# Singapore Archimap — Architecture Register

## Start here

- [Architecture.csv](Architecture.csv): provisional unified research register.
- [Collections.csv](Collections.csv): collection scope and research progress.

## Selection

Collect realised architecture in Singapore.

- Awards: use PDA, SIA, AHA and AEP as references for awarded works. AEP is a reference, not a prize.
- Architects:
  - A — Pritzker laureates' design practices.
  - B — Design practices of SIA Gold Medal or PDA Designer of the Year recipients (architecture).
  - C — Practices documented as practices by the Singapore Architecture Collection.
- Heritage: publicly designated or documented historic architecture.
- Other: independent editorial discoveries.

Use official practice credits, not a forensic reconstruction of individual authorship. Enumerate all qualifying practices under the same rules. Confirm scope before declaring coverage complete.

## Records

Public-facing essentials: name, architects, completion year, category, location. Collections explain why a record is included. Perspectives provide independent editorial views (Inclusive, Nature, Hospitality, Culture, Climate, Mobility; provisional vocabulary).

Award years, images, jury statements and detailed prize classifications are not required. References are research aids; collect facts independently. Keep existing application IDs unchanged. Preserve existing data rather than deleting optional fields.

## Current snapshot — 2026-12-12

- 60 existing application records from src/data/buildings.json (blob 00f5283f54a6686d05f9b29aa60ae37d829b9f25).
- 100 legacy research rows from SGM_Architecture_Editor_v0.5.csv.
- 31 matches by ID or normalised name/alias; 29 application-only and 69 legacy-only: 129 provisional rows.
- Later legacy versions have not been recovered.
- All 60 app IDs and all 100 legacy IDs retained; no application code or data changed.
- Existing app records are marked checking, not independently verified. Listed means present in the application JSON, not verified deployed.
- Collections are provisional seed tags; blank means unassessed, not Other. Do not assign Other until core membership is assessed.
- Research references in the register come from the existing records; they are not freshly verified.

## Next work

1. Resolve unmatched aliases, complexes and renovation identities; recover later research versions.
2. Survey PDA, SIA, AHA and AEP; record membership and scope progress.
3. Enumerate all Pritzker laureates and qualifying B/C practices, including those without Singapore works.
4. Verify basic building facts and map location. Add verified candidates without changing existing IDs.
5. Review changes before integrating into the application. Eventually generate app data and overview from a single authoritative register; until then this CSV is a staging register, not a second independently maintained master.

Use Collections.csv to track completed, partial and unstarted surveys. Do not claim completeness unless the scope and all entries have been checked.

## Research increment — 2026-12-12

Current register: 144 provisional rows (60 application records, 69 legacy-only records, 15 newly researched candidates). GoodLife! Makan was already present and received PDA/DP membership. New candidates are checking/unlisted; blank app and legacy IDs are deliberate until identity reconciliation. Years and exact locations remain blank or approximate where not verified. Pei practice, OMA, ZHA, Jean Nouvel and PDA award sources were surveyed in part only. CapitaSpring credit includes BIG, CRA and RSP. No award or practice is marked complete. Next: complete PDA by edition and survey Pritzker practices systematically; reconcile aliases before ID assignment. No app changes.

## PDA survey — 2026-12-12

Reviewed the 15 official edition index pages: 2006–2016, 2018, 2020, 2023, 2025. Register now 172 provisional records, 60 listed in app, 112 unlisted; 58 carry provisional PDA membership. Added 28 spatial candidates, tagged existing Sunray, corrected award references and removed unsupported SIA tag from LASALLE pending SIA verification. Not yet complete: check boundary cases (interiors, temporary works, demolished or renamed buildings, complexes), verify practice credits and basic facts. The Fullerton Hotel & One Fullerton is a combined candidate distinct from Fullerton Bay Hotel, pending identity review. No app changes. Next: resolve PDA boundary cases and begin SIA edition survey. Source: https://pda.designsingapore.org/award-recipients/.

## SIA survey — 2026-12-12

Reviewed official 2023, 2024 and 2025 results (Design and Merit awards). Added 42 candidates and tagged four existing records; register now 214 provisional rows, 60 app-listed, 154 unlisted, 46 SIA-tagged. Excluded overseas and travelling exhibition entries from this pass. Cloister House (HYLA in 2024 SIA versus existing Formwerkz record) requires identity check; Wanderlust Hotel has different renovation credit (FARM), retained existing credit pending review. No exact coordinates or completion years invented; new rows are checking. Earlier SIA editions and 2026 results status outstanding. Sources: https://sia.org.sg/awards/siaada2023/ ; https://sia.org.sg/awards/siaada2024/ ; https://sia.org.sg/sia-design-awards-2025-annoucement-of-results/ . No changes to app data or IDs.

## SIA historical survey increment

2019 official annual report pp. 14–15 consulted; added 11 candidates and tagged existing Formwerkz Cloister House and Kampung Admiralty. Jewel Changi Airport tagged from official 2020 award account on 2021 page. Register 225 provisional rows, 60 SIA-tagged. 2019 remains partial: verify Sparkletots identity, Void Deck Pavilion and interior works, and full results. HYLA Cloister House remains a separate unresolved identity. No application changes. Sources: https://apex.sia.org.sg/xshare/SIA_Annual_Report_2019-2020.pdf ; https://sia.org.sg/awards/siaada2021/ .

## SIA 2021–2022 survey increment

Official 2021 and 2022 winner indexes reviewed and cross-checked with published results. Added 9 and 14 candidates respectively, register now 248 rows, 83 SIA-tagged, 60 app-listed. 2021 excluded overseas and temporary event works; 2022 excluded The Hedberg and Dubai pavilion. Interior projects are retained as candidates pending location/continued existence check; no coordinates or years inferred. The 2022 official magazine index mislabels GSK Asia House as a second Unfolding House; SIA's own announcement confirms distinct entries. 2020 full list remains unresolved (third-party article inaccessible). 2026 awards ceremony confirmed on 21 August; full results still to retrieve. Sources: https://singaporearchitect.sg/awards/sia-architectural-design-awards-2021 ; https://singaporearchitect.sg/awards/sia-architectural-design-awards-2022 ; https://seac.tradelinkmedia.biz/publications/6/news/3408 ; https://www.e-architect.com/awards/sia-architectural-design-awards-2022 ; https://singaporearchitect.sg/awards . No production changes.

## SIA 2026 survey and historical corrections

Official 2026 winner index and SIA announcement reproduced by Safdie Architects confirm 18 winning projects. Two overseas projects excluded (The Conlay, BRAC University). Added 13 domestic candidates; reconciled SJ Campus, Temasek Shophouse and House of Tan Yeok Nee. The latter two new SIA tags were SJ Campus and House of Tan Yeok Nee; Temasek Shophouse already tagged. 2026 In-Between House is kept distinct from Type 0's 2025 (IN)BETWEEN HOUSE pending identity verification. Temporary exhibition Rasa Tabula Singapura retained for scope review, not production. Recovered 2020 Funan, Robinson Tower and Tampines GreenRidges from contractor, architect and HDB official award records. Added missing 2024 Rumah Kechik. Register now 265 rows, 102 SIA-tagged, 60 app-listed. 2020 full list remains unavailable; older editions outstanding. Sources: https://singaporearchitect.sg/awards/siada2026 ; https://www.dpa.com.sg/news/house-of-tan-yeok-nee-wins-sia-design-award-2026/ ; https://www.wohhup.com/about/awards/ ; https://a61.com.sg/awards ; https://assets.hdb.gov.sg/about-us/news-and-publications/annual-report/2021/awards.html ; https://sia.org.sg/congrats-to-the-winners-of-sia-architectural-design-awards-2024/ . No production changes.

## Historical SIA survey and scope correction

2016 contemporary Houzz report lists domestic winners; added 11 candidates and tagged HANA, SkyVille, PARKROYAL and GoodLife! Makan. SIA 60th anniversary official archive confirms Oasia Hotel Downtown 2017. Corrected 2024 Rumah Kechik to excluded_overseas based on official SIA category; retained row for audit, not counted as domestic. Total 276 register rows, 275 non-excluded candidates, 117 domestic SIA tags, 60 app-listed. 2016/2017 remain partial. AEP official short URL inaccessible; no AEP works claimed. Next: resolve AEP access, AHA official lists, enumerate qualifying practices. Sources: https://www.houzz.com.sg/magazine/archifest-2016-winners-in-the-sia-architectural-design-award-stsetivw-vs~76561849 ; https://sia60.sg/sia-architectural-design-awards/ ; https://sia.org.sg/awards/siaada2024/ ; https://sia.org.sg/architecture-excellence-portal/ . No production changes.

## AHA and national practice survey

Reviewed URA's published past AHA winner index (1995–2022), 2024 press release and accessible 2026 winner summary. Added 145 provisional candidates, tagged 9 existing records. Register now 421 rows including one overseas exclusion (420 domestic candidates), 154 provisional AHA tags. Address-based entries need building identity, practice credit, year and location verification; grouped awards and possible aliases (especially Fullerton Heritage and Asian Civilisations Museum wings) remain unresolved. Special Mentions retained as provisional candidates; not necessarily formal awards. 2026 three awards and fountain mention identified; two other mentions not yet reconciled. No award scope declared complete. SIA Gold Medal official roster lists Alfred Wong, Liu Thai Ker, Alan Choe, Tang Guan Bee, Tay Kheng Soon, Tan Cheng Siong, Lim Chong Keat, William Lim, Raymond Woo, Kerry Hill; full practice mapping pending. SAC institutional evidence located for W Architects, William Lim Associates, RSP, SCDA, RT+Q and Alfred Wong Partnership; archive scope still incomplete. Added practice research rows for these where missing and LOOK/Raymond Woo. Sources: https://www.ura.gov.sg/conservation/architectural-heritage-awards/past-aha-winners/ ; https://www.ura.gov.sg/news/media/pr24-51/ ; https://www.ura.gov.sg/news/media/pr26-78/ ; https://sia.org.sg/awards/sia-gold-medalists/ ; https://www.ura.gov.sg/get-involved/programmes-and-showcases/singapore-architecture-collection-sac/ . Next: verify award boundary and duplicates, finish practice roster, Pritzker portfolio survey. No production changes.

## Pritzker practice survey increment

Official laureate list through 2026 used as scope. Eight new candidates, 19 existing rows newly tagged Pritzker including Capella (address-based AHA identity reconciled) and Capitol Singapore (Meier/architects61 credit added). Register now 429 rows including one overseas exclusion; 428 domestic candidates, 34 provisional Pritzker tags. Foster five projects supported by REDAS; Roche three by property and contractor records; Morphosis redesign of Centennial Tower; Meier Camden and Capitol. OMA Scotts Tower proposal not counted as realised. Existing TANGE successor records tagged provisionally pending continuity policy check. No firm portfolio marked exhaustive. Next: enumerate all laureates and check Singapore work, resolve historic practice credits and aliases (South Beach conserved buildings versus whole development), then national practice survey. No production changes.

## National recognition practice roster increment

Checked all ten names on the official SIA Gold Medal roster and identified ten additional practice research rows in Collections.csv using SIA and PDA recipient profiles. Alan Choe's practice scope and historical partnerships of Lim Chong Keat and William Lim still require confirmation; PDA architecture recipient roster not yet exhaustive. Added seven building candidates. Resolved Formwerkz Cloister House as Johor Bahru, Malaysia (excluded_overseas) and added separate HYLA Cloister House, completed 2023, Singapore, SIA 2024. Register now 436 rows, 434 domestic candidates, two overseas exclusions. Al-Islah Mosque completed 2015; other national-practice candidates require current existence and complete credit verification. No production changes. Sources: https://sia.org.sg/awards/sia-gold-medalists/ ; https://pda.designsingapore.org/award-recipients/ ; https://pda.designsingapore.org/award-recipients/2020/cloister-house/ ; https://www.hyla.com.sg/projects/cloister-house/ .

## WOHA and Kerry Hill Architects portfolio increment

Added eight candidates (six WOHA and two KHA); tagged eight existing records with practice membership. Register now 444 rows including two overseas exclusions, 442 domestic candidates, 24 WOHA-tagged and eight KHA-tagged. Reconciled 128D Cairnhill Road and 175 Telok Ayer Street with WOHA project pages and filled renovation completion years; supplemented SOTA reference. WOHA's dynamic filtered project listing could not be retrieved; selected works publications and individual pages used instead. Emerald Hill project has conflicting completion dates (1998 metadata vs 1999 prose) and was not updated because 62 Emerald Hill Road was not found as an exact existing name. Singapore Zoo entrance has undergone subsequent upgrades; current survival pending. Both practice surveys remain partial. Sources: https://woha.net/projects/ ; https://woha.net/publications/ ; https://woha.net/awards/ ; https://next.archnet.org/authorities/924 ; https://next.archnet.org/sites/6194 . No production changes.

## Five national practices portfolio increment

Added 28 candidates and applied 21 existing practice tags. Register now 472 rows including two overseas exclusions (470 domestic candidates); SCDA 10, Formwerkz 13, W Architects 5, Forum 5, MKPL 18 domestic tagged candidates. Reviewed SCDA individual pages, MKPL selected project index, URA W Architects exhibition announcement, Forum individual project pages, and published Formwerkz completed works. URA confirms William Lim Associates founded 1982 and renamed W Architects in 2003; record as one historical practice identity in collection management while preserving original project credits. Formwerkz and Forum full indexes not accessible; no portfolio marked exhaustive. MKPL selected entries remain candidates until completion and location verified; master plans and overseas entries not added. SCDA listing dates not assumed completion years. Existing AHA warehouse and ACM component identities remain pending. No application changes. Sources: https://scdaarchitects.com/architecture ; https://mkpl.sg/projects/ ; https://www.ura.gov.sg/news/media/pr23-46/ ; https://forum-architects.com/aes/ ; https://forum-architects.com/yc/ ; https://formwerkz.com/projects-houses/ .

## Data completeness audit and DP/RSP increment

Added four candidates and reconciled DP/RSP tags using existing credited practice fields (60 DP, five RSP tag additions to existing rows), corrected RSP collaboration on Interlace and Funan. Register now 476 rows, two excluded overseas, 474 domestic candidates, 60 app-listed. Input coverage: name 474, architects 330, completion year 50, type 293, address more specific than Singapore 280, coordinates 60, collections 466, perspectives 0, reference 411. Input presence does not imply fact verification. Before increment 31 rows had all basic fields and coordinates; none marked verified. DP 87, RSP 17, Pritzker 35 provisional tags. Sources: https://www.dpa.com.sg/projects/tagore-substation/ ; https://rsp.design/project/ite-headquarters-ite-college-central/ ; https://rsp.design/exporting-design-seah-chee-kien-and-beh-swee-chiew/ ; https://rsp.design/28-ayer-rajah-crescent/ ; https://rsp.design/70-years-of-rsp-where-design-meets-humanity/ . Full portfolios remain partial. Prioritize basic fact and coordinate completion in batches; no production changes.

## Current dashboard (2026-12-12)

Active domestic candidates: 530. Eight excluded rows (two overseas, five duplicates, one unbuilt). Field presence is not verified publication readiness.

| Metric | Present | Missing | Total |
|---|---:|---:|---:|
| Building identity/name | 530 | 0 | 530 |
| Architect | 401 | 129 | 530 |
| Numerical completion year | 213 | 317 | 530 |
| Year investigated, unavailable (—) | 40 | — | 530 |
| Year pending | 277 | — | 530 |
| Building type | 424 | 106 | 530 |
| Location more specific than Singapore (research field) | 367 | 163 | 530 |
| Coordinates (both; legacy metric) | 69 | 461 | 530 |
| Collection tags | 522 | 8 | 530 |
| Perspectives | 0 | 530 | 530 |
| Research references | 494 | 36 | 530 |
| Public location label (provisional) | 222 | 308 | 530 |
| Disclosure default assigned (exact/approximate) | 346 | 184 | 530 |
| Disclosure-aware field coverage (not publication approval) | 73 | 457 | 530 |
| App-listed | 60 | 470 | 530 |

Disclosure defaults: 285 exact, 61 approximate, 184 review. Basic five-field count using research location and numerical year: 185. Approximate records require a safe public area label, not dwelling coordinates.

### Operational queue

1. Complete basic facts using architect project pages: prioritize 414 unlisted domestic candidates, group by practice/source, never guess missing years or exact coordinates.
2. Acquire coordinates from a suitable authorized geocoding source; check building identity and pin location before publishing.
3. Continue outstanding collection surveys separately in Collections.csv; no global collection-completion percentage until denominators are known.
4. Resolve duplicated sites, scope, historic/renovation credits; classify Perspectives and integrate reviewed records.
5. At each increment regenerate dashboard counts from Architecture.csv and log the actual changes. Do not treat a nonempty field as verified. A location more specific than Singapore is not necessarily an exact address.

### Latest increment

Ten existing WOHA records checked against official project pages. Nine previously blank completion years populated, Newton Suites corrected from 2007 to 2008, nine project locations checked and five previously Singapore-only locations refined. Two SIA memberships added from official WOHA award records (Bras Basah and Newton Suites). Kampung Admiralty 2018 follows WOHA's completion date, not opening. Station completion year follows WOHA rather than revenue service opening date. No coordinates acquired or production changes; no record promoted to verified status. Next: remaining WOHA pages, primary-source year/address batches for DP, RSP and Pritzker practices; Heritage names/credits separate. 

### Increment: completion-year batch

Filled 14 previously blank years; 13 app-listed and one unlisted (SingPost Centre). Current domestic total 474; 73 years, 65 five-field records, 45 five-field-plus-coordinate records (all app-listed; 45/60). Sources recorded in Architecture.csv. DP annual news milestone years used provisionally; phased developments and opening/completion distinctions require final checks, especially PLQ and One Punggol. OneMap official Search API requires authenticated token: https://www.onemap.gov.sg/apidocs/search ; registration https://www.onemap.gov.sg/apidocs/register . No token available or geocoding performed. Do not expose credentials or assume storage/republication permission. No production changes. Next: finish remaining 15 app-listed rows, then unlisted records with specific addresses and authorized geocoding.

### Increment: finish listed-record input fields and resolve Gaia alias

Filled 15 missing years in listed records; all 60 listed records now have the five basic fields and coordinates. Paragon 2009 represents documented DP alteration phase; National Design Centre 2014 and Delta 2023 represent adaptive reuse. RGS 2019 follows documented move/completion; DP India lists 2020; Dairy Farm 2023, Martin No.38 2011 and other opening/TOP proxies remain provisional pending phase-specific verification. NTU confirms Gaia renamed Wee Cho Yaw Plaza in 2025; retained SGM-0090 and excluded duplicate Gaia row from counts, preserving audit history. Wee Cho Yaw Plaza completion date 2022 vs Gaia 2023 remains a separate verification issue. 476 physical rows, 473 active candidates. No production edits or new coordinates; next prioritize unlisted records with precise addresses and existing source references. Update all counts excluding any research_status beginning excluded_.

### Increment: provisional coordinates for unlisted records

Added nine sourced coordinate pairs to existing unlisted candidates: Bras Basah MRT, Stadium MRT, Centennial Tower, OCBC Centre, Pan Pacific Orchard, PARKROYAL on Pickering, Newton Suites, Al-Islah Mosque and Bugis+. Refined several addresses, including ITE College Central from official government directory. Current 473 active candidates, 79 with basic fields, 69 with basic fields plus coordinates, 60 app-listed; ten basic-field candidates still lack coordinates. Coordinate references recorded per row. Pins remain provisional; check against building footprint, station entrance policy and source reuse conditions before publication. No production changes. Next: finish remaining ten where reliable public coordinates exist; avoid inferring private house locations from street alone. OneMap token unavailable.

## Location disclosure and access policy

Separate architecture selection from location disclosure and access permission. Inclusion, a map marker, an award or a public-facing building type never implies permission to enter or visit.

- exact: publish building-level location for suitable publicly identified facilities and developments after disclosure review; this is not an access classification.
- approximate: publish only a suitably broad street, neighbourhood or district for private homes and other sensitive or uncertain cases. Do not expose house numbers, precise coordinates, or navigation links to the property. Use an area representation, not a misleading precise pin. Increase area size if the street alone identifies the residence.
- withheld: retain architectural information without a map location when even an approximate location would create undue privacy or safety risk, or the location cannot be substantiated.

Do not independently certify visitability. Where useful, show an official visitor-information link and explicitly attributed access information, otherwise leave access unspecified. Respect posted signs, property boundaries and current operator rules. Residential estates and public housing are not automatically open to all visitors; distinguish public spaces from residential/private areas. Do not seek unpublished home addresses. Exact private-house coordinates are not required for completeness; approximate and withheld records should have a separate disclosure-aware readiness check. Suppression must apply to public JSON, exports, search, sharing, external navigation and map markers, not only visual presentation. Review existing data before public integration. This is a project editorial policy, not a legal determination. Implementation and row-level classification remain pending; no production edits made in this increment.

### Building-type defaults (internal editorial classification)

Use building type internally to determine the expected public-facing character and location disclosure default, without asserting actual permission to visit. Public/cultural facilities, stations, shops and hotels: exact by default, subject to review. Offices, collective housing (including HDB and condominiums), schools, healthcare and religious facilities: review the publicly identified building or complex location; do not imply access to private areas. Individual private houses: approximate by default, displaying the street name only (or a broader district if the street would identify the property); never display house number, property-level coordinates or property navigation. Unknown or sensitive types: review, withhold if needed. Distinguish individual houses from collective housing internally; a generic residential type alone is insufficient. These are defaults with exceptions, not access certifications. Do not add a public visitability badge by default. Approximate map locations must represent the street/area, not the dwelling; use a stable area geometry or area-level anchor with clearly approximate rendering. Do not include exact house coordinates in public data or infer them for research. If a project name itself contains a private house number, redact it in public presentation where necessary. Row-level classification and implementation remain pending.

### Increment: internal building-type and location-disclosure classification

Architecture.csv now has location_disclosure and public_location columns. Among 473 active domestic candidates, 104 previously residential records are provisionally split into 49 private_house, 50 collective_housing and five unresolved residential. Disclosure defaults: 199 exact, 49 approximate, 225 review (including 181 blank building types). Eight private-house records have provisional street labels; 41 still require safe area labels or withholding. No precise private-house coordinates were acquired or present in those 49 records. Public_location is a staging field, not an approved publication export: 116 records have provisional labels, including eight street labels. Existing raw names, addresses and references remain in the research register; do not expose this CSV directly in the application. Review house-number-bearing titles, source links, street granularity and any other identifying fields before generating public data. If repository visibility is public, the research register itself must not be treated as private storage. Do not add precise private-house addresses to it. No production changes, no access claims. Next: review the 225 unresolved disclosure defaults, safely derive area labels, and implement disclosure-aware completeness reporting and sanitized export with tests. Existing basic-field/coordinate counts are legacy metrics until the revised readiness calculation is implemented.

### Increment: building use and disclosure-aware dashboard

Provisionally classified or corrected 70 uses, including obvious named institutions, commercial developments and heritage landmarks. Unspecified uses fell from 181 to 117. Confirmed Golden Bell Mansion is the same site as 10 Pender Road (URA/SLA records); excluded duplicate, retained audit row. Refined four records using DP project pages and VIIO management/property information. Existing source references preserved. Address-only heritage records remain in review rather than inferred to be public. No further private-house area labels or coordinates acquired; eight of 49 have provisional street labels. No production changes. The dashboard now uses a disclosure-aware field-presence metric rather than treating exact coordinates as necessary for all homes. Next: resolve remaining 117 missing uses, verify facility-level disclosure, obtain safe area labels for private houses and test a sanitized public export; do not publish the research CSV directly.

### Increment: DP completion years and export logic check

Filled nine previously blank completion years, including YOTEL 2018 and Hotel Fort Canning 2011 as stated by DP's regional site (opening dates may differ). Fullerton Bay Hotel remains 2010 provisionally; DP regional hospitality page gives 2009, so phase/date conflict requires review. Current 472 active candidates, 96 years, 421 references, 89 legacy five-field records, 63 disclosure-aware field-coverage records. Actual CSV fetched and checked using the same parser and filter logic as export-preview.mjs in a JS execution environment: 476 physical rows, 32 preview records, unique IDs, no private-house or excluded records, no raw address/reference fields in output. 28 listed records intentionally withheld by the narrow preview allowlist (11 mixed-use, 10 collective housing, six education, one healthcare). This is a logic-equivalence check, not a direct Node invocation of the stored module. Node execution and deployment integration still pending; do not replace production data with preview. No new coordinates, private-house area labels or production changes. Next: continue primary-source year batches, review dates with conflicting phase definitions, and broaden preview only after disclosure review.

### Increment: targeted practice batch

Filled ten missing years across Pei Cobb Freed, WOHA, OMA, RSP and Foster-designed Apple stores; Apple dates are documented opening-year proxies. RSP Pinnacle project page gives 2009 (anniversary article says 2010); retain project-page date provisionally. RSP Wee Cho Yaw Plaza explicitly confirms Q4 2022, retained existing year. Five addresses refined, three previously Singapore-only. Current active 472, years 106, specific research locations 288, provisional public labels 150, five basic fields 94, disclosure-aware field coverage 63, coordinates 69, references 421. Prioritize source-level batches: 366 missing years, of which 143 also lack architect. No new coordinates or production changes. PCF Singapore index also identifies The Tomlinson, OCBC East and Suntec convention centre; reconcile scope and aliases before adding. RSP Singapore archive has paginated project records with completion fields; WOHA project index has structured completion/location fields. Use these as next batch entry points.

### Increment: RSP, WOHA and Foster source reconciliation

Five new completion-year fields, five location updates, three architect credit updates. PDD December 2024 follows WOHA district project page, not broader masterplan phase 2025. SIT Campus Heart 2024 follows WOHA year-end 2025 statement, with student occupancy 2025; record date provisionally. Capella credits Foster and DP; Supreme Court credits Foster and CPG; Wilmar credits Eric Parry and RSP, completion year still open. BCA SLEB explicitly identifies Academic Building South, Gaia and Wee Cho Yaw Plaza as aliases; merged collection tags and references into SGM-0090, excluded third record. RSP news gives February 2023 completion while project page gives Q4 2022; retained 2022 pending milestone clarification. No production changes. Next prioritize source batches for remaining years, especially MKPL and heritage records; avoid private-house precise addresses.

### Increment: MKPL primary-source batch

Eight completion years and eight street-level locations added from MKPL project pages and practice awards/press index. SIA tags reconciled for SMU Prinsep, HortPark, Glentrees, Botannia and SkyPark (existing tags retained); active SIA tag count 125. Active total 471, years 119, specific locations 301, public labels 162, basic five fields 107, disclosure-aware coverage 63. Seven Crescent official pages disagree (2013 versus 2014); NUS Ventus official pages disagree (2012 versus 2014); both years left blank pending corroboration. SCDA portfolio Year is not reliably completion year (National Design Centre 2011 vs completion 2014), so do not bulk import those years. MKPL old index links sometimes return errors; search direct project slugs instead. Formwerkz portfolio reviewed for source structure but no new verified years in this batch. No coordinates, new candidates or production changes.

## Common data decision principles (2026-12-12)

Purpose: consistent, useful architectural discovery, not exhaustive scholarly cataloguing. Resolve ordinary source discrepancies using reusable defaults rather than repeated bespoke investigations.

- Architect credit: prefer architect's official project credit, then award/public authority credit only. Do not routinely investigate owners, contractors or media. Include additional practices when credible evidence establishes an architectural design role; omit specialist consultants unless they are also architectural designers. Preserve historical practice names where appropriate. No requirement to enumerate every contributor.
- Year: prefer explicit completion year, then construction completion/handover, then opening/occupation, then project year explicitly associated with a realized work. Within the same tier prefer the architect's project record; explicit Completed YYYY outranks an ambiguous Year label. For renovation use the year of the selected intervention. Small ordinary discrepancies do not block progress; use the best supported value, with source retained. Do not treat award year or design-start year as completion without evidence. If equally authoritative sources conflict materially and no reasonable choice exists, use unknown.
- Year field convention: numeric year = available (including reasonable proxy); em dash (—) = investigated, unavailable; empty = pending. Public display for both missing states is —. Unknown year alone is not a publication blocker. Do not invent a year. Once suitable practice-level sources have been checked and do not provide a usable year, move on rather than repeatedly searching. Revisit only when new evidence becomes available.
- Maintain separate metrics for numerical year coverage, investigated-unavailable years and pending years; unknown is resolved for workflow but not factual coverage. Location disclosure, building identity and safe publication checks remain independent and are not relaxed by this rule.
- When a recurring ambiguity appears, add one short general rule here only if existing rules do not cover it. Avoid per-building policy proliferation.

Implementation: update preview to accept investigated-unavailable year as null, not a fabricated number. Existing numeric records retained unless evidence warrants change. Historical dashboards count nonempty year fields and must be regenerated with the new distinction once dash values are introduced.

### Increment: bounded source scope

User-approved scope: architectural practice official information first, awards/public authorities second; no routine owner, contractor or media deep dives. Existing sources retained, not retroactively invalidated. Adopt explicit Completed dates for MKPL Seven Crescent (2013) and NUS Ventus (2012), over ambiguous Year metadata (2014). Six Formwerkz houses marked investigated-unavailable (—) after official portfolio and award index review; award dates not substituted for completion dates. This is a bounded research decision, not a claim that no year exists. Current active 471: 121 numeric years, six investigated unknown, 344 pending; 109 basic five-field records with numeric years, 303 specific research locations, 164 public labels. No new coordinates or production changes. Next: apply the same source cap to SCDA and other practices; move on after a reasonable official-source check.

### Increment: SCDA and Formwerkz bounded year review

Processed all 13 remaining blank years for existing SCDA/Formwerkz candidates: four numeric (SkyTerrace 2015, SCCCI renovation reopening 2022, Punggol Soka Centre 2022, Garden Curtain Wall 2021), nine investigated-unavailable. SCDA generic Year metadata is not reliably completion, so seven condominium years remain unknown after bounded review; two Formwerkz projects likewise. HDB and NHB text excerpts support SkyTerrace and SCCCI; PDF screenshot retrieval unavailable. Two area labels added. Existing portfolio coverage is not asserted exhaustive. Current 471 active, 125 numeric years, 15 investigated unknown, 331 pending, 305 specific research locations, 166 public labels, 111 basic five-field records with numeric years. No new coordinates or production changes. Continue next practice batches without reopening resolved unknown years.

### Increment: MKPL, Park + Associates and LAUD

Processed 15 pending years using official practice sources only: seven numeric, eight investigated-unavailable. Park + Associates project years used as realized-project proxies, not independently certified completion dates. Added 11 research location labels (nine public labels) and two SIA tags; SIA active count 127. MKPL and Park + Associates existing year queues now cleared; LAUD has two pending, RT+Q seven pending (not processed in this batch). MKPL awards index supplies area labels but award years were not substituted for completion. NTU Faculty Housing area label provisionally reconciled with Nanyang Grove, identity review remains. Current 471 active; 132 numeric years, 23 unknown, 316 pending; 115 numeric-year five-field records, 316 research locations, 175 public labels. No new coordinates or production changes.

### Increment: DP typology lists, RT+Q and LAUD

Processed ten existing blank years (three numerical, seven investigated unavailable); added five distinct completed Singapore DP portfolio projects with explicit years from official typology pages. DP tag count 93. Sunray address refined from official project page; coverage counts unchanged because previous location already nonempty. RT+Q six and LAUD one reviewed; Kampung House and My First Skool remain pending, not claimed complete. Two DP typology pages returned access errors; do not mark all DP unknown. Active 476, numerical years 140, unknown 30, pending 306, basic numeric-year records 118. No new coordinates or production changes. Continue accessible official lists, then remaining award and heritage records. Sources: https://www.dpaconsultants.in/typologies/theme-parks/ ; https://www.dpaconsultants.in/typologies/industrial/ ; https://www.dpaconsultants.in/typologies/Residential/ ; https://dpaconsultants.in/typologies/mixeduse/ ; https://www.rtnq.com/projects-house.html ; https://www.laudarchitects.com/philips .

### Increment: DP individual project pages

Ten existing blank years filled with official DP regional project dates, ten addresses refined, two new candidates (Four Acres Singapore and Freemasons' Hall) added. DP tag count 95. Wisma Atria 2012 refers to alteration project; Mandarin Gallery 2009 likewise. SIA tags added for Wisma Atria and Four Acres from DP award credits. Existing campus disclosure review preserved; new candidates conservatively review. Freemasons' Hall address not established. RT+Q Kampung House and LAUD My First Skool remain pending: exact matching official project results not obtained, no unknown-year designation yet. 478 active, 152 numerical, 30 unknown, 296 pending, 129 basic numeric-year records. No new coordinates or production changes. Official DP award index also supplies older SIA and heritage leads; use as next batch for collection reconciliation, without treating award year as completion. Some direct URL opens fail although indexed official page text is retrievable. Retain references per row.

### Increment: DP historic award and project index reconciliation

Added 11 provisional Singapore candidates, including four with explicit project years, Heartware Network with unknown year, and six historic SIA ADA projects awaiting basic facts. One existing year filled (Zhongshan Park 2013); seven existing SIA tags added, seven new SIA-tagged records. SIA 143, DP 108, AHA 154, PDA 57. New Majestic Hotel merges the Bukit Pasoh AHA record, retains DP architectural and Ministry of Design interior credit per PDA; Citylights conserved townhouses credited to DP per URA 2008 brochure (PDF page image checked), street-level disclosure due to townhouse use. Award year not substituted for completion. Singapore-only filter on regional award list was inaccessible; reviewed selected entries in global index, excluded unverified overseas/competition entries, and did not tag separate SIA micro/façade awards as SIA ADA. Full historic index not exhausted. Active 488; 157 numeric years, 31 unknown, 300 pending; no new coordinates or production changes. Next: remaining award-list entries and URA individual AHA documents to resolve missing architects. Sources: https://www.dpaconsultants.in/awards/listing/ ; https://pda.designsingapore.org/award-recipients/2006/new-majestic-hotel/ ; https://www.dpa.com.sg/projects/heartware-network/ .

### Increment: URA AHA 2022, 2024 and 2026 project teams

Reviewed URA 2022 and 2024 annexes and 2026 HTML team credits, plus architect and NParks official project pages. Nine previously blank architect fields filled, six numerical years and nine investigated-unknown years recorded. Year refers to the selected restoration, not original construction or award year. Raffles 2019, St James 2018, Gallop Extension 2021, Bukit Timah Railway Station 2022, St Joseph's Church 2022, Parochial House 2024. Temasek Shophouse merged with 28 Orchard Road AHA alias; phase-specific year remains pending due to 2019 and later works. Jiak Kim House warehouses kept distinct from Riviere residential towers. Emerald Hill private residence marked approximate with neighbourhood-only public label; existing raw identity still requires sanitized export review. Added AHA memberships to St Joseph's, Blessed Sacrament and Temasek Shophouse; AHA total 156 after merging alias. SIA 144, SCDA 11. Active 487, 163 numeric years, 40 unknown, 284 pending. PDF annex text accessible, screenshot attempts failed; no image verification claimed. First write failed; retry succeeded. No new coordinates or production changes. Next: use older URA award annexes to fill architect and use gaps in batches, retain unknown when official sources omit details.

## Source-first batch workflow

Replace repeated project-name searches with an official source inventory and one extraction rule per source. Enumerate the official index first; compare its project names/aliases to Architecture.csv; fetch the accessible detail pages in batches; collect all available core fields at once. Reuse the source pattern across all listed entries. Do not collect photos or descriptive text. Exclude explicitly unbuilt and overseas works, keep uncertain realization pending. Use only official practice, award and public-body sources. Stop after one bounded fallback when the source omits an item; use — for investigated unavailable years and leave access failures pending. Mark the specific published index checked only when all of its accessible entries and exceptions are accounted for; do not claim the entire practice's oeuvre is exhaustive. Keep source coverage distinct from field coverage. Batch writes and regenerate counts once per source, not once per building.

Pilot source patterns:
- MKPL: https://mkpl.sg/projects/ lists 31 selected entries; detail links under /projects/ failed in the web reader, but the same slugs at the root worked for all six pages tested. Extract Status (Completed/Completion YYYY), Location, title, and project scope. Completion due on YYYY is not actual completion; Not built excludes the work. Six-page pilot added Pool by the Woods (2010), corrected NTU Faculty Housing to 2016, excluded Orchard Suites (Not built), and recorded direct sources for the three housing projects whose years are stated only as forecasts. The three existing unknown-year values remain unknown. Remaining index entries still need coverage checks, so MKPL source is not closed.
- WOHA: https://woha.net/projects/ exposes 84 projects and Singapore/Built filters, but most project cards were not accessible in the text reader. Use accessible filtered index or official project links; individual pages expose completion and location. No full filtered count verified.
- RSP: https://rsp.design/office/singapore/ direct access failed in the reader; indexed official project pages expose Completion and Location. Use accessible index/pagination if available, otherwise bounded domain-search batch; no claim of complete coverage.
- URA: https://www.ura.gov.sg/conservation/architectural-heritage-awards/past-aha-winners/ provides year-grouped links to official award project PDFs. Extract project names and architect credits; do not infer completion from award year. Batch by year. Preserve location disclosure restrictions.

Pilot changed the active register from 487 to 487 (+1 new, -1 unbuilt); 165 numerical years, 38 investigated unknown, 284 pending; 142 numeric-year basic-field records. No new coordinates or production changes. This was a parallel web-reader batch, not a fully automated crawler; no measured throughput claim. Next: complete the accessible MKPL index, then apply the same method to other source structures rather than reopening individual records repeatedly.

### Increment: MKPL selected-index closure

All 31 entries in https://mkpl.sg/projects/ accounted for (21 domestic built records, four overseas, three standalone masterplans, two not built/competition proposal, one symposium). Detail links using /projects/ failed in reader; root slugs worked for domestic architecture entries. Event detail inaccessible but index identifies symposium, outside scope. Added three private-house works with official completion years and broad street/area only. Confirmed previously registered years against detail pages. HDB 2026 Bidadari annex confirms Woodleigh Village 2022 and Alkaff LakeView 2019/CourtView 2020; retained grouped project with final completion year 2020. HDB 2022 award annex confirms Bedok Beacon was completed by award but not exact year; retain dash. Screenshot verified Bidadari annex page 1; HDB award annex screenshot unavailable, text retrieved. MKPL index coverage complete, not entire practice oeuvre; location detail and coordinates remain incomplete. Standalone masterplans excluded from separate building records to avoid duplicating campus/building scopes; separately realized architecture remains eligible. Current active 490, years 170 numerical/36 unknown/284 pending, MKPL 21 (20 numerical/1 unknown), 147 numeric-year basic records, 66 disclosure-aware field coverage. No production edits. Next source: WOHA accessible index/official links.

### Increment: WOHA accessible source batch

Official Projects filter/sitemap/API reader access failed; https://woha.net/awards/ exposes an alternative project-name selector, used together with indexed official project pages. Added 14 realized projects, matched existing AHA records at 48 North Canal Road (2012) and 9 Tan Quee Lan Street (2005), completed use/disclosure for Cairnhill and former Telok Ayer office, added SIA to Enabling Village. Genexis and Space Furniture marked investigated-unavailable after bounded official-source checks. Emerald Hill explicit Completion 1998 preferred to narrative 1999; private house addresses not collected beyond safe street/area. Crowne Plaza extension (2016) and Odeon Towers Extension (2003) are distinct interventions, not aliases of other phases. WOHA now 40 tagged, 38 years, two unknown, zero blank years in existing candidates. Full portfolio not closed: The Tre Ver and Faber House official pages still say under construction despite dated completion fields; do not infer realization from a target date. Other unresolved index entries require accessible official evidence; do not claim full coverage. No coordinates or production changes. Current 504 active; 186 numerical, 38 unknown, 280 pending, 165 basic numeric-year records. Next use RSP or accessible official source batches, rather than repeatedly retrying inaccessible WOHA filter.

### Increment: RSP official indexed portfolio batch

RSP projects index and indexed Singapore office archives (pages 1, 3, 4, 5) exposed project names; direct opens of all five archive pages failed and page 2 was not recovered, so full coverage remains partial. Batch retrieved official individual project records with Completion, Location, Services and collaborator fields; 26 domestic candidates added. Excluded UWCSEA Tengah (2032 future), overseas/concepts, Pacific Integrated Logistics (engineering only), and did not use inconsistent Clarke Quay duplicate page containing Dubai metadata. T1 retail west 2022 not added separately from T1 expansion pending scope reconciliation. Added RSP credit to CapitaGreen, retained 2014 from Toyo Ito explicit completion list over RSP 2015. CapitaSpring existing 2022 retained provisionally, RSP 2021 conflict logged. i12 Katong legacy DP-only credit not supported for selected 2021 AEI; use RSP official credit, retain legacy reconciliation flag for possible earlier scope. SIA tags added to ION and Pinnacle. Wilmar and 28 Ayer Rajah Crescent marked investigated unknown after bounded official-source checks; award year or original construction year not used for retrofit. Co-design practices retained where identified by official pages. Some sources specify Singapore only; no invented addresses. RSP 43 tagged (41 numerical, 2 unknown, zero pending); DP 107; SIA 147. Current total 530; 213 numeric, 40 unknown, 277 pending, 185 basic numeric-year records, 73 disclosure-aware field coverage. No coordinates or production edits. Next source: URA older award records to resolve missing architect/use fields, or DP remaining accessible project lists; do not repeat inaccessible RSP archive requests.
