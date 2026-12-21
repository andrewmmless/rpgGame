# Wayfarer — Claude art integration handoff

## Part 10 art delivery on `claude/keen-edison-zck6zy`

All 92 designs in [Part 10](art-packs/PART-10.md) are available as PNG and WebP pairs under `resources/static/play/art/`. Follow the [style guide](ART_STYLE_GUIDE.md). These commits add art and notes only. Check the current loader and manifest before integrating. Keep any newer gameplay and loading changes.

| Folder | Layout and use |
| --- | --- |
| tiles | 12 ground types plus water, 12 scatter sheets named `decals-woods` through `decals-ridge`, and shore edges. All 512×512 with 128×128 cells. Shore rows are sand fills, water at top/bottom/left/right, outer corners and inner corners in TL/TR/BL/BR order. |
| ninepeaks | Only the two v2 bridge pieces. Each spans 384×128 as one continuous image. |
| world | 12 scenery strips of six bottom-aligned 64×72 cells. Use seeded variants in kingdomProp and preserve culling. |
| combat | Technique and hit effects use 192×192 cells. Use the counts in the brief. Sparks use one white-gold row. Both projectile loops use four cells. Ultimates each use ten 384×192 cells. Natal weapons have four 96×96 stages. |
| ui | ui-flow-pips has two 192×192 cells, empty then full. Scale down for the HUD. |
| anim | Eight heroes each have cast4, heavy4 and ult6 using 204×184 cells. Existing attack4 dimensions vary. Use the new cell sizes explicitly and align by feet. |

PNG/WebP dimensions, nonempty cells and distinct frames checked. Ground fill borders match. Test actual playback, frame timing, left-facing flips, telegraph visibility, decal density, bridge alignment and hero footing in the browser. Confirm both WebP loading and PNG fallback. No runtime or deployment verification is included.


## Part 8 delivery on `claude/amazing-cannon-q0p743`

All 104 [Part 8](art-packs/PART-8.md) designs have PNG and WebP pairs under `resources/static/play/art/`. This adds 96 designs and preserves the eight existing Cindergard riding strips. Follow the [art guide](ART_STYLE_GUIDE.md) for revisions.

- In `anim/` the saber, palm, monk and hidden riders have idle and gallop strips with four right-facing 226×186 cells. Follow the existing Cindergard mounted animation path. Check foot alignment, facing flips and idle transitions.
- The 15 sheets in `tiles/` have 128×128 cells in a 4×4 grid. Rows give fill variants, secondary terrain on top/bottom/left/right, outer corners, then inner corners. Corner order is TL, TR, BL, BR. PNG fill edges match. Preview transitions and road turns on the live terrain before enabling them throughout the map.
- In `ninepeaks/` match 27 buildings, 23 rooms, five crossings and eleven landmarks by stem. Preserve the existing interaction IDs and collision rules. Check door anchors and bridge orientation individually. Rooms are 672×378. Pair generic rooms by building type where variants share an interior.
- In `world/` the continent is 1664×936, fog repeats at 1024×1024 and landmark icons use eight 150×187 cells in brief order. Align markers to the illustration separately from world collision coordinates.
- In `ui/` the badge and stamina states sit side by side. The trough and grazing horse are in `ninepeaks/`. Grazing uses four 300×225 cells.
- Art only. Register assets and verify loading, browser rendering, map seams, doors and animation playback before marking integration complete. The PNG and WebP exports have been decoded and dimension checked.


## Part 9 delivery on `claude/amazing-cannon-q0p743`

Read [the art guide](ART_STYLE_GUIDE.md) before creating more art. The [Part 9 brief](art-packs/PART-9.md) now has all 40 PNGs. This delivery adds 18 designs as PNG/WebP pairs in `resources/static/play/art/ninepeaks/`. The 22 Part 9C designs were already present. Part 8 is outside this delivery.

### Integration for Claude

- Register the new stems in the client art pipeline. Check `art-manifest.js`, `art.js` and `world-art.js` under `resources/static/play/` for existing building conventions and generated entries.
- In `world.js` check the intended town placements and existing interaction IDs. In `interior.js` pair `bldg-peaks-<suffix>` with `int-peaks-<suffix>` for `shop`, `guild`, `warehouse`, `barracks`, `harbour-tavern`, `mountain-shrine` and `cloud-hall`. Keep existing service actions and fallback art.
- Map `int-cind-cottage`, `int-cind-terrace`, `int-neutral-ferry-house` and `int-neutral-smuggler-cellar` to their corresponding entrances where available. Check against the actual location IDs before replacing shared room defaults.
- The exteriors have variable transparent bounds. Align the painted steps to the interaction point, especially the long cloud-hall stair and warehouse ramp. Rooms are opaque 672×378 with the exit at bottom centre.
- This is an asset delivery. Runtime wiring and browser testing are pending. Check WebP loading and PNG fallback, walk into each doorway, verify the room and service, then exit to the original street. Check mobile scaling and clipping.


