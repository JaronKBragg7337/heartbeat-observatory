Corner Cafe - a 3D cafe game for the browser
============================================
Run: serve this folder with any static web server (no build step, no login, no paid services) and open index.html
  e.g.  python -m http.server 8000    then browse to  http://localhost:8000/
(It must be served, not opened as a file, because it loads models and textures.)  Heartbeat Observatory hosting: just drop the folder in.

Play: iPhone Safari held sideways (drag the left half to walk; gold button on the right acts), or a computer: WASD / arrows, Space or E = act,
Q or F = second action, B = shop, H = staff, M = map, Esc = menu.

Extras for testing: ?fresh (ignore the save)  ?notut (skip tutorial)  ?seed=N  ?hour=12  ?weather=rain  ?quality=low
Settings -> Debug view shows a 1 m grid, your position and a label with ID and coordinates on every placed thing (tap a label to pick it).
Clay view = plain grey with the real lights; Flat-light view = real materials under even light.

Folder: index.html, js/ (game), tex/ models/ people/ fonts/ vendor/ (assets). _dev/ holds the build notes, tests and screenshots and is NOT part of the download.
