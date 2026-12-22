---
tags: [system]
---

# Real map positions

Every building, open place and main road stands where it is on the real campus. The positions were read on Dec 22 from Google Maps, OpenStreetMap and satellite pictures.

- **How it works:** in `js/map.js` a place is written as `geo(E, N)`: metres east and north of a point just south of [[Balme Library]] (5.6516 N, 0.1870 W). `geo` turns that into the game map. To move a building, change those numbers.
- **Scale:** the campus keeps one scale, with two exceptions. The block round Balme is stretched, because the game's library is bigger than the real one, and the far north is squeezed about 15%.
- **Nudges:** two extra numbers move a place a little when the game's version would not fit beside its neighbour. Everything stays within 50 metres of its real spot, except the [[Swimming pool]] (65 metres), which is about twice its real size.
- **Legon Hill** has its own levels and is drawn bigger than life, so only the order of its buildings is real: see [[Legon Hill]].
- **From the videos:** on Dec 22, 138 videos of the campus were watched (the drone ones first) and compared with the game. That gave the split avenue, the roundabouts, the South and West Gates, and thirty new buildings: [[N Block]], Physics, Chemistry, Botany, Animal Biology, Nutrition, Biochemistry and WACCBIP, GCB Lecture Hall, Information Studies, Engineering Sciences, International House, the old Law Faculty, Performing Arts, [[Central Cafeteria]], the Business School's tan block, the annexes of Legon, Akuafo and Sarbah Halls, Valco Trust Hostel, a second ISH block, Banking Square and the Sports Directorate.
- **Tests:** `tests/real-map.test.cjs` has its own list of real positions. It checks that every pair of places is the right way round, that each is on its real side of the roads, and that nothing stands in a lane.

**Still different from the real place**
- Buildings face north, south, east or west. The Diaspora halls, ISH and Jubilee Hall are really turned a little.
- The N4 passes the avenue at the same level. The real one runs in a cutting under a bridge roundabout.
- The [[Swimming pool]] is 25 metres long, the real one 50.
- Left out because nobody could confirm the spot, or it lies past the edge of the map: Noguchi, the Diamond Jubilee Hall, the new Law complex, Yankah Hall (TF Hostel) and the UG Medical Centre.
- Some of the new places (Botany, Animal Biology, Nutrition, International House, Old Law, Performing Arts, Valco, Sports Directorate) are in the right spot, but their look is a guess in the campus style.

## Related
[[Roads]] · [[Buildings and blueprints]] · [[Campus walkway]]
