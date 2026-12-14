# SGM / Color & Symbol — Study 01

Status: Singapore Focus study implemented, 2026-12-14. Study branch only; ordinary URLs preserve the current appearance.

## Direction
- Core: Paper, Ink, Key. Keep the generative logo monochrome.
- Geography: Land, Nature, Water; derive related shades when practical.
- MRT: preserve its external line identities.
- Architecture: retain category data, study a shared-color Sketch mark instead of a conventional category-colored pin. Do not change categories, collection data, or marker positions.
- Judge color in context (Josef Albers); compare visual variables independently (Jacques Bertin); check legibility and non-color state cues.

## Reduction
- Remove four unreferenced legacy living CSS declarations.
- Author the six shared Day/Night category defaults once; leave their rendered values unchanged until the symbol study.
- Author repeated geographic and geographic-label defaults once per relevant appearance; retain independent semantic keys and the Color Lab v1 import/export format.
- Hide the road casing color control: the production map hides casing layers. Retain its legacy token for compatibility.
- Retain existing UI aliases, map overrides, MRT colors, character colors, and export styles in this pass. Audit live contrast and external basemap paints before removing further distinctions.

## Monochrome comparison
- Open the branch preview with `?study=monochrome` or `?study=current`. Settings exposes an A/B switch in either study mode and preserves the map camera via the existing session handoff. Language switching retains the study parameter.
- Keep existing dots, category glyphs, pin geometry, hit targets and selected animation. Change only color values in this pass; the next pass can isolate Sketch geometry.
- Use neutral Day/Night palettes; share one ink across all architecture categories and neutralize explicit provider paint overrides and the location character. Keep external MRT colors, building photographs and the exported record graphic unchanged.
- This study does not save Color Lab drafts or alter collection data. A normal URL retains default colors.
- Remaining checks: real map tiles may retain inherited provider paints; inspect overview/street zoom, Day/Night, dense building areas and selected markers on mobile. Preview deployment and full build are not verified at the time of this commit.

## Study A — Singapore Focus
- User review of the monochrome mobile screenshots: regional roads/labels compete with Singapore; water and green look similar; Day dots are too strong; icon-only UI may be possible.
- Isolate regional hierarchy first. `?study=focus` uses the monochrome palette and a soft, geographically anchored overlay above basemap geography and labels, below MRT and architecture. Compare with `?study=monochrome`; the Settings study control cycles Current → Mono → Focus → Current.
- The overlay is an editorial focus, not a national boundary. It fades smoothly outward from the Singapore area and disappears by zoom 13.5. It uses no new geographic dataset. Water and foreign land are also subdued; evaluate whether the transition feels natural. No administrative clipping.
- Preserve all building coordinates, marker geometry, road geometry, category/collection data and tap targets. Day/Night changes update the overlay neutral color.
- Next: Study B surface separation; C quieter markers and Sketch; D icon-only UI. Keep key hue selection open.
- Preview and visual verification are required before adoption.
