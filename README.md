# UG-life

Legon Life: an open-world campus game set around UG Legon.

How to play: open `index.html` in a web browser (double-click it), or in VS Code right-click it and pick "Open with Live Server" (Live Server extension). No install or server is needed. The 3D view loads three.js from the internet the first time; without internet the game falls back to a flat top-down map.

The game has three cameras that all show the same 3D world: behind your student (third person), through their eyes with your hands visible (first person), and an angled view from above. Press V, or the Camera button, to switch. On first play you design your own student, and you can change the look later from the pause menu.

## Where things are

| File | What's in it |
| --- | --- |
| `index.html` | The page: menus, buttons and the list of game files |
| `css/style.css` | All the styles |
| `js/setup.js` | Canvases, map coordinates and small helpers |
| `js/map.js` | Roads, buildings, open areas, trees and lamps |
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
| `js/phone.js` | The smartphone and its nine apps |
| `js/interact.js` | Things you do with your hands that take a moment: doors and going inside, stairs, benches and chairs, shops and tills, eating and drinking, the ATM, your bag, charging your phone, knocking on friends' doors, and the rooms inside the halls, the mall, the bookshop and Balme |
| `js/world.js` | Spawning traffic and people, and the per-frame update |
| `js/draw2d.js` | The flat map used when the 3D view can't load |
| `js/view3d.js` | The 3D world (three.js): sky, light, buildings, trees, vehicles, and graphics settings |
| `js/view3d-life.js` | People in 3D, your hands in first person, inside rooms, swinging doors, benches, rain and puddles, and the three cameras |
| `js/hud.js` | Minimap, full map and on-screen info |
| `js/screen.js` | Landscape play on phones: full screen, turning the screen sideways, and the turn-your-phone note |
| `js/main.js` | The game loop (loads last) |

The files load in the order listed in `index.html`, and each file can use what the files before it made.

To make a single-file copy of the game (for sharing), run `node tools/make-single-file.js`.
