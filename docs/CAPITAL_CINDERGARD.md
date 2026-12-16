# Cindergard, the capital: build blueprint

Build specification for a large, realistic, walkable capital. It replaces the current one-screen town (19 x 15 tiles: four shops, a lodge, a noticeboard and a gate in `TownScene`). It sits at the heart of the kingdom (see `KINGDOM_MAP.md`, tile 180,130 on the world map) and should feel like a real royal city: layered, busy, historic and grand, in clear contrast with the outskirts.

## Scale and technical frame
- **City map: 140 x 100 tiles** (6,720 x 4,800 px at 48 px), about 50 times the current town, with a scrolling camera and fog-free but distance-faded lighting. Hero speed about 250 px/s, so crossing the city gate to gate takes about 25 seconds; add a **city coach and a "walk to marker" auto-path** so errands stay short.
- Data-driven: define the city as layers: terrain (hill, river, canal), road network, wall, districts (rectangles), building lots (type, size, occupant), props, spawn points, NPC schedules. Build it with the tile code that `TownScene` and `VillageScene` use (Kenney `kt`, `kd` sheets), bake static tiles into a RenderTexture or Tilemap before drawing, cull off-screen sprites, and cap simultaneous ambient NPCs (about 60 visible).
- Seeded, not random: use a fixed layout file (`resources/static/play/city-cindergard.json` suggested) plus seeded decoration so the city is identical for everyone and stable between visits.

## Layout (north is up; the Cinder River runs from the north-east to the south-west)
```
                      N  River Gate
            +----------[=]-----------+ 
            |  NOBLE QUARTER  |      |
            |  (Cinder Row)   | CROWN|
 W Lantern  |                 |  HILL|  E Stone Gate
 Gate [=]---+--- GUILD  ---+--+EMBER |---[=]
            |   QUARTER   | MARKET   KEEP
            |  barracks   | SQUARE   |
            +---CRAFT ROW--+---------+
            | LOWTOWN & RIVERSIDE    |
            +----------[=]-----------+
                      S  King's Gate (grand)
```
- **Hill and terraces:** the ground rises from the King's Gate in the south to the Ember Keep on the hill in the north-east. Stairs, ramps and retaining walls divide terraces. Higher ground means grander buildings (draw taller roofs and walls, more statues and banners).
- **Walls and gates:** a double-height curtain wall about 20 tiles from the centre on all sides, round and square towers every 12 tiles, a walkway you can climb at the gatehouses (views over the city). Four gates:
  - **King's Gate (south):** grand triple arch, flanked by two tall towers, banners, guards in livery, the Royal Road runs through it. The main entrance.
  - **Lantern Gate (west):** to Hearthglen and the Woods; lantern-lined.
  - **Stone Gate (east):** to Stonebridge and Ironhold; heavy stone, caravan yard outside.
  - **River Gate (north):** a water gate over the Cinder River; boat landing, toll house.
