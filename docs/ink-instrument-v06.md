# Ink instrument — v06 experimental branch

The v05 change was reverted in full on `design/unified-icon-family-v01`. This independent experiment starts from restored v04, not from v05.

## Invariants
- The map is the paper. No resting UI panel, individual white bubbles, visible tool names, or instructions covering the canvas. Accessible names, focus indication, search/data text and existing information views remain.
- One common horizontal tool axis, with aligned top/bottom edge columns. Settings/Locate sit outside the four central tools. The compass appears on the Locate axis only when rotated. One contextual action appears above the chosen tool, not a second permanent menu.
- One round pen, 24-unit geometry, common stroke/Ink and deterministic edge variation. Deliberately varied Bézier paths, not noisy decorative illustrations. Filled location arrow becomes an outline; simplify weather, sliders/settings and north needle. The star, check and pen replace eye/foot metaphors. The map still uses very small solid building points as a deliberate scale exception.
- In Save/Visited modes the same star/check geometry is used as the map mark. Only at street scale with a clearly closer target does one tap toggle the mark; at overview or dense points retain the building preview. The old saved/visited list and full details remain available. A second intentional tap reverses a mark; a rapid double click is suppressed for the same place. Record dates and personal notes are not removed by unmarking.
- In Notes mode tap the map to begin writing near the position; save/cancel are marks, not words. The temporary textarea is transparent with an ink baseline; keyboard offset clamps it into view. A new note can also be added at map center using the context +. Full text and edit/delete remain available from a contextual index. Map labels appear with closer zoom; no persistent yellow pill. Notes stay device-local/private and separate from building notes.
- The approach is a prototype, not a proven usability claim: direct manipulation (Shneiderman, https://www.cs.umd.edu/users/ben/about.html) and progressive availability of controls; IORAMA Graintouch (https://www.iorama.studio/press/graintouch) as an instrument/canvas reference, not a source of copied assets.

## Verify before any merge
Day/Night EN/JA; 320/390/430px and landscape; actual visual alignment and texture at device pixel ratio; map zoom and close/dense hit cases, accidental double taps, reversing a mark; no data edits in browse; note anchor and iPhone keyboard, tap/edit/delete/list and focus; local persistence; no added labels/panels. Test only disposable data on this preview origin. All mark shapes, displacement, hit thresholds and layout are candidates; revisit them after handling the actual map.
