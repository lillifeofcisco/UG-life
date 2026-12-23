---
tags: [system]
---

# Graphics and speed

The campus is much bigger than what you can see at once, so the game only draws what is in front of you and inside the haze.

- Trees, roads, walls and grass are cut into squares. Squares behind you or beyond the haze are left out.
- Trees far away have a simpler crown.
- Number plates, TAXI boards, benches and stalls are left out when they are too far to make out.
- People are only drawn when they are in view. People inside rooms are only drawn when you are in that room.

## Settings (in the pause menu)
| | High | Medium | Low |
|---|---|---|---|
| Starts on | computers | phones | nothing, only when the device is slow |
| Shadows | sharp | lighter, redrawn every second frame | none |
| How far you see | furthest | a bit less | least |
| Bushes and clouds | yes | yes | no |

The numbers are in `GFX` in `js/lighter3d.js`. `tests/lighter-3d.test.cjs` fails if a new building or plant makes the game too heavy for phones again.

## Related
[[Title screen and pause menu]] · [[Cameras and controls]]
