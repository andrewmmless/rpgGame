# Wayfarer art, Part 3: Cloud Gate, sect life, hidden caves

This pack fills the gaps in the Nine Peaks content that is already built: more building types for Cloud Gate, painted townsfolk, the tournament ladder, pill and manual icons, the first hidden cave, breakthrough effects and the full island map.

Full plan for the island: `docs/NINE_PEAKS_PLAN.md`. About 57 images.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-3.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 3 art is in".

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

### A. Cloud Gate buildings → `resources/static/play/art/ninepeaks/`
**Building rules:** one whole building seen from the three-quarter top-down view, front door facing the viewer, roughly as wide as it is tall, on magenta. Same scale and roof style as the Cloud Gate teahouse and herb shop.

- **bldg-pagoda.png**: "a five-tier wooden pagoda with jade roof tiles and red pillars, bells on the eaves"
- **bldg-granary.png**: "a raised rice granary on stone stilts, thatched roof, ladder at the door"
- **bldg-porter-warehouse.png**: "a long porters' warehouse with wide doors, rice sacks stacked outside, carrying poles leaning on the wall"
- **bldg-covered-bridge.png**: "a short covered wooden bridge with a tiled jade roof, red rails, seen crossing left to right"
- **bldg-lotus-pavilion.png**: "an open six-sided pavilion on a stone platform at a pond edge, lotus leaves on the water"
- **bldg-shrine.png**: "a small mountain shrine: stone base, red gate frame in front, incense smoke, offerings"
- **bldg-market-stalls.png**: "a row of three market stalls under cloth awnings: vegetables, dumplings steaming, cheap jade trinkets"
- **bldg-bell-tower.png**: "a tall wooden bell tower with a big bronze bell inside, stone steps up"
- **bldg-house-2.png**: "a Nine Peaks townhouse different from the first one: two floors, balcony with hanging laundry, plum tree beside it"
- **bldg-house-3.png**: "a small Nine Peaks cottage: grey tiles, round moon window, vegetable patch and water jar"
- **bldg-cave-mouth.png**: "a cave entrance in a mossy cliff, half hidden by vines and a thin waterfall, faint blue glow inside"

### B. Cloud Gate townsfolk → `resources/static/play/art/ninepeaks/`
**Townsfolk:** one full-body standing figure, facing the viewer, about the height of the existing Cloud Gate townsfolk, on magenta.

- **npc-herbalist-mae.png**: "Herbalist Mae: middle-aged woman, green apron over cream robe, herb basket on her hip, sleeves tied back"
- **npc-disciple-jun.png**: "Disciple Jun: eager teenage outer disciple, plain grey training clothes, bandaged fists, messy topknot"
- **npc-ferryman-bo.png**: "Ferryman Bo: lean old man, straw hat, bamboo pole taller than him, calm face"
- **npc-old-master-lim.png**: "Old Master Lim: tiny bent old man with a broom, patched robe, sharp bright eyes, long white eyebrows"
- **npc-rice-seller-ha.png**: "Rice Seller Ha: sturdy woman with a rice scoop, headscarf, rice sacks at her feet"
- **npc-steward-oh.png**: "Steward Oh: neat sect steward in ink-black robes, ledger and abacus, thin moustache"

### C. Their portraits → `resources/static/play/art/portraits/`
**Portrait rules:** head-and-shoulders bust, facing slightly to the right, expressive face, square image, on a plain dark background (not magenta). For each character also make a second image with a different expression, named `-2` (for example `portrait-herbalist-mae-2.png`): angry, worried or laughing, whichever suits them.

- **portrait-herbalist-mae.png**: "Herbalist Mae, practical and warm, a sprig of herb behind her ear"
- **portrait-disciple-jun.png**: "Disciple Jun, eager, a bruise on his cheek"
- **portrait-ferryman-bo.png**: "Ferryman Bo, calm, straw hat brim shading his eyes"
- **portrait-old-master-lim.png**: "Old Master Lim, ancient, amused, long white eyebrows"
- **portrait-rice-seller-ha.png**: "Rice Seller Ha, loud and cheerful"
- **portrait-steward-oh.png**: "Steward Oh, precise and unimpressed"

### D. The Training Yard tournament ladder → `resources/static/play/art/ninepeaks/`
- **bg-training-yard.png**: "Backdrop: a sandy tournament yard ringed by wooden training posts and spectators' benches, sect banners on poles, the Sect Hall roof behind, afternoon light. No people."
- **ladder-gwon.png**: "Full body, facing right, magenta background: Outer Disciple Gwon, a cocky grey-robed teenager, wooden staff, smirk"
- **ladder-pyo.png**: "Full body, facing right, magenta background: Iron Bell Novice Pyo, a broad shaved-head young monk in bronze robes, fists like hams, calm"
- **ladder-seoah.png**: "Full body, facing right, magenta background: Crimson Lotus Seo-ah, a pale young woman in deep red, long sleeves, a lotus pin, unsettling smile"
- **ladder-doyun.png**: "Full body, facing right, magenta background: Hundred Venoms Doyun, a wiry youth in green-black wraps, needles between his fingers, vials on his belt"
- **ladder-baek.png**: "Full body, facing right, magenta background: Azure Crane Prodigy Baek, a tall calm swordsman in sky-blue and white, slim sword, crane emblem"

