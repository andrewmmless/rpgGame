# First art prompts (packs A-F)

The prompts behind the first art in the game. For new art, use the style in `docs/art-packs/STYLE.md` instead.

## ChatGPT art handoff (copy and paste)

This is everything the game is planned to need, written so you can paste it into ChatGPT and drop the results into the repo. Claude wires the files in while working on the game. **Anything you don't make keeps the current art, so do the packs in any order and skip what you like.** Suggested order, biggest visual gain first: A Nine Peaks → C Combat backdrops → B Cindergard → E Town buildings → D UI and icons → F World and title.

**Is the game's art code art or image art?** Both. Characters, enemies, buildings and floor tiles are **image files**: a free 16×16 pixel-art pack (Kenney, CC0) plus some simple SVG drawings, scaled up three times. Backdrops (mountains, mist, sky), the Heart Demon's red tint and most effects are **drawn in code** from plain shapes, which is why they look flat. ChatGPT image generation can replace both.

### How to use it
**Packs A-F below are delivered** (checked 2026-12-23), except some combat effects and interface frames that the game draws in code or that later packs replaced. Newer packs are in `docs/art-packs/`. The steps here are for remaking an image.

1. Start a new ChatGPT chat **for each pack** and paste **Step 1** first. If you have a screenshot of the game, attach it.
2. Paste the pack's **pack line**, then each prompt one at a time. Download every image.
3. Rename each file to the name in bold. Put it in the pack's folder, shown in brackets after the pack name. Don't resize or crop.
4. Commit or upload the files and tell Claude "art is in for pack X".

**Tips**
- If an image comes out in the wrong style, reply "Same style as the first image, pixel art, crisp pixels, magenta background" and regenerate.
- Keep every pack in one chat so its style stays consistent.
- Only use what ChatGPT generates for you, and don't ask it to copy any existing game, comic or film.

### Step 1: paste first in every chat

