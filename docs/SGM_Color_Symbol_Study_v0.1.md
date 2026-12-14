# SGM / Color & Symbol — Study 01

Status: Reduction, 2026-12-14. Study branch only; no appearance change intended.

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

## Next
Monochrome study: compare current map hierarchy with neutral Sketch marks before selecting the key hue. Evaluate overview density, selection, tap targets, Day/Night, and saved/visited recognition. The new palette and symbol geometry are not yet approved.
