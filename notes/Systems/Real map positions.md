---
tags: [system]
---

# Real map positions

Every building, open place and main road stands where it is on the real campus. The positions were read on Dec 22 from Google Maps, OpenStreetMap and satellite pictures.

- **How it works:** in `js/map.js` a place is written as `geo(E, N)`: metres east and north of a point just south of [[Balme Library]] (5.6516 N, 0.1870 W). `geo` turns that into the game map. To move a building, change those numbers.
- **Scale:** the campus keeps one scale, with two exceptions. The block round Balme is stretched, because the game's library is bigger than the real one, and the far north is squeezed about 15%.
- **Nudges:** two extra numbers move a place a little when the game's version would not fit beside its neighbour. Everything stays within 50 metres of its real spot, except the [[Swimming pool]] (65 metres), which is about twice its real size.
- **Legon Hill** has its own levels and is drawn bigger than life, so only the order of its buildings is real: see [[Legon Hill]].
- **Tests:** `tests/real-map.test.cjs` has its own list of real positions. It checks that every pair of places is the right way round, that each is on its real side of the roads, and that nothing stands in a lane.

**Still different from the real place**
- Buildings face north, south, east or west. The Diaspora halls, ISH and Jubilee Hall are really turned a little.
- The stadium is really longer from north to south.
- The [[Pent Hostel]] block stands for Pentagon blocks A and B, and [[African Union Hall]] for block C.

## Related
[[Roads]] · [[Buildings and blueprints]] · [[Campus walkway]]
