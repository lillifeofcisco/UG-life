---
tags: [devlog]
date: 2026-12-21
---

# 2026-12-21 Traffic jams fixed

NPC traffic could freeze for good. In five 3-minute test runs with different random seeds, every run had a driver stuck for about 2 to 3 minutes, with cars queued behind it at the junction. There were five causes, and each one is fixed:

- **Main Gate trotro in the lane.** The trotro waiting at the [[Main Gate]] stuck about 5 units into the southbound lane at the junction. Drivers didn't count it as parked, so they never went round it. It now sits just off the lane. Drivers also treat any vehicle nobody is driving as parked, including a car you leave in the road.
- **Head-on stand-offs.** A driver cutting a corner out of a junction could end up nose to nose with an oncoming car, and neither ever moved. Now one of them reverses a short way and straightens up: the one further out of its lane goes back. Drivers pinned crooked against a parked car or the kerb back off the same way.
- **Two trotros on a narrow road.** On the 60-wide roads, two trotros don't fit side by side in their normal lanes. When they meet, both now keep further to their own side.
- **Junction held by a stuck driver.** One driver at a time goes through a junction ([[Vehicles]]). If that driver is stuck for over 8 seconds, the next one in the queue may now go.
- **Cars left overlapping after a crash.** If you crash into traffic and leave two cars overlapping, they can now drive apart. Before, each saw the other as a wall.

Result: in 12 three-minute runs with different seeds, the longest any driver was held up was about 14 seconds, and nobody overlapped. Waiting 5 seconds before passing a parked car is on purpose.

Tests: `tests/campus.test.cjs` now runs three seeds and fails if any driver is blocked or stands still for 20 seconds. `tests/traffic.test.cjs` has four new cases: a car left in the lane, two trotros meeting, and two crash-overlap cases. All of them fail on the old code.
