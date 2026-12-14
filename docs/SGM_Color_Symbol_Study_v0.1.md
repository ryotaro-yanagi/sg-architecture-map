# SGM / Color & Symbol

Status: Hybrid direction approved for initial production integration (2026-12-15). Four-color palette remains open to further refinement. Latest dot/ring and color revisions have not yet been reviewed on a live deployment.

## Direction
- One interaction language: architectural marks and UI share ink, rounded lines and state feedback. Logo remains monochrome. No resting control backgrounds or white icon halos; keep tap areas, focus and pressed feedback. Geographic text halos remain for label readability.
- Solid ink dots at every zoom, without white stroke. Overview diameter 5.6–7.6 px; street diameter 10 px. Selection retains the same street dot and adds a separate, gently irregular key-colored outline (no fill or halo). Keep categories in data and detail views, not map marker colors or shapes.
- Color is structural, not an added decorative layer. Paper / Ink / Nature / Key are the four authored colors per appearance. Neutral geography derives from Paper / Ink; forest derives from Nature. Land, sea, roads, footprints are achromatic. Nature is the principal colored surface; Key is a provisional coral-red for selection outlines, active controls and existing primary actions. Day and Night share the same roles.
- External MRT line colors and photographs remain independent. Existing location character remains neutral in this study; record export and production defaults are unchanged.
- Reference images (user, Dec 14): simple irregular silhouettes, broad quiet backgrounds, few vivid ink-like colors. Approximate representative colors sampled from the supplied raster references include #8FB395, #C2D2AC and #EC6F69. The refined Nature moves toward a soft blue-green, and Key toward warm red; these are adapted for map contrast, not copied or approved brand values. Josef Albers: judge colors in relation to adjacent surfaces; Jacques Bertin: use shape and size independently of hue; check contrast and non-color state cues.

## Palette
| Role | Day | Night |
| --- | --- | --- |
| Paper | #FAFAFA | #202020 |
| Ink | #454545 | #D5D5D5 |
| Nature | #AECDB1 | #3D5445 |
| Key (provisional) | #B33839 | #FF8A85 |

## Preview / maintenance
- The public EN/JA routes now use the approved four-color interaction design without query parameters. Obsolete `study` parameters are removed from URLs. Previous comparisons remain in Git history only. The explicitly enabled developer Color Lab keeps the old palette editor and pin renderer, and the exported record graphic keeps its existing palette; neither is migrated in this release.
- Keep the previously reviewed Singapore Focus fade; no administrative clipping. Preserve map positions, hit targets, camera reveal, collection state and external data.
- Next: verify Day/Night at overview and street zoom, active / selected legibility, labels and button visibility. Both shared Ink and Key must meet a 3:1 contrast ratio on each flat geographic token; ordinary text remains Ink. The palette values pass arithmetic checks, but actual composited map appearance is not yet verified. Do not add permanent comparison branches. Vercel reported a deployment rate limit for the prior commit. The user explicitly requested production integration before the last mobile review. Publication checks and color/focus tests must be run with the build; Vercel rate limits can prevent deployment even after main is updated.

## Soft Polychromy — next palette study (2026-12-15)

The user explicitly liked the seven-color reference inspired by UMA's analogous hues and accents. Preserve the interaction design; study palette alone on the existing study branch. Do not change main.

- Paper and Ink are warm off-white and dark blue-green. Near-neutral built geography and roads derive from these two.
- Yellow-green grass/parks, blue-green woodland, and blue water form the analogous surface family. Day water mixes 50% of the blue reference with Paper to control its large area; Night adapts all three hues to a dark ground.
- The warm red reference is darkened for Day selection/control lines; Night uses lighter coral. The yellow is reserved for the existing location avatar, not all the map marks. MRT keeps its external colors.
- Day reference: #F2F0E8 / #354C4D / #B5D49B / #86BBA5 / #A4CAD9 / #E65B4D / #EACB65. No extra comparison modes; the branch's normal URL opens this study.
- Itten: hue and area contrasts; Albers: evaluate adjacent colors; UMA: related hue families and restrained accents; IORAMA: ink-like palette and expressive color. These are design references, not claims that the palette reproduces their specified colors.
- Keep data, coordinates, geometry, labels, interaction logic and export unchanged. Validate contrast on geographic token colors, then evaluate real-map compositing, regional fade and Day/Night before merging.
