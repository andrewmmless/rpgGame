# Continent plan: one world, towns in the open, every building enterable

Goal: stop having separate kingdom maps and town screens. There is one walkable continent. Cindergard sits in the west, the four Nine Peaks regions run up the east, and wide **neutral zones** connect them. Towns stand in the open map with streets and walls you walk through. Every building can be entered; the inside loads as a room. You can ride a horse.

Art for this is in `docs/art-packs/PART-7.md` (streets, walls, props, townsfolk, first interiors) and `PART-8.md` (horses, neutral zones, highways, landmarks, more buildings, doors, interiors, continent map). Parts 4-6 are the Nine Peaks regions 2-4.

## What exists today (so the plan starts from the real code)
- **Overworld:** `world.js` / `world-art.js`, a 360x285 tile walkable map (`WORLD_SCALE=19`). Kingdom nodes are map markers you travel between.
- **Towns:** separate scenes (`town.js`, `towns.js`, `village.js`). Layouts are generated per town id in `towns.js`.
- **Server state:** `GameSession.java` holds `mode` (`TOWN`, `COMBAT`, `TRAIL`...). Being "in town" is a mode, not a place.
- **Fights/routes:** routes (`route.js`) are separate trail scenes; real-time fights are `live.js`.
- **Mounts:** a purchasable horse (`mount:horse` claim), drawn as a flat shape on the world map only.

## Stages
Each stage ends in something playable and testable. Do them in order; later stages assume earlier ones.

### Stage 0: Finish what is open (small)
- Fix Hearthglen village drawing (painted houses not showing).
- Part 7 art registered (run `scripts/optimize_art.py`) and used in current towns: road tiles, props, clutter, townsfolk life strips.
- *Art:* Part 7 sections A-F.

### Stage 1: Towns on the overworld (the big one)
- Define a **place model**: every town/village/landmark gets a rectangle on the continent grid (x, y, w, h) plus its door list, instead of its own scene.
- Render each town's existing layout (`towns.js` output) *into* the overworld at its rectangle, using the same collision data. Streets, walls and gates from Part 7 become tiles/sprites in that rectangle.
- Remove the town scene switch: walking into a town rectangle just enters it. Keep names, ward captions and NPC logic (`town.js`) running per active place.
- Server: replace `mode==TOWN` checks with "player is inside place X" (client reports its place; server validates it against the grid for shop/inn/quest actions). Keep `TOWN` as a compatibility flag for old saves.
- Streaming: draw only tiles/sprites near the camera, create town sprites when a town is within ~2 screens, destroy when far.
- *Art:* Part 7 sections A-D (streets, walls, fences, clutter), Part 8 section E buildings.
- *Test:* walk from the road into Hearthglen and out again with no loading; shops and quests still work.

### Stage 2: Enterable buildings
- Every building gets a door (from `buildingArtName` lots in `towns.js`). Walking onto the door tile, or pressing Enter next to it, loads an **interior scene** (a room, like the Part 7 / Part 8 interiors) and returns you to the same door when you leave.
- One generic `InteriorScene`: backdrop image, a walk area, furniture collision, an exit at the bottom centre, NPCs/shops placed per building type. Reuse existing shop/inn/guild menus as the room's interactions.
- Fallback: a building without interior art uses a plain generated room, so nothing is ever un-enterable.
- Server: building ids and the "inside building X" state for quests and shops (small, mostly client).
- *Art:* Part 7 section G, Part 8 sections E (doors) and F (interiors).

### Stage 3: One continent map
- New `continent` layout: Cindergard west, Nine Peaks regions east in order (green valley -> river gorges -> sect mountains -> cloud ridge), neutral zones between and around, sea and cliff edges.
- Neutral zones: open ground with roads, bridges, a river ford, waystations, caravan camps, bandit camps, border gates and hidden spots. Level and enemy ranges ramp smoothly across zones, so each region is reachable early on foot but dangerous until you are ready. Soft gates (guards, level warnings, dangerous packs) rather than hard locks, plus the existing story unlocks.
- Fast travel: waystones/waystations only, as now, so the continent stays walkable but not tedious.
- Move the current kingdom nodes (`boot.js`, `nodes`) onto the continent grid positions.
- *Art:* Part 8 sections B, C, D, G.
- *Test:* walk from Hearthglen to the border gate, across the neutral zone, to Cloud Gate, without a loading screen.

