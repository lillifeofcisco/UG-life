---
tags: [devlog]
date: 2026-12-21
---

# 2026-12-21 Friends you meet and saved acquaintances

- **Friends at lectures:** if [[Esi]] is in the lecture you attend, she sits with you and says something. Friendship +3, once a day per place, plus +1 if you choose to sit with her.
- **Friends at events:** after you join the Friday Night Market jam or the Saturday match ([[Weekly events]]), every friend there joins you. Jam +5, match +4, plus +1 each if you stay with them. Esi now goes to the Friday jam; [[Kojo]] goes to both.
- Meeting friends checks mission unlocks, so it can unlock [[Esi's birthday surprise]] and [[Kojo's lost ID card]].
- **Save data:** bank balance (GH₵350), phone battery (82%) and the bag now start in the save defaults. Old saves get them on load, and a damaged value in a save is reset instead of breaking the game.
- **Acquaintances:** [[Campus students]] you've talked to or helped keep their name, trait and memory of you after you reload. Up to 40 are remembered.
- New test: `tests/social-save.test.cjs` (needs Playwright).
