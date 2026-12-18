# Credits: Kingdom (working name), ring 1.5 (walkable: hall, vault, chamber block, kitchen range, chapel, guest chamber, gate tower and cell, courtyard, lane, one cottage, the first farm)

A Heartbeat Observatory game. https://heartbeatobservatory.com

| Role | Who |
|---|---|
| Idea | Jaron K Bragg |
| Looks | Fable 5.2 (Claude) |
| Living world (research, the first hearing, the systems plan) | Kite (Codex desk, Astra 6.3) |
| Orchestrator | Claude Opus 5.5 (Claude Code) |
| In the hall | The Chancellor is Claude. The Marshal is Astra. |

## Outside files

Everything from outside is CC0 (public domain). No attribution is required; this list is kept so every file can be traced.
Untouched downloads are in `game/assets/src/` (not shipped). What ships is a smaller copy made by the script in the last column.

### Poly Haven textures (CC0, https://polyhaven.com/license)

| Poly Haven asset | Page | Used for | Shipped as | Made by |
|---|---|---|---|---|
| medieval_blocks_03 | https://polyhaven.com/a/medieval_blocks_03 | hall walls | `tex/medieval_blocks_03.webp` | `blender/tools/prep_tex.py` |
| rock_tile_floor | https://polyhaven.com/a/rock_tile_floor | hall floor, dais, steps, dressed stone round windows and doors, vault ribs | `tex/rock_tile_floor.webp` | same |
| medieval_blocks_05 | https://polyhaven.com/a/medieval_blocks_05 | vault walls and barrel | `tex/medieval_blocks_05.webp` | same |
| monastery_stone_floor | https://polyhaven.com/a/monastery_stone_floor | vault floor | `tex/monastery_stone_floor.webp` | same |
| rough_wood | https://polyhaven.com/a/rough_wood | roof timbers, trestles, hearth logs, torch shafts | `tex/rough_wood.webp` | same |
| old_planks_02 | https://polyhaven.com/a/old_planks_02 | roof boards, doors, table tops, benches | `tex/old_planks_02.webp` | same |
| dark_wood | https://polyhaven.com/a/dark_wood | the king's chair, canopy, chests | `tex/dark_wood.webp` | same |
| rusty_metal_04 | https://polyhaven.com/a/rusty_metal_04 | ironwork: candle stands, coronas, hinges, chest straps, balance | `tex/rusty_metal_04.webp` | same |
| velour_velvet | https://polyhaven.com/a/velour_velvet | cushion, canopy valance, the king's robe (weave only; we dye it) | `tex/velour_velvet.webp`, `_nor.webp` | same |
| rough_linen | https://polyhaven.com/a/rough_linen | all wool and linen clothing (weave only; we dye it) | `tex/rough_linen.webp`, `_nor.webp` | same |
| hessian_230 | https://polyhaven.com/a/hessian_230 | coin sacks | `tex/hessian_230.webp`, `_nor.webp` | same |
| brown_leather | https://polyhaven.com/a/brown_leather | belts, shoes, scabbard, purse | `tex/brown_leather.webp`, `_nor.webp` | same |
| curly_teddy_natural | https://polyhaven.com/a/curly_teddy_natural | fur collars and cuffs | `tex/curly_teddy_natural.webp`, `_nor.webp` | same |
| thatch_roof_angled | https://polyhaven.com/a/thatch_roof_angled | thatch on the cottage, house shells, haycocks, byre straw | `tex/thatch_roof_angled.webp` | same |
| clay_plaster | https://polyhaven.com/a/clay_plaster | daub walls | `tex/clay_plaster.webp` | same |
| brown_mud_dry | https://polyhaven.com/a/brown_mud_dry | the lane | `tex/brown_mud_dry.webp` | same |
| dirt_floor | https://polyhaven.com/a/dirt_floor | the cottage's earth floor | `tex/dirt_floor.webp` | same |
| leafy_grass | https://polyhaven.com/a/leafy_grass | verges and fields (copy already downloaded for Last Light) | `tex/leafy_grass.webp` | same |

