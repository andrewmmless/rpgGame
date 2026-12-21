# Wayfarer art, Part 7: Towns that feel lived in

Decorative art so towns stop looking like nice houses on flat grey ground. Proper streets with kerbs and edges, town walls and gates, fences and hedges, street clutter, animals and townsfolk doing things, and interiors for the buildings you can enter. Towns will also be laid out tighter (narrow streets and side alleys instead of wide open squares), so many of these pieces are made to sit close together.

Full plan for the island: `docs/NINE_PEAKS_PLAN.md`. About 80 images.

**If ChatGPT can read and push to the GitHub repo**, send it this one message:
> Read `docs/art-packs/PART-7.md` in the rpgGame repo on branch `claude/amazing-cannon-q0p743`. Generate every image it lists. Skip any file that already exists anywhere under `resources/static/play/art/`. Save each one with its exact file name in the folder it names, then commit and push to that same branch. Only add new image files under `resources/static/play/art/`; do not edit or delete any other file. Pull the latest branch right before you push, and never force-push. When you finish, list what you made and what you skipped.

**If ChatGPT can't reach the repo**, copy everything below the line into a new ChatGPT chat. Download the images, put them in the folders named, then push them or upload them, and tell Claude "Part 7 art is in".

---

You are making game art for an original browser fantasy RPG called Wayfarer. Make the images below **one at a time, in order**, and wait for me to say "next" after each. Use the exact file name as the image title. **Skip any image I tell you I already have.**

Do not copy any existing game, comic, film or character. Invent everything.

