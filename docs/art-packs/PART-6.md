# Wayfarer art, Part 6: Region 4, Heaven's Ridge (levels 46–60)

The last Nine Peaks region: above the clouds to the ruined Immortal Palace on Heaven's Pillar, the hermitage of Skyrest, the final boss, the endgame climb and the ending. Region 4 accent: cloud white, storm violet, sky gold, ancient jade, and the Ashen Moon in ash grey and pale violet.

Full plan for the island: `docs/NINE_PEAKS_PLAN.md`. About 60 images.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-6.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 6 art is in".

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

- **tiles-cloudsea-ridge.png**: "High ridge: white-grey rock, thin frosted grass, cloud wisps over stone, wind-bent pine roots"
- **tiles-immortal-palace.png**: "Ancient palace floor: cracked jade-white marble, gold inlay, broken roof tiles, vines"
- **tiles-heavens-pillar.png**: "Summit: bare pale stone, glowing qi veins, cloud sea edge, scattered ancient coins"
- **tiles-skyrest.png**: "Hermitage ground: cliff-top tea bushes, stepping stones, moss, a wooden deck edge"

### B. Backdrops → `resources/static/play/art/ninepeaks/`
- **bg-cloudsea-ridge.png**: "A knife-edge ridge above an endless sea of clouds, storm clouds with lightning, other peaks poking through. No people."
- **bg-immortal-palace.png**: "The ruins of a vast ancient palace floating on broken rock islands linked by bridges, jade roofs half collapsed, golden light. No people."
- **bg-heavens-pillar.png**: "The top of the tallest mountain: a round stone altar under a huge pale violet moon in a daytime sky, a great sealed gate behind it. No people."
- **bg-moon-mirror-grotto.png**: "A grotto with a perfectly still silver lake that reflects a moon that is not in the sky. No people."
- **bg-skyrest.png**: "A hermitage on a cliff above the clouds: a few huts, a tea garden, a wind bell, a crooked old pine. No people."
- **bg-heavens-ladder.png**: "An endless stone stair climbing into the sky through rings of clouds, lit lanterns on posts. No people."

### C. Enemies: standing sprites → `resources/static/play/art/ninepeaks/`
- **enemy-thunder-hawk.png**: "thunder hawk: big storm-grey hawk crackling with lightning along its wings"
- **enemy-cloud-spirit.png**: "cloud spirit: a shape of living cloud with a calm mask-like face and trailing wisps"
- **enemy-palace-sentinel.png**: "palace sentinel: an ancient jade-and-gold armoured statue soldier with a halberd"
- **enemy-demon-tiger.png**: "demon tiger: a white tiger with violet stripes and glowing eyes, ash smoke from its mouth"
- **enemy-ashen-moon-elite.png**: "Ashen Moon elite: an armoured cult champion in grey lacquer with a violet crescent glaive"
- **enemy-elder-fox.png**: "elder fox spirit: a silver fox with several flame-tipped tails and a sly smile"

### C2. Enemies: animation strips → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **enemy-thunder-hawk-anim4.png**: "the thunder hawk from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-cloud-spirit-anim4.png**: "the cloud spirit from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-palace-sentinel-anim4.png**: "the palace sentinel from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-demon-tiger-anim4.png**: "the demon tiger from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-ashen-moon-elite-anim4.png**: "the ashen moon elite from C, 4 frames: idle, wind-up, strike, hurt."
- **enemy-elder-fox-anim4.png**: "the elder fox from C, 4 frames: idle, wind-up, strike, hurt."

### D. Guardians and the final boss: standing sprites → `resources/static/play/art/ninepeaks/`
- **boss-thunder-roc.png**: "the Thunder Roc: a colossal storm bird, wings full of lightning, gold beak"
- **boss-celestial-guardian.png**: "the Celestial Guardian: a giant jade statue general from the palace, glowing runes, a broken halo"
- **boss-ashen-moon-sovereign.png**: "the Ashen Moon Sovereign: a tall regal cult leader in layered ash and violet silk, a crescent crown, pale hair floating, holding a moon-shaped sword"
- **boss-ashen-moon-sovereign-2.png**: "the Ashen Moon Sovereign, second form: transformed into a demon immortal, six ghostly arms, a violet moon behind them, robes torn into smoke"
- **boss-mirror-self.png**: "the Mirror Self: a hero-shaped figure made of silver mirror glass with cracks of violet light, faceless"

### D2. Guardians and the final boss: animation strips → `resources/static/play/art/anim/`
**Animation strips:** ONE horizontal strip of **4 frames** of the SAME creature, side by side, evenly spaced, same size, scale and ground line in every frame, magenta background, facing RIGHT. Frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt. Same design as its standing sprite.

