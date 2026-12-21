# Wayfarer art, Part 5: Region 3, the Sect Peaks (levels 31–45)

The third Nine Peaks region: the four sect mountains during the sect conclave, under attack by the Ashen Moon cult, with the pilgrim town of Bellrest. Region 3 accent: temple bronze, prayer-flag colours, sword-steel blue, Crimson Lotus red, and the Ashen Moon cult in ash grey and pale violet.

Full plan for the island: `docs/NINE_PEAKS_PLAN.md`. About 67 images.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-5.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 5 art is in".

---

You are making game art for an original browser fantasy RPG called Wayfarer. Make the images below **one at a time, in order**, and wait for me to say "next" after each. Use the exact file name as the image title. **Skip any image I tell you I already have.**

Do not copy any existing game, comic, film or character. Invent everything.

STYLE (applies to every image):
- Top-down three-quarter view, 16-bit pixel art like a classic SNES RPG. Crisp square pixels, a 1-pixel dark outline, no blur or anti-aliasing, light from the top-left.
- No text, letters, numbers, signatures or watermarks anywhere.
- **Sprites** (characters, enemies, props, buildings, icons): one subject, centred, fully visible, on a plain flat magenta background (#FF00FF) so I can cut it out. Draw it big, as if each game pixel were a block of 16 real pixels.
- **Backdrops**: a wide 16:9 painted pixel-art scene with no characters and no text. Keep the bottom third fairly plain, because fighters stand there.

**Nine Peaks palette** for everything in this part: jade, misty blue-grey, cream, lacquer red, ink black, with each region's accent colours named below. Match the look of the Nine Peaks art already in the game (Cloud Gate, the Misty Stair, the Black Wind bandits, the sect disciples).

Keep exactly this style for every image.

### A. Ground tiles → `resources/static/play/art/tiles/`
**Tile rules:** each image is a square **4×4 grid of 16 tiles**, every tile seamless with its neighbours, flat top-down view, no shadows from objects, no characters, no text. Tiles must tile with each other in any order.

- **tiles-sword-forest.png**: "Sword forest floor: dark pine needles, mossy rock, rusted old swords stuck in the ground, fallen petals"
- **tiles-bell-stair.png**: "Monastery stair: worn grey stone steps, bronze-coloured paving, incense ash, prayer-flag shadows"
- **tiles-lotus-temple.png**: "Crimson temple floor: red lacquered wood, dark stone, spilled lotus petals, faint ritual circle lines"
- **tiles-bellrest-town.png**: "Pilgrim town ground: packed earth, stone steps, prayer-stone piles, lantern bases"

### B. Backdrops → `resources/static/play/art/ninepeaks/`
- **bg-thousand-sword-forest.png**: "A forest of tall dark pines where thousands of old swords stand in the ground like grave markers, blue mist, a sect pagoda on the ridge. No people."
- **bg-bell-tower-stair.png**: "A steep monastery stair up a cliff to a great bronze bell tower, prayer flags, ghostly pale lights in the fog. No people."
- **bg-crimson-lotus-temple.png**: "A red temple on a lake of blood-red lotus flowers, black stone, an altar with a pale violet moon symbol glowing above it. No people."
- **bg-sealed-meditation-cave.png**: "A cave under a monastery: golden runes on the walls, a stone arhat statue seated in the centre, candlelight. No people."
- **bg-bellrest.png**: "A pilgrim town on a mountainside: inns, incense shops, prayer flags strung across the lanes, the monastery above. No people."
- **bg-sect-conclave.png**: "A great open stone arena on a mountain top where the four sects meet: four banners (crane, bell, lotus, serpent), tiered stands. No people."

### C. Enemies: standing sprites → `resources/static/play/art/ninepeaks/`
- **enemy-ashen-moon-cultist.png**: "Ashen Moon cultist: ash-grey robes, pale violet crescent mask, curved knife"
- **enemy-moon-assassin.png**: "Ashen Moon assassin: slim, black and violet, twin crescent blades, face hidden"
- **enemy-sword-puppet.png**: "sword puppet: a wooden-and-iron training puppet animated by qi, a sword in each of its four arms"
- **enemy-hungry-ghost.png**: "hungry ghost: pale floating spirit with a huge thin neck and a tiny mouth, ragged robe"
- **enemy-corrupted-monk.png**: "corrupted monk: Iron Bell monk with cracked bronze skin and violet veins, prayer beads snapped"
- **enemy-lotus-thrall.png**: "lotus thrall: a sleepwalking villager with red lotus flowers growing from their shoulders"

### C2. Enemies: animation strips → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **enemy-ashen-moon-cultist-anim4.png**: "the ashen moon cultist from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-moon-assassin-anim4.png**: "the moon assassin from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-sword-puppet-anim4.png**: "the sword puppet from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-hungry-ghost-anim4.png**: "the hungry ghost from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-corrupted-monk-anim4.png**: "the corrupted monk from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-lotus-thrall-anim4.png**: "the lotus thrall from C, 4 frames: idle, wind-up, strike, hurt."

### D. Guardians and the region boss: standing sprites → `resources/static/play/art/ninepeaks/`
- **boss-sword-puppet-general.png**: "the Sword Puppet General: a huge iron puppet in old armour, a ring of floating swords behind it"
- **boss-fallen-abbot.png**: "the Fallen Abbot: a giant corrupted abbot, bronze skin cracked with violet light, a broken bell on his back"
- **boss-ashen-moon-envoy.png**: "the Ashen Moon Envoy: an elegant cult envoy in ash-grey and violet silk, a crescent moon halo, fan-shaped blade"
- **boss-stone-arhat.png**: "the Stone Arhat: a seated stone saint statue come to life, golden runes on its body, cracked and mossy"

### D2. Guardians and the region boss: animation strips → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **boss-sword-puppet-general-anim4.png**: "the sword puppet general from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-fallen-abbot-anim4.png**: "the fallen abbot from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-ashen-moon-envoy-anim4.png**: "the ashen moon envoy from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-stone-arhat-anim4.png**: "the stone arhat from D, 4 frames: idle, wind-up, strike, hurt."

### E. Bellrest buildings → `resources/static/play/art/ninepeaks/`
**Building rules:** one whole building seen from the three-quarter top-down view, front door facing the viewer, roughly as wide as it is tall, on magenta. Same scale and roof style as the Cloud Gate teahouse and herb shop.

- **bldg-pilgrim-inn.png**: "a pilgrims' inn with a long veranda, straw sandals lined up outside"
- **bldg-incense-shop.png**: "an incense shop, smoke drifting from the door, bundles hanging outside"
- **bldg-prayer-gate.png**: "a stone gate hung with many rows of colourful prayer flags"
- **bldg-stupa.png**: "a white stone stupa with a gold spire and offering bowls"
- **bldg-pilgrim-lodge.png**: "a big wooden dormitory lodge for pilgrims, many small windows"
- **bldg-monastery-gate.png**: "the grand bronze-roofed gate of the Iron Bell Monastery, guardian statues each side"

### F. People of the Sect Peaks → `resources/static/play/art/ninepeaks/`
**Townsfolk:** one full-body standing figure, facing the viewer, about the height of the existing Cloud Gate townsfolk, on magenta.

- **npc-pilgrim-ok.png**: "Grandmother Ok: tiny old pilgrim with a tall walking staff and a prayer bead string, very determined"
- **npc-novice-hwa.png**: "Novice Hwa: runaway Crimson Lotus novice girl in torn red robes, hiding a lotus pin"
- **npc-bellcaster-seok.png**: "Bell-caster Seok: big burly smith with bronze-stained arms and a cloth over his ears"
- **npc-innkeeper-mun.png**: "Innkeeper Mun: skinny friendly innkeeper with a teapot and a towel on his shoulder"
- **npc-elder-azure-crane.png**: "Elder of the Azure Crane: tall silver-haired swordswoman in sky blue and white"
- **npc-abbot-iron-bell.png**: "Abbot of the Iron Bell: huge calm old monk with bronze skin and heavy beads"
- **npc-matriarch-crimson-lotus.png**: "Matriarch of the Crimson Lotus: beautiful, dangerous older woman in layered red, lotus crown"
- **npc-master-hundred-venoms.png**: "Master of the Hundred Venoms: hunched old man, green-black robes, a snake around his shoulders"

### G. Portraits → `resources/static/play/art/portraits/`
**Portrait rules:** head-and-shoulders bust, facing slightly to the right, expressive face, square image, on a plain dark background (not magenta). For each character also make a second image with a different expression, named `-2` (for example `portrait-herbalist-mae-2.png`): angry, worried or laughing, whichever suits them.

- **portrait-pilgrim-ok.png**: "Grandmother Ok, stubborn and kind"
- **portrait-novice-hwa.png**: "Hwa, scared but defiant"
- **portrait-elder-azure-crane.png**: "the Azure Crane elder, cool and proud"
- **portrait-abbot-iron-bell.png**: "the Iron Bell abbot, peaceful"
- **portrait-matriarch-crimson-lotus.png**: "the Crimson Lotus matriarch, a dangerous smile"
- **portrait-master-hundred-venoms.png**: "the Hundred Venoms master, sly"
- **portrait-ashen-moon-envoy.png**: "the Ashen Moon Envoy, serene and cruel, violet eyes"

### H. Conclave ladder fighters → `resources/static/play/art/ninepeaks/`
- **ladder-conclave-crane.png**: "Full body, facing right, magenta background: an Azure Crane senior swordsman with two swords"
- **ladder-conclave-bell.png**: "Full body, facing right, magenta background: an Iron Bell senior monk with iron forearm guards"
- **ladder-conclave-lotus.png**: "Full body, facing right, magenta background: a Crimson Lotus senior with a blood-red whip sash"
- **ladder-conclave-venom.png**: "Full body, facing right, magenta background: a Hundred Venoms senior with a gourd and a centipede"
- **ladder-conclave-champion.png**: "Full body, facing right, magenta background: the conclave champion: a masked young woman in white with a plain wooden sword, totally calm"

### I. Icons and town marker → `resources/static/play/art/ui/`
**Icons:** one square icon, the object filling most of the square, on magenta, readable at 48×48 pixels.

- **icon-cultivation-golden-bell-breath.png**: "a manual with a bronze cover and a glowing bell seal"
- **icon-cultivation-qi-pill-3.png**: "a Qi Gathering Pill glowing gold-green with three rings of mist"
- **icon-cultivation-foundation-pill-3.png**: "a Foundation Pill with a jade band and gold flecks"
- **town-icon-bellrest.png**: "a world-map town marker: a tiny pilgrim town with prayer flags and a bell tower (save in world/)"

Start with the first image now.
