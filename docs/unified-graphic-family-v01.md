# Unified graphic family v01

Decision: E06 Eyes (Explore / existing Pick up), T04 continuous footprints (Trace / existing Log), V04 two unequal rounded panels (Voices), and a Soft Arrow for location. These are shapes for a shared language, not four independent drawing systems.

- 24-unit SVG geometry; Stroke and Fill; currentColor; rounded line ends and joins. Existing Soft Polychromy tokens and map hierarchy are retained, without a new palette.
- Eyes are used for the existing saved-place collection and save actions; Trace for visited collection and visited actions. Search remains search. Current location and Locate use the same filled path and Ink. Existing collection data, storage, and geolocation are unchanged. CheckCircle remains a status indicator.
- No persistent UI backing or white outline. Motion is limited to interaction / location acquisition and respects reduced motion. The existing character source is kept for reference but is no longer mounted.
- Voices is a reusable glyph only; no live button, notes or sharing feature is added.
- Preview: `public/studies/graphic-family-v01.html` (standalone static specimen with 20–32px comparison and a schematic map; no real data). A deployed preview, when available, is at `/studies/graphic-family-v01.html`.
- Next: verify iPhone/Safari, day/night, selected vs unselected saved and visited controls, location permission handling, and keyboard/reduced motion. Then unify optical weight and ink texture across all existing paths. Voices and map-based Trace/Explore behaviour are separate experience work. The Soft Arrow here is a new normalization of the study shape, not a verified prior asset.

References: Josef Albers (color in context), Jacques Bertin (visual hierarchy), UMA/design farm (inclusive color and familiar motifs), IORAMA (organic illustration/interface), tldraw (controlled ink texture). No imported artwork or new dependencies.

## v02 — Common Ink

The selected E06/T04/V04 geometries are unchanged. `src/interactionSymbol.ts` is the shared material source: 24-unit space, 1.8-unit ordinary strokes, 2.2-unit map selection stroke, fixed seed 45, 0.38-unit edge displacement. A tiny dot is deliberately untextured: it must stay a legible point at street zoom. This is a scale exception, not a different visual style.

`InkSvg` now renders the utility glyphs, the new silhouettes, the category/perspective UI glyphs, and the existing static logo. The latter retains its previously approved path and 0.95-unit stroke; it uses the same texture scaled to the 52-unit viewBox. The loading animation retains its original trajectory and rounded stroke without a live texture filter to avoid per-frame filter costs. The selection ring and DOM location arrow use the same material definition. A colored outline rather than an opaque panel identifies selected record actions. No idle animation or new colors are added.

The updated mobile specimen compares the entire icon family at 20–32px, utility/category/perspective icons, Day/Night, and texture on/off. It uses a schematic map, not the real app. Check the actual app and specimen on iPhone Safari before merging. The filter is a subtle deterministic edge treatment, not a physical simulation of ink; tune only after visually testing at device pixel ratio.

The test suite now contains a shared-ink invariant test. Vercel builds are tracked separately from the test suite. Voices remains a glyph, and Explore/Trace map-first interaction and voice visibility/privacy remain separate product design work; no notes or public sharing data are created.

## v03 — Map-first experience pilot

The primary map stays visible. Search remains a basic tool and text search now dims nonmatching map buildings. Eyes toggles Explore, highlighting existing saved buildings without hiding other buildings; Trace toggles visited points and date-order connections. Both retain access to the original list/record view as secondary text actions. No collection data is migrated.

Trace lines express links between dated encounters, not routes. Existing visit dates lack times: connect adjacent dated groups only when each contains exactly one building, and show all visited points, including undated ones. Do not invent order within a day. The same day and undated points remain unconnected.

Voices is a supplementary control. Tap an arbitrary point on the map or use Add at center, write up to 80 characters, and edit/delete an existing voice via its map mark or the edit selector. The text is horizontal and uses the shared ink; MapLibre collision handling limits visual clutter. The separate browser localStorage key `sgm-map-voices-v1` stores up to 80 voices; no account, server, upload, public layer, or automatic sharing. Existing building notes remain separate. These are device/browser/origin-specific, and a later deployment on a different origin cannot read them. Public/other people's voices and visibility rules are intentionally unresolved.

This is an actual map pilot on the work branch, not a final product interaction decision. Verify touch hit targets, visible text, keyboard focus, date-order explanation, empty states, persistence after reload on the same origin, and Day/Night on iPhone Safari. Test with existing personal records or disposable local data; never prefill the real map with invented community voices. The graphic family study remains at /studies/graphic-family-v01.html.
