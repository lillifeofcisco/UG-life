# UGVerse · University of Ghana

Open `index.html` in a desktop browser, or use the single-file build. Choose Free roam, First person or Top view. Walk around campus, visit student spaces and take on missions. The local copy of Three.js r128 makes the game playable offline; if WebGL cannot initialise, the game switches to its overhead canvas map.

Use WASD, arrow keys or the on-screen joystick to move; drag to look around. Press E to interact, F to start missions or talk, R to punch and C to block (students fight back and security comes), B for the bag, Shift to run, Space to jump or brake (at the pool: E dives in, Space goes under and back up, E changes stroke or climbs out), V to change camera, M for the full map, Q for the phone and P to pause.

## New and updated systems

- `js/campus-art.js` contains the shared title illustration, campus footway, crossings, planted verge, signs, notice board, kiosk and JQB entrance.
- `js/world.js` and `js/vehicles.js` incorporate the earlier NPC traffic patch with updated crossing checks. The shared renderer uses diffuse asphalt and omits the environment reflection pass to avoid excessively bright roads.
- `css/style.css` contains the title screen, shared game UI and responsive controls. `vendor/` contains Three.js r128 and its MIT license.

## Building and testing

Run `node tools/make-single-file.js` (or `npm run build`) from the extracted folder to produce `UGVerse.html`. No build step is required to play.

Run `npm test` (or `node tests/run.cjs`) to run every test in `tests/`. Nothing needs installing beyond Node 18 or newer. `npm run test:quick` skips the 60-second campus traffic simulation, and `node tests/run.cjs student phone` runs only the files whose names contain those words. Each file also runs on its own, for example `node tests/phone.test.cjs`.

- Game logic: `student.test.cjs` (stats, saves, lectures, exams), `phone.test.cjs` (phone apps, rides, feed, calls, jobs), `interact.test.cjs` (doors, stairs, seats, bag, food, tills, ATM, charging) and `actions.test.cjs` (vehicles and missions). They load the real game files into Node through `tests/lib/game-vm.cjs`, which stands in for the page, so no browser is needed.
- Fights: `fight.test.cjs` checks punching, blocking, who fights back or runs, losing, hitting guards and that a fight always starts a chase.
- Hustle and security: `hustle.test.cjs` checks sales, credit, orders and upgrades, what guards can see, the stars, hiding and getting caught.
- Traffic: `traffic.test.cjs` for isolated checks and `campus.test.cjs` for a campus-wide simulation (three seeds, 60 seconds each; it fails if any driver is stuck for 20 seconds).
- Walking and IK: `standing-ik.cjs`, `terrain-ik.cjs`, `walking-ik.cjs`, `stair-ik.cjs`, `running-ik.cjs`, `relaxed-walk.cjs` and `grounding.test.cjs`.
- Bug fixes and polish: `phase1-bugs.test.cjs` (Phase 1 regressions) and `phase4-visuals.test.cjs` (clocks, kiosk phone, pause menu, puddles).
- Buildings and cars: `blueprints.test.cjs` checks that every building fits its plot and can be reached on foot, that the Diaspora halls work, and that the car shapes fit their footprint.
- Legon Hill: `hill.test.cjs` checks the ground, the stairs, the walls and the roads on the hill, and that people find their way up and down it.
- Swimming: `swimming.test.cjs` checks the rules (depths, ways in and out, breath, speeds, strokes) and `swimming-3d.test.cjs` checks the pool, the body and the camera in a browser.
- Social and saves: `social-save.test.cjs` checks friend meetings, save defaults and remembered acquaintances in headless Chromium (needs Playwright).

New test files are picked up automatically: put a `.cjs` file in `tests/` (shared helpers go in `tests/lib/`). Tests that need Playwright are reported as skipped when it isn't installed.

## Design notes

`notes/` is the UGVerse design notebook, copied from the UGVerse Obsidian vault. Start at `notes/Home.md`; it links to every place, person, mission and system note, and to the devlog. Before working on a feature, read the notes it touches. When the work is done, add a dated entry under `notes/Devlog/` and link it from `Home.md`. Ideas for what to build next go in `notes/Ideas.md`. The folder opens as-is in Obsidian, and the `[[wiki links]]` resolve by note name.