## Paste this into Claude

> Integrate the new original Wayfarer art in `resources/static/play/art/` into the existing game. Work on the current Wayfarer branch, not the old local Java-only main branch. Do not overwrite game logic, progression, saves, combat rules, map coordinates, or networking. Read this handoff and existing `docs/ART_ASSETS.md`, then inspect the actual frontend loaders and renderer before changing anything. Use the filename mappings already documented there. Implement an art-first visual overhaul for BOTH The Nine Peaks and Cindergard (not just Nine Peaks). Prioritize the opening experience, combat composition, boss identity, world presentation, and town visuals. Keep old artwork as a per-asset fallback. Test the game in the browser after each major integration step. Prefer one reusable asset registry and render pipeline over hard-coded per-screen hacks. Ensure the result is exceptionally cohesive, readable, performant, and atmospheric. Follow the implementation details below.

## Delivered files

All generated PNGs are in the repository working directory. They are separated by region and purpose, with their original atlas sheets preserved for recropping.

| Directory | PNGs | Contents |
|---|---:|---|
| `ninepeaks/` | 36 | All four heroes (front and side-walk), seven NPCs, five regular enemies, four bosses, six buildings/props, six scenery backdrops |
| `cindergard/` | 83 | Four heroes (front and side-walk), five named NPCs, eight villagers plus combined villager strip, 20 enemies, seven bosses, ten backdrops, 11 buildings, 12 props plus combined prop sheet |
| `ui/` | 75 | Individual skill, item, status and rarity icons, and their category sheets |
| `combat/` | 1 | Eight-icon status strip |
| `world/` | 10 | Four settlement markers, two illustrated maps, title art, two loading scenes, bonus two-lands scene |
| `_atlases/` | 11 | Original unsplit PNG atlas sources and the repeatable PowerShell splitter |

**205 runtime PNGs**, plus 11 source atlases. There are 72 icon designs: 40 skill icons, 16 item icons, 8 statuses, 4 rarity frames and 4 settlement markers.

