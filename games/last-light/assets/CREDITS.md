# Credits for outside files

Everything here is CC0 (public domain) from Poly Haven, https://polyhaven.com/license . No attribution is required; this
list is kept so every file can be traced. Untouched downloads are in `game/assets/src/` (not shipped). What ships is a
smaller copy made by the script named in the last column.

| Poly Haven asset | Page | Used for | Shipped as | Made by |
|---|---|---|---|---|
| autumn_field (HDRI) | https://polyhaven.com/a/autumn_field | sky, horizon, all scene lighting and reflections | `sky/autumn_field_env.hdr`, `sky/autumn_field_4k.jpg` | `blender/tools/prep_tex.py` step (see DISCUSSION turn 3) |
| asphalt_track | https://polyhaven.com/a/asphalt_track | racing surface | `tex/asphalt_track_*.jpg` | `blender/tools/prep_tex.py` |
| asphalt_pit_lane | https://polyhaven.com/a/asphalt_pit_lane | pit lane | `tex/asphalt_pit_lane_*.jpg` | same |
| brushed_concrete | https://polyhaven.com/a/brushed_concrete | aprons, slabs, base of the painted wall | `tex/brushed_concrete_*.jpg`, inside `tex/wall_paint.jpg` | `blender/tools/prep_tex.py`, `blender/tools/prep_marks.py` |
| concrete_block_wall | https://polyhaven.com/a/concrete_block_wall | pit building walls | `tex/concrete_block_wall_*.jpg` | `prep_tex.py` |
| corrugated_iron | https://polyhaven.com/a/corrugated_iron | stand back sheet, roller doors, press box | `tex/corrugated_iron_*.jpg` | same |
| grass_medium_01 (model) | https://polyhaven.com/a/grass_medium_01 | ALL the grass since turn 5: its tufts are scattered over the soil photo and rendered top-down into the two ground pictures, and rendered side-on into the clump cards | `tex/lawn_lush.jpg`, `tex/lawn_thin.jpg`, `props/grass_cards.webp` | `blender/render_lawn.py`, `blender/render_grass_cards.py`, `blender/tools/prep_ground.py` |
| brown_mud_02 | https://polyhaven.com/a/brown_mud_02 | bare soil patches, the soil under the thin grass, ground relief | `tex/brown_mud_02_diff.jpg`, `tex/brown_mud_02_nor_gl.jpg`, inside `tex/lawn_*.jpg` | `blender/tools/prep_ground.py`, `blender/render_lawn.py` |
| withered_grass | https://polyhaven.com/a/withered_grass | dry straw patches | `tex/withered_grass_diff.jpg` | `blender/tools/prep_ground.py` |
| tree_small_02 (model) | https://polyhaven.com/a/tree_small_02 | far trees (rendered to cards) | `props/tree_card_a.webp`, `props/tree_card_b.webp` | `blender/render_tree_cards.py` |
| dirty_concrete | https://polyhaven.com/a/dirty_concrete | figure-8 bridge concrete (girders, piers, abutments, slope paving): tone and grain of the photo, formwork joints, tie holes and rain streaks drawn on top | `tex/bridge_concrete_*.jpg` | `blender/tools/prep_bridge_tex.py` |

Downloaded but not used: leafy_grass (retired in turn 5), grass_ground, dry_mud_field_001, sparse_grass, precast_concrete_wall, painted_concrete, concrete_floor_worn_001 (textures),
concrete_road_barrier, old_tyre (models).

Made by us in code (no outside source): `tex/road_marks.jpg`, the paint/scuff layer of `tex/wall_paint.jpg`,
`tex/chainlink.png`, `tex/paint_wear.png`, `tex/contact_shadow.png`, `tex/ground_noise.png`, `tracks/oval_sun.png` and `tracks/eight_sun.png` (baked sun shadows),
every GLB in `cars/` and `tracks/`, `props/people.glb` (crowd prototypes, pit crew, pit equipment, starter's stand) and
`props/signs.jpg` (bay numbers, venue name, banners). The banner names are invented: VANTRIQ OIL, OKAVA TYRES, LUMARA ENERGY,
HARLOWE & PINE TOOLS, BRISKET HOLLOW DINER. They were not checked against real trademarks (no web search was done); check before publishing.
The number plate "SC 614 R" and the "VESPER" script on the coupe are invented too.

Three.js 0.170.0 (MIT licence) is served from `game/vendor/three/` (Astra's local copy, licence included). Both pages use the same import map.

## People (turn 7)
- **MakeHuman base mesh, targets and rigs** through the MPFB add-on for Blender, and the **MakeHuman system assets pack**
  (skins, clothes, shoes, hair, eyebrows, eyes): CC0. Source: https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
  (each asset file carries the note "explicitly released as CC0 in september 2020", copyright holders Data Collection AB, Joel Palmius, Jonas Hauquier).
  Unpacked in `game/assets/src/makehuman/pack` (never shipped). Shipped pieces made from it by our scripts:
  `props/people.glb` (posed crew, marshal, spectators), `props/people_atlas.webp` (their skin, cloth, hair in one picture),
  `props/crowd_cards.webp` (eight seated people rendered from three sides).
  Two of the pack's T-shirts carry the MakeHuman figure logo; they appear only in the crowd pictures at a size where it cannot be read.

## Turn 12 additions (all made here from the same CC0 sources; nothing new was downloaded)
- `props/crew_rig.glb`: the moving pit crew. MakeHuman base mesh, `male_casualsuit01`, `shoes03` and the `game_engine` skeleton (CC0, same pack as above),
  our own helmet, wheel gun and fuel churn. Made by `blender/build_crew_rig.py`. It uses the picture `props/people_atlas.webp`.
- `props/stand_cards.webp` + `.json`: the same eight people as the seated crowd, standing, rendered from four sides (`blender/render_stand_cards.py`,
  `blender/tools/prep_crowd.py stand`). The two MakeHuman-logo T-shirts appear here too, a few pixels across in the game.
- Rain, spray, lamp glow, wet-road streaks, the night sky and the Highline spectator walkways are drawn in code (`render/weather.mjs`, `render/people.mjs`): no files.
