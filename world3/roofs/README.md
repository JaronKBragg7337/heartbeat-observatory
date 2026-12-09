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

- Only the east-side row. The 49 town buildings still have coded roofs.
- The town's shader has no sun shadows, so the roof does not throw a hard shadow; the wall shade is soft sky shade only.
- Checked in Playwright WebKit at 393 x 852 on the MSI, not on a real iPhone.