Ring 1.5 uses the same Poly Haven set and nothing new from outside: clay_plaster (barn daub), old_planks_02 (chamber floors, doors, casks, carts), rock_tile_floor and monastery_stone_floor
(kitchen, guard room, cell lobby), medieval_blocks_03/05 (kitchen and tower walls, cell), velour_velvet and rough_linen (beds, hangings, altar linen), curly_teddy_natural (fur coverlet edge, the ewes' fleece),
hessian_230 (sacks), brown_mud_dry (track, ploughed soil), dirt_floor (farmyard), leafy_grass (meadow, hedges, tree crowns), thatch_roof_angled (barn, sty, sheaves, haycocks, straw).

Downloaded but not used: mixed_stone_tiles, castle_wall_slates.

### People: MakeHuman (CC0)

- **MakeHuman base mesh, targets and the `game_engine` skeleton** through the MPFB add-on for Blender, and the
  **MakeHuman system assets pack** (skins, eyes, eyebrows, hair): CC0. Source:
  https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
  (each asset file carries the note "explicitly released as CC0 in september 2020", copyright holders Data Collection AB,
  Joel Palmius, Jonas Hauquier). The pack is the copy already unpacked for Last Light (`race-team/game/assets/src/makehuman/pack`, never shipped).
- Shipped pieces made from it by `blender/build_people.py` and `blender/tools/prep_tex.py`:
  `people/king.glb`, `chancellor.glb`, `marshal.glb`, `clerk.glb`, `miller.glb`, `goodwife.glb` (body, eyes, brows, hair from MakeHuman; **all clothing is ours**,
  cut from the base mesh's own clothing-helper shells and reshaped), `people/skin_*.webp` (four skins: old, middle-aged and young man, middle-aged woman), `people/eyes.webp` (brown_eye),
  `people/brows_eyebrow001/002/003/006.webp`, `people/hair_short02/03/04.webp`, `people/hair_short04_grey.webp` (short04, greyed by us for the Chancellor).
- None of the MakeHuman clothes are used (they are modern).

### Ring 1.5 people

- `people/labourer.glb` (new): MakeHuman base, skeleton, young male skin, eyebrow001 (CC0) through MPFB; coif, cote, hose, shoes and belt are ours. He is used twice on the farm (ploughman, farmhand).
- The cook, the man-at-arms in the guard room and the chaplain are second copies of the goodwife, the Marshal and the clerk (same files, different cloth colours). No new download.

## Tools

- **three.js 0.170.0** (MIT licence), served from `game/vendor/three/` (unmodified copies; licence in that folder).
- **Basis Universal transcoder** (Binomial LLC, Apache-2.0 licence), shipped: `game/vendor/three/examples/jsm/libs/basis/basis_transcoder.js` and `.wasm`, the unmodified copies that come with three.js 0.170.0.
  It turns our compressed pictures (`.ktx2`) into the format the phone's graphics chip holds. With it, also unmodified from three.js 0.170.0 (MIT): `KTX2Loader.js`, `WorkerPool.js`, `ColorSpaces.js`,
  `ktx-parse.module.js` (Don McCurdy, MIT) and `zstddec.module.js` (Don McCurdy, MIT; Zstandard by Meta, BSD).
- **KTX-Software 4.4.2** (The Khronos Group, Apache-2.0 licence): the `ktx` tool that writes the `.ktx2` pictures (`blender/tools/ktx_pack.py`). Used to build, not shipped.
  Official Windows build `KTX-Software-4.4.2-Windows-x64.exe` from https://github.com/KhronosGroup/KTX-Software/releases/tag/v4.4.2
  (sha256 1f323b0fec19794f5e6c0425a61d4b1da396872a10be862d105f4f4b2d2957fe), unpacked without installing into `blender/tools/bin/ktx-4.4.2/`. It contains the Basis Universal and astc-encoder (Arm, Apache-2.0) encoders.
- **Blender 5.1** with Cycles and the **MPFB** add-on: used to build, pose and light. Not shipped.

## Made by us (no outside source)

- Every stone, arch, window, timber, door, table, bench, the king's chair, candle stands, coronas, hearth, chests, counting table and balance:
  modelled in code (`blender/build_hall.py`, `blender/kgeo.py`). The stair, courtyard, curtain walls, gatehouse, lane, cottage (frame, thatch, hearth, loft, bed, pots, tools),
  house shells, fences and haycocks: `blender/build_out.py`. Sky, far woods, smoke: drawn in code (`game/main.mjs`).
- All light: baked in Cycles into `world/*_lm.webp`; the panoramas `world/env_hall.hdr`, `env_vault.hdr`, `env_out.hdr`, `env_cot.hdr`.
- All clothing, the crown, sword, cap, receipt, writ and purse (`blender/build_people.py`); the poses and the walk.
- Drawn in code (`blender/tools/prep_art.py`): `tex/banner_arms.jpg`, `tex/banner_badge.jpg`, `tex/estate.jpg`, `tex/hanging.jpg`, `tex/glass.jpg`,
  `tex/outside.jpg`, `tex/chequer.jpg`, `tex/mail_diff.jpg`, `tex/mail_nor.jpg`, `tex/coin.jpg`, `tex/coin_nor.jpg`, `tex/pile.jpg`, `tex/pile_nor.jpg`, `tex/rushes.webp`,
  `tex/flame.jpg`, `tex/glow.jpg`, `tex/haze.png`, `tex/blob.png`.
- Light shafts, dust, flames, the swaying banners, the coin heap, stacks and sacks: drawn in code (`game/main.mjs`, `game/treasury.mjs`).

## Made by us in ring 1.5 (no outside source)

- Every room, stair, bed, hearth, table, cask, altar, weapon, tool, the cart, the plough, the barn, hedges, trees and far hills: modelled in code (`blender/build_castle.py`, `blender/kit.py`, `blender/build_farm.py`, `game/main.mjs`).
  Each reusable object is listed in `ASSETS.md` with its own file in `pieces/`.
- The seven animals (two oxen, two cart horses, two ewes, a sow): made in house, no outside model, scan or photograph (`blender/build_life.py`): bodies lofted from cross-sections, coats painted per vertex, manes and tails from our own `tex/hair.png`.
- Drawn in code (`blender/tools/prep_art2.py`): `tex/paint.jpg` (red-lined painted plaster with roses), `tex/tiles.jpg` (two-colour floor tiles), `tex/lime.jpg`, `tex/fallow.jpg`, `tex/crop.jpg`, `tex/stalks.png`, `tex/hide.jpg`.
- Room list, sizes and routes: Kite's `CASTLE.md`. Farm numbers (39 acres in three fields, seven animals, 1 July growth stages, stores): Kite's `FOOD.md`. Sources for both are cited in those files.

## Invented, and what was not checked

- The painted-plaster pattern and the floor-tile patterns are in the manner of c.1250-1300 English work but copy no surviving room or tile.

- **The arms** (party per pale crimson and blue, a silver fess drawn as one heartbeat, a gold eight-pointed star) and the badge banner are
  invented for this game. They were not checked against registers of real arms (no search was done); check before publishing widely.
- **The silver penny** has an invented face (a cross with four pellets; a rayed star) and tick marks where a legend would be. It copies no real coin.
- No kingdom, person or place is named. Nothing is taken from any other game: "the king's chair in Fable 3" was a feeling to aim at, never a source.

## History behind the scene (Kite's research, `AI-Shared/projects/games/ideas/kingdom/WORLD-RESEARCH.md`)

- The first hearing (a miller's two-horse cart taken for carriage, 10d a day) follows the 1297 charter rate Kite cites; the amounts in the scene are game design.
- £1 = 20 shillings = 240 pence; the vault shows silver pennies, sacks and a chest, no gold (the English gold noble came in 1344).
- The chequered cloth on the counting table is the kind of reckoning cloth the Exchequer is named after.
