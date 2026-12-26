# Art pack Part 13: the sandbox life (crafts, weapons, gathering, movement)

Art for the plan in section 13 of `docs/NEW_AREAS.md`. **The art style is settled:** refined outlined pixel art, chosen by Andrew on 2026-12-26. This pack says **what** each picture shows, its shape and its file name. Use the full current **ChatGPT block** in `STYLE.md`. Sizes are for pixel art; Claude resizes. Before making any of this pack, pass the hero walk/attack phone-size test in `STYLE.md`. The game works without any of these, so nothing waits on them.

**A style change is gradual** (Andrew): old and new art may be mixed. Send pieces as they are done, most-seen first
(heroes, fight foes and backdrops, then towns), one screen or area at a time.

In a new ChatGPT chat: paste the current **ChatGPT block** from `STYLE.md`, then **one part at a time**. Ask for images one by one,
say "next" after each, and tell Claude "Part 13<letter> is in". Formats are the same as Part 12 "Sizes and formats".

## 13A. Weapons you can make (`resources/static/play/art/ui/`, icons 128 x 128)
Three types per homeland, plain and clearly different shapes.
- Nine Peaks: `icon-wpn-np-cut` (straight jian), `icon-wpn-np-crush` (iron-shod staff), `icon-wpn-np-pierce` (throwing needles in a roll).
- Cindergard: `icon-wpn-cind-cut` (arming sword), `icon-wpn-cind-crush` (flanged mace), `icon-wpn-cind-pierce` (boar spear).
- Each again as a masterwork, same shape with finer materials: add `-master` to the six names.

## 13B. Crafts (`art/craft/`)
- Stations, 3/4 top-down like the town buildings, one picture each: `station-forge-peaks`, `station-pill-furnace`,
  `station-talisman-desk`, `station-forge-cind`, `station-relic-altar`, `station-herb-still`.
- Material icons, 64 x 64: `mat-iron`, `mat-cold-iron`, `mat-jade`, `mat-spirit-wood`, `mat-beast-core`, `mat-cinnabar`,
  `mat-silk-paper`, `mat-oak`, `mat-silver`, `mat-blessed-wax`, `mat-leather`.
- Maker rank marks, one strip of 5 cells of 128 x 128: `ui-maker-ranks` (rough stamp to finely carved seal, no letters).

## 13C. Fishing and gathering (`art/life/`)
- Fish icons, 64 x 64: `fish-river-carp`, `fish-silver-dace`, `fish-night-eel`, `fish-jade-trout`, `fish-harbour-herring`,
  `fish-storm-pike`, `fish-moon-koi`, `fish-ember-perch`.
- Rare finds, 64 x 64: `find-snow-ginseng`, `find-ghost-mushroom`, `find-star-iron`, `find-amber`, `find-phoenix-feather`,
  `find-old-coin`.
- `fx-fishing-float` (6 cells: float bobbing, then a dip and splash), `fx-rare-shimmer` (6 cells, a soft glint on the ground).

## 13D. Foe families (`art/ui/`, 64 x 64)
Small badges shown beside a foe's name: `badge-armoured` (a riveted plate), `badge-swift` (a swallow),
`badge-caster` (a floating paper charm).

## 13E. Running (`art/anim/`)
A run strip for each of the eight heroes, same cell size, height and foot line as their `-walk4`, facing right, 6 cells:
`hero-<name>-run6`. Use the walk strip of that hero as the reference so the hero stays the same person.

## 13F. Guide and collections (`art/ui/`, 128 x 128)
`icon-horizons` (a small brass compass), `icon-deeds` (a bound book), `icon-bestiary` (a claw print), `icon-home` (a door
with a lantern), `icon-craft` (hammer and tongs), `icon-fishing` (rod and float).