### E. Pills, manuals and merit → `resources/static/play/art/ui/`
**Icons:** one square icon, the object filling most of the square, on magenta, readable at 48×48 pixels.

- **icon-cultivation-spirit-pill.png**: "a round red-gold healing pill on a small porcelain dish"
- **icon-cultivation-qi-pill.png**: "a glowing jade-green pill with swirling mist around it"
- **icon-cultivation-foundation-pill.png**: "a heavy white-gold pill with a faint lotus pattern, resting on a stone"
- **icon-cultivation-iron-root-stance.png**: "a manual with a brown bark cover and a root-and-mountain seal"
- **icon-cultivation-falling-leaf-blade.png**: "a manual with an autumn-orange cover and a falling leaf cut in two"
- **icon-cultivation-heaven-splitting-fist.png**: "a manual with a gold cover and a fist cracking a cloud"
- **icon-cultivation-inner-breath.png**: "a manual with a pale blue cover and drifting cloud swirls"
- **icon-cultivation-merit.png**: "a jade sect merit token on a red cord, carved with a mountain"

### F. The first hidden cave → `resources/static/play/art/ninepeaks/`
- **bg-cave-drifting-cloud.png**: "Backdrop: a cave behind a waterfall, light coming through the falling water, wet blue stone, glowing moss, an old meditation mat and a stone shelf with a manual. No people."
- **boss-cave-salamander.png**: "Full body, facing right, magenta background: a giant pale-blue cave salamander with glowing spots and frilled gills, mist rising off its skin"

### F2. Cave guardian animation → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **boss-cave-salamander-anim4.png**: "the cave salamander from F, 4 frames: idle, wind-up, strike, hurt."

### G. Breakthrough effects → `resources/static/play/art/combat/`
**Effects:** 4 frames in one horizontal row, same size, on magenta.

- **fx-qi-gather.png**: "pale jade sparks spiralling inward to a point, getting brighter"
- **fx-breakthrough.png**: "a burst of light shattering an invisible wall: cracks of light, then a shockwave ring, then fading motes"
- **fx-realm-auras.png**: "not frames: 6 aura rings in one row, matching the six realm badges: bronze, silver, gold, jade, white-light, dark star. Each is a soft glowing ring seen from above"

### I. Game HUD for fights and exploring → `resources/static/play/art/ui/`
- **ui-hud-player-frame.png**: "Wide HUD panel, magenta background: dark lacquered wood with thin gold trim, a round portrait socket on the left, and two long empty bar slots stacked to its right (top longer for health, bottom for resource), plus a small square socket at the right end for a potion. Empty, no bars filled, no text."
- **ui-bar-health.png**: "One long horizontal bar fill, magenta background: glossy red-to-crimson health fill with a bright highlight along the top, square pixel ends, plus under it in the same image a dark empty version of the same bar."
- **ui-bar-resource.png**: "One long horizontal bar fill, magenta background: glossy blue qi/mana fill with a soft glow, plus under it a dark empty version."
- **ui-bar-enemy.png**: "A wide enemy health bar frame for the top of the screen, magenta background: dark iron with a small skull-and-claw ornament on the left, empty bar inside, plus a second, grander version for bosses with gold horns and a jade gem."
- **ui-potion-slot.png**: "A square HUD slot with a red potion inside and a small empty tab for a count, magenta background, plus a greyed-out empty version side by side."
- **ui-technique-slot.png**: "A square technique slot for a skill bar, jade-and-gold frame, empty, magenta background, plus a version with a dark cooldown sweep covering half of it, side by side."
- **ui-hazard-panel.png**: "A small vertical scroll-shaped HUD panel for showing a mission objective, cream paper with red cord, empty, magenta background."

### H. The whole island → `resources/static/play/art/world/`
- **map-ninepeaks-island.png**: "A wide 16:9 painted pixel-art map of a large mountain island seen from high above. South: a warm shore with a harbour town and a green valley with a small mountain town at its centre. Middle: a jade-green river winding through deep gorges with waterfalls and a stilt town, and a dark marsh on the west bank. North: a ring of eight mountains, each different (one with a pagoda, one with a bronze bell monastery, one with a red lotus temple, one green and misty with poison, one with storm clouds, one with a moon-pale lake), around a ninth, tallest peak in the centre rising above a sea of clouds, with ruined palace roofs at its top. Sea all around. No text, no labels."

Start with the first image now.
