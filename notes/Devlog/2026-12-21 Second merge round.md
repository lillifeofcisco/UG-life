---
tags: [devlog]
date: 2026-12-21
---

# 2026-12-21 Second merge round

PR 9 was merged into main, up to the swimming pool commit (40b05f8). It brings:

- The player's own student riding the okada.
- Every building redrawn from real photos and maps, the Diaspora halls, New N Block, and cars modelled on real ones.
- [[2026-12-21 A pool you can really swim in]].

The new Commonwealth Hall rebuild is still being built, so it was left out and will come as its own change.

Before merging, main was saved as the branch `backup/main-before-merge-2-2026-12-21`. With everything combined, `npm test` passed all 20 test files. The game and the single-file build both loaded, walked, switched cameras and opened the pause menu in headless Chromium, on desktop and phone-landscape sizes, with no errors.
