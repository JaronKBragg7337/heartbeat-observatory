# Ashgrove roofs made in Blender (roof test, 12/9/2026)

The east-side row in Ashgrove (`world3/eastside.js`: Arcade, Gazette, Ashgrove TV, Studio, Sparks Hall,
Projects) gets its roofs from Blender instead of from two flat rectangles in code.

## What is in each roof

Built from the building's own footprint and wall height (nothing is placed by hand):

- a gable that sits on the wall tops, with eave overhangs (0.50 m) and rake overhangs (0.45 m front, 0.30 m back)
- roof thickness you can see: fascia boards along the eaves, barge boards up the rakes, a shingle edge on top, light soffits
- shingles: one picture (4 m along the eave, 2 m up the slope, ten courses), photographed in Blender from real
  little slabs (see below); a building marked `roofKind: "metal"` in `eastside.js` (today: the Studio) gets a
  standing-seam metal roof with real seams every 0.45 m, and its coded fallback roof uses the town's metal roofing too
- a stepped ridge cap (one cap shingle every 0.30 m), or a metal ridge flashing
- gutters on both eaves, each with a downspout that offsets back to the wall and kicks out at the ground
- a brick chimney with a cap, clay pot and lead flashing (Arcade, Gazette, Sparks Hall), a steel flue with a
  rain cap (Studio, Projects), a plumbing vent and two slant-back box vents (galvanised hood, dark louvred mouth), a collar round the TV mast
- timber knee braces under the front rake, a louvred gable vent
- the porch roof: a lean-to (0.14 fall per metre) that starts above the window heads and comes down onto the
  beam on the posts, with a 0.21 m fascia, a drip edge, two knee braces and a short flashing at the wall.
  It is taller at the wall than the old flat slab, so the .glb tells `eastside.js` where it ends (`extras.porch`)
  and the sign board sits just above it; the Studio's RECORDING light hangs under the porch eave
- weathering in the vertex colours: faint patches, streaks toward the eave, a damp dark eave band, a little
  green on the north slope, soot below the chimney, darker drip edges on the boards
- light in the vertex colours: soft sky light with one bounce off the ground and walls, gathered per vertex
  in Blender (96 rays each). The same gather makes a soft shade film on the walls under the eaves, the rakes
  and the porch roof.

## Files

| file | what |
|---|---|
| `ashgrove_roofs.glb` | the six roofs, one mesh each, in town coordinates (glTF 2.0, KHR_mesh_quantization) |
| `roof_shingle.jpg` | 1024 x 512 shingle picture, tiles every 4 m along the eave and 2 m up the slope |
| `roof_metal.jpg` | 256 x 256 painted-metal picture |
| `roofs.params.json` | footprints, heights, colours and roofing kind read out of `eastside.js`, plus what stands on each roof |
| `../roofs.js` | loads the .glb and hands it to the town's own Builder |
| `build/roof_params.mjs` | step 1: eastside.js -> roofs.params.json |
| `build/roofs.py` | step 2: Blender builds the roofs, gathers the light, checks they are closed, writes the .glb |
| `build/roof_tex.py` | the two pictures (Cycles on the GPU for the shingles) |
| `build/shots.mjs` | phone-size WebKit pictures + draw calls, triangles, frame time at fixed camera spots |
| `build/fallback_check.mjs` | the town comes up with the right roofs in six cases (file missing, broken, slow...) |

## Rebuild

From the repo root:

```bash
node world3/roofs/build/roof_params.mjs
"C:/Program Files/Blender Foundation/Blender 5.1/blender" -b --factory-startup --python world3/roofs/build/roofs.py -- C:/Users/lilli/Projects/ashgrove-roofs-work tex
python -m http.server 8772 --bind 127.0.0.1        # in another window
node world3/roofs/build/shots.mjs http://localhost:8772 AFTER
node world3/roofs/build/shots.mjs http://localhost:8771 BEFORE   # the main checkout served on 8771, same camera spots
node world3/roofs/build/fallback_check.mjs http://localhost:8772
node tools/inspector/inspect.js ashgrove           # the 49 town buildings (it does not reach the east side)
```

Leave `tex` off to keep the two pictures and only rebuild the .glb (about 15 s). The work folder is scratch
(a `roofs.blend` to open and look at, the raw shingle render). After a rebuild, bump `VER` in `../roofs.js`
and the `?v=` on the two script tags in `../index.html`.

## How it reaches the phone

