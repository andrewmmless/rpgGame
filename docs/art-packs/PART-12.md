# Art pack Part 12: the new classes, the Academy and the Wilds

Everything the next stage needs, in build order: **A** the Nine Peaks classes, **B** Cindergard's class mechanics, **C** the Academy, **D** the Wilds. Designs: `docs/NEW_AREAS.md` and `docs/NINE_PEAKS_CLASSES.md`. About 300 images.

**Do Part 11 first.** Part 11 (`docs/art-packs/PART-11.md`) redoes the small art that made the game look cheap: icons, HUD frames, hit effects and a few characters. Part 12 uses the refined outlined pixel house style. Before making any additional art, pass the hero walk/attack phone-size test in `STYLE.md`; keep existing assets. After that, follow the art priorities in `QUEUE.md`.

**If ChatGPT can read and push to the repo**, send it:
> Read `docs/art-packs/STYLE.md` and `docs/art-packs/PART-12.md` in the rpgGame repo on branch `main`. Only after the hero animation phone-size test in `STYLE.md` passes, generate the requested Part 12 sections in the house style, following the priorities in `QUEUE.md`. Skip any file that already exists under `resources/static/play/art/`. Save each into the folder named. Only add new image files. Pull the latest branch right before each push.

**If it can't reach the repo:** start a new chat, paste the Style block, then one section at a time. Ask for the images one by one and say "next" after each. Put them in the folders named and tell Claude "Part 12 <section> is in".

## Style (paste this first, every chat)

