# Unified graphic family v01

Decision: E06 Eyes (Explore / existing Pick up), T04 continuous footprints (Trace / existing Log), V04 two unequal rounded panels (Voices), and a Soft Arrow for location. These are shapes for a shared language, not four independent drawing systems.

- 24-unit SVG geometry; Stroke and Fill; currentColor; rounded line ends and joins. Existing Soft Polychromy tokens and map hierarchy are retained, without a new palette.
- Eyes are used for the existing saved-place collection and save actions; Trace for visited collection and visited actions. Search remains search. Current location and Locate use the same filled path and Ink. Existing collection data, storage, and geolocation are unchanged. CheckCircle remains a status indicator.
- No persistent UI backing or white outline. Motion is limited to interaction / location acquisition and respects reduced motion. The existing character source is kept for reference but is no longer mounted.
- Voices is a reusable glyph only; no live button, notes or sharing feature is added.
- Preview: `public/studies/graphic-family-v01.html` (standalone static specimen with 20–32px comparison and a schematic map; no real data). A deployed preview, when available, is at `/studies/graphic-family-v01.html`.
- Next: verify iPhone/Safari, day/night, selected vs unselected saved and visited controls, location permission handling, and keyboard/reduced motion. Then unify optical weight and ink texture across all existing paths. Voices and map-based Trace/Explore behaviour are separate experience work. The Soft Arrow here is a new normalization of the study shape, not a verified prior asset.

References: Josef Albers (color in context), Jacques Bertin (visual hierarchy), UMA/design farm (inclusive color and familiar motifs), IORAMA (organic illustration/interface), tldraw (controlled ink texture). No imported artwork or new dependencies.