`roofs.js` fetches the .glb while the town is still building. `eastside.js` waits up to 6 s for it, then puts
the triangles into the same chunk as the walls, so the phone draws them with the town's own shader. Two new
materials (the two pictures) and one shade film: about two more draw calls for the whole row. Trim, gutters,
brick, concrete and metal parts reuse the town's own materials.

If the file is missing, broken or slow, the old coded roof is drawn, exactly as before. `?roofs=code` forces
the old roofs for comparing.

## Roof check

The town's building inspector (`tools/inspector`) measures the 49 buildings under `world3/town/`; the east side
is built outside it. So `roofs.py` asks the same two questions of these six roofs on every build and stops with
an error if one fails: any hole from the sky (a ray every 0.2 m over the footprint), and any line of sight from
outside into the roof space (from all round, eye height to 25 m up).

## Textures and credit

Nothing was downloaded. Both roof pictures are made by `build/roof_tex.py`. No Poly Haven or other outside
texture is used, so there is nothing to credit. Everything here is CC0 like the rest of the site.

## Second pass (12/9, after the checker's list)

- porch roof raised and steepened so it no longer cuts the sign or the window heads; sign lifted clear of it
  (only when the Blender roofs are drawn); RECORDING light moved under the porch eave
- wall flashing above the porch shortened and darkened (it ran past the roof end as a dark tick)
- shingle picture: closer tab tones and twice as wide, so it no longer reads as a checkerboard from above;
  ridge cap steps lowered; the cloudy vertex shading on the slopes taken down to faint
- box vents rebuilt so they read as vents; chimney lead darkened; porch fascia thickened; metal ridge cap closed at the ends
- the wall shade film is exactly neutral on open wall. The grey blotches on the gable walls are the town's own
  siding texture: it is drawn fresh on every load and shows the same way with `?roofs=code`

## Not there yet

- (12/9 later: the 49 town buildings have Blender roofs now, see Part 2 below.)
- The town's shader has no sun shadows, so the roof does not throw a hard shadow; the wall shade is soft sky shade only.
- Checked in Playwright WebKit at 393 x 852 on the MSI, not on a real iPhone.

---

# Part 2: the town's own buildings (12/9/2026, later the same day)

The 49 founding buildings under `world3/town/` (and the 4 houses the town grows later) get Blender roofs too.
One second file, `ashgrove_town_roofs.glb`, one roof per building, each built from that building's own data
(footprint, where it stands, which way it faces, wall-top height, roof kind, pitch, colours).

## What each kind gets

Every roof keeps the exact top planes the coded roof had, so the town's own gable walls, chimneys, steeple
and cupola still meet it, and the building inspector's roof numbers cannot move.

- **gable** (30): roofing with a visible edge, barge boards up the rakes, fascia, boxed soffits with a return at
  each corner, ridge cap, gutters both eaves with a downspout each, a plumbing vent, box vents, a louvred vent
  high in each gable end, lead where the brick stack comes through. Farmhouses: standing-seam metal with real ribs.
- **hip** (9): four planes, hip caps and a ridge cap, fascia, soffit and gutter all round, two downspouts.
- **shed** (4): low eave with gutter, a board along the high edge, barge boards. The diner's pitch is too low
  for shingles (under 2 in 12), so it gets standing-seam metal.
- **flat** (5): a cap-sheet membrane (its own small picture) with dirt along the parapet and where water stands,
  a cant strip up the parapet, a cove under the oversailing parapet so it reads as a cornice, two scuppers
  with conductor heads and downspouts down the back wall, pipe vents; shops get a rooftop unit and a hatch,
  the Modern houses a skylight.
- **gambrel** (the barn): standing-seam metal, flashing at the break, trim up the end walls, a louvred ventilator on the ridge.
- **small roofs**: porch roofs (on one-storey houses they run on up into the main roof, so there is no slot
  behind them), door hoods, the two porticos (the library's is taller than its eave, so it runs back into
  the main roof as a cross gable), the chapel's spire, the A-frames' lower planes.
- **dormers**: the Cape Cods' data says three dormers; the coded ones sit hidden under the roof plane. Blender
  builds three real ones on the front slope (wall, window, cheeks, their own little roof).
- **light and weather**: the same per-vertex sky-light gather as part 1, the same soft wall shade under the
  eaves, the same faint streaks, damp eave band and a little green on the side away from the sun. A steep
  slope turned from the town's sun went near black under its thin sky light, so those planes are lifted.

The colours use the same value range as the east row, so the town reads as one place.

## Files (part 2)

