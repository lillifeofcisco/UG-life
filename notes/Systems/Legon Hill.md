---
tags: [system]
---

# Legon Hill

The west of the campus is a real hill since Dec 21. The land rises about 16 metres from the avenue to the [[Great Hall]], in steps: the fountain plaza, eight terraces, the garden, the forecourt, the courts of [[Commonwealth Hall]], and the Great Hall's court. The rest of the campus has the same ground as before.

- **The land** is in `js/hill.js`: one list of flat plots and flights of stairs, each with its height. Everything asks `landH(x,y)` for the height of the ground: people, cars, trees, lamps, shadows and cameras. To change a level, change its plot.
- **Walls:** where two plots meet at different heights, the edge stops you by itself, so you can't walk off a high wall. Cars can't use the stairs.
- **The gardens** are in `js/hill-garden.js`: the fountain, stone walls, hedges, pools, palms and big trees.
- **People find their way:** on the hill they work out a route by the stairs and doors (`js/hill-paths.js`). Everywhere else they walk straight, as before.
- **Saves** still work: the hill did not move when the campus was matched to the real map on Dec 22.
- The hill, like the campus, is squeezed: the real climb is longer.

Tests: `tests/hill.test.cjs` walks the ground, the stairs, the roads and the people.

## Related
[[Roads]] · [[Buildings and blueprints]] · [[Walking and running]] · [[Campus walkway]]
