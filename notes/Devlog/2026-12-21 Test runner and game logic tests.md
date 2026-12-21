---
tags: [devlog]
date: 2026-12-21
---

# 2026-12-21 Test runner and game logic tests

- `npm test` now runs every test in `tests/` (`npm run test:quick` skips the 60-second campus traffic sim). No packages to install; it works with plain Node 18 or newer. `node tests/run.cjs phone` runs just the files with "phone" in the name.
- New tests cover the game's state logic, not just walking and traffic:
  - **student.test.cjs:** save defaults and old saves, stat limits, time passing, abilities, lectures, exams and levels, Mum's allowance, fainting ([[Student stats]], [[Lectures and timetable]]).
  - **phone.test.cjs:** every app screen, unread chats, asking Mum, Campus Ride, the feed, calls, the waakye pre-order and all four jobs ([[Phone apps]], [[Jobs and money]]).
  - **interact.test.cjs:** timed actions, going in and out of halls, the hall stairs, benches, the bag, buying and eating, the mall till, the ATM, battery and charging ([[Inside buildings]], [[Food and vendors]]).
  - **actions.test.cjs:** getting in and out of vehicles, every mission's steps, costs, passengers, fares, time-outs, rewards and half-pay replays, the horn and the pause menu.
- These tests load the real game files into Node with a pretend page (`tests/lib/game-vm.cjs`), so they run in a few seconds and need no browser. Tests that do need a browser (Playwright) are listed as skipped when it isn't installed.
- No game code changed.

## ES modules or a build step?

Not yet. The game opens straight from `index.html`, including from a downloaded folder, and browsers block ES modules on `file://` pages, so switching would mean always running a local server or adding a bundler. With 27 files that load in a known order, that cost isn't worth it today. Revisit when files start clashing over names or there are around 40 of them; the smallest step then is to write the files as modules and bundle them with esbuild into the same single file `tools/make-single-file.js` makes now.
