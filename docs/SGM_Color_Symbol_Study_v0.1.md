# SGM / Color & Symbol

Status: Hybrid direction accepted; dot and selection ring refinement (2026-12-15). Four-color palette under review. Work branch only.

## Direction
- One interaction language: architectural marks and UI share ink, rounded lines and state feedback. Logo remains monochrome. No resting control backgrounds or white icon halos; keep tap areas, focus and pressed feedback. Geographic text halos remain for label readability.
- Solid ink dots at every zoom, without white stroke. Overview diameter 5.6–7.6 px; street diameter 10 px. Selection retains the same street dot and adds a separate, gently irregular key-colored outline (no fill or halo). Keep categories in data and detail views, not map marker colors or shapes.
- Color is structural, not an added decorative layer. Paper / Ink / Nature / Key are the four authored colors per appearance. Neutral geography derives from Paper / Ink; forest derives from Nature. Land, sea, roads, footprints are achromatic. Nature is the principal colored surface; Key is a provisional coral-red for selection outlines, active controls and existing primary actions. Day and Night share the same roles.
- External MRT line colors and photographs remain independent. Existing location character remains neutral in this study; record export and production defaults are unchanged.
- Reference images (user, Dec 14): simple irregular silhouettes, broad quiet backgrounds, few vivid ink-like colors. The palette is an interpretation, not a sampled or approved palette. Josef Albers: judge colors in relation to adjacent surfaces; Jacques Bertin: use shape and size independently of hue; check contrast and non-color state cues.

## Palette
| Role | Day | Night |
| --- | --- | --- |
| Paper | #FAFAFA | #202020 |
| Ink | #454545 | #D5D5D5 |
| Nature | #B9D69E | #42563C |
| Key (provisional) | #B9444C | #FF8589 |

## Preview / maintenance
- Only `?study=interaction` remains. Ordinary URLs retain production defaults. Previous comparison palettes, selector, CSS and their tests are removed; prior versions remain in Git history. Legacy Color Lab v1 JSON compatibility and production pin path remain until production migration.
- Keep the previously reviewed Singapore Focus fade; no administrative clipping. Preserve map positions, hit targets, camera reveal, collection state and external data.
- Next: verify Day/Night at overview and street zoom, active / selected legibility, labels and button visibility. Refine Nature and Key in context rather than generating more permanent comparison branches. Do not merge before mobile review and build checks.
