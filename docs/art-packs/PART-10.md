# Art pack Part 10: combat animations and ground variants

Match the existing art style (same pixel-art look as Parts 1 to 9, transparent backgrounds, no text). Name files exactly as listed. Claude cuts, sizes and wires them in with `scripts/optimize_art.py`. Effects are drawn facing RIGHT; the game flips them.

## Sizes (exact, please follow)
- Technique and hit effects (sections A and C): every cell **192 x 192 px**, so a 6-cell strip is 1152 x 192.
- Ultimates (B): every cell **384 x 192 px**, so a 10-cell strip is 3840 x 192.
- Hero strips (D): every cell **204 x 184 px** (the same as the existing `hero-*-attack4` strips, about 816 x 184 for 4 cells), hero standing at the same height and foot position as in `attack4`.
- Natal weapons (E): every cell **96 x 96 px**.
- Ground sheets (F): **512 x 512 px**, a 4 x 4 grid of 128 px cells, like the existing `tiles-*` sheets. Decal sheets: 512 x 512, 4 x 4 grid, one object per cell, centred.
- Scenery (H): 64 x 72 px cells as stated there. Everything: transparent PNG, no background, no text, no frame lines between cells.

**Suggested order if you send this in batches:** F (ground), then H (scenery), then A to C (effects), then D and E (heroes and natal weapons).

All effect strips are **ONE horizontal strip of equal cells**. The count is given per file. Bright core, soft glow, readable on both dark and light ground. Keep effects readable: nothing should hide an enemy's wind-up.

## A. Technique effects (one file per move kind)
Each plays once on the target (or travels from the hero) when a technique is used. "Heavy" versions are used for finishers and ultimates.

- **fx-move-slash.png**: 6 cells. A bright crescent sword cut sweeping left to right across the enemy, with a short afterimage trail. Last cell fades out.
- **fx-move-slash-heavy.png**: 8 cells. A much larger double crescent with a flash of impact sparks.
- **fx-move-bash.png**: 6 cells. A shockwave ring and stun stars popping outward from an impact point.
- **fx-move-fire.png**: 6 cells. A fireball hitting: flare, ball of flame, burst, embers.
- **fx-move-fire-projectile.png**: 4 cells. The flying fireball with a flame tail, looping.
- **fx-move-ice.png**: 6 cells. Ice shards bursting, frost ring, shatter.
- **fx-move-ice-projectile.png**: 4 cells. A flying icicle with a frost tail, looping.
- **fx-move-sky.png**: 8 cells. A meteor or falling blade striking the ground: dark target mark, impact, dust ring, embers.
- **fx-move-pillar.png**: 6 cells. A column of golden holy light from above with rising motes.
- **fx-move-blades.png**: 8 cells. A volley of spectral swords raining onto one spot and vanishing in sparks.
- **fx-move-heal.png**: 6 cells. Green-gold motes rising around the hero with a soft ring.
- **fx-move-guard.png**: 6 cells. A translucent dome or ward ring forming around the hero.
- **fx-move-focus.png**: 6 cells. Violet energy spiralling in toward the hero.
- **fx-move-stealth.png**: 6 cells. Smoke swirl closing around the hero.
- **fx-move-poison.png**: 6 cells. A green venom splash with bubbles.

## B. Ultimates (one per class and kingdom feel; large, 10 to 12 cells each, wide cells)
These sell a new realm. Each is a big full-width effect over the enemy side of the screen.
- **fx-ult-mountain-falls.png** (Warrior): a colossal blade or mountain-shaped slash falling onto the enemy.
- **fx-ult-heavens-ruin.png** (Mage): a storm of ice and star light collapsing onto the enemy.
- **fx-ult-dawn-verdict.png** (Cleric): a huge sun-gold pillar with wings of light and a ring of runes.
- **fx-ult-unseen-hundred.png** (Rogue): a hundred shadow blades striking from every side in a flicker.

## C. Basic strike and hit feedback
- **fx-hit-sparks.png**: 5 cells, small impact sparks for ordinary hits (white, gold variants side by side as rows is fine: say so in the note).
- **fx-hit-crit.png**: 6 cells, a bigger star-shaped flash for counters and heavy hits.
- **fx-shield-break.png**: 8 cells, a glowing shield cracking and shattering (for a future boss shield).
- **ui-flow-pips.png**: one strip of 2 cells: an empty and a full pip (a small diamond, gold glow when full). Used under the hero and on the technique bar.
- **fx-charge-ring.png**: 6 cells, a ring of light gathering inward, for charged strikes.

