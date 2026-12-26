# The Kingdom of Cindergard: world map design

Design document for the overworld. The big map and walk-in towns are built (2026-12-22); treat the rest as ideas, and check the code first. It keeps every place already in the game (Cindergard, Whispering Woods, Stonefang Caves, Forgotten Ruins, Dragon's Spire, Hearthglen, Stonefang Camp, Lanternfall, Ashwatch, Saltreach, plus the gathering grounds) and adds the towns, roads and geography a real kingdom would have. Coordinates are in **tiles** (48 px each at current scale) on a proposed **360 x 260 tile** map (about 17,000 x 12,500 px), roughly 25 times today's 38 x 30 map. North is up.

## Plan: one believable continent (Andrew asked 2026-12-25; not built, waiting for approval)

Andrew: a real continent, big mountains on the edges, water and so on, like a real world. This section covers the whole
world and wins over the rest of this file where they disagree.

**Today:** the walkable world is a 760 x 285 cell rectangle (`core.js`). It just stops at its edges. Water is scattered
ponds, there are no rivers, and the Nine Peaks regions are north-to-south stripes. The atlas picture has a coast and a
river that the walkable world does not.

**Shape**
- **North:** one unbroken mountain wall: the Stonefang Range, rising into the Sect Peaks and Heaven's Ridge.
- **East:** the highest peaks, then a sea of cloud. The future Gate Lands lie beyond.
- **West and south:** open sea, with cliffs, beaches and the two harbours (Saltreach, Gull Harbour).
- **The middle:** the Wayfarers' March is a low saddle between two mountain spurs, which is why it is the border.
- **The Wilds (kingdom 3):** beyond a northern pass, where forest turns to taiga. The map grows northward when it is built.

**Rules that make it read as real**
1. Water flows from mountains to the sea. The Cinder River runs from the north-east past the capital to the south-west;
   the Jade River runs from the Sect Peaks south. No river starts or ends on open ground.
2. Height sets the ground: coast, farmland, forest, foothills, bare rock, snow. North and high is cold.
3. Region borders follow ridges and rivers, never straight lines.
4. Roads follow valleys, cross rivers at bridges and get through mountains only at passes.
5. Every town has a reason: a harbour, a crossing, a pass, a mine or farmland.

**Build order** (each step ships on its own and can be undone)
1. **Edges:** sea to the west and south, mountains to the north and east. No town or road moves.
2. **Two rivers** with bridges at road crossings (`bridge-stone-long-v2`, `bridge-wood-plank-v2`).
3. **Natural borders:** foothills and passes replace the stripes.
4. **Atlas redrawn** from the same data as the walkable world, so the two match.
5. **Room for the Wilds.**

**Must hold after every step:** every door, person, find and road is still reachable for both kingdoms; a saved hero never
wakes up inside water or rock; phone speed does not get worse.

**Art needed:** large mountain pieces (several shapes, snowy and bare) and sea cliffs. Check `docs/art-packs/` first; most
likely a new section for ChatGPT.

## A bigger continent (Andrew asked 2026-12-26: "queue the plan for that and then do when you think we should")

Now 760 x 285 tiles: about 2 minutes across on foot. Target about **1300 x 500** (3 times the area, about 4 minutes across).

**When:** right after kingdoms are data (tasks 41, 42) and before any Wilds ground is laid, so the Wilds is built once, on
the big map. Wilds rules, classes and companion do not wait for it.

1. **Load the world in pieces.** `world.js` paints one ground picture for the whole map (6080 x 2280 pixels) and one fog
   layer. At 3 times the area that is too big for a phone. Paint only the pieces around the hero and drop far ones. No
   visible change; time the map start before and after on the same machine.
2. *(Done 2026-12-26: 1292 x 399; the north band for the Wilds is `SPREAD.north`, still 0.)* **Grow the map** and spread places out, the Wilds in the north. Doors, people, finds and roads must all still be
   reachable, and a returning hero must not wake inside water, rock or a wall.
3. **Fill the new room:** something to see or do about every 20 to 30 seconds of walking (finds, camps, gathering spots,
   small ruins), not only longer roads.
4. **Quick travel** between towns you have visited, so the size never becomes a chore.

## Geography
- **The Ember Basin** (centre): a broad river valley around the capital, rich farmland, the oldest roads. The **Cinder River** runs from the mountains in the north-east down through the capital to the sea in the south-west.
- **The Stonefang Range** (north and east): mountain wall, mines, passes. The **Spire** is its tallest peak in the far north-east, the Ash comes from there.
- **The Whispering Woods** (west): old forest, woodcutters, hunters, the missing patrol.
- **The Grey Marches** (south-east): marsh and ruins, the **Forgotten Ruins** and the drowned archive.
- **The Saltreach Coast** (south and south-west): cliffs, harbours, fishing islands, trade by sea to other realms (future expansion).
- **Ember Ward**: a ring of ward-stones around the heartland, about 70 tiles from the capital. Inside the ring the land is safe and tended; outside it the Ash creeps, monsters grow stronger and settlements are smaller and poorer. Danger level rises with distance from the capital, which also drives enemy level (level 1 near Cindergard's outer roads, 60 at the Spire).

## Settlement tiers (how big, how grand)
| Tier | Looks like | Population | Services |
|---|---|---|---|
| **Capital** (1) | Royal city on a walled hill: white-stone keep, bell towers, banners, grand avenue, five districts, harbour canal | 100+ ambient, 30 named | Everything: all shops, guild hall, royal court, bank, arena, library, barracks, best training |
| **City** (2) | Walled trading towns with a market square, stone houses, a lord's hall | 60+ | Full shops, specialty trade, notice board, bank branch |
| **Town** (3) | Timber and stone, a green, chapel, inn, several workshops | 30 to 50 | Inn, general store, one specialty, quests |
| **Village** (4) | Cottages around a well, fields, a mill or dock | 15 to 30 | Inn, general store |
| **Hamlet or camp** (5) | A handful of buildings: waystation, lodge, camp, shrine | 5 to 12 | Rest, basic supplies, a rumour |

**Visual rule:** grandeur falls with distance from the capital. Near Cindergard: paved roads, stone buildings, tiled roofs, statues, lamps, guards in livery. Mid-ring: cobbled streets, timber and thatch. Outskirts: dirt tracks, log cabins, palisades, patched roofs, refugees. Ash-touched lands: burned frames, cracked ward-stones, ghost lamps.

## The capital: Cindergard (centre, tile 180, 130)
Built on a hill above the Cinder River, enclosed by a curtain wall with four gatehouses (the grand **King's Gate** south, the **Lantern Gate** west, the **Stone Gate** east, the **River Gate** north).
- **Crown District** (top of the hill): the **Ember Keep** (royal palace), throne hall, ward-forge (heart of the ember-ward), royal garden, chapel of the Lantern.
- **Guild Quarter**: Wayfarer Guild Hall (existing guild system), barracks (Captain Elin), the **Dungeon Lodge**, training yard, arena.
- **Market Quarter**: central square, the Hearthforge, Apothecary, general stores, tailor, jeweller, bank, auction house, inn row (**The Lantern Inn** and others).
- **Craft Row**: smiths, carpenters, tanners, glassblowers; the crafting stations.
- **Lowtown and Riverside**: houses of the ordinary people, docks and canal boats, taverns, thieves' alley, the noticeboard for small jobs.
- Landmarks to see from far away: bell towers, the ember-ward glow over the keep, long banners.

The rest of this section is the original capital blueprint. A big walk-in capital is now built on the open map, so use it for ideas, not as a list of what is missing. It should feel like a real royal city: layered, busy, historic and grand, in clear contrast with the outskirts.

### Layout (north is up; the Cinder River runs from the north-east to the south-west)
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

### Districts and what is in them
#### 1. Crown Hill (north-east, highest ground)
- **The Ember Keep**: royal palace (about 24 x 18 tiles). Grand hall, throne room (the king or queen holds court; visible for story scenes), royal apartments, great stairs, towers, royal gardens, a private chapel of the Lantern, armoury, ward-forge.
- **The Ward-Forge**: the glowing heart of the ember-ward; a landmark visible across the whole city and from far outside, which tells the player where the capital is.
- **Royal chapel and archive**: scribes, the oath-ledgers (story link to the Drowned Archive), the Court Historian.
- Services: audience with the monarch and ministers (story and ranking), royal quartermaster (rank rewards), the **Hall of Ranks** where promotions are conferred (ties into the long-term rising-in-rank arc, `WorldNames.rank`).
#### 2. Noble Quarter (north, **Cinder Row**)
- Tall stone and white-plaster houses with gardens, iron gates and crests: 8 to 12 noble townhouses (House Ashford with Cedric, House Marlowe, the Vane estate), an opera or theatre house, a private tailor, perfumer, jeweller, wine merchant, a high-end tavern, the **Order of the Lantern** headquarters (priests, healers, blessings).
- Quiet streets, fountains, topiary, liveried servants, carriages; guards check strangers (reputation or rank may be needed to enter a mansion).
#### 3. Market Square and Market Quarter (centre)
- A large open square (about 36 x 28) with a central fountain and market stalls (30 to 40 stalls: food, cloth, herbs, curios, weapons), a **clock tower**, notice board, town crier, performers, and the **Great Bazaar** hall.
- Around it: **Hearthforge** (Iven, blacksmith, gear and crafting station), **Nell's Apothecary** (potions), the **general store**, a bank and counting house, the **Auction House**, a bakery row, butcher, fishmonger, tavern row (**The Lantern Inn** and four others), a stable and carriage house.
- The busiest area; denser crowd, more sound, day-night market bell.
#### 4. Guild Quarter (west)
- **Wayfarer Guild Hall** (large, with the guild house system), **barracks** (Captain Elin Ward), training yard and **arena** (Cedric's rival bouts), the **Dungeon Lodge**, the quartermaster, stables for mounts, a tavern for adventurers, bounty board, mercenary hall, a small hospital run by the Lantern.
- Banners of past expeditions and a memorial wall of fallen Wayfarers (story hooks, names of players' defeated heroes can appear).
#### 5. Craft Row (south-east)
- Smiths, armourers, carpenters, coopers, tanners, glassblowers, weavers, potters, a mill on the canal; crafting stations for each profession; chimney smoke, sparks, hammering sound; apprentices and guild masters.
#### 6. Lowtown and Riverside (south, along the river)
- Crowded timber and plaster houses, narrow alleys, laundry lines, a fishermen's quay, canal boats, the fish market, taverns, a thieves' alley (a small hidden quest area), the poor quarter and a refugee camp near the wall (displaced families from Hearthglen and the Ash lands, run by innkeeper Mara).
- The **Lantern Inn** has its upper floor here: rooms to rent, the common room where rumours and quests start.
#### 7. Gate Wards (inside each gate)
- Guardhouse, customs, a stable and caravan yard, inns for travellers, a coach stop (the start of the fast-travel network, see "Roads and travel").

### Residents and homes
- **Population:** 120 to 180 NPCs, of which about 40 are named and interactive, the rest ambient walkers.
- Each named NPC has a **house or workplace** marked on the door, a **daily schedule** tied to the day and night clock (sleep, work, market, tavern), a personality line set (see the dialogue style the user wants: short, in character), and one thing they want (a micro-quest or secret).
- Residential block counts: about 120 houses (30 noble or large, 50 craft or merchant, 40 lowtown). Not every door opens; roughly one in four can be entered (interior scene), including every shop, the inn, guild hall, keep, chapel, a few homes with secrets.
- Key people: the **monarch** (to be named, grander than the courtiers), **Captain Elin Ward**, **Iven** (smith), **Nell** (apothecary), **Mara** (innkeeper), **Cedric Ashford** (rival), **Rowan Flint** (visits), **Tessa Reed**, **Old Wick** (gate watcher), **Sister Oona**, plus new: **Chancellor**, **Court Historian**, **Master of Coin**, **Harbourmaster**, **Guild Master**, **Captain of the Watch**, **Auctioneer**, **Town Crier**.

### Atmosphere and life
- Banners, bunting on festival days, heraldry, statues, flower boxes, lamps lit at dusk, carriages and carts on the avenue, guard patrols, children running through alleys, stray cats, pigeons from the clock tower, a market bell, church bells on the hour, boats on the canal, smoke and sparks in Craft Row.
- **Sound by district:** market crowd, hammering, fountain, choir in the chapel, tavern music, water and gulls on the riverside, wind on the walls.
- **Day and night:** market closes at dusk, lanterns light, watch changes shift, taverns fill, Lowtown gets rougher, the keep glows. Weather: rain darkens streets and shoppers hurry under awnings.
- **History:** statues and plaques of the Ember War, a damaged wall section from the last siege, a memorial garden, graffiti hints about the buried pact (links to the main plot).
- **Grandeur contrast:** the capital is the kingdom's richest place: paved stone, glazed tiles, golden banners, marble. Reflect that every outlying settlement (see "Settlement tiers") is plainer.

### Services (standardised, in addition to everything the outskirts have)
Inn and rest, general store, Hearthforge (best crafting), apothecary, bank and stash, auction house, guild hall, arena, Dungeon Lodge, Hall of Ranks and the royal court, library and trainers (skills and builds), stable and mounts, coach stops, the best healers. Prices follow the capital's trade (more expensive staples, widest selection, unique royal rewards).

## Towns and villages (existing in bold, proposed in plain)
Distances are in tiles from Cindergard (a walker covers about 6 tiles per second today, so 100 tiles is roughly 3 minutes on foot; transport should cut that).

### Central ring (safe, levels 1 to 10, tier 3 to 4)
- **Hearthglen** (village, 40 tiles west, 160,130): farming village, now struggling. Rebuildable. Food, herbs, healing potions. Home of Elder Marl.
- **Millbrook** (village, 35 SE, 205,150): mill on the Cinder River, flour and bread, bridge toll.
- **Fairhollow** (town, 30 N, 180,100): crossroads market, caravan stop, grain trade. First transport hub.
- **Stonebridge** (village, 45 E, 225,130): big stone bridge, a lord's watchtower, ward-stone nearby.
- **The Woodcutters' Camp** (hamlet, 50 W, 130,125): start of Old Timberline route.

### Whispering Woods (west, levels 1 to 15, tier 4 to 5)
- **Old Timberline** (hamlet, 70 W, 110,125): route start.
- **Hollow Reach** (hamlet, 85 W, 95,110): silent watch post, dark signal fires.
- **Tessa's Rest** (camp, 95 W, 85,140): ranger camp, Tessa Reed's base.
- **Blighted Grove** (ruined hamlet, 110 W, 70,120): wolf den, the first Ash sign.
- **Elderwood** (town, 90 NW, 90,80): elf-built tree-town of hunters, herbal craft. Specialty: bows, leather, herbs.

### Stonefang Range (north and north-east, levels 16 to 30, tier 3 to 5)
- **Ironhold** (city, 90 NE, 240,70): dwarven-style mining city carved into the mountain; **mining specialty** (ore, smelting, best weapon and armour crafting).
- **Stonefang Camp** (existing village, 70 NE, 225,85): miners' camp at the cave mouth. Rowan Flint. Mining supplies.
- **Entrance Tunnels** / **Deep Shaft** / **The Fracture** (hamlets and mine stations along the cave routes).
- **Frostgate Pass** (hamlet, 120 N, 180,10): mountain pass to the far north, frozen road, caravan guard post.
- **Highwatch** (fortress town, 100 NNE, 215,55): border fortress, garrison, siege weapons.

### Grey Marches and Forgotten Ruins (south-east, levels 31 to 45, tier 4 to 5)
- **Lanternfall** (existing village, 100 SE, 260,200): ghost hamlet, the Archive's keeper.
- **Outer Colonnade**, **Sunken Hall**, **The Drowned Archive**: ruin sites along the route.
- **Marshmere** (town, 80 SSE, 220,185): stilt town on the marsh, reed craft, herbalists, smugglers.
- **Gravewatch** (hamlet, 110 SE, 250,170): graveyard keepers.

### Saltreach Coast (south and south-west, levels 20 to 40, tier 2 to 4)
- **Saltreach** (existing village, upgrade to city, 110 SW, 110,210): **port and trade specialty**: ferries, boats, foreign goods.
- **Pike's Landing** (village, 95 SSW, 140,200): fishing village, **fishing grounds** nearby.
- **Gull Rock** (hamlet, offshore, 90,235): lighthouse and the Fishing Island gathering node.
- **Drowned Cove** (hamlet, 130 SW, 70,230): smugglers.
- **Brinewick** (town, 90 S, 190,215): salt works, preserved food, tanning.

### Dragon's Spire and the Ash (far north-east, levels 46 to 60, tier 4 to 5)
- **Ashwatch** (existing village, upgrade, 150 NE, 300,60): refugee camp. Salvage and late repair. Captain Elin's forward base.
- **Ashen Approach** / **The Scarred Path**: burned road camps.
- **The Wyrm's Hollow** (final route site) at the Spire's foot, **Dragon's Spire** itself, 180 NE (330,30).
- **Cinderfall** (ruined town, 140 NE, 280,45): former mountain city lost to the Ash. Late quest hub.

### Future (expansion past Cindergard)
- **Crossroads Fair** (rotating event town, 100 E, 280,130), **Saltreach Harbour** sea routes to other realms (see `WORLD.md`), eastern deserts and beyond the sea.

## Roads and travel
- **The Royal Road**: paved, fastest, links the capital to each of the four great directions (King's Gate south to Brinewick and Saltreach, Lantern Gate west to Hearthglen and the Woods, Stone Gate east to Stonebridge and Ironhold, River Gate north to Fairhollow and Frostgate).
- **Cross roads** link towns of the same ring; **tracks** lead to hamlets and camps; **trails** to ruins and dungeons (slow, dangerous).
- **Rivers**: Cinder River crossed by bridges at Stonebridge and Millbrook; ferries elsewhere.
- **Transport**: **caravan and coach lines** along the Royal Road (pay coins, skip travel time, random road events at the cost of nothing but time), **ferries** along the coast and river, **mounts** (horse earned at level 10, faster and carries more), and **signposts and waystation fast travel** that unlock as you visit. Distant towns (Ironhold, Ashwatch, Saltreach) unlock after story progress.
- **Travel time target:** about 3 to 4 minutes by foot between neighbouring ring towns, about 20 s by coach; crossing the whole kingdom about 20 minutes on foot, about 3 minutes by chained coaches.

## ASCII overview (north up, one character is about 15 tiles)
```
            Frostgate Pass         Cinderfall  Ashwatch   * Dragon's Spire
                  |                    \         /       /
      Elderwood  Fairhollow--Highwatch--Ironhold--Stonefang Camp
          |         |            \         |
 Blighted  Hollow  Hearthglen==CINDERGARD==Stonebridge--Crossroads Fair
 Grove--Tessa--Reach  |   (capital)  |  \
                  Millbrook      Marshmere  Gravewatch
      Pike's Landing     \         |          Lanternfall
  Saltreach (port)    Brinewick   Outer Colonnade--Sunken Hall--Drowned Archive
  Gull Rock   Drowned Cove
```
`==` Royal Road, `--` cross roads and tracks.

## Mapping to the existing game
- Existing region routes (12 story routes) stay as they are; they become expeditions that start from the nearest town or camp instead of from Cindergard's gate.
- Current overworld node positions (`POS` in `VILLAGE_NODES`, region node percentages in `regionPos`) should be replaced with the coordinates above, scaled to the final map size.
- Build order: (1) fixed-size 360 x 260 map data and a tile-baking pipeline, (2) the Royal Road and the four neighbouring villages, (3) Cindergard as a grand scrolling capital, (4) each ring outward with its specialty town, (5) transport. Each town follows the tier table and the building, services and specialty rules below.

## Making it feel like a real world
Places should exist for reasons, and the reasons should be visible. Rules for whoever builds it:
1. **Settlements have a cause.** Towns sit where people need them: at river crossings, harbours, mountain passes, mines, crossroads and fertile land. Fairhollow is a crossroads market because three roads meet; Ironhold exists because of ore; Saltreach because of the sea. Never place a town "because there was space".
2. **A working economy.** Each town produces and needs goods (farm towns grow grain, mining towns smelt ore and need food and timber, ports import foreign goods). Prices and stock follow it, and travelling goods between towns is a real option (caravan contracts, trade quests). If the road to a town is cut (monsters, Ash), its shops run short and prices rise until the player clears the road.
3. **Geography you can read.** Rivers flow downhill to the sea, roads follow valleys and cross at bridges and fords, mountains block roads except at passes, marsh slows movement, coast and cliffs shape harbours. Terrain, biome and weather change by region (autumn woods, snowy passes, misty marsh, ash-fall near the Spire).
4. **Time and weather.** Use the day and night clock already in the game plus seasons and weather (rain, fog, snow, ash storms). Shops open and close, guards change shifts, villagers sleep, work and gather at the tavern; lamps light at dusk; roads are more dangerous at night.
5. **Everyday life, not only quest givers.** Ambient people do things: farmers work fields, smiths hammer, children play, merchants haggle, patrols walk the roads, pilgrims and caravans travel between towns, and you can meet them on the road. Every town has local customs, a festival, a rumour source, a local dish and a dialect-flavoured way of speaking.
6. **Culture and law differ by region.** The capital has royal courts, taxes and guards in livery; the Woods keep to old hunter custom; the mountains to guild and clan; the coast to trade law; the outskirts to whoever holds the camp. This feeds the factions already in `WORLD.md`.
7. **History is visible.** Ruined walls, old ward-stones, abandoned farms near the Ash, plaques, statues and graveyards tell what happened; each town has one local story that links to the main plot.
8. **The world reacts.** Clearing a route lets caravans return; losing a battle at a pass cuts supply; rebuilding Hearthglen fills its streets; your rank changes how guards and merchants treat you. Other players' actions in the shared overworld (presence, guild houses) leave visible marks.
9. **Scale and rhythm.** Mix dense towns with long empty stretches that still have things to see (shrines, camps, wildlife, travellers). Keep a point of interest every 20 to 40 tiles, an event every few minutes, and a town every 60 to 100 tiles.
10. **No dead ends.** Roads lead somewhere, every building has a purpose or an occupant, and every named person has a home, a job and one thing they want.

## What towns should feel like (Andrew's direction, 2026-12-16)
- **Basics everywhere:** every town has an inn, a general store and someone who gives local quests, so nobody has to trek back to the capital.
- **Specialties by location:** mining towns have the best smithing, ports have boats and trade, farm towns have food and herbs, scholar towns have scrolls and training. A town's stock and prices follow its trade, checked by the server.
- **Lots of buildings and homes:** rows of houses mixed with workshops, a tavern, a chapel, stables and a well. Each named villager has a home.
- **Its own identity:** every town has its own layout, not a shared template.
- **Population by size:** camps 8-12, villages 20-40, the capital 100 or more. Only some are named; the rest are walkers. Cap how many are drawn at once.
- **Towns react:** residents respond to the story and to what you have done.
