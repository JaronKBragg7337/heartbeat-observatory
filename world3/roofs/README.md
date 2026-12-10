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
  high in each gable end, lead where the brick stack comes through. Farmhouses: standing-seam metal (the seams
  are in the picture `roof_metal_seam.jpg`, one every 0.5 m; see Cost below for why they are not real ribs).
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
  the main roof as a cross gable), the chapel's spire, the A-frames' lower planes, the Victorians' bay-window roof.
- **dormers**: the Cape Cods' data says three dormers; the coded ones sit hidden under the roof plane. Blender
  builds three real ones on the front slope (wall, window, cheeks, their own little roof, a lead valley line).
  Their roofs are a touch quieter than the slope they stand on, so from high up they read as part of the roof.
- **light and weather**: the same per-vertex sky-light gather as part 1, the same soft wall shade under the
  eaves (the top 0.6 m of each wall), the same faint streaks, darker toward the eave, and a little green on the
  side away from the sun. A steep slope turned from the town's sun went near black under its thin sky light,
  so those planes are lifted.

The colours use the same value range as the east row (roofing 0.42 to 0.48, hue halved), so the town reads as
one place. The first pass left the blue slate on the Tudors and Colonials at 0.376, which read navy next to
the east row; that is fixed.

## Files (part 2)

| file | what |
|---|---|
| `ashgrove_town_roofs.glb` | 53 roofs in town coordinates, 663 KB, 14,044 triangles (145 to 454 a roof, median 251) |
| `roof_membrane.jpg` | 256 x 256 flat-roof cap sheet (19 KB), made with numbers only |
| `roof_metal_seam.jpg` | 512 x 256 metal pan with the standing seams drawn in (20 KB), made with numbers only |
| `town.params.json` | the 49 founding buildings as the town generator makes them |
| `town.growth.json` | the 4 houses the town grows later (B50 to B53), read out of the real page with the clock set ahead |
| `build/params_of.mjs` | the one function that reads a building's roof data (used by both of the next two) |
| `build/town_params.mjs` | step 1: town generator (no browser) -> `town.params.json` |
| `build/growth_params.mjs` | step 1b: the page, clock years ahead, cut off from the network -> `town.growth.json` |
| `build/roofs_town.py` | step 2: Blender builds the roofs. Uses `roofs.py` as its toolbox (same soup, light, writer) |
| `build/perf.mjs` | mean readback time per displayed frame at the same camera spots on two servers in turn (coarse: it moves in steps) |
| `build/burst.mjs` | the fine cost meter: draws the town's frame 40 times in a row and times the lot (good to about 0.05 ms) |
| `build/webkit.mjs` | phone-size WebKit for the newer scripts |

`shots.mjs` takes the town's camera spots with `ROOF_SET=town`; `fallback_check.mjs` now checks the town too (11 cases).

## Rebuild (part 2)

```bash
node world3/roofs/build/town_params.mjs
node world3/roofs/build/growth_params.mjs http://127.0.0.1:8772 6      # only when the town's growth rules change
"C:/Program Files/Blender Foundation/Blender 5.1/blender" -b --factory-startup --python world3/roofs/build/roofs_town.py -- C:/Users/lilli/Projects/ashgrove-roofs-work/town tex
ROOF_SET=town node world3/roofs/build/shots.mjs http://127.0.0.1:8772 AFTER C:/Users/lilli/Projects/ashgrove-roofs-work/town/shots
node world3/roofs/build/fallback_check.mjs http://127.0.0.1:8772
node world3/roofs/build/burst.mjs http://127.0.0.1:8771 http://127.0.0.1:8772      # main checkout on 8771, this one on 8772
node world3/roofs/build/perf.mjs http://127.0.0.1:8771 http://127.0.0.1:8772
node tools/inspector/inspect.js ashgrove
```

The Blender step takes about 5 seconds. After a rebuild bump `TOWN_VER` in `../roofs.js`, the `?v=` on the
`roofs.js` script tag, and `ver` in the small fetch script in `../index.html` (the two must be the same; if they
are not, `roofs.js` just fetches the file itself).

## How it reaches the phone (part 2)

Each face in the file says which of the town's meshes it goes into:

- `rf` the roofing: the building's own roof mesh (the one the x-ray camera lifts off). One material.
- `b` boards, soffits, wall shade: the town chunk, in materials the chunk already has. The wall shade rides in
  the town's own contact-shadow material (a place along the blob's radius gives any shade), so it adds no draw call.
- `dt` gutters, downspouts, vents, and every long thin strip (roof edges, ridge and hip caps, valley lines):
  the chunk's detail mesh, drawn near buildings only.

A coded roof was two draw calls a building (roofing + soffit paint); a Blender roof is one. In the 19 camera
spots the draw calls went down by 2 to 26 and the triangles in view by 0.5 to 3.5 %.

