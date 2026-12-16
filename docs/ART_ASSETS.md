# Art asset list and image-generation prompts

Everything the game needs to look better than the current placeholder Kenney tiles (CC0, 16 px scaled x3). Prompts are written for an image generator (ChatGPT image generation, Midjourney, Stable Diffusion, etc.). Always generate on a **plain flat background** (for transparency) or as a **seamless tileable sheet**, and keep one consistent style across every asset.

## Style guide (paste this at the start of every prompt)
> "Top-down 3/4 view pixel art, 16-bit fantasy RPG style like a classic SNES or Stardew Valley, limited warm palette (autumn greens, ember oranges, stone greys, deep purple shadows), clean 1-pixel dark outline, soft dithering, consistent light from the top-left, no anti-aliasing, crisp pixels, no text, no watermark."
- **Tile size:** 16 x 16 px base (we scale x3). Characters 16 x 24. Large buildings in multiples of 16.
- **Format:** PNG with transparency, sprite sheets in a grid, one file per category (names below). Keep the same palette across all.
- **Consistency trick:** generate a "style reference" image first (a small town scene), then say "in exactly the same style as the reference image" for every following asset.
- **Licensing:** use only art you own or can license for a commercial game; keep a `CREDITS.md`.

## 1. Terrain tiles (seamless, 16 x 16 tiles in a 16 x 16 tile sheet)
1. **Grass variants** (6 plain, flowers, clover, tall grass, dry grass, mossy).
   > "[style] seamless tileable grass ground tiles, 6 variants, sheet of 16x16 tiles, grid layout"
2. **Dirt roads and edge transitions** (full set: center, 4 edges, 4 outer corners, 4 inner corners, plus cobblestone and paved stone road variants for the capital).
   > "[style] auto-tile set for a dirt road on grass, 47-tile blob layout, 16x16 tiles, also cobblestone and white-paved royal road versions"
3. **Water**: river, lake, sea, shore foam edges, waterfall, animated 4-frame ripples, bridges (wood, stone), fords, docks and piers.
4. **Sand, beach, marsh, snow, ash, mud, rocky ground, cliff edges and stairs** (one auto-tile set each) for the biomes in `KINGDOM_MAP.md`.
5. **Hills, cliffs, mountain walls, cave mouths, canyon edges**, 3 heights with shadows.
6. **Farmland**: plowed fields, wheat, corn, cabbage rows, fences.

## 2. Nature and props (individual sprites on transparent background)
- Trees (oak, pine, birch, dead tree, autumn, ash-blasted) in 3 sizes with trunk base marked; bushes, hedges, berry bushes, reeds, mushrooms, ferns, logs, stumps, boulders, rock clusters, crystal formations, ore veins (iron, copper, silver, gold).
- Flowers, grass tufts, fallen leaves, pebbles, bones, skulls, campfire, tent, signposts, wells, fountains, statues (king, knight, angel, dragon), lampposts and lanterns (with a separate glow sprite), market stalls (striped awnings, 8 variants), barrels, crates, sacks, carts, wagons, fences, gates, haystacks, laundry lines, flower boxes, banners, bunting, benches, graves.
- Ember-ward stones (glowing runes, cracked versions), ritual circles, ghost lamps for Lanternfall.
> "[style] 12 prop sprites on a transparent grid: barrel, crate, sack, hay bale, wooden cart, well, lamppost, signpost, bench, market stall with red-white awning, fountain, stone statue of a knight"

## 3. Buildings (modular, so towns can be built from data)
Provide **wall, roof, door, window, chimney, balcony** pieces for each style, plus a few ready-made large buildings:
- **Styles:** timber-and-plaster (outskirts), grey stone (towns), white marble and gold (capital royal district), mining hut and mineshaft (Stonefang), stilt houses (Marshmere), ruined stone (Lanternfall), burned wood (Ashwatch), dock shacks (Saltreach).
- **Landmarks:** the **Ember Keep** (palace, 3 sizes of towers), Ember Ward forge with glowing core, bell and clock tower, cathedral of the Lantern, grand guildhall, arena, great market hall, theatre, library, bank, barracks, the **King's Gate** (triple arch, two big towers, banners; the old gate looked bad), smaller gatehouses, curtain wall segments with battlements and corner towers, watchtowers, drawbridge, canal bridges.
- **Interiors** (top-down room tilesets): inn common room, shop counter, smithy with anvil, apothecary shelves, guild hall, throne room, library, house bedroom and kitchen, cellar, dungeon cells.
> "[style] modular medieval house pieces on a transparent grid: 3 roof colours (red tile, grey slate, thatch), plaster wall, stone wall, wooden door, shuttered window, chimney with smoke, balcony, shop sign"
> "[style] royal palace exterior, white stone and gold trim, four towers with blue banners, grand stair, glowing ember-ward core in the central tower, top-down 3/4 view, 12x10 tiles"

