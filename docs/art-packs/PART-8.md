# Wayfarer art, Part 8: Horses, and the one big continent

Right now a mounted hero is the normal walk cycle with a flat dark shape under it. This pack has two jobs.

1. **Riding a horse:** real mounted art, the rider and the horse drawn together as one figure with a proper gallop (section A, 16 images).
2. **One big continent:** the kingdoms stop being separate screens and become one connected world, with neutral zones between them, towns standing in the open map, and every building enterable. Sections B to H are everything that needs: neutral-zone ground and blends, highways and bridges, border landmarks, more town buildings and doors, the interiors still missing after Part 7, the continent map and mount extras.

About 139 images in all. Part 7 (streets, walls, fences, props, townsfolk, first interiors) is a separate pack that must be done too; do not repeat anything from it here.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-8.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 8 art is in".

---

You are making game art for an original browser fantasy RPG called Wayfarer. Make the images below **one at a time, in order**, and wait for me to say "next" after each. Use the exact file name as the image title. **Skip any image I tell you I already have.**

Do not copy any existing game, comic, film or character. Invent everything.

STYLE (applies to every image):
- Top-down three-quarter view, 16-bit pixel art like a classic SNES RPG. Crisp square pixels, a 1-pixel dark outline, no blur or anti-aliasing, light from the top-left.
- No text, letters, numbers, signatures or watermarks anywhere.
- One subject per image, fully visible, on a plain flat magenta background (#FF00FF) so I can cut it out. Draw it big, as if each game pixel were a block of 16 real pixels.

**Two palettes:** the Nine Peaks heroes use jade, misty blue-grey, cream, lacquer red and ink black. The Cindergard heroes use white stone, gold, royal blue, ember orange and autumn greens.

### A. Mounted heroes → `resources/static/play/art/anim/`
**Mount rules (most important):**
- Each **gallop** image is ONE horizontal strip of **4 frames** of the SAME rider on the SAME horse, side by side, evenly spaced, same size, same scale and same ground line in every frame, on the magenta background.
- The horse and rider are drawn as one figure: the rider sits in the saddle, moves with the horse (bobbing, leaning forward, hair and cloth streaming back), and the horse's legs go through a real gallop cycle (gather, stretch, airborne, land). Do NOT draw a normal running person on top of a horse shape.
- Faces RIGHT in every frame. The rider keeps exactly the same outfit, colours and proportions as the standing hero art made before. All eight horses are different coats and tack, matching their rider.
- Frames read left to right as one smooth looping motion.
- Each **idle** image is also a strip of **4 frames** (same rules): the horse standing still, breathing, swishing its tail and tossing its head, rider sitting calmly.
- The figure is about as tall as a hero plus a horse, so keep the whole thing inside its frame with no cropping.

**Nine Peaks heroes** (match the existing standing sprites):
- **hero-saber-ride-gallop4.png**: the saber hero galloping on a dark chestnut horse with red-lacquer tack.
- **hero-saber-ride-idle4.png**: the same rider and horse standing still.
- **hero-palm-ride-gallop4.png**: the palm hero galloping on a grey-white horse with jade tack.
- **hero-palm-ride-idle4.png**: the same rider and horse standing still.
- **hero-monk-ride-gallop4.png**: the monk hero galloping on a dun horse with plain cream-and-saffron tack.
- **hero-monk-ride-idle4.png**: the same rider and horse standing still.
- **hero-hidden-ride-gallop4.png**: the hidden-blade hero galloping on a black horse with ink-and-steel tack, cloak streaming.
- **hero-hidden-ride-idle4.png**: the same rider and horse standing still.

**Cindergard heroes** (match the existing standing sprites):
- **hero-holy-knight-ride-gallop4.png**: the holy knight galloping on a white warhorse with a blue-and-gold caparison.
- **hero-holy-knight-ride-idle4.png**: the same rider and horse standing still.
- **hero-flamebinder-ride-gallop4.png**: the flamebinder galloping on a bay horse with ember-orange tack, a few sparks trailing.
- **hero-flamebinder-ride-idle4.png**: the same rider and horse standing still.
- **hero-priest-ride-gallop4.png**: the priest galloping on a pale palomino with white-and-gold tack.
- **hero-priest-ride-idle4.png**: the same rider and horse standing still.
- **hero-inquisitor-ride-gallop4.png**: the inquisitor galloping on a dark grey horse with dark-blue leather tack.
- **hero-inquisitor-ride-idle4.png**: the same rider and horse standing still.

### B. Neutral-zone ground → `resources/static/play/art/tiles/`
**Terrain tile rules:** a square **4×4 grid of 16 tiles**, flat top-down view, seamless. Row 1: four plain fill tiles with slight variation. Row 2: straight edges where this ground meets the second ground named (top, bottom, left, right), blended naturally, no hard kerb. Row 3: the four outer corners. Row 4: the four inner corners. No characters, no text.

The neutral zones are wild borderlands between the kingdoms: open road country, not owned by anyone. Their palette is muted wheat, sage, dry-stone grey and soft brown.

- **tiles-neutral-plain.png**: "Neutral borderland grassland: muted wheat and sage grass with scattered pebbles, edged into bare packed earth"
- **tiles-neutral-scrub.png**: "Neutral dry scrubland: yellow-green scrub, thorn bushes and dust, edged into cracked earth"
- **tiles-neutral-woodland.png**: "Neutral woodland floor: leaf litter, roots and ferns, edged into mossy grass"
- **tiles-neutral-hills.png**: "Neutral rocky foothills: grey rock outcrops with thin grass, edged into scree"
- **tiles-neutral-marsh.png**: "Neutral wetland: dark reeds and shallow water, edged into muddy grass"
- **tiles-blend-cind-neutral.png**: "Cindergard autumn grass blending into neutral wheat grass"
- **tiles-blend-peaks-neutral.png**: "Nine Peaks jade moss and mountain turf blending into neutral wheat grass"
- **tiles-blend-peaks-gorge.png**: "Nine Peaks green valley turf blending into wet slate gorge rock (region 1 to region 2)"
- **tiles-blend-gorge-sect.png**: "wet slate gorge rock blending into sect-mountain temple stone (region 2 to region 3)"
- **tiles-blend-sect-ridge.png**: "sect-mountain temple stone blending into cloud-white ridge rock (region 3 to region 4)"
- **tiles-cliff-edge.png**: "Impassable cliff edge: a rocky drop with mist below, grass lip on top, for the border of walkable land"
- **tiles-shore.png**: "Coast: sand and pebbles meeting shallow sea water, with foam"
- **tiles-ford.png**: "A shallow river ford: flat stepping stones across clear water, edged with reeds"

### C. Highways, bridges and crossings → `resources/static/play/art/tiles/` (tiles) and `resources/static/play/art/ninepeaks/` (bridges and docks)
Tiles follow the same 4×4 terrain rules as section B, with the road meeting the neutral grass.

- **tiles-highway-cobble.png**: "Wide continental trade highway: flat grey cobbles, worn ruts, mile-stones in the grass verge"
- **tiles-highway-dirt.png**: "Neutral-zone dirt road: packed earth, cart ruts, tufts of grass down the middle"
- **tiles-highway-mountain.png**: "Mountain road: narrow stone-paved switchback with a low wall on the drop side"
- **tiles-path-trail.png**: "A narrow footpath through grass, barely worn"

**Props (on magenta, three-quarter top-down, same scale as the town houses):**
- **bridge-stone-long.png**: "a long arched stone bridge section, seen from above, crossing water"
- **bridge-wood-plank.png**: "a plain wooden plank bridge section with rope rails"
- **bridge-rope-gorge.png**: "a long rope-and-plank suspension bridge across a gorge, swaying"
- **bridge-peaks-arch.png**: "a red-lacquered arched bridge with carved rails and a lantern at each end"
- **dock-ferry.png**: "a wooden ferry dock with a moored flat ferry boat and a lantern post"
- **dock-fishing-pier.png**: "a small wooden fishing pier with nets and a rowing boat"

### D. Neutral-zone landmarks → `resources/static/play/art/ninepeaks/`
**Props:** one object, three-quarter top-down view, on magenta, at the same scale as the town houses.

- **landmark-crossroads-sign.png**: "a big crossroads signpost with four blank arrow boards and a milestone"
- **landmark-border-gate-cind.png**: "a Cindergard border checkpoint: a white stone gate arch with blue banners and a guard hut"
- **landmark-border-gate-peaks.png**: "a Nine Peaks border checkpoint: a red timber gate with jade tiles and a guard pavilion"
- **landmark-toll-booth.png**: "a roadside toll booth with a striped bar across the road"
- **landmark-waystation.png**: "a neutral roadside waystation: a long low inn with a stable yard, a well, a lantern and a hanging sign with no writing"
- **landmark-caravan-camp.png**: "a merchants' caravan camp: two covered wagons, a campfire, tents and crates"
- **landmark-watchtower-ruin.png**: "a half-collapsed stone watchtower with ivy"
- **landmark-standing-stones.png**: "a ring of old standing stones with faint glowing marks (no letters)"
- **landmark-lone-shrine.png**: "a small roadside shrine, half cindergard saint and half Nine Peaks fox, shared by travellers"
- **landmark-battlefield.png**: "an old battlefield corner: broken spears, a rusted helmet, a torn banner, crows"
- **landmark-bandit-camp.png**: "a rough bandit camp: ragged tents, a fire pit, stolen crates"
- **landmark-mountain-pass.png**: "a narrow mountain pass cut between two cliffs, with a rough stone arch"
- **landmark-hermit-hut.png**: "a hermit's lean-to hut by a stream, with drying herbs"
- **landmark-hitching-post.png**: "a wooden hitching post with a water trough, for tying up a horse"

### E. More town buildings, built to be walked into → `resources/static/play/art/ninepeaks/`
**Buildings:** one building, three-quarter top-down view, on magenta, **drawn with its front door clearly visible at the bottom centre**, same scale as the existing town houses. Narrow terraced designs are made to sit shoulder to shoulder along a tight street.

**Cindergard (white stone, gold, royal blue, ember orange):**
- **bldg-cind-cottage-a.png**: "a small thatched cottage with a chimney and a flower box"
- **bldg-cind-cottage-b.png**: "a small timber-and-plaster cottage with a tiled roof and a vegetable patch"
- **bldg-cind-terrace-a.png**: "a narrow two-storey white townhouse, made to stand in a row, blue shutters"
- **bldg-cind-terrace-b.png**: "a narrow two-storey townhouse with a gold sign bracket, made to stand in a row"
- **bldg-cind-terrace-c.png**: "a narrow three-storey townhouse with a balcony, made to stand in a row"
- **bldg-cind-tavern.png**: "a large corner tavern with a hanging sign (no writing), barrels and lit windows"
- **bldg-cind-bakery.png**: "a bakery with an oven chimney, loaves in the window and a striped awning"
- **bldg-cind-apothecary.png**: "an apothecary with green glass bottles in the window and hanging herbs"
- **bldg-cind-stable.png**: "a stable with two half-doors, hay and a horse head looking out"
- **bldg-cind-barn.png**: "a big farm barn with a hayloft door and a cart outside"
- **bldg-cind-windmill.png**: "a stone windmill with turning sails"
- **bldg-cind-library.png**: "a scholars' library with arched windows and a small tower"
- **bldg-cind-barracks.png**: "a guard barracks with a blue-and-white banner and a weapon rack"
- **bldg-cind-guildhall.png**: "an adventurers' guild hall with a big oak door and crossed-swords carving"
- **bldg-cind-lighthouse.png**: "a white coastal lighthouse with a small keeper's house"

**Nine Peaks (jade, misty blue-grey, cream, lacquer red, ink black):**
- **bldg-peaks-cottage-a.png**: "a small farmer's cottage with a straw roof and a rice-drying rack"
- **bldg-peaks-cottage-b.png**: "a small timber cottage with a curved tile roof and a vegetable plot"
- **bldg-peaks-terrace-a.png**: "a narrow two-storey shophouse with a lantern, made to stand in a row"
- **bldg-peaks-terrace-b.png**: "a narrow two-storey shophouse with a balcony, made to stand in a row"
- **bldg-peaks-inn.png**: "a big travellers' inn with a courtyard gate, red lanterns and a stable"
- **bldg-peaks-noodle-shop.png**: "a noodle shop with a steaming window and hanging lanterns"
- **bldg-peaks-smithy.png**: "a smithy with an open forge front, an anvil and a quench barrel"
- **bldg-peaks-alchemy.png**: "an alchemist's workshop with a smoking copper furnace and jars"
- **bldg-peaks-bathhouse.png**: "a hot-spring bathhouse with steam, a curved roof and a wooden fence"
- **bldg-peaks-stable.png**: "a stable with open stalls, a hay stack and a horse looking out"
- **bldg-peaks-temple.png**: "a small mountain temple with a three-tier roof and a bronze bell"
- **bldg-peaks-pavilion.png**: "a lakeside tea pavilion with a curved roof, open on all sides"
- **bldg-peaks-ferry-office.png**: "a river ferry office on stilts with a lantern and a rope winch"

**Doors and thresholds → `resources/static/play/art/ninepeaks/`**
Each is ONE horizontal strip of **2 frames**, same size and ground line: closed, then open with warm light inside.
- **door-cind-wood.png**: "a Cindergard plain wooden door with iron bands, closed then open"
- **door-cind-arched.png**: "a Cindergard arched double door with a gold handle, closed then open"
- **door-peaks-sliding.png**: "a Nine Peaks paper sliding door with a wooden frame, closed then open"
- **door-peaks-moon.png**: "a Nine Peaks round moon-gate doorway with a red-lacquered frame, closed then open"
- **door-shop-awning.png**: "a shop doorway with a striped awning, closed then open"
- **door-cellar.png**: "a sloped cellar hatch door in the ground, closed then open"

### F. Interiors still missing after Part 7 → `resources/static/play/art/ninepeaks/`
**Interiors:** a wide 16:9 room seen from the three-quarter top-down view, like a stage set with the front wall removed: floor, back and side walls, furniture, a door at the bottom centre. Lit warmly, lots of small detail, no people, no text. (Part 7 already has: Cindergard house, shop, tavern, chapel, guild hall, warehouse; Nine Peaks house, teahouse, herb shop, sect hall, library, dojo.)

**Cindergard:**
- **int-cind-smithy.png**: "a Cindergard smithy: forge, anvil, weapon racks, a quench barrel"
- **int-cind-bakery.png**: "a Cindergard bakery: a big brick oven, shelves of bread, flour sacks"
- **int-cind-apothecary.png**: "a Cindergard apothecary: bottle shelves, a mixing table, dried herbs"
- **int-cind-stable.png**: "a Cindergard stable interior: stalls, saddles on racks, hay"
- **int-cind-barracks.png**: "a Cindergard barracks: bunk beds, weapon racks, a map table"
- **int-cind-library.png**: "a Cindergard library: tall bookshelves, a ladder, reading tables, candles"
- **int-cind-inn-rooms.png**: "a Cindergard inn upstairs: a corridor of bedrooms, one open to show a bed"
- **int-cind-keep-hall.png**: "Captain Elin's keep hall: a long table, a banner wall, a hearth, a throne-like chair"
- **int-cind-cathedral.png**: "a Cindergard cathedral nave: tall pillars, stained glass, a gold altar, many candles"
- **int-cind-harbour-office.png**: "a Cindergard harbour master's office: charts, ropes, a ship model, barrels"

**Nine Peaks:**
- **int-peaks-smithy.png**: "a Nine Peaks smithy: forge, anvil, sword moulds, a water trough"
- **int-peaks-inn.png**: "a Nine Peaks inn hall: low tables, a counter, lanterns, a stair to the rooms"
- **int-peaks-noodle-shop.png**: "a Nine Peaks noodle shop: a steaming kitchen counter, stools, hanging lanterns"
- **int-peaks-stable.png**: "a Nine Peaks stable interior: stalls, hay, saddles, a hanging lantern"
- **int-peaks-temple.png**: "a Nine Peaks temple hall: a gilded statue, incense, a big bronze bell, cushions"
- **int-peaks-bathhouse.png**: "a Nine Peaks bathhouse: a steaming wooden pool, screens, towels, lanterns"
- **int-peaks-alchemy.png**: "a Nine Peaks alchemy lab: a glowing furnace, jars, scrolls, a mortar"
- **int-peaks-ferry-office.png**: "a Nine Peaks ferry office: ropes, lanterns, a map of the river, crates"
- **int-peaks-stilt-house.png**: "a Nine Peaks stilt house: bare timber, fishing gear, a window onto the water"
- **int-peaks-meditation-cave.png**: "a hidden meditation cave: a stone seat, glowing crystals, a small spring"

**Neutral zones:**
- **int-neutral-waystation.png**: "a neutral waystation inn: a long hall, a hearth, bunk beds, a counter"
- **int-neutral-caravan-tent.png**: "a merchant's caravan tent: rugs, crates of goods, a lantern, a scale"
- **int-neutral-hermit-hut.png**: "a hermit's hut: a straw bed, herb bundles, a kettle, a shelf of old books"
- **int-neutral-bandit-den.png**: "a bandit den: stolen crates, a table of dice, a barred door, a fire"
- **int-neutral-border-post.png**: "a border guard post: a desk with stamps, a map, a cot, weapon racks"

### G. The continent → `resources/static/play/art/world/`
- **map-continent.png**: "A wide 16:9 painted pixel-art map of one big continent seen from high above. The west is the warm autumn kingdom of Cindergard with a white-stone capital, villages and a coast. The east is the misty mountain land of the Nine Peaks, with its four regions running from a green valley through river gorges and sect mountains up to a cloud-high ridge. Between and around them lie wide muted-gold neutral borderlands crossed by roads, bridges and a river, with a few small landmarks. Sea all around. No text, no labels."
- **map-continent-fog.png**: "A tileable parchment fog-of-war texture, soft sepia with faint mountain and river outlines"
- **ui-region-banners.png**: "ONE horizontal strip of 6 small banner icons: Cindergard, Nine Peaks region one, two, three and four, and the neutral borderlands, each a different heraldic design, no text"
- **ui-landmark-icons.png**: "ONE horizontal strip of 8 small map icons: town, village, inn, shrine, border gate, bridge, ruin, camp, each a simple clear symbol, no text"
- **ui-compass.png**: "a small ornate compass rose, gold and dark wood, no letters"

### H. Mount extras → `resources/static/play/art/ui/` and `resources/static/play/art/ninepeaks/`
- **ui-mount-badge.png** (ui): "a small round HUD badge: a golden horseshoe on dark wood, plus a greyed-out version side by side"
- **ui-stamina-bar.png** (ui): "a short gallop-stamina bar for under the HUD: a green-gold fill and an empty dark version, with a tiny horseshoe on the left"
- **icon-mount-whistle.png** (ui): "a carved bone whistle on a cord, an inventory icon"
- **icon-saddle.png** (ui): "a leather saddle, an inventory icon"
- **icon-horse-feed.png** (ui): "a bag of oats with a carrot, an inventory icon"
- **prop-horse-trough.png** (ninepeaks): "a stone horse trough with water and a hay bundle"
- **prop-saddle-rack.png** (ninepeaks): "a wooden saddle rack with a saddle and bridle"
- **life-horse-grazing.png** (ninepeaks): "ONE horizontal strip of 4 frames: a tied horse grazing, looping"

### I. Gaps found when wiring the open continent → `resources/static/play/art/ninepeaks/`
Interiors only (same rules as section F). These cover buildings every Nine Peaks town needs and Part 7 did not draw.
- **int-peaks-shop.png**: "a Nine Peaks general store: shelves of goods, a counter with an abacus, hanging lanterns"
- **int-peaks-guild.png**: "a Nine Peaks adventurers' hall: a notice board, a long counter, banners, a sword rack"
- **int-peaks-warehouse.png**: "a Nine Peaks warehouse: stacked crates, rice sacks, a ladder, a lantern"
- **int-peaks-barracks.png**: "a Nine Peaks garrison hall: bunks, spear racks, a map table, a red banner"
- **int-peaks-inn-rooms.png**: "a Nine Peaks inn upstairs: a corridor of paper-screen rooms, one open to show a bed"
- **int-peaks-harbour-tavern.png**: "a river-harbour tavern: low tables, nets on the wall, a barrel counter, lanterns"
- **int-peaks-mountain-shrine.png**: "a small mountain shrine room: an offering table, incense, a stone lantern, cloud mural"
- **int-peaks-cloud-hall.png**: "a high cloud-ridge hall: open pillars, a view of clouds, a gong, cushions"
- **int-cind-cottage.png**: "a small Cindergard cottage: a bed, a hearth, a table with two chairs, herbs on beams"
- **int-cind-terrace.png**: "a narrow Cindergard townhouse room: a stair, a desk, a bookshelf, a window"
- **int-cind-stable-loft.png**: "a Cindergard hayloft: hay bales, a rope, a window over the yard"
- **int-neutral-ferry-house.png**: "a neutral river ferry house: ropes, a bell, a bench, a map of the crossing"
- **int-neutral-shrine-ruin.png**: "a ruined roadside shrine inside: broken pillars, moss, a faint glowing altar"
- **int-neutral-smuggler-cellar.png**: "a smuggler's cellar: barrels, a hidden hatch, a lantern, crates of goods"

Start with the first image now.