The source sheet layouts and all split filename mappings are encoded in `_atlases/Split-ArtAtlas.ps1`. The splitter uses Windows PowerShell, crops exact cells or adjusted regions, and removes the keyed magenta background from sprites/icons while preserving opaque scenes. The atlas originals remain untouched. Run with:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File resources/static/play/art/_atlases/Split-ArtAtlas.ps1
```

An individual icon asset uses descriptive names such as `ui/icon-warrior-shield-bash.png`, `ui/icon-cultivation-azure-wave-palm.png`, `ui/icon-items-sword.png`, `ui/icon-status-poison.png`, and `ui/icon-rarity-legendary.png`. Prefer these over splitting a category sheet at runtime (especially because generated icon cells vary slightly in sizes).

## Priority 1 — scenic backdrops and combat

- Route each scene ID to the correct region's `bg-*.png`. Use the full illustration as a background rather than layering new flat mountain geometry over it.
- Preserve scene aspect ratio, use cover/crop with a suitable focal point, and draw the actors OVER the background. Position feet on the visible ground/arena, not against the horizon or floating above the floor.
- On wide screens, avoid stretching the atlas crops; their aspect ratios vary (roughly 1.5:1 to 2:1). Adapt via cover, safe cropping or subtle extended blurred backdrop behind the original image.
- Integrate all new enemies and bosses by canonical name, using distinct art for the Heart Demon. The dragon should be much larger than an ordinary enemy but fit comfortably in the scene. Don't allow weapon silhouettes to overlap HUD.
- Make the lighting atmospheric but restrained, with code-generated haze, drifting particles, embers, motes, smoke, lantern glow, ambient shadows, and a very subtle foreground vignette where appropriate. Keep battle text readable.
- Prefer hero/enemy combat sprites of a sufficiently large display size to retain their detail. Avoid aggressively reducing all new art to a 16x24 source image; use controlled scaling and grounded shadows.

## Priority 2 — heroes, NPCs, towns

- Replace placeholder heroes and named NPCs with corresponding region PNG files. Front poses are idle/combat; side poses are a single walking pose (not full walk cycles). Mirror the side pose as needed, and use a subtle code-driven step bob or stride animation, preserving the old multi-frame animation as fallback.
- Use consistent foot anchors (center/bottom), crop or account for transparent padding, and maintain collision boxes independently of visual bounds. Preserve character customization and equipment logic.
- Replace building visuals without changing their actual footprints or entrances. Implement appropriate visual depth by sorting buildings/props/actors on ground anchor Y. Make tall buildings transparent/fade only when they occlude the player if needed. Place props in meaningful clusters instead of evenly scattered clutter.
- Nine Peaks: jade/ink mountains, red lacquer gates, mist, bamboo and sect architecture. Cindergard: white/gold cathedrals, royal-blue accents, warm autumn foliage, medieval architecture. Both should be recognizably the same game but culturally distinct.

## Priority 3 — UI, world and title

- Use generated skill/item/status icons in appropriate slots. Map icons by stable semantic IDs rather than position in source atlases; use old text/icon fallback for missing IDs. Preserve labels, accessibility, tooltips, keyboard controls and clickable area sizes.
- Build panels, buttons, bars, portrait frames and hover/disabled states in CSS/code rather than rasterizing them. Dark wood/ink-toned backgrounds, restrained gold accents, subtle bevels, readable typography, consistent margins; avoid a highly ornate frame around every minor element.
- Use `world/title-key-art.png` as the title art and `loading-1.png`, `loading-2.png` as regional loading screens. Overlay live game title/UI separately with good contrast; the illustrations contain no text.
- Use the two illustrated maps as optional region overview/quest-map illustrations. They are illustrative, NOT exact gameplay coordinate maps. Keep the real interactive map's data and positions accurate. Use the four settlement markers as map icons.

## Priority 4 — dynamic effects (code, deliberately not image-gen)

Implement or improve reusable effects for slash, impact, block, fire, frost, holy light, healing, poison, needle projectiles, qi palm, Heart Demon smoke, level-up and cultivation breakthrough. These were intentionally left to code to limit image-generation usage and gain smoother animation. Use short pooled particles, sprite trails, directional arcs, tint transitions, easing, and light flashes. Use the status atlas for persistent statuses. Do not use heavy perpetual filters, constant screen shake, or massive opaque effect overlays.

Keep existing tiles/terrain and code-based water, weather, fog, lighting, moving particles where appropriate. Refine these rather than replacing all of them. UI panels/buttons/bars remain code-rendered by design.

## Asset QA and performance

- All assets are new original generated artwork. Sprite atlases were mechanically split and chroma keyed. Inspect individual assets against the actual dark and light scenery. Some edges may have residual magenta pixels or contamination from a neighboring generated cell; fix from source atlases if visible. Crops were spot-checked, not individually retouched or tested in-game.
- Most sprites are much higher resolution than the existing 16px tiles. Treat these as source textures; use sensible rendered sizes, transparent padding and consistent anchors. Don't make raster art fill an arbitrary square or distort aspect ratios.
- Generated skill icon frames vary slightly in size; render in uniform UI slots after normalizing the visible bounds. Last row of the Cindergard enemy sheet has wider dragon art and adjusted crops.
- Preload the player, visible enemies and current scene only. Lazy-load other regions/backgrounds/props; cache loaded textures. Use texture atlas packing or optimized runtime formats if useful. Keep originals available, but exclude the original `_atlases/` source folder from production bundles if practical.
- Gracefully fallback on load errors. Do not block first paint on all 205 runtime PNGs. Do not request hundreds of files at initial load.
- Test title, new character creation for both homelands, map navigation, town scenes, regular fights, all available boss fights, inventory, skills, status effects, and low-resolution/mobile layout. Verify no clipping, stretching, severe alpha fringes, confusing icon mapping or changes to game mechanics.

## Repository note

These assets and this handoff were written to the local `rpgGame` working directory. At generation time the local checkout was the older `main` branch, while the updated art handoff was retrieved from `claude/amazing-cannon-q0p743` on GitHub. The files are uncommitted; move/copy or stage them on the actual active Wayfarer branch carefully (do not replace unrelated files). Claude should verify branch and working-tree status before committing, and should not attempt to merge the old Java-only checkout over active game development.
