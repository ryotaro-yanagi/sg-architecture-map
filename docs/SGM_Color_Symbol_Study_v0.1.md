# SGM / Color & Symbol — Study 01

Status: Interaction Symbol System study implemented, 2026-12-14. Study branch only; ordinary URLs preserve the current appearance.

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
- User reviewed the Day/Night screenshots and approved proceeding with this focus approach.
- Preview and visual verification are required before adoption.

## Study B — Surface Separation
- `?study=surface` retains Study A's regional fade and adds only two geographic hues: blue-gray water, muted green vegetation. Land and building footprint neutrals, road colors/widths, UI and marker appearance remain as in Study A.
- Day water #D1E0E7 / nature #B6C4AC; Night water #30434E / nature #4D583F. Woodland derives from nature with 8% theme ink; park and grass share nature; waterways share water. These are provisional study values, not brand colors.
- Normalize green fill opacity to 1 in both appearances for a reliable comparison. School and hospital land-use polygons use the neutral building color instead of the grass color. Existing park/wood/grass geometry stays unchanged. Some inherited provider paints may still need review.
- Settings cycles Current → Mono → Focus → Surface → Current. Compare A and B on the same map camera and Day/Night.
- User preferred an achromatic geographic base with color placed selectively on top. Keep Study B as comparison, not the new default.

## Study C — Neutral Base / Color on Top
- All five variants share the regional focus and a revised achromatic base: Day water #DFDFDF / nature #BDBDBD; Night water #353535 / nature #505050. Institutional land use stays neutral; green layers use full opacity. No additional geographic hue. The map, UI and data are otherwise unchanged.
- `?study=neutral`: no study accent.
- `?study=accent-markers`: one shared architecture fill hue across all categories.
- `?study=accent-selection`: accent only on the enlarged selected architecture symbol.
- `?study=accent-record`: accent on saved/visited active glyphs and record counters in collection surfaces (not on map markers or PNG exports).
- `?study=accent-ui`: accent on the weather glyph and active search glyph. Keep logo and remaining UI ink neutral.
- Provisional key: Day #B74C56 / Night #EE929A. Same hue family, different lightness for the appearance; not approved branding. MRT and photos retain their existing colors.
- Settings now provides a direct study selector and preserves the camera on switching. Existing category data, tap targets and collection state remain unchanged. Review the variants on mobile, then proceed to Sketch geometry and icon-only controls.

## Study D — One Interaction Language
- User preferred less assertive architecture markers and identified both map markers and UI as interactive symbols. Keep sea, land and footprints achromatic, restore restrained vegetation, and reduce motorway contrast.
- `?study=interaction-base`: hybrid palette with existing pins and control surfaces. `?study=interaction`: identical geographic palette with new interaction symbols and reduced UI surfaces. Both retain Singapore Focus.
- A shared ink (Day #454545 / Night #D5D5D5) and rounded 2.2-unit line define the study controls and centered hand-drawn Sketch. Overview points become smaller (2.8–3.8 CSS px radius); street zoom displays a 23 px symbol box; selected symbol uses 37 px. Pale narrow stroke halo, no pin body. Category glyphs and data remain in other experience surfaces.
- Center both selected and unselected symbols on their geographic coordinate; retain the 26 px nearest-point hit radius and existing camera reveal / reduced-motion behavior. Preserve UI button sizes, keyboard focus, active rings and controls; only remove resting backgrounds from top weather and bottom map controls. Detail panels remain solid.
- Provisional geometry and nature colors, no approved key hue. Compare density, discoverability, selected marker placement, label collisions and icon visibility on mobile before adoption. No production or collection data change.
