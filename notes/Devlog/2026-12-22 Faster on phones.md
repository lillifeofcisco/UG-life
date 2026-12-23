---
tags: [devlog]
date: 2026-12-22
---

# 2026-12-22 Faster on phones

The game was slow on an iPhone 13. The new campus map was not the main reason: the version before it was almost as heavy (about 1.9 million triangles a frame at the start, 2.0 million after).

**What was slow**
- Every tree on campus was drawn all the time, twice, even the ones behind you.
- Ten people who live inside rooms were drawn in a corner of the map all the time, because of a small bug.
- Phones got the same heavy shadows as computers.

**What changed**
- Only what you can see is drawn, and phones start on a new Medium setting. See [[Graphics and speed]].
- The 3D shaders are prepared while the title screen shows, to avoid hitches when something first comes into view. Loading takes a little longer because of this.

Tried on an iPhone 13 the same day: okay for now. No frame rate was measured on it. Tests: `tests/lighter-3d.test.cjs` is new. Saves still load.