The file is fetched once: a small script in `index.html` starts the fetch before the town's scripts load and
hands it to `roofs.js` (`window.__ashTownRoofs`). The first version used `<link rel="preload">`; Safari did not
reuse it, so the file came down twice. `fallback_check.mjs` now fails if either roof file is asked for twice.
The town's first build waits up to 5 s for the file. A roof is used only on the building it was made for: same
type, place, facing, wall height and roof colour (its signature). Anything else (a house the file does not
know, a missing, broken or slow file, `?roofs=code`) draws the coded roof, building by building. A missing
roof picture sends only the roofs that use that picture back to code (shingle picture gone: the 39 shingle
roofs are coded, the 5 metal and 5 flat ones stay).

## Cost (part 2): what was slow, and what fixed it

The first pass drew fewer triangles in fewer draw calls and was still slower. `burst.mjs` (one frame's work
to about 0.05 ms) showed why: 0.6 to 1.3 ms a frame more than the coded roofs, all of it gone with
anti-aliasing switched off. The page draws with 4x anti-aliasing, and a pixel that a triangle EDGE crosses is
shaded once for every triangle touching it. So what costs is not triangles, it is edges on screen: a fine
roofing grid, and long strips a few centimetres wide (standing-seam ribs, caps, board undersides).

- Roofing grid 2.6 m -> 9 m: a slope is one or two cells wide. The shingle picture carries the fine detail;
  the vertices only carry the slow weathering (darker toward the eave, streaks, green on the shaded side).
- Standing seams moved from real ribs into the picture (`roof_metal_seam.jpg`). 60 ribs in view cost about
  half a millisecond.
- Ridge and hip caps moved to the near-only detail mesh; board undersides 2.5 cm wide dropped.
- Wall shade: one row, the top 0.6 m of the wall, instead of three rows 1.5 m deep.
- `town/render/main.js`: when the camera is above 5 m the per-building roof meshes are drawn before the rest
  of the town instead of after. From above a roof hides the ceilings and wall tops under it, and drawn first
  the graphics card skips shading those. This helps coded roofs just as much; at street level nothing changes.
  Not pixel-identical (12/9 pre-ship check): where two surfaces sit at exactly the same depth (eave, soffit,
  chimney-base and parapet edges) the winner can flip, changing 1-3 px clusters, up to about 0.03% of the
  pixels on a phone view (0.11% on a desktop high view). Judged invisible at phone size and kept for the speed.

Main (ab54d12b) against this branch, headless WebKit 393 x 852 at 2x on the MSI, milliseconds for one frame
(`burst.mjs`, mean of 3 rounds):

| spot | main | branch | change |
|---|---|---|---|
| square (street level) | 3.18 | 3.24 | +0.06 |
| houses (street level) | 3.08 | 3.01 | -0.08 |
| hip34 | 4.41 | 3.70 | -0.71 |
| flat34 | 6.97 | 5.44 | -1.52 |
| high | 4.59 | 4.13 | -0.47 |
| farm | 4.00 | 4.23 | +0.23 (rounds 3.92 / 4.53 / 4.25 against 3.88 / 4.03 / 4.10; against coded roofs on the same files: 3.86 -> 3.92) |
| diner | 3.81 | 3.19 | -0.62 |
| back | 7.73 | 4.83 | -2.91 |

With the same draw order on both sides (`?roofs=code` against Blender roofs on this branch) a Blender roof
costs between -0.3 and +0.2 ms, except looking down on a flat roof with its rooftop kit (flat34: +0.56).

## Roof check (part 2)

The building inspector now loads the same file the page does and measures the Blender roofs
(`tools/inspector/ashgrove.js`; its summary says how many roofs were Blender and how many coded):
49 of 49 Blender, 0 roof holes, 0 roof gaps, and nothing else changed (60 clipping pairs before and after:
they are furniture). `world3/town/tools/baseline.js --check` and `tools/growth.js` still pass.

## Not there yet (part 2)

- The town's shader still has no sun shadows.
- All cost numbers are headless WebKit at 393 x 852 on the MSI, not a real iPhone. An iPhone's graphics chip
  sorts out hidden surfaces itself, so the roofs-first win may be smaller there, and how much its anti-aliasing
  charges for edges is not measured. A real iPhone check is the open item.
- Two spots are not faster than main: the square (+0.06 ms, 2 %) and the farm (+0.06 to +0.23 ms).
- The standing seams are drawn, not built: close up at a low angle they have no relief (part 1's Studio does).
- The school's bell cupola keeps its coded roof: it is already metal in its own material, not the old
  near-black shingle. `world3/town/index.html` (the town's own inspection page) does not load `roofs.js`
  and shows the generator's coded roofs.
- If the town's growth rules change, B50+ may land somewhere else; those houses then draw coded roofs until
  `growth_params.mjs` and the Blender step are run again.
- With a Blender roof the barn and the diner are metal; their coded fallback is still shingle.