### Stage 4: Horses and riding
- Replace the flat horse shape with the Part 8 mounted strips: gallop when moving, idle when still, per class. While mounted the hero sprite is swapped for the strip.
- Mounted speed and a short stamina bar (HUD). Dismount automatically at building doors and in fights, remount with a key. A hitching post and trough at towns.
- Server: keep `mount:horse` as the unlock; add a light "mounted" flag so speed checks stay server-side.
- *Art:* Part 8 sections A and H.

### Stage 5: Nine Peaks regions 2-4 as land on the continent
- Region 2 (Jade River Gorges, levels 16-30), region 3 (Sect Peaks, 31-45), region 4 (Heaven's Ridge, 46-60): each gets its terrain, towns (Reedwater, Gull Harbour, Bellrest, Skyrest), routes, enemies, bosses, side quests and ladder fighters.
- Content comes from `docs/NINE_PEAKS_PLAN.md`; server side is new data in `src/` (regions, routes, enemies, bosses, quests) plus tests.
- Build one region at a time. Each ships with its art pack (Parts 4, 5, 6) already registered.
- *Art:* Parts 4, 5, 6.

### Stage 6: Life and polish
- Townsfolk strips, animals, themed nooks, day/night lamps, weather by zone.
- Co-op: parties already share a world; make sure partners see each other across the continent and can enter the same building.
- Performance pass: culling, sprite pooling, texture memory limits on mobile.
- *Art:* Part 7 sections E, F, H.

## Order of work and dependencies
1. Stage 0 now. 2. Stages 1-2 together are one long feature branch: towns can't go open-world before interiors exist, or you lose shops. 3. Stage 3 once towns are placed. 4. Stage 4 any time after Part 8's horse art lands. 5. Stage 5 per region.

## Biggest risks
- **Performance** of one large map with many towns: needs streaming and culling from day one (Stage 1).
- **Server "in town" assumptions** scattered through `GameSession.java` and the tests (152 Java tests): move to a place model in one pass and keep a compatibility flag so saves don't break.
- **Save compatibility:** existing characters have map positions per kingdom; add a one-time migration to continent coordinates.
- **Scope:** Stages 1-3 are the core; stages 4-6 add on. Don't start Stage 5 until Stages 1-3 are stable, or every new region has to be rebuilt.

## Open questions for the user
- Should the Cindergard capital and Cloud Gate stay the "big city" hubs, or be broken up into several smaller towns?
- Hard level gates between regions, or soft ones (danger instead of locks)?
- Is fast travel allowed anywhere, or only between waystations?
- The user's earlier questions still stand: keep the name "The Nine Peaks", keep the four shared classes, and which kingdoms 3 and 4 are.

## Status (updated)
- **Done:** overworld villages and the capital use painted buildings; Part 7 props and looping animals stand in each village; every painted building on the overworld has a door; walking in loads an interior (`interior.js`). In villages the inn, shop and chapel interiors host the same inn / shop / elder menus the old village scene had, so village services now run from the open map. Walking onto a village no longer switches to the separate village scene (`OPEN_VILLAGES` in `interior.js`; a "Classic village view" button remains as a fallback).
- **Capital opened:** the walled capital compound is walkable from the road through its south gate; its keep, inn, shop, smithy, guild house, stable and lodge are doors with the same menus the old town scene had (`OPEN_CAPITAL` in `interior.js`). The keep also has the noticeboard. Not yet moved over: the waystone, coach, townsfolk and secrets of the old capital scene.
- **Not done:** Cloud Gate is still its own town scene; the Part 7 road/wall/fence tiles are registered but not drawn; neutral zones, continent map, horses and Nine Peaks regions 2-4 (Stages 1 remainder, 3, 4, 5).

## Art audit (Part 8 / Part 9)
Part 8 was trimmed to 104 images: removed door strips (interiors open from the painted building door), compass, region banners, inventory icons for horse items, the saddle rack, marsh tiles, trail path, battlefield, hitching post, toll booth, fishing pier, tea pavilion, stilt-house interior and inn-rooms interior (nothing in the plan uses them). Part 9 (40 images, now also unique exteriors and interiors for every enterable building and custom town icons and props) adds the Nine Peaks buildings and interiors that had none: shop, guild, warehouse, barracks, harbour tavern, mountain shrine, cloud hall, plus Cindergard cottage/terrace and two neutral interiors.
Still true: Parts 4-6 art (regions 2-4) and Parts 8-9 are not in the game until ChatGPT delivers; code for them is not written.

## Status: continent v1 (east expansion)
- The world is now 760 columns wide: Cindergard (0-360), the neutral Wayfarers' March (360-440), then Cloudfoot Valley (440-540), Jade River Gorges (540-620), Sect Peaks (620-700) and Heaven's Ridge (700-760). The caption shows which one you are in. Regions 2-4 are terrain only; their towns, routes and enemies are not built.
- Cloud Gate stands on the open map with Nine Peaks buildings, props and townsfolk; its teahouse, herb shop and sect hall run the same menus as before. The capital's roads now reach it, so you can walk there from Cindergard.
- Part 9C art is wired in: unique capital buildings and interiors (royal stable, lodge, market hall, forge, guild estate) and the painted waystone, coach and noticeboard. Cindergard mounted gallop and idle strips replace the dark horse shape.
- Not done: Peaks mounted strips (art not made), neutral-zone landmarks, bridges and fords, Peaks players starting on the continent, server level gates, regions 2-4 content, town icons in the UI, Cloud Gate's classic scene still exists as a fallback.
- **Added after v1:** three more Nine Peaks villages on the map (Reedwater in the Jade River Gorges, Bellrest under the Sect Peaks, Skyrest on Heaven's Ridge) with working inn, shop and elder buildings (their routes and enemies come with the region content); 17 painted landmarks across the March and the four regions (border gates, crossroads, waystation, caravan camp, hermit hut, cave, shrines, pagodas, ferry, bridges, monastery, bell tower, wind shrine) that you can read; entering a region shows a banner.
- **Peaks heroes live on the continent too:** after login, a flee, or an expedition they appear at Cloud Gate on the open map. The Cloud Gate gate on the map opens the same mountain-roads menu (Misty Stair etc.) the old village gate had. The March has roaming bandits and wolves whose fights use the nearest open Cindergard region's encounters.
- **Regions 2-4 built (server and client):** the Nine Peaks now has four regions in `resources/kingdoms/ninepeaks.json` and `src/Area.java`: Cloudfoot Valley, Jade River Gorges (16-30), The Sect Peaks (31-45), Heaven's Ridge (46-60). Nine new routes (indexes 15-23, three per region) reuse the existing hazards with Nine Peaks wording, each with its guardian and region boss (Admiral Mok, the Ashen Moon Envoy, the Ashen Moon Sovereign), enemy lists, waystation and guardian beats, damage weaknesses, and the Part 4-6 backdrops and enemy art. The gate at Reedwater, Bellrest and Skyrest opens each region's routes. A test (`NinePeaksRegionsTest`) checks the structure.
- **Still missing for regions 2-4:** the side stories, hidden caves (Grotto behind Dragon Gate Falls, Sealed Meditation Cave, Moon Mirror Grotto), Gull Harbour and the ferry to Cindergard, the conclave ladder, Heaven's Ladder endgame, the three Region-specific cultivation manuals, and a play-through of the full route chain (only the structure and the first locked states were checked).
- **Side stories for regions 2-4 (9 total):** three each at Reedwater, Bellrest and Skyrest, given by named villagers who now stand in those villages on the map (`vfolk`). They open with the region's first route (no Captain Elin commission outside Cindergard). Quest offer and hand-in were not played through because the test hero hasn't unlocked region 2.
- **Hidden caves built (4):** Cave of Drifting Cloud (Misty Stair), Dragon Gate grotto, Sealed Meditation Cave, Moon Mirror Grotto. Each appears on the map only after its route is cleared, holds one guardian fight (no death penalty), and gives a new manual (Cloud Breath, Flowing Water Palm, Golden Bell Breath, Pillar Sword). Server: `Caves.java`, command `cave`. Tested by `NinePeaksRegionsTest` (locked state and a full win). The fight itself in the live client and the guardian art are unplayed.
- **Bigger map villages:** every village is now a walled district about 1,200 px wide and 700 px tall (was about 680 x 450): inner square, two side lanes with kerbs, a north avenue and wall with a gate, 12 more enterable buildings, more lamps, props and life. Trees, pools and wild events keep out of the whole footprint (`townZone` in world.js). The world did not need to grow.
