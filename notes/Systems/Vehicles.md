---
tags: [system]
---

# Vehicles

- **Car:** fastest.
- **Taxi:** a little slower.
- **Trotro:** big and slow.
- **Okada:** quick to speed up and turns sharply, but crashes hurt more. You can see your own student riding it.

## Models (since Dec 21)
Shapes follow the real cars' sizes and lines, and the game tells you which one you got into.
- **Cars:** Toyota Corolla, Toyota Vitz, Toyota RAV4. White private number plates.
- **Taxis:** Opel Astra, Toyota Vitz, Kia Picanto. Only the four wings are orange-yellow, as in Ghana, with a TAXI sign on the roof and yellow plates.
- **Trotros:** Mercedes 207 and Mercedes Sprinter, with a roof rack, a load and a saying on the back.
- Speed, size on the road and handling are the same as before. The shapes are in `js/vehicles3d.js`.

Traffic follows the roads. Cars have suspension, grip and crashes. Horn: H. Get in or out: E. Shift brakes when you're driving.

## Traffic (since Dec 19)
- Each vehicle has a real footprint, so traffic no longer drives through other vehicles or people.
- Drivers stop for you and other people on foot.
- One vehicle at a time goes through a junction.
- Drivers pass a stopped or parked vehicle on their own side, never head-on into oncoming traffic.
- A blocked driver can turn round and take another road.
- Vehicles parked at buildings stay parked.

## Unjamming (since Dec 21)
- A vehicle nobody is driving counts as parked, so traffic goes round a car you leave in the road.
- In a nose-to-nose stand-off, one driver reverses a short way and straightens up. The one further out of its lane goes back.
- Two trotros meeting on a narrow road both keep further to their own side.
- If the driver using a junction is stuck for over 8 seconds, the next one may go.
- The Main Gate trotro waits just off the road, clear of passing traffic.

## Roundabouts
Drivers go round to the right (anticlockwise from above). They give way to anyone already in the ring and wait for a gap; small circles take one vehicle at a time. People can walk on the islands and the planted strips, but the kerb stops cars. The code is `trafficRing` in `js/vehicles.js`.

## Related
[[Trotro mate]] · [[Roads]] · [[Physics and weather]] · [[2026-12-19 Walking systems and campus walkway]] · [[2026-12-21 Traffic jams fixed]] · [[2026-12-21 You show on the okada]] · [[2026-12-21 Buildings from real photos and new halls]]