## D. Hero attack animations (character strips)
Each hero (the eight that already have an attack strip: saber, palm, monk, hidden, holy-knight, flamebinder, priest, inquisitor) needs, in the same cell size as their existing `*-attack4` strip:
- **hero-<name>-cast4.png**: 4 cells. Arm raised or weapon lifted, magic gathering, release. Used for ranged and spell techniques.
- **hero-<name>-heavy4.png**: 4 cells. A big wind-up, a long committed swing or strike, recovery. Used for finishers.
- **hero-<name>-ult6.png**: 6 cells. A dramatic pose: gather, rise, a flare of power, the strike, the settle.

## E. Natal weapon stages (small floating companion, drawn beside the hero)
One strip per class weapon, 4 cells, showing a floating blade or weapon that gets more elaborate: plain, glowing, with a trail, with a ghost halo.
- **natal-blade.png** (Warrior sword), **natal-staff.png** (Mage), **natal-mace.png** (Cleric), **natal-daggers.png** (Rogue).

## F. Ground variants (fixes repeating patterns)
For each ground below: a 4x4 sheet of 16 **seamless** variants (not edge pieces): any cell can sit beside any other, same brightness and no border lines, with a few distinct features (flowers, stones, roots, cracks) so it does not look like wallpaper. Plus **one sheet of scatter decals** for the same ground: 16 small transparent objects (tufts, pebbles, leaves, bones, puddles).
- **ground-v2-woods.png**, **ground-v2-crown-grass.png**, **ground-v2-highland-rock.png**, **ground-v2-heath.png**, **ground-v2-barrens.png**, **ground-v2-coast.png**, **ground-v2-fens.png**, **ground-v2-march.png**, **ground-v2-cloudfoot.png**, **ground-v2-jade-gorge.png**, **ground-v2-sect-stone.png**, **ground-v2-ridge.png**.
- Matching scatter sheets: **decals-<same name>.png**.
- **ground-v2-water.png**: 16 seamless water variants plus **ground-v2-shore-edges.png**: a clean 4x4 autotile (4 fills, 4 straight edges, 4 outer corners, 4 inner corners) for land meeting water, soft wet sand or reed edge.

## G. Extras
- **bridge-wood-plank-v2.png** and **bridge-stone-long-v2.png**: two bridge pieces in the same style as the existing bridges, each 3 cells wide and 1 cell tall (128 px cells) so they can be laid across a river.

## H. Map scenery (replaces the last code-drawn art on the area map)
The area map still draws its thousands of trees, rocks and reeds in code (small flat silhouettes from `kingdomProp` in `play/world-art.js`). They read as placeholders next to the painted ground and buildings. For each region below: **one horizontal strip of 6 cells, 64x72 px per cell**, transparent background, the object standing on the bottom edge of its cell, lit from the top left, drawn at the same scale as the painted village houses (a tree is about one and a half houses tall). Vary the shapes so a forest of them does not repeat: two large, two medium, two small.
- **scenery-kings-forest.png**: broad autumn oaks (gold, rust, a little green).
- **scenery-stonefang.png**: grey crags and boulders with moss.
- **scenery-crown-estates.png**: neat green oaks and a clipped hedge clump.
- **scenery-lanternfall.png**: dark heath pines, one dead pine.
- **scenery-ashwatch.png**: scorched rock spires, ash-grey.
- **scenery-saltreach.png**: dune grass and driftwood, two sea rocks.
- **scenery-reedwater.png**: tall reed clumps and cattails, one willow.
- **scenery-march.png**: lone field oaks, a hay stook, a stone cairn.
- **scenery-cloudfoot.png**: misty mountain pines and a flowering plum.
- **scenery-jade-gorge.png**: green karst rocks and bamboo clumps.
- **scenery-sect-peaks.png**: weathered stone pillars, a gnarled pine on rock.
- **scenery-heavens-ridge.png**: wind-bent pines and pale cloud-stone crags.
Wiring note for Claude: `kingdomProp` picks one of these cells per prop (same seeded variant as now) and keeps the code silhouette only as a fallback while the strip loads. The props are already culled by camera cell (`cullProps` in world.js), so the count is not a performance problem.
