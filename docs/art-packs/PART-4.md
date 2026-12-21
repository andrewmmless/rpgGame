# Wayfarer art, Part 4: Region 2, the Jade River Gorges (levels 16–30)

The second Nine Peaks region: river gorges, rope bridges, a poison marsh and the Dragon Gate Falls, with the stilt town of Reedwater and the port of Gull Harbour (the ferry to Cindergard). Region 2 accent: river jade, wet slate, reed gold, pirate red.

Full plan for the island: `docs/NINE_PEAKS_PLAN.md`. About 64 images.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-4.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 4 art is in".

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

- **tiles-jade-river.png**: "River gorge ground: wet grey rock, river pebbles, shallow jade water over stones, moss, rope-bridge planks"
- **tiles-venom-marsh.png**: "Poison marsh: dark mud, sickly green pools, reeds, rotting boardwalk planks, pale fungus"
- **tiles-reedwater-town.png**: "Stilt town: wooden boardwalk planks over water, rope edges, moored boat decks, reed mats"
- **tiles-gull-harbour.png**: "Harbour town: grey stone quay, wet cobbles, fishing nets laid out, sand, tide pools"

### B. Backdrops → `resources/static/play/art/ninepeaks/`
- **bg-rope-bridges.png**: "A deep gorge crossed by long rope bridges, mist far below, waterfalls on the cliffs, a jade river at the bottom. No people."
- **bg-venom-marsh.png**: "A misty poison marsh at dusk: green fog, dead trees, broken boardwalks, stone incense burners, glowing moths. No people."
- **bg-dragon-gate-falls.png**: "A huge waterfall pouring through a natural stone gate shaped like a dragon's jaw, river pirate boats moored below, spray and rainbows. No people."
- **bg-grotto-falls.png**: "A hidden grotto behind a waterfall: a still jade pool, an old stone carp statue, light shining through falling water. No people."
- **bg-reedwater.png**: "A town on stilts over a wide river: boardwalks, lanterns, a floating market of boats, fishing nets. No people."
- **bg-gull-harbour.png**: "A busy harbour town: stone quay, a lighthouse, junk ships with ribbed sails, gulls, the sea toward the west. No people."

### C. Enemies: standing sprites → `resources/static/play/art/ninepeaks/`
- **enemy-river-pirate.png**: "Red Eel river pirate: bandana, red sash, hooked saber, tattoo of an eel"
- **enemy-pirate-harpooner.png**: "Red Eel harpooner: heavy coat, long harpoon with a rope, one eye patched"
- **enemy-jade-serpent.png**: "jade water serpent: long glossy green snake rising out of water, fin crest"
- **enemy-marsh-toad.png**: "marsh toad: huge warty toad the size of a pony, sickly green, bulging throat sac"
- **enemy-venom-moths.png**: "a swarm of large glowing venom moths in one cluster, green dust trailing"
- **enemy-cliff-ape.png**: "cliff ape: shaggy grey ape with long arms, rope scraps tied on its wrists, angry face"

### C2. Enemies: animation strips → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **enemy-river-pirate-anim4.png**: "the river pirate from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-pirate-harpooner-anim4.png**: "the pirate harpooner from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-jade-serpent-anim4.png**: "the jade serpent from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-marsh-toad-anim4.png**: "the marsh toad from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-venom-moths-anim4.png**: "the venom moths from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-cliff-ape-anim4.png**: "the cliff ape from C, 4 frames: idle, wind-up, strike, hurt."

### D. Guardians and the region boss: standing sprites → `resources/static/play/art/ninepeaks/`
- **boss-cliff-ape-matriarch.png**: "the Cliff Ape Matriarch: an enormous scarred grey ape, white mane, bead necklace of stolen trinkets"
- **boss-marsh-toad-elder.png**: "the Marsh Toad Elder: a gigantic ancient toad covered in moss and fungus, a tiny shrine growing on its back"
- **boss-admiral-mok.png**: "Admiral Mok of the Red Eel: a big pirate captain in a red lacquered coat with gold eels, twin hook-swords, standing on the head of a river serpent"
- **boss-old-jade-carp.png**: "the Old Jade Carp: a giant ancient carp with jade scales and long whiskers, half dragon, leaping out of the water"