- **Main roads:** the **Royal Avenue** (King's Gate to the Ember Keep, 12 tiles wide, paved, lamps every 6 tiles, statues of past monarchs), the **Ring Road** inside the wall, the **Market Way** (east to west), and alleys.
- **Water:** the Cinder River splits into a **canal** around the Market and Riverside with stone bridges (4), quays, small boats and a fish market; a **wishing well** and fountains in the squares.

## Districts and what is in them
### 1. Crown Hill (north-east, highest ground)
- **The Ember Keep**: royal palace (about 24 x 18 tiles). Grand hall, throne room (the king or queen holds court; visible for story scenes), royal apartments, great stairs, towers, royal gardens, a private chapel of the Lantern, armoury, ward-forge.
- **The Ward-Forge**: the glowing heart of the ember-ward; a landmark visible across the whole city and from far outside, which tells the player where the capital is.
- **Royal chapel and archive**: scribes, the oath-ledgers (story link to the Drowned Archive), the Court Historian.
- Services: audience with the monarch and ministers (story and ranking), royal quartermaster (rank rewards), the **Hall of Ranks** where promotions are conferred (ties into the long-term rising-in-rank arc, `WorldNames.rank`).
### 2. Noble Quarter (north, **Cinder Row**)
- Tall stone and white-plaster houses with gardens, iron gates and crests: 8 to 12 noble townhouses (House Ashford with Cedric, House Marlowe, the Vane estate), an opera or theatre house, a private tailor, perfumer, jeweller, wine merchant, a high-end tavern, the **Order of the Lantern** headquarters (priests, healers, blessings).
- Quiet streets, fountains, topiary, liveried servants, carriages; guards check strangers (reputation or rank may be needed to enter a mansion).
### 3. Market Square and Market Quarter (centre)
- A large open square (about 36 x 28) with a central fountain and market stalls (30 to 40 stalls: food, cloth, herbs, curios, weapons), a **clock tower**, notice board, town crier, performers, and the **Great Bazaar** hall.
- Around it: **Hearthforge** (Iven, blacksmith, gear and crafting station), **Nell's Apothecary** (potions), the **general store**, a bank and counting house, the **Auction House**, a bakery row, butcher, fishmonger, tavern row (**The Lantern Inn** and four others), a stable and carriage house.
- The busiest area; denser crowd, more sound, day-night market bell.
### 4. Guild Quarter (west)
- **Wayfarer Guild Hall** (large, with the guild house system), **barracks** (Captain Elin Ward), training yard and **arena** (Cedric's rival bouts), the **Dungeon Lodge**, the quartermaster, stables for mounts, a tavern for adventurers, bounty board, mercenary hall, a small hospital run by the Lantern.
- Banners of past expeditions and a memorial wall of fallen Wayfarers (story hooks, names of players' defeated heroes can appear).
### 5. Craft Row (south-east)
- Smiths, armourers, carpenters, coopers, tanners, glassblowers, weavers, potters, a mill on the canal; crafting stations for each profession; chimney smoke, sparks, hammering sound; apprentices and guild masters.
### 6. Lowtown and Riverside (south, along the river)
- Crowded timber and plaster houses, narrow alleys, laundry lines, a fishermen's quay, canal boats, the fish market, taverns, a thieves' alley (a small hidden quest area), the poor quarter and a refugee camp near the wall (displaced families from Hearthglen and the Ash lands, run by innkeeper Mara).
- The **Lantern Inn** has its upper floor here: rooms to rent, the common room where rumours and quests start.
### 7. Gate Wards (inside each gate)
- Guardhouse, customs, a stable and caravan yard, inns for travellers, a coach stop (the start of the fast-travel network, see `KINGDOM_MAP.md`).

## Residents and homes
- **Population:** 120 to 180 NPCs, of which about 40 are named and interactive, the rest ambient walkers.
- Each named NPC has a **house or workplace** marked on the door, a **daily schedule** tied to the day and night clock (sleep, work, market, tavern), a personality line set (see the dialogue style the user wants: short, in character), and one thing they want (a micro-quest or secret).
- Residential block counts: about 120 houses (30 noble or large, 50 craft or merchant, 40 lowtown). Not every door opens; roughly one in four can be entered (interior scene), including every shop, the inn, guild hall, keep, chapel, a few homes with secrets.
- Key people: the **monarch** (to be named, grander than the courtiers), **Captain Elin Ward**, **Iven** (smith), **Nell** (apothecary), **Mara** (innkeeper), **Cedric Ashford** (rival), **Rowan Flint** (visits), **Tessa Reed**, **Old Wick** (gate watcher), **Sister Oona**, plus new: **Chancellor**, **Court Historian**, **Master of Coin**, **Harbourmaster**, **Guild Master**, **Captain of the Watch**, **Auctioneer**, **Town Crier**.

## Atmosphere and life
- Banners, bunting on festival days, heraldry, statues, flower boxes, lamps lit at dusk, carriages and carts on the avenue, guard patrols, children running through alleys, stray cats, pigeons from the clock tower, a market bell, church bells on the hour, boats on the canal, smoke and sparks in Craft Row.
- **Sound by district:** market crowd, hammering, fountain, choir in the chapel, tavern music, water and gulls on the riverside, wind on the walls.
- **Day and night:** market closes at dusk, lanterns light, watch changes shift, taverns fill, Lowtown gets rougher, the keep glows. Weather: rain darkens streets and shoppers hurry under awnings.
- **History:** statues and plaques of the Ember War, a damaged wall section from the last siege, a memorial garden, graffiti hints about the buried pact (links to the main plot).
- **Grandeur contrast:** the capital is the kingdom's richest place: paved stone, glazed tiles, golden banners, marble. Reflect that every outlying settlement (see `KINGDOM_MAP.md` tiers) is plainer.

## Services (standardised, in addition to everything the outskirts have)
Inn and rest, general store, Hearthforge (best crafting), apothecary, bank and stash, auction house, guild hall, arena, Dungeon Lodge, Hall of Ranks and the royal court, library and trainers (skills and builds), stable and mounts, coach stops, the best healers. Prices follow the capital's trade (more expensive staples, widest selection, unique royal rewards).

## Build order
1. Data schema and loader for city layers plus a 140 x 100 terrain (hill, river, canal, walls, gates) drawn with baked tiles and a scrolling camera.
2. Roads, the Royal Avenue and Market Square; place the existing shops as buildings you walk into (replace the current door-and-panel flow).
3. Districts one by one: Market, Guild, Craft Row, Lowtown, Noble, Crown Hill, each with its buildings, props and ambient life.
4. Residents: named NPCs with homes and schedules, then ambient crowds with a visible-sprite cap.
5. Interiors for the shops, inn, guild hall, keep and chapel; entering uses a quick fade.
6. Sound, weather, festivals, story scenes in the throne room; then connect to the world map's seamless entrance (see the continuous-world section of `HANDOFF.md`).
7. Performance pass and tests (each service still reachable, no soft-locks, collision, pathing, Tab and Enter prompts remain sticky as fixed earlier).
