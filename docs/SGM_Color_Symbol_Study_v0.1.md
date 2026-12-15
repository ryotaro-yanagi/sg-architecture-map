# SGM / Color & Symbol

Status: Soft Polychromy approved for production integration (2026-12-15). Supersedes the four-color neutral palette; previous studies remain in Git history.

## Direction
- One interaction language: architectural marks and UI share ink and state feedback. Logo is monochromatic in theme Ink. No resting control backgrounds or white icon halos; keep tap areas, focus and pressed feedback. Geographic text halos remain for label readability.
- Solid ink dots at every zoom, without white stroke. Overview diameter 5.6–7.6 px; street diameter 10 px. Selection retains the street dot and adds a separate, gently irregular key-colored outline (no fill or halo). Categories remain in data and detail views.
- Soft Polychromy: related yellow-green, blue-green and blue surface hues; warm red and yellow accents; colored Paper and Ink. Near-neutral land, buildings and roads derive from Paper and Ink. Day water mixes 50% blue with Paper to control its large area. Night adapts the same roles to a dark ground.
- Red is darkened for Day thin selection/control lines. Yellow remains in the base palette, without an assigned location role. MRT line colors and photographs remain independent.
- References: Itten (hue and area contrasts), Albers (adjacent color interaction), UMA / design farm (related hue families and restrained accents), IORAMA (ink-like palette and expressive color). This is an original interpretation, not a reproduction of their specified colors.

## Palette
| Role | Day | Night |
| --- | --- | --- |
| Paper | #F2F0E8 | #202D2E |
| Ink | #354C4D | #DCE7DD |
| Grass / park | #B5D49B | #3E5540 |
| Forest | #86BBA5 | #35594F |
| Water reference | #A4CAD9 | #30494F |
| Red reference | #E65B4D | #FF9385 |
| Sun (unassigned) | #EACB65 | #EACB65 |

Day water renders as #CBDDE1; Day Key as #983C33. Night uses the water and red values directly.

## Maintenance
- Public EN/JA routes use the palette without query parameters. No new comparison modes. The explicitly enabled developer Color Lab and exported record graphic retain their existing palette and behavior.
- Preserve Singapore Focus fade (not an administrative boundary), building data and coordinates, hit targets, camera reveal, collection state and existing geolocation request/camera behavior.
- Arithmetic contrast checks across flat geographic tokens: minimum Ink / Key 4.22:1 / 3.19:1 Day; 5.49:1 / 3.24:1 Night. These are not full composited-map accessibility checks.
- Remaining: verify actual map compositing, labels, selected states, Soft Arrow and Day/Night at both overview and street zoom on mobile. Vercel production deployment was rate-limited at the study commit; Color Lab deployment succeeded. Full tests and production visual verification are not yet confirmed.

## Soft Arrow — location interaction study
- Explore and Record are the map's primary use cases; navigation is delegated to external maps. Current location is a starting point for exploration, not a mascot or a heading indicator.
- Rounded Soft Arrow: use one silhouette for Locate and the map marker. Both use theme Ink only; no yellow/red active or warning colors. No face, idle animation, heading inference, accuracy ring or additional actions.
- The map marker remains centered on the existing geolocation coordinate, screen-oriented. A 32px SVG with an inset silhouette sits in the existing 34px marker footprint. The button retains its existing hit area. Animate the inner SVG for 600ms on successful location acquisition; respect reduced motion. No change to camera, permission errors, data or external navigation.
- Existing character source modules and standalone study remain available in history and the developer lab; the normal location flow no longer mounts the character. Preview first; main unchanged for this study.
