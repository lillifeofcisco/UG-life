---
tags: [devlog]
date: 2026-12-22
---

# 2026-12-22 Everything merged together

- The real-position map with the Business School, data selling, fist fights, the wanted stars, the six small fixes and the UGVerse name are now one game.
- A copy of the game from before is on the branch `backup/main-before-merge-3-2026-12-22`.
- Fixed while testing them together: if you were arrested, fainted or booked a ride while on [[Legon Hill]], you arrived in the air and fell, losing health. You now arrive on the ground.
- Checked on the new map: guards reach you outside every building, the police station has room at its door, and students want data near the Business School. See [[Campus security]] and [[Real map positions]].
- New test: `tests/security-map.test.cjs`.
