---
tags: [devlog]
date: 2026-12-22
---

# 2026-12-22 Hunger and energy last longer

Hunger and energy dropped too fast. A new student was starving after about 14 minutes and out of energy in about the same time, sooner when running.

**What changed**
- You can now play for a full hour of real time without eating or sleeping, even from a new game (65% hunger, 42% energy). From 100% hunger it is about two hours before the hungry warning.
- Running still costs extra energy, but much less.
- Time that passes in lectures, jobs, trips and sleep also makes you less hungry than before.
- Not changed: what food gives you, and the energy that studying, jobs, lectures and training cost.

See [[Student stats]]. Tests: `tests/student.test.cjs` plays an hour and checks it. Saves still load.
