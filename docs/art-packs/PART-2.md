# Wayfarer art, Part 2

This is the second art pass: animation, ground tiles, portraits, sects, more enemies, interface polish and combat effects.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-2.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 2 art is in".

---

You are making game art for an original browser fantasy RPG called Wayfarer. Make the images below **one at a time, in order**, and wait for me to say "next" after each. Use the exact file name as the image title. **Skip any image I tell you I already have.**

Do not copy any existing game, comic, film or character. Invent everything.

STYLE (applies to every image):
- Top-down three-quarter view, 16-bit pixel art like a classic SNES RPG. Crisp square pixels, a 1-pixel dark outline, no blur or anti-aliasing, light from the top-left.
- No text, letters, numbers, signatures or watermarks anywhere.
- **Sprites** (characters, enemies, props, buildings, icons): one subject, centred, fully visible, on a plain flat magenta background (#FF00FF) so I can cut it out. Draw it big, as if each game pixel were a block of 16 real pixels.
- **Backdrops**: a wide 16:9 painted pixel-art scene with no characters and no text. Keep the bottom third fairly plain, because fighters stand there.

Keep exactly this style for every image. Match characters and enemies to the first art batch (same names, same designs).

### G. Animation frames → `resources/static/play/art/anim/`
**Animation rules (most important):**
- Each image is ONE horizontal strip of **4 frames** of the SAME character, side by side, evenly spaced, same size, same scale and same ground line in every frame, on the magenta background.
- Character faces RIGHT in every frame. Keep the colours, outfit and proportions identical across frames and identical to the standing art I made before.
- Frames read left to right as one smooth motion.

**Pack line:** Use the Nine Peaks palette (jade, misty blue-grey, cream, lacquer red, ink black) for Nine Peaks characters and the Cindergard palette (white stone, gold, royal blue, ember orange, autumn greens) for Cindergard characters.

**Heroes:**
- **hero-saber-walk4.png**: the saber hero, 4-frame walk cycle.
- **hero-saber-attack4.png**: the saber hero, 4 frames: wind-up, swing, impact, recover.
- **hero-saber-dodge4.png**: the saber hero, 4 frames of a quick backward dash.
- **hero-saber-hurt-death4.png**: the saber hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-palm-walk4.png**: the palm hero, 4-frame walk cycle.
- **hero-palm-attack4.png**: the palm hero, 4 frames: wind-up, swing, impact, recover.
- **hero-palm-dodge4.png**: the palm hero, 4 frames of a quick backward dash.
- **hero-palm-hurt-death4.png**: the palm hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-monk-walk4.png**: the monk hero, 4-frame walk cycle.
- **hero-monk-attack4.png**: the monk hero, 4 frames: wind-up, swing, impact, recover.
- **hero-monk-dodge4.png**: the monk hero, 4 frames of a quick backward dash.
- **hero-monk-hurt-death4.png**: the monk hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-hidden-walk4.png**: the hidden hero, 4-frame walk cycle.
- **hero-hidden-attack4.png**: the hidden hero, 4 frames: wind-up, swing, impact, recover.
- **hero-hidden-dodge4.png**: the hidden hero, 4 frames of a quick backward dash.
- **hero-hidden-hurt-death4.png**: the hidden hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-holy-knight-walk4.png**: the holy knight hero, 4-frame walk cycle.
- **hero-holy-knight-attack4.png**: the holy knight hero, 4 frames: wind-up, swing, impact, recover.
- **hero-holy-knight-dodge4.png**: the holy knight hero, 4 frames of a quick backward dash.
- **hero-holy-knight-hurt-death4.png**: the holy knight hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-flamebinder-walk4.png**: the flamebinder hero, 4-frame walk cycle.
- **hero-flamebinder-attack4.png**: the flamebinder hero, 4 frames: wind-up, swing, impact, recover.
- **hero-flamebinder-dodge4.png**: the flamebinder hero, 4 frames of a quick backward dash.
- **hero-flamebinder-hurt-death4.png**: the flamebinder hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-priest-walk4.png**: the priest hero, 4-frame walk cycle.
- **hero-priest-attack4.png**: the priest hero, 4 frames: wind-up, swing, impact, recover.
- **hero-priest-dodge4.png**: the priest hero, 4 frames of a quick backward dash.
- **hero-priest-hurt-death4.png**: the priest hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.
- **hero-inquisitor-walk4.png**: the inquisitor hero, 4-frame walk cycle.
- **hero-inquisitor-attack4.png**: the inquisitor hero, 4 frames: wind-up, swing, impact, recover.
- **hero-inquisitor-dodge4.png**: the inquisitor hero, 4 frames of a quick backward dash.
- **hero-inquisitor-hurt-death4.png**: the inquisitor hero, 4 frames: hit flinch, stagger, kneel, collapsed on the ground.

**Enemies and bosses** (the wind-up frame matters most: it is the warning players dodge on):
- **enemy-mountain-wolf-anim4.png**: the mountain wolf (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-black-wind-bandit-anim4.png**: the black wind bandit (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-rogue-disciple-anim4.png**: the rogue disciple (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-bamboo-boar-anim4.png**: the bamboo boar (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-cliff-spider-anim4.png**: the cliff spider (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-mist-wolf-anim4.png**: the mist wolf (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-bamboo-captain-anim4.png**: the bamboo captain (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-black-wind-king-anim4.png**: the black wind king (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-heart-demon-anim4.png**: the heart demon (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-rat-anim4.png**: the rat (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-goblin-anim4.png**: the goblin (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-boar-anim4.png**: the boar (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-bandit-scout-anim4.png**: the bandit scout (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-forest-wolf-anim4.png**: the forest wolf (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-cave-spider-anim4.png**: the cave spider (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-skeleton-anim4.png**: the skeleton (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-bandit-anim4.png**: the bandit (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-orc-grunt-anim4.png**: the orc grunt (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-cave-troll-anim4.png**: the cave troll (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-skeleton-knight-anim4.png**: the skeleton knight (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-wraith-anim4.png**: the wraith (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-stone-golem-anim4.png**: the stone golem (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-dark-cultist-anim4.png**: the dark cultist (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-gargoyle-anim4.png**: the gargoyle (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-wyvern-anim4.png**: the wyvern (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-frost-elemental-anim4.png**: the frost elemental (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-shadow-knight-anim4.png**: the shadow knight (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-storm-harpy-anim4.png**: the storm harpy (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **enemy-ancient-guardian-anim4.png**: the ancient guardian (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-alpha-wolf-anim4.png**: the alpha wolf (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-timberline-packleader-anim4.png**: the timberline packleader (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-tunnel-broodmother-anim4.png**: the tunnel broodmother (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-orc-chieftain-anim4.png**: the orc chieftain (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-drowned-castellan-anim4.png**: the drowned castellan (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-lich-acolyte-anim4.png**: the lich acolyte (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.
- **boss-ashwing-anim4.png**: the ashwing (same design as before), 4 frames: idle, wind-up (clearly coiled or glowing, so players can read the attack coming), strike, hurt.

### H. Ground tiles → `resources/static/play/art/tiles/`
**Tile rules:** each image is a square **4×4 grid of 16 tiles**, every tile seamless with its neighbours, flat top-down view, no shadows from objects, no characters, no text. Tiles must tile with each other in any order.

- **tiles-cloudfoot.png**: "Nine Peaks mountain ground: mossy grass, grey stone path, stone steps, mist-damp earth, small pebbles, pine needles. Jade and blue-grey palette."
- **tiles-bamboo.png**: "Bamboo forest floor: fallen bamboo leaves, dark soil, roots, a narrow dirt path, moss."
- **tiles-blackwind.png**: "Rocky mountain pass: grey-brown rock, gravel, cracked stone, windswept dry grass."
- **tiles-cloudgate-town.png**: "Mountain village ground: worn stone paving, packed earth, a stone courtyard, wooden boardwalk, a tiled stream edge."
- **tiles-woods.png**: "Autumn forest: grass with fallen orange leaves, dirt road, roots, flowers, moss. Warm autumn palette."
- **tiles-caves.png**: "Mine cave floor: dark slate rock, gravel, rail track (straight), wooden plank floor, glittering ore specks, puddles."
- **tiles-ruins.png**: "Flooded ruins: cracked white marble floor, shallow water over stone, ivy, broken tiles."
- **tiles-spire.png**: "Volcanic path: black rock, ash, glowing cracks, cooled lava, scorched earth."
- **tiles-capital.png**: "Holy capital streets: white cobblestone, gold-trimmed plaza stone, garden grass, canal edge."
- **tiles-overworld.png**: "World map terrain at small scale: grass plain, forest canopy, hills, mountains, water, sand, road. Readable from far away."

### I. Dialogue portraits → `resources/static/play/art/portraits/`
**Portrait rules:** head-and-shoulders bust, facing slightly to the right, expressive face, square image, on a plain dark background (not magenta). Same pixel-art style. For each character also make a second image with a different expression, named `-2` (for example `portrait-elder-haneul-2.png`): angry, worried or laughing, whichever suits them.

**Pack line:** Nine Peaks characters use the jade and ink palette; Cindergard characters use white, gold, royal blue and ember.

- **portrait-elder-haneul.png**: "stern old sect elder, white beard and eyebrows, ink-black and jade robes."
- **portrait-senior-sister-yeon.png**: "sharp-eyed senior sister disciple, jade robe, sword hilt over her shoulder."
- **portrait-granny-sook.png**: "kind old teahouse keeper, warm smile, steam from a teapot."
- **portrait-merchant-dal.png**: "plump herb and iron merchant, sly grin, abacus."
- **portrait-porter-gu.png**: "strong rice porter, sweatband, broad shoulders."
- **portrait-little-dok.png**: "excited village child, gap-toothed grin."
- **portrait-swordsman.png**: "tired wandering swordsman, straw hat shadowing his eyes."
- **portrait-captain-elin.png**: "scarred woman knight-captain, blue cloak, steady eyes."
- **portrait-tessa-reed.png**: "young forest scout, green hood, freckles."
- **portrait-cedric-ashford.png**: "noble scholar knight, burgundy doublet, neat beard."
- **portrait-rowan-flint.png**: "miner-foreman with a lamp helmet, soot on his face."
- **portrait-monarch.png**: "tired but dignified ruler, simple ember-crowned circlet."
- **portrait-hero-saber.png**: "the saber hero from before, determined expression."
- **portrait-hero-palm.png**: "the palm hero from before, determined expression."
- **portrait-hero-monk.png**: "the monk hero from before, determined expression."
- **portrait-hero-hidden.png**: "the hidden hero from before, determined expression."
- **portrait-hero-holy-knight.png**: "the holy knight hero from before, determined expression."
- **portrait-hero-flamebinder.png**: "the flamebinder hero from before, determined expression."
- **portrait-hero-priest.png**: "the priest hero from before, determined expression."
- **portrait-hero-inquisitor.png**: "the inquisitor hero from before, determined expression."

### J. Sects of the Nine Peaks → `resources/static/play/art/ninepeaks/`
Full body, facing the viewer, magenta background, Nine Peaks palette.
- **sect-azure-crane-disciple.png**: "Azure Crane Sword Sect disciple: sky-blue and white robes, crane emblem, slim sword."
- **sect-iron-bell-monk.png**: "Iron Bell Monastery monk: bronze-toned skin sheen, heavy prayer beads, bell emblem."
- **sect-crimson-lotus-cultist.png**: "Crimson Lotus Cult member: deep red robes, lotus emblem, pale face, unsettling smile."
- **sect-hundred-venoms-adept.png**: "Hundred Venoms Valley adept: green-black wraps, vials on the belt, needles in hand."
- **sect-emblems.png**: "4 round sect emblems in one row: a crane, a bronze bell, a red lotus, a coiled serpent with needles."
- **manual-icons.png**: "8 square martial-manual icons in one row: old bound books and scrolls, each with a different coloured cover and seal."
- **realm-badges.png**: "6 small badges in one row showing rising cultivation realms: bronze, silver, gold, jade, white-light, and a dark star."

### K. More people and enemies → the folder named on each line
- **npc-peaks-villagers.png** (`ninepeaks/`): "A sheet of 8 Nine Peaks villagers side by side: rice farmer, herbalist, tea picker, old monk, blacksmith, child, porter, travelling merchant."
- **enemy-elite-glow.png** (`combat/`): "A golden glowing outline aura on magenta, the same size as a standard enemy, to mark elite enemies."
- **enemy-mountain-bear.png** (`ninepeaks/`): "A huge black mountain bear with a white crescent on its chest."
- **enemy-fox-spirit.png** (`ninepeaks/`): "A sly white fox spirit with three misty tails."
- **enemy-stone-guardian-lion.png** (`ninepeaks/`): "A stone guardian lion statue come to life, cracked, with moss."
- **enemy-bandit-archer.png** (`ninepeaks/`): "A Black Wind bandit archer with a short recurve bow."

### L. Interface polish → `resources/static/play/art/ui/`
- **ui-dialog-box.png**: "A wide dialogue box frame in dark wood with gold corners and a small name tab on the top left, empty."
- **ui-minimap-frame.png**: "A square minimap frame, gold and dark wood, with a compass rose in one corner."
- **ui-quest-marker.png**: "4 frames in one row of a bobbing golden diamond quest marker."
- **ui-cursor.png**: "A small fantasy pointer cursor, gold with a dark outline, plus a second hand-pointer version, side by side."
- **ui-hotbar-slot.png**: "A square hotbar slot frame with a small number tab, empty, plus a highlighted version, side by side."
- **ui-telegraph-ring.png**: "A glowing red warning ring seen from above, plus a thicker orange 'heavy attack' ring, side by side."
- **ui-damage-digits.png**: "Digits 0 to 9 in one row in a bold chunky pixel font, white with a dark outline, for damage numbers."

### M. Effects for real-time combat → `resources/static/play/art/combat/`
4 frames in one row each, magenta background.
- **fx-dodge-trail.png**: "a fading afterimage trail of a dashing figure."
- **fx-perfect-dodge.png**: "a bright blue-white flash ring with sparkles."
- **fx-counter.png**: "a heavy golden impact burst with a starburst."
- **fx-enemy-windup.png**: "red energy gathering into a point."
- **fx-dust-step.png**: "small dust puffs from footsteps."

Start with the first image now.