> **STYLE for every image in this chat: "beautiful but cozy" outlined pixel art. Aim for stunning, polished, premium-looking art, beautiful through taste and harmony, never through clutter or glare.**
> - Crisp pixel art with clean square pixels and a thin, confident dark outline (warm dark brown, not black) that survives at phone size. Use deliberate square-pixel steps, never soft painted edges on world sprites. Light from the top-left. No blur, no anti-aliased gradients, no lens flares.
> - Mood: a gorgeous illustrated storybook. Rich atmosphere and depth, golden-hour or misty light, lived-in and hand-made. Inviting and wondrous, never loud or cheap.
> - Colour: harmonious, warm and natural, with rich but not oversaturated tones and soft value contrast between near and far. Ink, slate, moss, jade, rice-paper cream, warm wood, soft brick. At most ONE accent colour per image, used sparingly; each hero class has one recognizable accent, consistent across its animations and outfits. No neon, no magenta, no electric purple, no pure saturated red or gold.
> - Shapes: readable shapes with a strong silhouette that still reads at actual gameplay size on a phone. Leave some calm space. Environments and big backdrops use rich painterly-pixel rendering with the detailed atmosphere of the existing Wayfarer backdrops (those are the reference for quality); small art (icons, frames, effects) stays simple.
> - Glow: only where there is a real light source (a lamp, a flame, a spell's core), small and soft. No radial burst backgrounds, no sparkle confetti, no starbursts.
> - People: slightly chunkier natural adult proportions, practical clothes, calm or gently expressive faces. Keep limbs, hands and weapons distinct at phone size. Portraits are the exception to the sprite rendering: more detailed hand-painted head-and-shoulders portraits, faithful to the pixel character identity, palette and storybook mood. No screaming, no pin-up outfits, no chibi.
> - Frames and UI: thin, quiet borders of dark lacquered wood, carved stone, ink line or folded paper. No thick gold, no gems, no bevels, no skulls or dragons on frames.
> - Effects: brush strokes, ink, mist, embers, petals, paper talismans and soft light, mostly translucent, never larger than needed. Combat is expressive through readable poses, anticipation, impact and recovery; power reads through shape and motion, not brightness. No heavy glow or visual clutter.
> - No text, letters, numbers, signatures or watermarks. Transparent background (or plain flat magenta #FF00FF if transparency fails), one subject, centred, fully visible (unless the brief specifies a scene or a sheet; obey its layout and background format).
> - Original designs only: do not copy any existing game, comic, film, character or real religious figure.

**Per area:**
- **Cindergard:** cream limestone, slate-blue roofs, warm candlelight, oak and brass, autumn leaves. Its power is the Sacred Flame: warm white-gold fire, and a cold *pale flame* (white-blue fire, not ice crystals).
- **The Nine Peaks:** ink-wash mountains, mist, pale jade, grey slate, weathered wood, rice paper. Red only as one small accent. Power shows as calm discipline: a still blade, a straight back, thin ink-like qi lines.
- **The Academy:** warm sandstone, green copper (verdigris) roofs, ivy, dark oak, brass lamps, a big clock. Calm, scholarly and welcoming; a blend of every kingdom, owned by none.
- **The Wilds:** moss green, bark brown, river blue, fur cream, birch white, golden grass; one warm accent of campfire orange. Lodges of logs and turf roofs, carved wooden totems, woven ropes. Nature is beautiful and a little dangerous; the Rot is a sickly grey-violet fungus, used sparingly, never neon.

## Sizes and formats (all sections)
- Transparent PNG (or flat magenta #FF00FF if transparency fails), no text, no frame lines between cells. Claude cuts, sizes and wires them in with `scripts/optimize_art.py`.
- **Hero set** (one per new hero, 13 files): `hero-<name>.png` (standing, facing the viewer), `hero-<name>-walk.png` (one side-view step), and strips of equal cells about **204 x 184 px**, the hero at the same height and foot line in every cell, facing right: `-walk4` (walk), `-attack4` (strike), `-dodge4` (quick sidestep), `-hurt-death4` (flinch, stagger, fall, lying still), `-cast4` (gather, release), `-heavy4` (wind-up, big committed strike, recover), `-ult6` (gather, rise, flare, strike, settle), `-ride-idle4` and `-ride-gallop4` (on a horse). Portraits: `portrait-hero-<name>.png` and `portrait-hero-<name>-2.png` (calm and determined), **280 x 280**, head and shoulders.
- **Effects:** one horizontal strip, cells **192 x 192** (6 cells unless stated), drawn facing right, most of each cell transparent. Ultimates: cells **384 x 192**, 10 to 12 cells.
- **Icons:** **128 x 128**, frameless, one object or gesture, like a small painted woodcut (see Part 11, section A).
- **Enemies:** `enemy-<name>.png` (one picture, facing left) and `enemy-<name>-anim4.png` (4 cells facing right: idle, wind-up, strike, hurt). Bosses use `boss-<name>` the same way, drawn about twice as big.
- **NPCs:** `npc-<name>.png` (outlined pixel sprite standing, facing the viewer) and `portrait-<name>.png` (280 x 280, more detailed hand-painted portrait).
- **Buildings:** three-quarter top-down view, front door at the bottom centre, same scale as the existing town houses, **one step simpler than a palace**: lived-in, a little trim, few flags. Interiors: a wide 16:9 room like a stage set with the front wall removed, door at the bottom centre, warm light, no people.
- **Backdrops:** wide 16:9 rich painterly-pixel scenes like the existing `bg-*` backdrops (the quality bar).
- **Ground:** `ground-v2-<name>.png` 512 x 512, a 4 x 4 grid of 16 seamless calm variants (any cell beside any other, mostly plain, a few small features). `decals-<name>.png` 512 x 512, 16 small objects, one per cell.
- **Map scenery:** `scenery-<name>.png`, one strip of small map props (trees, rocks, huts), 64 x 72 per cell, 6 cells.

## A. The Nine Peaks classes (`resources/static/play/art/anim/` for heroes, `combat/` for effects, `ui/` for icons)
The Swordsman, Monk and Assassin keep the existing saber, monk and hidden heroes. Only the Taoist is new.

**A1. Taoist hero** (full hero set, name `taoist`): a calm young Taoist in layered grey-blue robes with a black sash, a satchel of yellow paper talismans and a short peach-wood sword. Casts by flicking a talisman between two fingers. 13 files.

**A2. Class effects:**
- **fx-sword-intent.png**: a thin pale sword-qi arc flying right, a faint ink trail.
- **fx-flying-sword.png**: 6 cells, one translucent spirit sword turning and darting (loops).
- **fx-sword-ring.png**: 6 cells, three small spirit swords circling a centre point, seen slightly from above (loops).
- **fx-ult-heaven-sword.png**: 12 cells (384 wide). A marked circle on the ground, then a giant translucent sword falls point-first from the sky, a dust ring, the sword fades.
- **fx-golden-bell.png**: 6 cells, a translucent bronze bell shell settling over a person-sized space, a soft ring when struck.
- **fx-shockwave-ring.png**: 6 cells, a flat ring of dust and air spreading out on the ground.
- **fx-ult-hundred-fists.png**: 10 cells (384 wide), a blur of fist afterimages ending in one rising strike.
- **fx-talisman.png**: 6 cells, a yellow paper talisman: placed (cells 1 and 2), glowing softly (3 and 4), bursting into ink and sparks (5 and 6).
- **fx-binding-field.png**: 6 cells, a circle of flowing ink strokes (no real letters) on the ground, slowly turning (loops).
- **fx-five-element-array.png**: 6 cells, five small talismans in a ring, lighting one after another.
- **fx-lightning-strike.png**: 6 cells, one thin crooked bolt falling onto a spot, a small scorch.
- **fx-ult-tribulation.png**: 12 cells (384 wide), dark clouds gather and several bolts fall across the ground.
- **fx-vanish-smoke.png**: 6 cells, a soft grey smoke puff that swallows a figure, then thins.
- **fx-needle-fan.png**: 6 cells, a fan of thin needles flying right with faint green tips.
- **fx-shadow-double.png**: 6 cells, a dark translucent copy of a person stepping forward and fading (loops).
- **fx-ult-hundred-shadows.png**: 12 cells (384 wide), dark afterimages striking from every side, then one clean cut.

**A3. Icons (`ui/`):**
- Swordsman: icon-np-rising-crescent, icon-np-floating-sword, icon-np-sword-ring, icon-np-river-cut, icon-np-petal-step, icon-np-heaven-sword.
- Monk: icon-np-iron-palm, icon-np-golden-bell, icon-np-shockwave, icon-np-lotus-breath, icon-np-mountain-stomp, icon-np-hundred-fists.
- Taoist: icon-np-thunder-talisman, icon-np-binding-seal, icon-np-five-element-array, icon-np-storm-channel, icon-np-frost-heart-seal, icon-np-spirit-ward, icon-np-tribulation.
- Assassin: icon-np-shadow-step, icon-np-thousand-needles, icon-np-mist-veil, icon-np-shadow-double, icon-np-severing-cut, icon-np-venom-blossom, icon-np-hundred-shadows.
- Mechanics: icon-np-sword-intent (a single sword-qi arc), icon-np-iron-body (a braced forearm), icon-np-seal (one talisman), icon-np-vanish (a fading footprint).
- Mastery tiers (shown on the Build screen): **ui-mastery-tiers.png**, one strip of 6 cells of 128 x 128: small carved jade tokens that grow from a plain pebble (Novice) to a ringed, softly lit disc (Supreme). No gold.

## B. Cindergard class mechanics (`combat/`, `ui/`)
The four Cindergard heroes keep their art (holy-knight, flamebinder, priest, inquisitor).
- **fx-oath-seal.png**: 6 cells, a small ring of warm light with a sword-and-flame mark settling at the hero's feet (an oath sworn).
- **fx-kindle-embers.png**: 6 cells, a few warm embers clinging to a target and flickering (loops).
- **fx-pale-shatter.png**: 6 cells, white-blue pale flame cracking and bursting off a target.
- **fx-sanctity-fill.png**: 6 cells, a small sphere of soft light filling up beside the hero.
- **fx-pyre-mark.png**: 6 cells, a small ash-grey flame mark on a target, then all marks flaring at once.
- **fx-ult-sacred-flame-sword.png**, **fx-ult-heavens-pyre.png**, **fx-ult-day-of-reckoning.png**, **fx-ult-ashfall-dance.png**: 12 cells each (384 wide), matching the move names: a sword lifting a tall pillar of white fire; a column of fire leaving the ground burning; a ring of light pillars closing in; a flurry of cuts through falling ash.
- Icons (`ui/`): icon-cg-oath-none-falls (a shield over a kneeling figure), icon-cg-oath-first-blow (a sword pointing forward), icon-cg-oath-hold-the-line (a planted banner), icon-cg-kindling (an ember on a hand), icon-cg-sanctity (a cupped light), icon-cg-pyre-mark (a small ash flame).

## C. The Academy (`resources/static/play/art/academy/`)
- **bg-academy.png**: the Academy city at golden hour: a sandstone square, green copper roofs, a tall clock tower, ivy, students and travellers in many kingdoms' clothes (small, in the distance), banners of all three homelands side by side.
- **Buildings:** bldg-academy-clock-tower, bldg-academy-great-library, bldg-academy-lecture-hall, bldg-academy-teachers-court (an open cloister with a garden), bldg-academy-party-board (a covered notice board with benches), bldg-academy-market-stall-a, bldg-academy-market-stall-b, bldg-academy-inn, bldg-academy-training-yard (a fenced yard with straw dummies), bldg-academy-gatehouse.
- **Interiors:** int-academy-library (tall shelves, ladders, reading lamps), int-academy-lecture-hall (benches, a slate board without writing), int-academy-inn (hearth, long tables).
- **NPCs and portraits:** npc- and portrait- for: **headmistress-odile** (a grey-haired scholar, practical robes, spectacles), **librarian-tobin** (a young bookish clerk), **quartermaster-hale** (a stout market warden), **master-cindergard** (a retired holy knight teacher), **master-ninepeaks** (an elderly sword master in plain robes), **master-wilds** (a weathered huntress with a carved staff). 12 files.
- **ground-v2-academy.png** and **decals-academy.png**: worn sandstone paving with grass between stones.
- **town-icon-academy.png** (`world/`): the clock tower in the new frameless map-icon style (see Part 11, section D).

## D. The Wilds (`resources/static/play/art/wilds/`)
**D1. Heroes** (full hero set each, 13 files each):
- **hunter**: lean, hooded cloak of mottled green, leather bracers, a longbow and a skinning knife, fur-trimmed boots.
- **warden**: broad and steady, bark-brown leathers with moss on the shoulders, a heavy staff with an axe head, carved wooden charms.
- **shaman**: a calm elder-ish figure in layered furs and woven beads, a drum or rattle, feathers, face paint in two soft lines.
- **beastmaster**: rugged, a fur mantle, a horn on a cord, scars, a short spear; at ease beside animals.

**D2. Companions** (each stage one strip of 4 cells: 2 trotting, 2 pouncing, facing right): companion-wolf-1 to -4, companion-hawk-1 to -4, companion-bear-1 to -4 (pup, young, grown, elder; the elder has a faint spirit glow at the edges, small). 12 files. Plus icons icon-wilds-wolf, icon-wilds-hawk, icon-wilds-bear.

**D3. Backdrops:** bg-mossfall-wood (deep green forest, a stream, a lodge in the distance), bg-windsea-plains (tall golden grass, standing stones, a huge sky), bg-whitepine-taiga (snowy pines, a frozen lake, faint northern lights), bg-heartwood (giant ancient trees, pale glowing fungus, grey-violet rot creeping in), bg-elderlodge (lodges around one enormous old tree at dusk, campfires).

**D4. Ground and map:** ground-v2- and decals- for **mossfall**, **windsea**, **whitepine**, **heartwood** (8 files); scenery-mossfall, scenery-windsea, scenery-whitepine, scenery-heartwood (4 files); town-icon-elderlodge (`world/`).

**D5. Elderlodge buildings:** bldg-wilds-fire-hall (the big lodge), bldg-wilds-lodge-a, bldg-wilds-lodge-b, bldg-wilds-tanner, bldg-wilds-fletcher, bldg-wilds-herbalist, bldg-wilds-beast-pen, bldg-wilds-lookout (a wooden tower), bldg-wilds-totem (a carved pole), bldg-wilds-camp (a small hunting camp for each region). Interiors: int-wilds-fire-hall, int-wilds-lodge, int-wilds-herbalist.

**D6. People** (npc- and portrait- each): **lodge-mother-wren** (hub leader, warm and sharp), **tracker-rook** (quiet scout), **herbalist-fen**, **old-hunter-bram**, **garrick-iron-snare** (the poacher boss, iron traps on his belt; a villain through manner, not a sneer). 10 files.

**D7. Foes** (enemy- and -anim4 each, 40 files):
- Mossfall Wood: blighted-boar, thorn-sprite (a small twig spirit), rot-spider, bramble-wolf, iron-snare-poacher.
- Windsea Plains: plains-raider, stormhawk, steppe-boar, grass-viper, raider-archer.
- Whitepine Taiga: snow-wolf, bull-moose, rime-bear, ice-wisp, iron-snare-trapper.
- The Heartwood: rot-treant, rot-hound, spore-crawler, root-horror, rot-shaman.

**D8. Legendary beasts** (boss- and -anim4 each, 8 files): **old-mossback** (a giant bear with moss and saplings on its back), **thunder-elk** (a towering elk with antlers that crackle faintly), **white-lynx** (a huge pale lynx, ice on its whiskers), **rootwyrm** (a serpent of roots and rot, the source).

**D9. Class effects (`combat/`):** fx-arrow-shot, fx-arrow-fan, fx-snare-trap, fx-root-line, fx-thorn-ring, fx-falling-tree, fx-healing-totem, fx-gust, fx-slowing-rain, fx-companion-lunge, fx-pack-howl (6 cells each); ultimates fx-ult-hunters-moon, fx-ult-grove-of-thorns, fx-ult-spirit-storm, fx-ult-call-of-the-wild (12 cells, 384 wide).

**D10. Icons (`ui/`):** icon-wilds- for: long-shot, arrow-fan, snare, weak-spot, hunters-moon (Hunter); root-line, thorn-ring, falling-tree, bark-skin, grove-of-thorns (Warden); healing-totem, gust, slowing-rain, spirit-ward, spirit-storm (Shaman); lunge, guard-command, fetch, pack-howl, call-of-the-wild (Beastmaster); tracking (a pawprint), calming (an open hand), kinship (two hands and a leaf). 23 files.

## F. Redesigns from the Part 11 play-test (do these first)
These are what still looks off in game after Part 11. Same style block, same palettes. Replace each file under its old name unless a new name is given.

1. **Roads as soft paths** (`tiles/`): `ground-v3-road-cind-dirt.png`, `ground-v3-road-peaks-gravel.png`, `ground-v3-road-march.png`. 512×512, one seamless painting (tiles in every direction, no cells, no borders). Worn path texture only: no stones bigger than about 12 px, no strong slabs or patterns, colours close to the ground beside them so the soft edge melts in. The game cuts round brushes from it.
2. **Biome borders, redone to match** (`tiles/`): every `ground-v3-border-A-B.png` again, 512×128, opaque. The top 32 px must be exactly `ground-v3-A` and the bottom 32 px exactly `ground-v3-B` (sample their colours and texture), with the change happening in the middle 64 px as a ragged natural edge (grass thinning into dirt, moss creeping onto rock). Left and right edges must tile. The first set didn't match the fills, so the seams looked harsher than no strip at all.
3. **Town ground on the world map** (`world/`): `ground-v3-town-cind.png` (cobbles and packed earth) and `ground-v3-town-peaks.png` (pale flagstones and swept gravel), 512×512, seamless. Towns on the map still sit on flat code-coloured squares; these replace them.
4. **Fight backdrops, wide** (`cindergard/`, `ninepeaks/`): the backdrops are about 560 px wide and get mirrored side by side, so the symmetry shows (two waterfalls, two gates). Redo the most-seen ones at **1920×640**, tileable left to right, with the main landmark off-centre: `bg-whispering-woods`, `bg-cloud-gate`, `bg-misty-stair`, `bg-stonefang-caves`, `bg-reedwater`, `bg-forgotten-ruins`. Keep the lower third calm (the fight happens there).
5. **HUD set, lighter** (`ui/`): `ui-hud-player-frame` (1000×235), `ui-bar-enemy` (970×285), `ui-dialog-box` (630×183). The current wood frames are chunky and the hero frame has an empty box on the right. Thin dark lacquer or worn-leather frame, a fine gold line, rounded corners, transparent background. Hero frame: round portrait ring on the left, two bar slots, a small potion socket on the right that is clearly a socket (it shows a count). Make a Cindergard version (warm iron and parchment) and a Nine Peaks version (`-peaks` suffix: black lacquer and jade).
6. **Map markers** (`ui/`): `icon-map-discovery`, `icon-map-quest`, `icon-map-camp`, `icon-map-danger`, 64×64 each, transparent. They replace the code-drawn `?`, triangle and diamond glyphs on the world map.
7. **Ground scatter, quieter** (`tiles/`): every `ground-v3-objects-*` again (512×64, 8 objects of 64×64). Half as many ferns and grass tufts per strip and more small, flat things (pebbles, leaf litter, wildflowers, a root). Nothing taller than 40 px: they repeat across the whole map, so busy objects read as noise.

## G. A home of your own (after F)
The player will rent a small home in their capital and furnish it. Folder `resources/static/play/art/home/`. Same style block; warm lamplight, lived-in, tidy.
1. `home-room-cind.png` and `home-room-peaks.png`: an empty room seen from the same 3/4 top-down angle as the walk-in towns, 1024×768, floor and back wall only, with a door at the bottom centre. Cindergard: timber beams, plaster, a hearth. Nine Peaks: paper screens, dark wood, a low window onto mountains.
2. Furniture, one transparent PNG each, about 128 to 256 px, same angle, soft contact shadow, for both kingdoms where it makes sense (suffix `-peaks` for the Peaks version): `furn-bed`, `furn-table`, `furn-chair`, `furn-rug`, `furn-chest`, `furn-shelf-books`, `furn-plant`, `furn-lantern`, `furn-weapon-rack`, `furn-cookpot`, `furn-fish-trophy`, `furn-ore-display`, `furn-window-box`, `furn-painting`.
3. Keepsakes on a shelf, 64×64 each: `keep-ladle` (Mara's), `keep-iron-charm` (Iven's), `keep-pressed-flower` (Nell's), `keep-celadon-cup` (Granny Sook's), `keep-abacus-bead` (Merchant Dal's), `keep-sword-tassel` (Senior Sister Yeon's).
4. Dish icons, 64×64: `dish-hearth-stew`, `dish-ember-trout`, `dish-wildleaf-tea`, `dish-ginseng-broth`, `dish-pepper-carp`, `dish-cloudmist-tea`.

## I. Combat and clarity upgrades (Andrew, 2026-12-25; do after F, with A)
Never the look of a cheap mobile gacha game (no gold piles, glare or sparkle) and never a blocky pixel-3D look. Simple,
clean and well made. Ground, wide backdrops and the lighter HUD are in F; class-art effects are in A2.
1. `combat/fx-tell-quick.png`, `fx-tell-heavy.png`, `fx-tell-charge.png`: 6-cell strips, the warning above a foe before a
   blow. Three clearly different shapes as well as colours: an orange spark, a red wedge, a blue gathering ring.
2. `combat/fx-ground-warning.png`: 6 cells, a soft flat circle filling up on the ground (where a heavy blow will land).
3. `combat/fx-parry.png` and `fx-break.png`: 6 cells each, a short clash of ink and light; a shell cracking apart.
4. `combat/fx-finisher-swordsman.png`, `-monk`, `-taoist`, `-assassin`, `-warrior`, `-mage`, `-cleric`, `-rogue`: 10 cells
   (384 wide), one big clear move each.
5. `ui/ui-bar-break.png` (empty and full, thin, under the health bar) and `ui/ui-technique-slot.png` (normal, ready,
   cooling down), large enough to read on a phone.
6. Fight ground: `tiles/fight-ground-<area>.png`, 1920x256, calm and tileable left to right, one for each backdrop in F4.

## E. Rework notes for later packs
- The palm hero (`hero-palm-*`) is retired as a player class; it can become the Nine Peaks master NPC at the Academy.
- Anything drawn before Part 11 that still looks glossy after Part 11 is in: list it for Part 13, same rules.

## H. Left over from the first packs (optional, last)
Never made; the game draws these in code or does without. Redraw them in the house style above.
- **`ui/`:** ui-panel (empty dark-wood panel frame), ui-button (4 empty button states: normal, hover, pressed, disabled).
- **`combat/`** (4 frames in a row): fx-levelup (golden ring opening outward), fx-qi-palm (jade-blue palm blast), fx-needles (thin
  silver needles flying), fx-heart-demon (red and black smoke swirling into a figure).
