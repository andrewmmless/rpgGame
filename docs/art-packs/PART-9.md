# Wayfarer art, Part 9: what the open continent still needs

Part 8 was audited against what the game now does (towns on the open map, every building enterable, one continent). Part 8 itself was trimmed to what gets used. This pack adds what is missing: the Nine Peaks town buildings that Part 8 had no outside or inside for, and a few more interiors. 40 images, nothing repeated from Parts 7 or 8.

**If ChatGPT can read and push to the repo**, send it:
> Read `docs/art-packs/PART-9.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each into the folder named. Only add new image files. Pull the latest branch right before you push, and never force-push. Then list what you made and what you skipped.

**If it can't reach the repo**, paste everything below the line into a new chat, put the images in the folders named, and tell Claude "Part 9 is in".

---

You are making game art for an original browser fantasy RPG called Wayfarer. Make the images below **one at a time, in order**, and wait for me to say "next" after each. Use the exact file name as the image title. **Skip any image I tell you I already have.**

Do not copy any existing game, comic, film or character. Invent everything.

STYLE (applies to every image):
- Top-down three-quarter view, 16-bit pixel art like a classic SNES RPG. Crisp square pixels, a 1-pixel dark outline, no blur or anti-aliasing, light from the top-left.
- No text, letters, numbers, signatures or watermarks anywhere.
- One subject per image, fully visible, on a plain flat magenta background (#FF00FF) so I can cut it out. Draw it big, as if each game pixel were a block of 16 real pixels.

**Two palettes:** the Nine Peaks heroes use jade, misty blue-grey, cream, lacquer red and ink black. The Cindergard heroes use white stone, gold, royal blue, ember orange and autumn greens.

### A. Nine Peaks buildings to walk into -> `resources/static/play/art/ninepeaks/`
**Buildings:** one building, three-quarter top-down view, on magenta, **drawn with its front door clearly visible at the bottom centre**, same scale as the existing town houses. Narrow terraced designs are made to sit shoulder to shoulder along a tight street.
- **bldg-peaks-shop.png**: "a Nine Peaks general store with a wide counter window, hanging goods and a lantern"
- **bldg-peaks-guild.png**: "a Nine Peaks adventurers' hall with a big red door, a notice board outside and banners"
- **bldg-peaks-warehouse.png**: "a long Nine Peaks warehouse with stacked crates outside and a loading ramp"
- **bldg-peaks-barracks.png**: "a Nine Peaks garrison hall with a red banner, a spear rack and a guard post"
- **bldg-peaks-harbour-tavern.png**: "a river-harbour tavern on a stone quay with nets drying and a hanging lantern"
- **bldg-peaks-mountain-shrine.png**: "a small mountain shrine with a stone lantern, a tiny gate and cloud carvings"
- **bldg-peaks-cloud-hall.png**: "a high cloud-ridge hall with open pillars, a gong and a long stair"

### B. More interiors -> `resources/static/play/art/ninepeaks/`
**Interiors:** a wide 16:9 room seen from the three-quarter top-down view, like a stage set with the front wall removed: floor, back and side walls, furniture, a door at the bottom centre. Lit warmly, lots of small detail, no people, no text. (Part 7 already has: Cindergard house, shop, tavern, chapel, guild hall, warehouse; Nine Peaks house, teahouse, herb shop, sect hall, library, dojo.)

**Nine Peaks:**
- **int-peaks-shop.png**: "a Nine Peaks general store: shelves of goods, a counter with an abacus, hanging lanterns"
- **int-peaks-guild.png**: "a Nine Peaks adventurers' hall: a notice board, a long counter, banners, a sword rack"
- **int-peaks-warehouse.png**: "a Nine Peaks warehouse: stacked crates, rice sacks, a ladder, a lantern"
- **int-peaks-barracks.png**: "a Nine Peaks garrison hall: bunks, spear racks, a map table, a red banner"
- **int-peaks-harbour-tavern.png**: "a river-harbour tavern: low tables, nets on the wall, a barrel counter, lanterns"
- **int-peaks-mountain-shrine.png**: "a small mountain shrine room: an offering table, incense, a stone lantern, a cloud mural"
- **int-peaks-cloud-hall.png**: "a high cloud-ridge hall: open pillars, a view of clouds, a gong, cushions"

**Cindergard and neutral:**
- **int-cind-cottage.png**: "a small Cindergard cottage: a bed, a hearth, a table with two chairs, herbs on beams"
- **int-cind-terrace.png**: "a narrow Cindergard townhouse room: a stair, a desk, a bookshelf, a window"
- **int-neutral-ferry-house.png**: "a neutral river ferry house: ropes, a bell, a bench, a map of the crossing"
- **int-neutral-smuggler-cellar.png**: "a smuggler's cellar: barrels, a hidden hatch, a lantern, crates of goods"

### C. Every enterable building gets its own look, plus custom town icons
Right now the capital's stable and lodge reuse the plain house picture, and the waystone, coach and noticeboard are drawn with code and plain text. Each of these must have its **own** art, not a recoloured house.

**Cindergard buildings (outside) -> `resources/static/play/art/ninepeaks/`** (same rules as section A, front door clear at bottom centre):
- **bldg-cind-lodge.png**: "a Cindergard travellers' lodge: a long two-storey timber hall with a row of shuttered windows, a blue pennant and a stack of saddlebags by the door"
- **bldg-cind-market-hall.png**: "a Cindergard covered market hall: open arches, striped awnings, crates and baskets of produce, a hanging scale"
- **bldg-cind-royal-stable.png**: "the Cindergard royal stables: a long white-stone stable block with a blue slate roof, arched stalls with horse heads looking out, a gold crest over the gate, a hay cart and a mounting block"
- **bldg-cind-forge.png**: "a Cindergard forge: a big open stone forge front with a glowing fire, an anvil outside, a sword rack and a quench trough"
- **bldg-cind-guild-estate.png**: "the Cindergard adventurers' guild estate: a stately stone hall with a crossed-swords gold crest, two flags and a wide stair"

**Cindergard interiors -> `resources/static/play/art/ninepeaks/`** (same rules as section B):
- **int-cind-lodge.png**: "a Cindergard lodge common room: long benches, a big hearth, a stair to the rooms, saddlebags and cloaks on pegs"
- **int-cind-market-hall.png**: "a Cindergard market hall inside: rows of stalls, scales, sacks of grain, a clerk's desk"
- **int-cind-royal-stable.png**: "the Cindergard royal stables inside: polished stalls with white and bay horses, gold-trimmed tack racks, a groom's bench"
- **int-cind-forge.png**: "a Cindergard master forge: a roaring forge, a big anvil, hanging blades and armour, a water trough"
- **int-cind-guild-estate.png**: "the Cindergard guild estate hall: a quest board, a long counter, trophies, banners, a stair"

**Nine Peaks town service buildings (outside) -> `resources/static/play/art/ninepeaks/`**:
- **bldg-peaks-forge.png**: "a Nine Peaks forge: an open forge front under a curved roof, an anvil and sword moulds"
- **bldg-peaks-sect-hall.png**: "a Nine Peaks sect hall: a grand lacquered hall with a three-tier roof, stone lions and a drum"
- **bldg-peaks-herb-shop.png**: "a Nine Peaks herbalist: drawers of herbs, hanging bundles, a mortar sign"
- **bldg-peaks-teahouse.png**: "a Nine Peaks teahouse with a balcony, lanterns and a tea-pot sign"

**Town icons -> `resources/static/play/art/ui/`**
Each strip is ONE horizontal row, every icon the same size on a transparent cell, gold-on-dark-wood round badge, simple and readable at 32 pixels.
- **ui-town-icons-cind.png**: "ONE horizontal strip of 14 badge icons for Cindergard places in this order: inn (mug), market (basket), forge (anvil), guild (crossed swords), stable (horseshoe), lodge (bed), keep (castle), chapel (candle), apothecary (bottle), noticeboard (pinned notice), coach (carriage), waystone (glowing blue stone), library (book), harbour (anchor)"
- **ui-town-icons-peaks.png**: "ONE horizontal strip of 12 badge icons for Nine Peaks places in this order: inn (lantern), noodle shop (bowl), forge (anvil), sect hall (pagoda), stable (horseshoe), teahouse (teapot), herb shop (leaf), temple (bell), noticeboard (pinned notice), ox-cart coach (cart), waystone (glowing jade stone), bathhouse (steam)"

**Town props (painted, replace the code-drawn ones) -> `resources/static/play/art/ninepeaks/`**:
- **prop-cind-noticeboard.png**: "a Cindergard wooden noticeboard on two posts with pinned notes and a small roof"
- **prop-cind-coach.png**: "a Cindergard blue-and-gold passenger coach with two horses, standing"
- **prop-cind-waystone.png**: "a tall carved white standing stone with a glowing blue rune crystal and gold trim, on a small round plinth (no letters)"
- **prop-peaks-noticeboard.png**: "a Nine Peaks lacquered noticeboard with paper notices and a tiled roof"
- **prop-peaks-coach.png**: "a Nine Peaks covered ox-cart coach with red cloth and paper lanterns, standing"
- **prop-peaks-waystone.png**: "a tall jade-green standing stone with a glowing rune ring and a rope of paper charms, on a stone base (no letters)"

Start with the first image now.