| file | what |
|---|---|
| `ashgrove_town_roofs.glb` | 53 roofs in town coordinates, about 0.9 MB, about 27,000 triangles (336 to 886 a roof, median 480) |
| `roof_membrane.jpg` | 256 x 256 flat-roof cap sheet (19 KB), made with numbers only |
| `town.params.json` | the 49 founding buildings as the town generator makes them |
| `town.growth.json` | the 4 houses the town grows later (B50 to B53), read out of the real page with the clock set ahead |
| `build/params_of.mjs` | the one function that reads a building's roof data (used by both of the next two) |
| `build/town_params.mjs` | step 1: town generator (no browser) -> `town.params.json` |
| `build/growth_params.mjs` | step 1b: the page, clock years ahead, cut off from the network -> `town.growth.json` |
| `build/roofs_town.py` | step 2: Blender builds the roofs. Uses `roofs.py` as its toolbox (same soup, light, writer) |
| `build/perf.mjs` | mean draw cost at the same camera spots on two servers in turn |
| `build/webkit.mjs` | phone-size WebKit for the newer scripts |

`shots.mjs` takes the town's camera spots with `ROOF_SET=town`; `fallback_check.mjs` now checks the town too (11 cases).

## Rebuild (part 2)

```bash
node world3/roofs/build/town_params.mjs
node world3/roofs/build/growth_params.mjs http://127.0.0.1:8772 6      # only when the town's growth rules change
"C:/Program Files/Blender Foundation/Blender 5.1/blender" -b --factory-startup --python world3/roofs/build/roofs_town.py -- C:/Users/lilli/Projects/ashgrove-roofs-work/town tex
ROOF_SET=town node world3/roofs/build/shots.mjs http://127.0.0.1:8772 AFTER C:/Users/lilli/Projects/ashgrove-roofs-work/town/shots
node world3/roofs/build/fallback_check.mjs http://127.0.0.1:8772
node world3/roofs/build/perf.mjs http://127.0.0.1:8771 http://127.0.0.1:8772
node tools/inspector/inspect.js ashgrove
```

The Blender step takes about 5 seconds. After a rebuild bump `TOWN_VER` in `../roofs.js`, the `?v=` on the
`roofs.js` script tag and on the preload line in `../index.html`.

## How it reaches the phone (part 2)

Each face in the file says which of the town's meshes it goes into:

- `rf` the roofing: the building's own roof mesh (the one the x-ray camera lifts off). One material.
- `b` boards, soffits, wall shade: the town chunk, in materials the chunk already has. The wall shade rides in
  the town's own contact-shadow material (a place along the blob's radius gives any shade), so it adds no draw call.
- `dt` gutters, downspouts, vents, and every long thin strip (roof edges, ribs, undersides of boards): the
  chunk's detail mesh, drawn near buildings only.

A coded roof was two draw calls a building (roofing + soffit paint); a Blender roof is one. In the 19 camera
spots the draw calls went down by 0 to 25.

`roofs.js` starts fetching the file at page load (a preload line in `index.html`) and the town's first build
waits up to 5 s for it. A roof is used only on the building it was made for: same type, place, facing, wall
height and roof colour (its signature). Anything else (a house the file does not know, a missing, broken or
slow file, `?roofs=code`) draws the coded roof, building by building.

## Roof check (part 2)

The building inspector now loads the same file the page does and measures the Blender roofs
(`tools/inspector/ashgrove.js`; its summary says how many roofs were Blender and how many coded):
49 of 49 Blender, 0 roof holes, 0 roof gaps, and nothing else changed (60 clipping pairs before and after:
they are furniture). `world3/town/tools/baseline.js --check` and `tools/growth.js` still pass.

## Not there yet (part 2)

- The town's shader still has no sun shadows.
- Cost, measured in headless WebKit at 393 x 852 on the MSI, not on a real iPhone: draw calls down, triangles
  within 2 % either way, frame time the same within that harness's noise, but the timed readback of one
  frame is 0 to about 2 ms slower at the roof-heavy spots (it moves in steps of about 1.8 ms there, so the true
  cost is somewhere under one step). A real iPhone check is the open item.
- The bay window roof under the Victorians' porch, the school's bell cupola roof and the park gazebo keep
  their coded roofs. `world3/town/index.html` (the town on its own page) does not load `roofs.js`.
- If the town's growth rules change, B50+ may land somewhere else; those houses then draw coded roofs until
  `growth_params.mjs` and the Blender step are run again.
- With a Blender roof the barn and the diner are metal; their coded fallback is still shingle.