### D2. Guardians and the region boss: animation strips → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **boss-cliff-ape-matriarch-anim4.png**: "the cliff ape matriarch from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-marsh-toad-elder-anim4.png**: "the marsh toad elder from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-admiral-mok-anim4.png**: "the admiral mok from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-old-jade-carp-anim4.png**: "the old jade carp from D, 4 frames: idle, wind-up, strike, hurt."

### E. Reedwater and Gull Harbour buildings → `resources/static/play/art/ninepeaks/`
**Building rules:** one whole building seen from the three-quarter top-down view, front door facing the viewer, roughly as wide as it is tall, on magenta. Same scale and roof style as the Cloud Gate teahouse and herb shop.

- **bldg-stilt-house.png**: "a wooden house on tall stilts over water, ladder down to a small boat"
- **bldg-stilt-inn.png**: "a two-floor inn on stilts with red lanterns and a reed-mat terrace"
- **bldg-floating-market.png**: "three moored market boats roped together, piled with fruit, fish and pots"
- **bldg-boathouse.png**: "a boathouse with a slipway and a half-built boat inside"
- **bldg-river-shrine.png**: "a small shrine on a rock in the river with a carp statue and offerings"
- **bldg-sect-outpost.png**: "a small sect outpost: walled courtyard, jade roof, banner pole, a guard post"
- **bldg-harbour-warehouse.png**: "a big stone harbour warehouse with crates and barrels outside"
- **bldg-lighthouse.png**: "a stone lighthouse with a red top and a lantern room"
- **bldg-ferry-pier.png**: "a wooden pier with a moored ferry boat, ticket hut at the end"
- **bldg-fish-market.png**: "an open fish market under a long tiled roof, baskets of fish and ice"

### F. Townsfolk → `resources/static/play/art/ninepeaks/`
**Townsfolk:** one full-body standing figure, facing the viewer, about the height of the existing Cloud Gate townsfolk, on magenta.

- **npc-ferry-girl-sora.png**: "Ferry Girl Sora: sun-browned teenage girl, rolled-up trousers, oar over her shoulder, worried"
- **npc-healer-imo.png**: "Healer Imo: Hundred Venoms healer, green-black wraps, kind tired face, medicine box"
- **npc-auntie-pan.png**: "Auntie Pan: round floating-market boss, big laugh, ledger and a fan"
- **npc-old-hyun.png**: "Old Hyun: river elder, very old, sitting on a stool with a fishing rod"
- **npc-harbourmaster-kang.png**: "Harbourmaster Kang: stern woman in a navy coat, spyglass, ledger"
- **npc-merchant-bertram.png**: "Bertram Hale: a Cindergard merchant in a burgundy coat and feathered hat, out of place, sweating"
- **npc-fisher-boy-tae.png**: "Fisher Boy Tae: small barefoot boy holding a fish nearly as big as him"

### G. Portraits → `resources/static/play/art/portraits/`
**Portrait rules:** head-and-shoulders bust, facing slightly to the right, expressive face, square image, on a plain dark background (not magenta). For each character also make a second image with a different expression, named `-2` (for example `portrait-herbalist-mae-2.png`): angry, worried or laughing, whichever suits them.

- **portrait-ferry-girl-sora.png**: "Sora, determined but worried"
- **portrait-healer-imo.png**: "Imo, gentle, tired eyes"
- **portrait-auntie-pan.png**: "Auntie Pan, laughing"
- **portrait-harbourmaster-kang.png**: "Kang, stern"
- **portrait-merchant-bertram.png**: "Bertram, flustered"
- **portrait-admiral-mok.png**: "Admiral Mok, grinning, gold tooth, eel tattoo on his neck"

### H. Icons and town markers → the folder named on each line (under `resources/static/play/art/`)
**Icons:** one square icon, the object filling most of the square, on magenta, readable at 48×48 pixels.

- **icon-cultivation-flowing-water-palm.png**: "a manual with a river-blue cover and a wave-shaped palm seal (save in ui/)"
- **icon-cultivation-qi-pill-2.png**: "a larger, brighter Qi Gathering Pill with a second ring of mist (save in ui/)"
- **icon-cultivation-foundation-pill-2.png**: "a Foundation Pill with a gold band around it (save in ui/)"
- **town-icon-reedwater.png**: "a world-map town marker: a tiny stilt town with boats, readable at small size (save in world/)"
- **town-icon-gull-harbour.png**: "a world-map town marker: a tiny harbour with a lighthouse and a ship (save in world/)"

Start with the first image now.
