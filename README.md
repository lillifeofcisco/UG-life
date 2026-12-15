# UG-life

Legon Life: an open-world campus game set around UG Legon.

How to play: open `index.html` in a web browser (double-click it), or in VS Code right-click it and pick "Open with Live Server" (Live Server extension). No install or server is needed.

## Where things are

| File | What's in it |
| --- | --- |
| `index.html` | The page: menus, buttons and the list of game files |
| `css/style.css` | All the styles |
| `js/setup.js` | Canvases, map coordinates and small helpers |
| `js/map.js` | Roads, buildings, open areas, trees and lamps |
| `js/vehicles.js` | Cars, taxis, trotros, okadas, traffic and driving |
| `js/people.js` | Students on foot and walking |
| `js/missions.js` | The five missions |
| `js/state.js` | Saving, sounds and HUD helpers |
| `js/controls.js` | Keyboard, mouse and touch controls |
| `js/actions.js` | Getting in and out, the horn, running missions, pause and title screens |
| `js/student.js` | Health, hunger, energy, academic performance, MoMo, GPA, reputation and level; eating, sleeping, studying, exams, lectures and exercise |
| `js/npc.js` | People with names, personalities, routines and memories; friends who call; vendors who haggle; lecturers; help requests and unlockable missions |
| `js/phone.js` | The smartphone and its nine apps |
| `js/world.js` | Spawning traffic and people, and the per-frame update |
| `js/draw2d.js` | The top-down view |
| `js/view3d.js` | The first-person 3D view (three.js) and graphics settings |
| `js/hud.js` | Minimap, full map and on-screen info |
| `js/main.js` | The game loop (loads last) |

The files load in the order listed in `index.html`, and each file can use what the files before it made.

To make a single-file copy of the game (for sharing), run `node tools/make-single-file.js`.
