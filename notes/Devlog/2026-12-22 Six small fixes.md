---
tags: [devlog]
date: 2026-12-22
---

# 2026-12-22 Six small fixes

Found by a review from someone new to the game.

- **START on a sideways phone.** One tap opened the mission card and also pressed "Not now" under the finger, so the mission never started. The food menu had the same fault. A tap on an on-screen button now does one thing.
- **Bag label.** It sat on top of the mission text. It now goes under the mission box, on every screen size.
- **Start over.** It deleted your student in one click. It now asks first, and keeps that student: "Bring back your last student" on the [[Title screen and pause menu]] swaps them back.
- **Fainting.** You paid two hospital bills and lost six hours. Now it is one bill and three hours ([[Student stats]]).
- **Enter.** It pressed the last button you clicked again, such as Camera. Now it only does its game job ([[Cameras and controls]]).
- **Automatic Low graphics.** The speed check counted paused time and start-up, so a fast computer could be switched to Low for good. It now times only real play, once, and leaves your own choice alone.

If the game already switched you to Low by mistake, set Graphics back to High in the pause menu.

Tests: `tests/small-fixes.test.cjs` covers all six, with real touch taps at four phone sizes.