STYLE (applies to every image):
- Top-down three-quarter view, 16-bit pixel art like a classic SNES RPG. Crisp square pixels, a 1-pixel dark outline, no blur or anti-aliasing, light from the top-left.
- No text, letters, numbers, signatures or watermarks anywhere.
- **Sprites** (characters, enemies, props, buildings, icons): one subject, centred, fully visible, on a plain flat magenta background (#FF00FF) so I can cut it out. Draw it big, as if each game pixel were a block of 16 real pixels.
- **Backdrops**: a wide 16:9 painted pixel-art scene with no characters and no text. Keep the bottom third fairly plain, because fighters stand there.

**Two palettes:** files with `cind` in the name use the Cindergard palette (white stone, gold, royal blue, ember orange, autumn greens); files with `peaks` use the Nine Peaks palette (jade, misty blue-grey, cream, lacquer red, ink black). Match the buildings already in the game: the town props must look as good as the houses.

Keep exactly this style for every image.

### A. Streets and paving → `resources/static/play/art/tiles/`
**Road tile rules:** a square **4×4 grid of 16 tiles**, flat top-down view, seamless. Row 1: four plain fill tiles with slight variation. Row 2: straight edges where the road meets grass (top, bottom, left, right edge, each with a kerb or border stones). Row 3: the four outer corners. Row 4: the four inner corners. No characters, no text.

- **tiles-road-cind-cobble.png**: "Cindergard capital street: white cobblestones with a gold-grey kerb and a shallow gutter, meeting autumn grass"
- **tiles-road-cind-dirt.png**: "Cindergard village lane: packed earth with cart ruts and pebbles, edged with low stones and wildflowers"
- **tiles-plaza-cind.png**: "Cindergard plaza: large pale flagstones in a pattern with a gold inlay line, edged with a stone step down to cobbles"
- **tiles-road-peaks-flag.png**: "Nine Peaks town street: grey-green flagstones with moss in the cracks, edged with a dark stone border and a narrow drainage channel"
- **tiles-road-peaks-gravel.png**: "Nine Peaks lane: raked pale gravel with stepping stones, edged with low bamboo edging"
- **tiles-plaza-peaks.png**: "Nine Peaks courtyard: square stone slabs with a carved cloud pattern in the middle tiles, edged with a red-lacquered wooden sill"
- **tiles-alley.png**: "Narrow back alley for both kingdoms: worn uneven stones, puddles, a drain, rubbish in the corners, dark edges where walls meet it"

### B. Town walls and gates → `resources/static/play/art/ninepeaks/`
**Wall pieces:** one wall piece seen from the three-quarter top-down view, on magenta, drawn so pieces of the same set join seamlessly side by side. Same scale as the town houses (a wall is about one storey tall).

- **wall-cind-straight.png**: "Cindergard town wall, straight section: white stone blocks, gold-capped battlements, ivy"
- **wall-cind-corner.png**: "Cindergard town wall, corner tower: round white stone tower with a blue cone roof"
- **wall-cind-gatehouse.png**: "Cindergard gatehouse: two towers, an arched gate with an open portcullis, blue banners"
- **wall-cind-low.png**: "Cindergard low garden wall: waist-high pale stone with a flower box on top"
- **wall-peaks-straight.png**: "Nine Peaks town wall, straight section: rammed-earth wall with a jade tile cap and small red-lacquered posts"
- **wall-peaks-corner.png**: "Nine Peaks wall corner: a square watch-pavilion with a curved jade roof"
- **wall-peaks-gatehouse.png**: "Nine Peaks town gate: a tall paifang-style gate with three curved roofs, red pillars, lanterns"
- **wall-peaks-low.png**: "Nine Peaks courtyard wall: white plaster with a dark tile cap and a round moon window"
- **wall-peaks-bamboo.png**: "Nine Peaks bamboo fence: tied bamboo poles, waist high"

### C. Fences, hedges and borders → `resources/static/play/art/ninepeaks/`
**Props:** one object, three-quarter top-down view, on magenta, at the same scale as the town houses and townsfolk.

- **fence-cind-wood.png**: "Cindergard wooden picket fence section, weathered"
- **fence-cind-iron.png**: "Cindergard wrought-iron railing section with gold finials"
- **hedge-cind.png**: "a trimmed green hedge section with small orange flowers"
- **hedge-peaks.png**: "a low clipped boxwood hedge section with a stone lantern"
- **border-flowerbed-cind.png**: "a long stone-edged flowerbed with autumn flowers"
- **border-garden-peaks.png**: "a raked gravel garden border with three mossy rocks"

### D. Street clutter → `resources/static/play/art/ninepeaks/`
**Props:** one object, three-quarter top-down view, on magenta, at the same scale as the town houses and townsfolk.

- **prop-cind-well.png**: "Cindergard stone well with a wooden roof and bucket"
- **prop-cind-fountain.png**: "Cindergard plaza fountain with a saint statue"
- **prop-cind-bench.png**: "Cindergard wooden park bench"
- **prop-cind-lamppost.png**: "Cindergard iron lamppost with a warm lantern"
- **prop-cind-cart.png**: "Cindergard hay cart with a broken wheel"
- **prop-cind-stall.png**: "Cindergard market stall with a striped awning, bread and apples"
- **prop-cind-signpost.png**: "Cindergard wooden signpost with blank arrow boards"
- **prop-cind-banner.png**: "Cindergard tall banner pole with a blue-and-gold flag"
- **prop-peaks-well.png**: "Nine Peaks stone well with a rope pulley and a tiled cap"
- **prop-peaks-lantern.png**: "Nine Peaks tall stone garden lantern"
- **prop-peaks-bench.png**: "Nine Peaks low wooden bench with a tea tray"
- **prop-peaks-stall.png**: "Nine Peaks noodle stall with steam, stools and hanging lanterns"
- **prop-peaks-cart.png**: "Nine Peaks two-wheeled hand cart piled with rice sacks"
- **prop-peaks-laundry.png**: "Nine Peaks laundry line between two poles with robes hanging"
- **prop-peaks-statue.png**: "Nine Peaks stone guardian lion statue on a plinth"
- **prop-peaks-weapon-rack.png**: "Nine Peaks weapon rack with staves, spears and a saber"
- **prop-barrels.png**: "a stack of three barrels and a crate"
- **prop-crates.png**: "a pile of wooden crates and sacks"
- **prop-flowerpots.png**: "a cluster of clay flowerpots"
- **prop-noticeboard-peaks.png**: "Nine Peaks noticeboard with paper notices (no readable writing) under a little roof"

### E. Animals → `resources/static/play/art/ninepeaks/`
**Life strips:** ONE horizontal strip of **4 frames** of the same figure or animal doing one looping action, evenly spaced, same size and ground line, on magenta.

- **life-chickens.png**: "two chickens pecking, looping"
- **life-cat.png**: "a cat stretching and curling up, looping"
- **life-dog.png**: "a scruffy dog wagging and sniffing, looping"
- **life-ducks.png**: "three ducks swimming in a line, looping"
- **life-carp.png**: "two koi carp circling in water, seen from above, looping"
- **life-crane-bird.png**: "a white crane stepping and dipping its beak, looping"
- **life-ox.png**: "an ox pulling a cart, walking cycle"
- **life-horse-cind.png**: "a saddled horse at a post, swishing its tail, looping"
- **life-pigeons.png**: "a few pigeons pecking then fluttering, looping"

### F. Townsfolk going about their day → `resources/static/play/art/ninepeaks/`
**Life strips:** ONE horizontal strip of **4 frames** of the same figure or animal doing one looping action, evenly spaced, same size and ground line, on magenta.

- **life-cind-sweeper.png**: "a Cindergard townswoman sweeping the street"
- **life-cind-smith.png**: "a Cindergard blacksmith hammering at an anvil, sparks"
- **life-cind-guard.png**: "a Cindergard guard in blue and white walking a patrol step cycle"
- **life-cind-merchant.png**: "a Cindergard merchant waving customers over from behind a stall"
- **life-cind-children.png**: "two Cindergard children chasing each other, running cycle"
- **life-peaks-porter.png**: "a Nine Peaks porter carrying two rice sacks on a pole, walking cycle"
- **life-peaks-tea.png**: "a Nine Peaks old woman pouring tea at a table"
- **life-peaks-disciples.png**: "two Nine Peaks disciples sparring with wooden staves"
- **life-peaks-fisher.png**: "a Nine Peaks fisherman casting from a pond edge"
- **life-peaks-monk.png**: "a Nine Peaks monk sweeping temple steps"
- **life-peaks-cook.png**: "a Nine Peaks street cook tossing noodles in a wok, steam"

### G. Interiors for buildings you can enter → `resources/static/play/art/ninepeaks/`
**Interiors:** a wide 16:9 room seen from the three-quarter top-down view, like a stage set with the front wall removed: floor, back and side walls, furniture, a door at the bottom centre. Lit warmly, lots of small detail, no people, no text.

- **int-cind-house.png**: "a Cindergard family home: hearth, table, beds, shelves of crockery"
- **int-cind-shop.png**: "a Cindergard general store: counters, shelves of goods, hanging herbs"
- **int-cind-tavern.png**: "a Cindergard tavern: bar, barrels, long tables, a fireplace and a bard's corner"
- **int-cind-chapel.png**: "a Cindergard chapel: pews, stained-glass light, a gold altar"
- **int-cind-guild.png**: "a Cindergard adventurers' guild hall: notice wall, trophy heads, a map table"
- **int-cind-warehouse.png**: "a Cindergard warehouse: crates, sacks, a loft, a cat"
- **int-peaks-house.png**: "a Nine Peaks home: sliding screens, a low table, floor cushions, a small family shrine"
- **int-peaks-teahouse.png**: "a Nine Peaks teahouse: tea counter, low tables, a stair up, steam and lanterns"
- **int-peaks-herbshop.png**: "a Nine Peaks herb shop: a wall of tiny drawers, hanging dried herbs, a grinding stone"
- **int-peaks-sect-hall.png**: "a Nine Peaks sect hall: a raised elder's seat, banners, weapon racks, incense"
- **int-peaks-library.png**: "a Nine Peaks manual library: scroll racks, a reading desk, candles"
- **int-peaks-dojo.png**: "a Nine Peaks training hall: wooden floor, training dummies, a rack of staves"

### H. Themed nooks to discover → `resources/static/play/art/ninepeaks/`
**Props:** one object, three-quarter top-down view, on magenta, at the same scale as the town houses and townsfolk.

- **nook-cind-shrine.png**: "a tiny roadside saint shrine with candles in a wall niche"
- **nook-cind-garden.png**: "a hidden walled garden corner with a bench under an apple tree"
- **nook-cind-rooftop.png**: "a flat rooftop corner with a telescope and potted plants"
- **nook-peaks-shrine.png**: "a mossy fox shrine with tiny red gates in a bamboo grove corner"
- **nook-peaks-pond.png**: "a small pond corner with a stone bridge and lotus"
- **nook-peaks-alley.png**: "a narrow alley corner with lanterns, a sleeping cat and a mahjong table"

Start with the first image now.