## 4. Characters (16 x 24 sprite sheets: 4 directions x 4 walk frames, plus idle, attack, hurt, death)
- **Player classes** (warrior, mage, cleric, rogue) in **male and female** versions and several **skin tones and hair styles** for the customisation feature; separate layers (body, hair, outfit, weapon) so gear shows on the hero.
- **Equipment overlays** per slot and tier (helmet, chest, gloves, boots, cloak, weapon: sword, axe, staff, bow, dagger, mace, shield) in 4 rarity palettes.
- **NPCs**: named characters (Captain Elin, Tessa, Cedric, Rowan, Mara, Iven, Nell, Marl, Hana, Odo, Isolde, Quill, the monarch), plus generic villagers (farmer, child, elder, merchant, guard, noble, priest, miner, fisher, sailor, beggar, minstrel, blacksmith, baker), 10 each of male and female.
- **Mounts and animals**: horse (3 colours), donkey, ox cart, dog, cat, chicken, cow, sheep, pigeons, gulls, crows.
> "[style] sprite sheet 16x24 px characters, 4 walk frames in 4 directions, female cleric in white and gold robe with a lantern staff, transparent background, grid of 16 cells"

## 5. Enemies and bosses
Current enemy families need distinct looks: rat, wolf, boar, bandit, orc, spider, skeleton, dragon, elemental, winged, goblin, wolf pack leader, cave troll, wyvern, lich, ghost, Ash-touched variants, elites (gold outline). Large boss sprites (64 x 64 or 96 x 96): **Timberline Packleader / Alpha Wolf**, **Orc Chieftain**, **Lich Acolyte**, **Ashwing the dragon** (multiple phases). Each with idle, attack, hurt, death frames and a portrait for the combat card.
> "[style] boss sprite 96x96, Alpha Wolf with ash-grey fur and glowing ember eyes, three animation frames, transparent background"

## 6. Combat and UI
- **Fight backdrops** (900 x 400 painted-pixel scenes, layered: sky, far, mid, floor) for woodland, cavern, ruins, spire, plus new biomes (marsh, coast, snow pass, town street, castle).
- **Effect sprites**: sword slash, impact stars, block shield flash, fire, ice, holy, arcane, poison, healing sparkles, stun stars, status icons (poison, burn, bleed, stun, guard, weaken, ward), damage number font, level-up burst, coin pop, loot glow.
- **UI kit**: dock panel (ornate dark wood and gold frame), buttons (normal, hover, pressed, disabled), health and resource bars with ornate caps, ability icons (40 distinct 32 x 32 icons for all abilities), item icons by type and rarity (weapon, armour, ring, amulet, potion, scroll, gem, ore, herb, food), inventory grid slots and a paper-doll frame for the equipment screen, tooltip frames, minimap frame, compass, cursor, quest marker, waypoint arrow, map icons for every settlement tier.
> "[style] 40 ability icons 32x32 in a grid, warrior (shield bash, execution), mage (fireball, frostbolt, meteor), cleric (prayer, smite, judgement), rogue (backstab, deathmark), dark ornate frame"

## 7. World map and loading art
- **Painted world map** (parchment look) of the kingdom per `KINGDOM_MAP.md`, region illustrations, and a title-screen key art (a lantern-lit traveller at the Cindergard gate overlooking the Ember Basin at dusk).
> "Epic fantasy key art, a lone traveller with a lantern on a hill overlooking a vast walled royal city with a glowing ember beacon, autumn forest, mountains and a distant dragon silhouette, dusk, painterly, no text"

## 8. Animation and ambience
Water ripples, fire flicker, smoke puffs, banner waving (4 frames), flag, windmill, bell tower swing, chimney smoke, fireflies, falling leaves, rain, snow, ash fall, fog layers, sun rays, lantern glow masks, night-time window lights.

## 9. Audio (for sourcing alongside art; use CC0 or licensed packs, not copyrighted game music)
Town themes (capital grand, village warm, camp muted), overworld day and night, combat, boss, sad ash-lands, ambient loops (market crowd, forest, cave drip, sea), footsteps on grass, stone, wood, sword hits, spells, UI clicks, coin, level-up, door, bell.

## Delivery checklist
- Folder: `resources/static/play/art/` (sheets as PNG) plus a short `art/README.md` listing each sheet, grid size and frame names so the Phaser loader (`kload` in `map.js`) can be updated.
- Name sheets: `terrain.png`, `props.png`, `buildings.png`, `characters.png`, `enemies.png`, `bosses.png`, `effects.png`, `ui.png`, `icons.png`, `backdrops-*.png`.
- Ask for **one sheet at a time**, then check it in-game before generating the next, so the style stays consistent.