## Where things are

| File | What's in it |
| --- | --- |
| `index.html` | The page: menus, buttons and the list of game files |
| `css/style.css` | All the styles |
| `js/setup.js` | Canvases, map coordinates and small helpers |
| `js/blueprints.js` | The shape of every building, drawn once and used by the 3D view, the flat map, the walls and the printed blueprints |
| `js/hill.js` | The shape of the land on Legon Hill: terraces, stairs, courts and their heights |
| `js/hill-garden.js` | The gardens on the hill: fountain, stone walls, hedges, pools, benches and trees |
| `js/hill-paths.js` | How people find their way up and down the hill |
| `js/map.js` | Roads, buildings, open areas, trees and lamps |
| `js/campus-art.js` | Shared campus paths, signs, crossings and scenery |
| `js/vehicles.js` | Cars, taxis, trotros, okadas, traffic and driving |
| `js/people.js` | Students on foot, and how you move in each camera |
| `js/missions.js` | The five missions |
| `js/state.js` | Saving, sounds, camera settings and HUD helpers |
| `js/body.js` | Bodies, faces, hair, clothes and backpacks; walk, run, sit and jump animations; the skeleton used in 3D; the character designer |
| `js/physics.js` | Walking speed-up, footsteps, stamina and breathing, jumping and landing, car suspension and crashes, rain, puddles and wind |
| `js/controls.js` | Keyboard, mouse and touch controls |
| `js/actions.js` | Getting in and out, the horn, running missions, pause and title screens |
| `js/student.js` | Health, hunger, energy, academic performance, MoMo, GPA, reputation and level; eating, sleeping, studying, exams, lectures and exercise |
| `js/npc.js` | People with names, personalities, routines and memories; friends who call; vendors who haggle; lecturers; help requests and unlockable missions |
| `js/phone.js` | The smartphone and its ten apps |
| `js/hustle.js` | Selling mobile data: stock, buyers, prices, credit, phone orders, hall loyalty and the Hustle app |
| `js/security.js` | Campus security: the wanted stars, what guards can see, how they chase you, hiding and getting caught |
| `js/fight.js` | Fist fights: punching, blocking, students who fight back or run, and losing |
| `js/interact.js` | Things you do with your hands that take a moment: doors and going inside, stairs, benches and chairs, shops and tills, eating and drinking, the ATM, your bag, charging your phone, knocking on friends' doors, and the rooms inside the halls, the mall, the bookshop and Balme |
| `js/pool.js` | The swimming pool's rules: the moving water, wading, diving, swimming, holding your breath and climbing out, and every stroke as body movements |
| `js/world.js` | Spawning traffic and people, and the per-frame update |
| `js/draw2d.js` | The flat map used when the 3D view can't load |
| `js/lighter3d.js` | What each graphics setting draws, and leaving out what you can't see |
| `js/view3d.js` | The 3D world (three.js): sky, light, ground, trees, and graphics settings |
| `js/buildings3d.js` | Turns the blueprints into the 3D buildings: wall and window finishes, roofs, signs and clocks |
| `js/vehicles3d.js` | The cars, taxis, trotros and okadas in 3D, shaped after real models |
| `js/hill3d.js`, `js/hill-garden3d.js` | The hill and its gardens in 3D |
| `js/pool3d.js` | The pool in 3D: tiles, water that bends light and reflects the sky, splashes and bubbles, the swimmer's body and the camera in the water |
| `js/view3d-life.js` | People in 3D, your hands in first person, inside rooms, swinging doors, benches, rain and puddles, and the three cameras |
| `js/hud.js` | Minimap, full map and on-screen info |
| `js/screen.js` | Landscape play on phones: full screen, turning the screen sideways, and the turn-your-phone note |
| `js/main.js` | The game loop (loads last) |
| `tools/make-blueprints.js` | Prints the blueprints as a page, `Legon-Blueprints.html` |
| `tests/` | Automated checks; `npm test` runs them all (see Building and testing) |
| `package.json` | Shortcuts: `npm test`, `npm run test:quick`, `npm run build`. No dependencies |

The files load in the order listed in `index.html`, and each file can use what the files before it made.

To make a single-file copy of the game (for sharing), run `node tools/make-single-file.js`.