> You are making game art for an original browser fantasy RPG called Wayfarer. Do not copy any existing game, comic, film or character. Invent everything.
>
> Style for every image I ask for:
> - Top-down three-quarter view, 16-bit pixel art like a classic SNES RPG. Crisp square pixels, a 1-pixel dark outline, no blur or anti-aliasing, light from the top-left.
> - No text, letters, numbers, signatures or watermarks anywhere.
> - **Sprites** (characters, enemies, props, buildings, icons): one subject, centred, fully visible, on a plain flat magenta background (#FF00FF) so I can cut it out. Draw it big, as if each game pixel were a block of 16 real pixels.
> - **Backdrops**: a wide 16:9 painted pixel-art scene with no characters and no text. Keep the bottom third fairly plain, because fighters stand there.
>
> I will give you a pack line with the palette next. Keep exactly this style for every image in this chat. Reply "Ready" and wait.

### Pack A: The Nine Peaks (`resources/static/play/art/ninepeaks/`)
**Pack line:**
> Pack: The Nine Peaks, a martial-arts cultivation land with misty mountains, sect halls, bamboo forests and mountain bandits. Palette: jade and pine greens, misty blue-grey, warm paper cream, lacquer red, ink black. Calm and dramatic, not cute.

**Heroes**: full body, facing the viewer. For each one, also make a second image of the same character walking, seen from the side, named `-walk` (for example `hero-saber-walk.png`).
- **hero-saber.png**: "A young saber disciple: dark topknot, green-grey martial robe with a red sash, broad curved saber held low."
- **hero-palm.png**: "A young qi-arts practitioner: long hair tied back, flowing pale blue robe, hands glowing faint jade."
- **hero-monk.png**: "A young warrior monk: shaved head, saffron-and-brown robe, prayer beads, wrapped fists, calm face."
- **hero-hidden.png**: "A young hidden-weapons fighter: black and dark-red fitted clothes, face half-masked, thin needles between the fingers."

**People of Cloud Gate**: full body, facing the viewer.
- **npc-elder-haneul.png**: "A stern old sect elder: long white beard and eyebrows, ink-black and jade robes, hands behind his back."
- **npc-senior-sister-yeon.png**: "A sharp-eyed senior sister disciple in her twenties: jade robe, sword on her back, arms crossed."
- **npc-granny-sook.png**: "A kind old teahouse keeper with a teapot and an apron over a plain robe."
- **npc-merchant-dal.png**: "A plump herb and iron merchant with a bundle of herbs and a small abacus."
- **npc-porter-gu.png**: "A strong rice porter carrying a big rice sack on an A-frame backpack."
- **npc-little-dok.png**: "A small excited village child in a patched robe, pretending a stick is a sword."
- **npc-swordsman.png**: "A tired wandering swordsman: straw hat, dusty travel cloak, plain sword."

**Enemies**: fighting pose, facing left.
- **enemy-mountain-wolf.png**: "A grey mountain wolf with a pale mane, snarling."
- **enemy-black-wind-bandit.png**: "A mountain bandit in black cloth with a black wind-pattern headband, holding a broad blade."
- **enemy-rogue-disciple.png**: "A disgraced sect disciple in a torn jade robe, with a cracked sword and a bitter face."
- **enemy-bamboo-boar.png**: "A huge wild boar with bamboo leaves stuck in its bristles and chipped tusks."
- **enemy-cliff-spider.png**: "A large pale cliff spider with stone-coloured legs."
- **boss-mist-wolf.png**: "A huge mist wolf packleader, half-transparent fur that trails into fog."
- **boss-bamboo-captain.png**: "A bandit captain hiding in bamboo, with a long spear and green camouflage cloth."
- **boss-black-wind-king.png**: "The Black Wind Bandit King: tall, scarred, black fur mantle, a heavy twin-ring saber, black wind swirling at his feet. Large and imposing."
- **boss-heart-demon.png**: "A Heart Demon: a shadowy mirror-copy of a young martial artist, made of dark red and ink-black smoke, with glowing white eyes and a cruel smile. Ghostly edges."

**Backdrops** (16:9, no characters):
- **bg-cloud-gate.png**: "A small mountain village at the foot of nine misty peaks: curved green-tiled roofs, a red sect gate at the top of a long stone stair, plum trees, lanterns, mist between the mountains."
- **bg-misty-stair.png**: "A steep stone stairway winding up a mountain through thick mist and pines, with rope railings and small shrines."
- **bg-bamboo-sea.png**: "A deep bamboo forest with light shafts, a narrow path and fallen leaves, quiet and a little dangerous."
- **bg-black-wind-pass.png**: "A windy rocky mountain pass with bandit war banners, black flags, broken carts and storm clouds."
- **bg-sect-hall.png**: "Inside a martial sect hall: wooden pillars, a raised platform with an elder's seat, hanging scrolls with abstract brush strokes, incense smoke."
- **bg-heart-demon.png**: "An inner mind-space for a meditation duel: a dark ink-wash void, a single glowing stone circle, red and white mist."

**Buildings** (three-quarter view, magenta background):
- **bldg-teahouse.png**: "A two-storey wooden teahouse with a green tiled curved roof, paper lanterns and plum blossoms."
- **bldg-herb-shop.png**: "A small herb and iron shop with an open front, drying herbs and a weapon rack."
- **bldg-sect-hall.png**: "A grand sect hall with a red lacquer frame, a double curved roof and stone lions at the stairs."
- **bldg-gate.png**: "A tall red wooden village gate with a curved roof, opening onto a mountain road."
- **bldg-house.png**: "A small plain village house with a grey tiled roof and a little vegetable patch."
- **bldg-training-post.png**: "A wooden training dummy post, worn smooth, with straw bindings."

### Pack B: Cindergard, the Holy Kingdom (`resources/static/play/art/cindergard/`)
**Pack line:**
> Pack: Cindergard, a holy medieval kingdom of knights, priests and cathedrals, threatened by a red dragon and a creeping ash blight. Palette: white stone, gold trim, deep royal blue, ember orange, autumn forest greens, ash grey. Noble and warm, a little worn.

**Heroes**: full body, facing the viewer, plus a `-walk` side view of each.
- **hero-holy-knight.png**: "A young holy knight in silver plate with a white tabard and a gold sun emblem, sword and kite shield."
- **hero-flamebinder.png**: "A young battle mage in deep red and gold robes, a flame dancing over one palm, a book chained to the belt."
- **hero-priest.png**: "A young priest in white and gold vestments with a lantern-topped staff, a gentle but firm face."
- **hero-inquisitor.png**: "A young inquisitor in a dark grey hooded coat with silver buckles and twin daggers, a holy charm on the wrist."

**Named people**: full body, facing the viewer.
- **npc-captain-elin.png**: "Captain Elin Ward, a scarred woman knight-captain in a blue cloak, plain practical armour, hand on her sword."
- **npc-tessa-reed.png**: "Tessa Reed, a young forest scout with a bow, green hood, freckles and mud on her boots."
- **npc-cedric-ashford.png**: "Cedric Ashford, a middle-aged noble scholar knight in a burgundy doublet with a book and a rapier."
- **npc-rowan-flint.png**: "Keeper Rowan Flint, a broad miner-foreman with a lamp helmet, soot-stained, carrying a pick."
- **npc-monarch.png**: "The monarch of Cindergard, an older ruler in royal blue and gold with a simple ember-crowned circlet, tired but dignified."
- **npc-villagers.png**: "A sheet of 8 different villagers side by side: farmer, baker, blacksmith, child, old woman, guard, priestess, merchant."

**Enemies**: fighting pose, facing left. One image each.
- Woods: **enemy-rat.png** (giant rat), **enemy-goblin.png** (scrappy goblin with a rusty knife), **enemy-boar.png** (wild boar), **enemy-bandit-scout.png** (hooded bandit with a short bow), **enemy-forest-wolf.png** (brown forest wolf).
- Caves: **enemy-cave-spider.png**, **enemy-skeleton.png** (skeleton with a rusted sword), **enemy-bandit.png** (bandit thug with a club), **enemy-orc-grunt.png** (green-grey orc with an axe), **enemy-cave-troll.png** (huge hunched cave troll).
- Ruins: **enemy-skeleton-knight.png** (skeleton in old armour), **enemy-wraith.png** (pale floating wraith), **enemy-stone-golem.png**, **enemy-dark-cultist.png** (robed cultist with a red-glowing book), **enemy-gargoyle.png**.
- Spire: **enemy-wyvern.png**, **enemy-frost-elemental.png**, **enemy-shadow-knight.png**, **enemy-storm-harpy.png**, **enemy-ancient-guardian.png** (towering stone-and-gold guardian statue come alive).
- Bosses (draw these large): **boss-alpha-wolf.png** (ash-grey alpha wolf with ember eyes), **boss-timberline-packleader.png**, **boss-tunnel-broodmother.png** (giant spider queen), **boss-orc-chieftain.png** (orc chieftain with a bone crown and great axe), **boss-drowned-castellan.png** (drowned armoured lord dripping water), **boss-lich-acolyte.png** (gaunt lich in tattered robes with a green-flame staff), **boss-ashwing.png** (Ashwing, a huge red wyrm with ember cracks in its scales, wings spread).

**Backdrops** (16:9, no characters):
- **bg-whispering-woods.png**: "An autumn forest road with tall old trees, golden light and fallen leaves."
- **bg-blighted-grove.png**: "The same forest but sick: grey ash on the leaves, dead trees, a red glow far away."
- **bg-stonefang-caves.png**: "A mining cave: wooden supports, lanterns, rails, glittering ore and darkness beyond."
- **bg-forgotten-ruins.png**: "Ruined white-stone colonnades half flooded with water, moonlight, ivy."
- **bg-drowned-archive.png**: "A flooded underground library with floating pages and green ghost-light."
- **bg-dragons-spire.png**: "A volcanic mountain path with ash falling, red sky and a dark spire peak."
- **bg-wyrms-hollow.png**: "A huge volcanic cavern lair with gold, bones and lava light."
- **bg-crown-district.png**: "The holy capital: a white-and-gold cathedral, banners, a sunlit plaza."
- **bg-saltreach.png**: "A harbour town at sunset: docks, ships with sails, gulls, warm windows."
- **bg-cathedral.png**: "Inside a great cathedral with stained glass light beams (abstract patterns, no figures or text) and rows of candles."

### Pack C: Combat effects (`resources/static/play/art/combat/`)
**Pack line:**
> Pack: combat effects for a fantasy pixel RPG. Bright, readable, few colours each. Each effect on a magenta background. When I ask for frames, draw 4 frames side by side in one row, evenly spaced.

- **fx-slash.png**: "4 frames of a white sword slash arc."
- **fx-impact.png**: "4 frames of a hit spark burst."
- **fx-block.png**: "4 frames of a blue shield flash."
- **fx-fire.png**: "4 frames of a fireball exploding."
- **fx-frost.png**: "4 frames of ice shards bursting."
- **fx-holy.png**: "4 frames of a golden light pillar coming down."
- **fx-heal.png**: "4 frames of green-gold healing sparkles rising."
- **fx-poison.png**: "4 frames of purple-green poison bubbles."
- **fx-qi-palm.png**: "4 frames of a jade-blue palm-shaped energy blast."
- **fx-needles.png**: "4 frames of thin silver needles flying."
- **fx-heart-demon.png**: "4 frames of red-and-black smoke swirling into a figure."
- **fx-levelup.png**: "4 frames of a golden ring of light bursting outward."
- **fx-breakthrough.png**: "4 frames of a jade-and-white qi shockwave with cracking light, for a cultivation breakthrough."
- **status-icons.png**: "8 small square status icons in one row: poison drop, flame, blood drop, stun stars, shield, broken sword, glowing ward rune, closed eye."

### Pack D: Interface and icons (`resources/static/play/art/ui/`)
**Pack line:**
> Pack: the user interface for a fantasy pixel RPG. Dark walnut wood with gold trim, readable and clean. Magenta background for every piece.

- **ui-panel.png**: "An empty ornate dark-wood panel frame with gold corners, wide rectangle, plain dark centre."
- **ui-button.png**: "4 rectangular button states in one column: normal, hover (brighter), pressed (darker), disabled (grey). Dark wood and gold, empty, no text."
- **ui-bars.png**: "3 empty horizontal bar frames with ornate gold end caps, plus 3 fills: red health, blue resource, gold experience."
- **icons-warrior.png**, **icons-mage.png**, **icons-cleric.png**, **icons-rogue.png**: "A row of 8 square skill icons for a [warrior / mage / cleric / rogue]: [shield bash, cleave, war cry, execute, guard, charge, whirlwind, last stand / fireball, frost bolt, arcane missile, meteor, mana shield, blink, chain lightning, focus / prayer, smite, renew, judgement, sanctuary, holy light, purify, focus / backstab, poison blade, smoke bomb, evade, deathmark, twin strike, shadow step, focus]." (Make one image per class; copy the matching list.)
- **icons-cultivation.png**: "A row of 8 square skill icons: drifting cloud steps (footprints on clouds), azure wave palm, iron bell body, crane descends, meditation lotus, heart demon mask, breakthrough crack, sect seal."
- **icons-items.png**: "A grid of 16 item icons: sword, axe, staff, daggers, mace, plate armour, leather coat, robe, ring, amulet, red potion, blue potion, scroll, gem, ore chunk, herb bundle."
- **icons-rarity.png**: "4 square item-slot frames: grey common, blue rare, purple epic, orange legendary."
- **ui-portrait-frame.png**: "A round portrait frame in gold and dark wood, empty centre."

### Pack E: Town buildings (`resources/static/play/art/cindergard/`)
Use **Pack B's pack line**. All three-quarter view on a magenta background.
- **bldg-inn.png**: "A two-storey timber-and-plaster inn with a hanging lantern sign shaped like a mug."
- **bldg-shop.png**: "A general store with a striped awning and crates outside."
- **bldg-smithy.png**: "A stone smithy with an open forge glow and an anvil."
- **bldg-chapel.png**: "A small white stone chapel with a gold sun on the roof."
- **bldg-cathedral.png**: "A grand white-and-gold cathedral with two towers and blue banners."
- **bldg-house-a.png**, **bldg-house-b.png**, **bldg-house-c.png**: "A small village house: (a) red tile roof, (b) thatch roof, (c) grey slate roof."
- **bldg-keep.png**: "The Ember Keep: a white palace with four towers and an ember glow in the central tower."
- **bldg-kings-gate.png**: "A great triple-arch city gate with two towers and banners."
- **bldg-harbour.png**: "A harbourmaster's dock house with a pier and a moored boat."
- **props-town.png**: "A sheet of 12 props in a grid: barrel, crate, sack, hay bale, cart, well, lamppost, signpost, bench, market stall, fountain, knight statue."

### Pack F: World map, town icons and title (`resources/static/play/art/world/`)
**Pack line:**
> Pack: the world map and title art for an original fantasy pixel RPG with two lands: Cindergard (holy medieval kingdom, autumn forests, caves, ruins, a dragon's volcano) and The Nine Peaks (misty martial-arts mountains far to the east). Rich colours, same pixel style.

- **map-cindergard.png**: "A top-down parchment-style pixel world map of a medieval kingdom: a walled capital in the centre, an autumn forest west, mountains with caves north, flooded ruins east, a volcano peak far north, a harbour town on the south coast. No labels or text."
- **map-ninepeaks.png**: "A top-down pixel map of a mountain range with nine peaks, a village at the foot, a misty stairway, a bamboo forest and a rocky pass. No labels or text."
- **town-icon-capital.png**, **town-icon-village.png**, **town-icon-harbour.png**, **town-icon-cloudgate.png**: "A small top-down map icon of a [walled white capital with a palace / small farming village / harbour town with boats / mountain village with a red sect gate], readable at small size."
- **title-key-art.png**: "Wide 16:9 title art: a lone traveller with a lantern on a hill at dusk, looking at a walled holy city with a glowing beacon. A distant red dragon silhouette on one side, misty mountain peaks on the far horizon on the other. Leave the top third calm for the logo. No text."
- **loading-1.png**, **loading-2.png**: "16:9 loading screens: (1) a knight kneeling at a cathedral altar in golden light; (2) a disciple meditating on a cliff above a sea of clouds at dawn."

### What Claude does with them
Removes the magenta background, scales sprites to the game's pixel size, cuts the frame rows into animations, and swaps them in by file name:
- Heroes and NPCs replace the Kenney figures.
- Enemies and bosses get their own combat art; the Heart Demon stops being a red-tinted copy of you.
- Backdrops replace the code-drawn scenes in the opening, routes, combat and towns.
- Buildings replace the borrowed houses.
- Effects and icons replace the code-drawn flashes and text buttons.
- Map art and town icons go on the overworld.

## Audio (not made)
Wanted: town, map, fight and boss themes; background loops for markets, forests, caves and the sea; footsteps, hits, spells and menu sounds. Use CC0 or licensed packs, never copyrighted game music.