- **boss-thunder-roc-anim4.png**: "the thunder roc from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-celestial-guardian-anim4.png**: "the celestial guardian from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-ashen-moon-sovereign-anim4.png**: "the ashen moon sovereign from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-ashen-moon-sovereign-2-anim4.png**: "the ashen moon sovereign 2 from D, 4 frames: idle, wind-up, strike, hurt."
- **boss-mirror-self-anim4.png**: "the mirror self from D, 4 frames: idle, wind-up, strike, hurt."

### E. Skyrest buildings → `resources/static/play/art/ninepeaks/`
**Building rules:** one whole building seen from the three-quarter top-down view, front door facing the viewer, roughly as wide as it is tall, on magenta. Same scale and roof style as the Cloud Gate teahouse and herb shop.

- **bldg-hermit-hut.png**: "a tiny hermit hut of wood and stone with a thatched roof and a wind chime"
- **bldg-tea-garden.png**: "a terraced tea garden on a cliff edge with a small tea table"
- **bldg-wind-bell-shrine.png**: "a shrine with a big wind bell hanging from a twisted pine"
- **bldg-cloud-bridge.png**: "a stone bridge reaching out into the clouds, broken at the end"

### F. People of Heaven's Ridge → `resources/static/play/art/ninepeaks/`
**Townsfolk:** one full-body standing figure, facing the viewer, about the height of the existing Cloud Gate townsfolk, on magenta.

- **npc-hermit-un.png**: "Hermit Un: impossibly old Mystic-realm hermit, long white beard to his knees, floating slightly above the ground"
- **npc-student-ari.png**: "Ari: the hermit's last student, a quiet young woman with a gourd and a wooden sword"
- **npc-drum-ghost.png**: "the Thunder Drum ghost: a translucent old warrior in ancient armour with a war drum on his back"
- **npc-knight-aldric.png**: "Ser Aldric: a lost Cindergard knight in white and gold plate, very confused, frost on his cloak"

### G. Portraits → `resources/static/play/art/portraits/`
**Portrait rules:** head-and-shoulders bust, facing slightly to the right, expressive face, square image, on a plain dark background (not magenta). For each character also make a second image with a different expression, named `-2` (for example `portrait-herbalist-mae-2.png`): angry, worried or laughing, whichever suits them.

- **portrait-hermit-un.png**: "Hermit Un, serene and mischievous"
- **portrait-student-ari.png**: "Ari, quiet and serious"
- **portrait-knight-aldric.png**: "Ser Aldric, baffled"
- **portrait-ashen-moon-sovereign.png**: "the Ashen Moon Sovereign, beautiful and cold, violet eyes"

### H. Summit ladder fighters → `resources/static/play/art/ninepeaks/`
- **ladder-summit-wanderer.png**: "Full body, facing right, magenta background: a wandering Transcendent swordsman with a bamboo hat and a broken sword"
- **ladder-summit-twins.png**: "Full body, facing right, magenta background: twin sisters back to back, one with a fan, one with a spear"
- **ladder-summit-giant.png**: "Full body, facing right, magenta background: a giant mountain monk with a stone pillar as a weapon"
- **ladder-summit-shadow.png**: "Full body, facing right, magenta background: a figure made of shadow with a hero's outline"
- **ladder-summit-hermit.png**: "Full body, facing right, magenta background: Hermit Un in a fighting stance, holding only a tea cup"

### I. Icons, markers and ending art → the folder named on each line (under `resources/static/play/art/`)
- **icon-cultivation-heavens-pillar-sword.png**: "Icon, magenta background: a manual with a white-gold cover and a sword piercing a cloud (save in ui/)"
- **icon-cultivation-qi-pill-4.png**: "Icon, magenta background: a Qi Gathering Pill blazing white-gold (save in ui/)"
- **icon-cultivation-foundation-pill-4.png**: "Icon, magenta background: a Foundation Pill wrapped in a tiny golden dragon (save in ui/)"
- **town-icon-skyrest.png**: "World-map town marker, magenta background: a tiny cliff hermitage above clouds (save in world/)"
- **loading-ninepeaks-1.png**: "Wide 16:9 painting: a disciple seen from behind on a cliff, looking up at the nine peaks at dawn (save in world/)"
- **loading-ninepeaks-2.png**: "Wide 16:9 painting: the Jade River gorge at night with lantern boats (save in world/)"
- **end-ninepeaks.png**: "Wide 16:9 painting: sunrise over Heaven's Pillar after the battle, the sea of clouds turning gold, four sect banners on the summit, no people close up (save in world/)"

Start with the first image now.
