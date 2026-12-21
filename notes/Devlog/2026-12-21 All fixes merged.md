---
tags: [devlog]
date: 2026-12-21
---

# 2026-12-21 All fixes merged

The five open fix branches were combined on one branch, tested together and merged into main:

- Phase 1 bug fixes and their regression checks (`tests/phase1-bugs.test.cjs`).
- Phase 4 visual polish: moving clock hands at the Great Hall and Balme, the phone on the mall kiosk counter, the landscape pause menu grid and road puddles (`tests/phase4-visuals.test.cjs`).
- [[2026-12-21 Traffic jams fixed]].
- [[2026-12-21 Friends you meet and saved acquaintances]].
- [[2026-12-21 Test runner and game logic tests]].

The only conflicts were in the README test list and this notebook's devlog list. The game code merged cleanly. With everything combined, `npm test` passed all 16 test files, and the game and the single-file build both started and walked in headless Chromium with no errors.

Before merging, main was saved as the branch `backup/main-before-merge-2026-12-21`, so the old game can be restored from there.
