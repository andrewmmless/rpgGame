# Old log: sessions up to 2026-12-22

Background only. Current work is in `QUEUE.md` and `LOG.md`. Some files named here were merged or removed on 2026-12-23 and are still in Git history.

## Original handoff

Last updated 2026-12-16 (end of session, branch `rework` at the latest push) so another engineer (or ChatGPT) can continue without the earlier conversation.

## What this is
A browser RPG. Java 17 + Spring Boot backend (game rules, saves, co-op), Phaser 3.90 2D client, Supabase for saves, deployed on Render. Owner: Andrew. Branch: `rework` (not yet merged to `main`). Goal: a fun, non-brainless RPG, solo and co-op, class-balanced, with a long-term arc of rising in rank toward figures of power (see "Open design question").

## Run it
```
./mvnw -q -o package -DskipTests
java -jar target/rpg-game-4.1.0.jar --server.port=18080 --spring.web.resources.static-locations=file:resources/static/
```
Open http://localhost:18080/play/index.html. JS/HTML edits are live; Java changes need a rebuild and restart (a restart signs the browser out). Tests: `./mvnw -o test` (about 102 JUnit tests, in `web-tests/`). Login throttle is 30 attempts per 10 minutes per IP, in memory.

## Layout
- `src/` Java rules: `GameSession` (modes TOWN, TRAIL, COMBAT, SHRINE, OBJECTIVE, COMPLETE, DEFEAT), `CombatEngine`, `Enemy`, `SubArea` (12 story routes), `CoopDungeon`, `PresenceController` (map presence and invites), `RoadEvents`, `Weakness`, `Balance`.
- `src/web/` controllers; register new ones in `@Import` in `RpgApplication.java`.
- `resources/static/play/map.js` the whole 2D client in one file (about 1,700 very long lines). Scenes: title, create, map (4x scrolling overworld), town (Cindergard), route (walkable expedition road), combat, pack, dungeon (co-op side-on), ui (dock UI mirroring a hidden `#panel` DOM). `fx.js` effects and audio. `index.html` top bar and Settings menu.
- `docs/ROADMAP.md` the plan, `docs/WORLD.md` lore, `docs/GAME_PLAN.md`, `docs/history-highlights.json` (+ `scripts/update_history.py`) the player-facing change history; add an entry for each change.
- API: `/api/login` (form POST; fetch `/api/csrf` first), `/api/game`, `/api/command {version,action,value,generation}`, `/api/coop/*`, `/api/presence`. Commands include `combat`, `adventure`, `continue`, `spring`, `cache`, `town`, `recover`, `difficulty`, `event`, `drink` (new), `rest`, `buy_potion`, `buy_gear`.

## What changed recently (all pushed)
- Enemy warning bar removed on purpose (harder game); the separate "Disrupt the ward / Escort" objective was removed (felling the guardian completes the site).
- Standard difficulty ramps enemy damage from about level 8; bosses enrage at half health; Mage and Rogue got more health and armour.
- `web-tests/SoloBalanceTest.java`: every class plays every route (mash vs careful). Asserts careful >= 85% and mash <= 50%.
- Q drinks a potion outside fights; welcome-back recap; new top bar with Settings menu; sticky town and map interaction targets (Tab switches); Safari full-screen via the page element; gradients cached to canvas textures (lag fix); co-op invites from the map; day/night; elites; creature journal; road events; larger dock text and characterful townsfolk lines.

## Unfinished, in priority order
1. **Villages (shipped, needs polish).** Five walkable villages (Hearthglen, Stonefang Camp, Lanternfall, Ashwatch, Saltreach) are overworld nodes; `VillageScene` (extends `TownScene`) and the `VILLAGES` data table are near the bottom of `map.js`. Each has an inn (rest), shop (potion, weapon, armour), elder (next route hint), 4 villagers, 3 secrets. Still to do: distinct layouts per village, presence/other players inside villages, quests per village, a rebuild mechanic for Hearthglen, building collision. Debug handle: `window.__wf` is the Phaser game (e.g. `__wf.registry.set('village','saltreach'); __wf.scene.start('village')`).
2. Fights against two enemies with target choice; ability hotbar; character customisation; leftover classic features (character slots, promotions, guild leadership transfer).
3. Real full-screen and Safari lag are only partly verified; the user reported both before the fixes.
4. Unreproduced: "Request failed" on Hunt (the client now retries once and gives clearer messages).
5. Render keep-alive and deploy checks; replace placeholder art and sound (Kenney CC0 sprites in use).

## Open design question
The user's original idea was to rise through ranks and become a figure of power, which sounds single-player. Ranks currently only change a label (`WorldNames.rank`). Making it real: ranks that grant powers, running a town or guild, endings that depend on towns rebuilt. Co-op fits as "fellow company members".

## Working agreements with the user
- Push only when asked (or when they said to wrap up and push at the usage limit). No personal data or real credentials in tests; use throwaway local accounts.
- They want bugs fixed first, short readable text in dialogue, no enemy telegraphs, and little back-and-forth.
- Prefer a cheaper model where it can do the job.

## Status at end of session (2026-12-16)
- Everything is committed and pushed to `origin/rework`. 102 Java tests pass. No console errors loading any scene.
- Full prioritized list of known bugs, performance and gameplay work: `docs/BUGS_AND_IMPROVEMENTS.md`. Start there. Items 1 to 4 need a real Safari or the live Render site to verify.
- Fixed at the very end: POST requests are no longer retried after a network error (only GETs), and long dock text shrinks (18, 17, 16 px by length).
- Good first tasks: bake static tiles in town, village and overworld into a RenderTexture (biggest fps win); per-village layouts and quests; ability hotbar; two-enemy fights; remove the unused classic UI (`app.js`) and `TrailScene`; make skilled play harder (careful bots win 94 to 100%).
- Testing tip: `window.__wf` exposes the Phaser game in the browser console. Switch scenes with `__wf.registry.set('village','saltreach'); __wf.scene.getScenes(true).filter(s=>s.sys.settings.key!=='ui').forEach(s=>s.scene.start('village'))`.
- Do not add enemy warning bars back (the user removed them to make fights harder), and keep dialogue short and in character.

## Latest changes (end of session, after the status above)
- **Multiple characters are back in the 2D client.** The server always supported four slots (`/api/characters`, `CharacterSlots.java`); the rework had dropped the UI. Now: Esc menu has "Characters" (town only), and the top-bar Settings menu has "Switch hero" (works anywhere, including the character-creation screen). Picking an empty slot opens character creation; picking a used slot reloads into that hero. You cannot switch while in a co-op party or on an expedition (server rule).
- **Critical gotcha: the server's Content-Security-Policy is `script-src 'self'`, so inline `<script>` blocks never run.** The top bar (Settings, Sound toggle, Sign out) was inline and silently dead for real browsers; it now lives in `resources/static/play/topbar.js`. Never add inline scripts to HTML. Also rebuild the jar after HTML edits when testing without the static-locations override.
- Top-bar player name is now truly centred (CSS grid 1fr / auto / 1fr).

## Design direction from the user: bigger world, bigger towns (2026-12-16)
Seen in a screenshot of the overworld: the five village markers sit right next to Cindergard and each other, so the map feels cramped and the towns are only a few buildings. The user wants:
1. **Bigger towns.** Villages and Cindergard should be larger, scrolling places (more streets, districts, buildings that block movement, water, plazas, more people and shops), not one-screen layouts. Each village needs its own layout and identity, not the shared template in `VillageScene`.
2. **Every town should feel like the overworld map.** Same scrolling camera, fog and discovery, ambient life, day/night and secrets that the overworld has, plus more (interiors, other players visible via presence, quests per town).
3. **Much larger distances between towns**, and the overworld should eventually become **huge** (today it is 38x30 tiles at 48 px; village markers are only a few hundred pixels apart; positions are the `POS` table in the `VILLAGE_NODES` block of `map.js`).
4. **Transportation to cut travel time.** Ideas: carts or caravans between towns, ferries from Saltreach, mounts (bought or earned), waystation or signpost fast travel that unlocks as you visit (the world map already has visited-node fast travel and waypoints), a road network that is quicker than open ground. Pay coins or require a story unlock so travel stays a choice.
Suggested order: (a) enlarge the world and spread the nodes out, with sprint or mount speed so walking stays tolerable; (b) add caravan and ferry travel with a cost; (c) rebuild Cindergard as a scrolling town using the overworld's camera and tile code; (d) give each village its own large map; (e) keep the fast-travel and waypoint features working throughout. Watch performance: bake static tiles into a RenderTexture or Tilemap before enlarging anything (see `docs/BUGS_AND_IMPROVEMENTS.md`).

### Town services: standard basics everywhere, specialties by location (user direction)
With a bigger map the player must never have to trek back to Cindergard for basics. Rules:
- **Every town has the standard services** (cost scaled to region): an inn (rest), a **general store** (potions, basic weapon and armour, consumables), and a notice board or elder (local quests and the next-route hint). Today only villages have an inn, shop and elder; Cindergard's Forge, Apothecary and Guild are Cindergard-only. Move the shared logic (`rest`, `buy_potion`, `buy_gear`, crafting basics) behind one reusable "general store" and "inn" definition used by every town, so adding a town means filling in data.
- **Specialty towns by what is nearby.** Examples: a mining town next to the Stonefang caves with ore, pickaxes, smelting and the best weapon and armour crafting (Stonefang Camp is the natural first one); a fishing or port town (Saltreach) for boats, bait, ferries and trade; a farming town (Hearthglen) for food, healing consumables and herbal potions; a scholar or ruins town (Lanternfall) for scrolls, ability training and lore; a salvage or refugee camp (Ashwatch) for repair, scrap and late-game gear. Specialties sell unique or better items; basics stay available everywhere so no trip is forced.
- **Prices and stock** follow the town's trade: cheaper and better stock in a specialty, normal elsewhere. Gather nodes (foraging, mining, fishing) should sit near the matching specialty town.
- **Server work needed:** shop and craft commands currently require game mode TOWN in the capital context; add a town id to commands (or a stock table per town) and validate it server-side so the client cannot claim a specialty it is not standing in. Keep the existing 102 tests passing and add tests per service.

### Towns should be full of buildings and homes (user direction)
Towns today have three shop buildings and a gate. They need to feel lived in:
- **Tons of buildings per town**: rows of ordinary houses, cottages and cabins, plus a mix of workshops, a tavern, chapel or shrine, stables, a smithy, a well and market square, walls and gatehouse, docks in port towns, mine entrances in mining towns. Bigger towns (Cindergard) get districts: market, residential, craft, noble, gate.
- **People's houses with identity.** Every named villager lives in a specific house. Their name is on or near the door, they are seen at home, at work and in the square at different times of day (simple schedules tied to the existing day/night clock), and some houses can be entered for a short interior scene or dialogue, a small quest, or a hidden item.
- **Houses are solid obstacles.** Add collision for buildings, fences, water and walls (walking through buildings is possible today), with paths and doors that lead somewhere.
- **Variety from data.** Define house styles and layouts in data (size, roof and wall tiles, door position, palette, occupant) so each town is built by listing districts and lots, with randomized but seeded decoration (flower boxes, laundry lines, carts, barrels, signs). Use the Kenney tile sheet already loaded (`kt`, `kd`); more tiles can be added from the same CC0 pack.
- **Population scales with town size**: small camps 8 to 12 residents, villages 20 to 40, Cindergard 100 or more, with only some interactive (named, with dialogue and personality) and the rest as ambient walkers to avoid clutter. Cap on-screen sprites and bake static tiles for performance first (see the bigger-world section above).
- Residents should react to story state (for example Hearthglen empties or rebuilds depending on player choices) to support the long-term "towns you rebuilt" endings.

### Kingdom map design (see `docs/KINGDOM_MAP.md`)
The user asked for a realistic kingdom map with a grand royal capital and less important outskirts towns. `docs/KINGDOM_MAP.md` has the full design: geography, five settlement tiers (capital to hamlet) with a "grandeur falls with distance" visual rule, the capital's districts and four gates, about 35 towns, villages and hamlets (existing ones kept, many new) with tile coordinates on a proposed 360 x 260 map, roads, transport and travel time targets, and an ASCII overview. Treat it as the target for the huge-overworld work.

## Better items (user request: "add a better item part")
Items today are thin: a weapon and an armour slot, rarity, an attack or defence number, one optional attribute (`WeaponAttribute`), upgrade levels, protect and sell, plus a pack grid screen. Make items a real part of the game:
- **More slots**: helmet, chest, gloves, boots, ring x2, amulet, cloak, off-hand or relic, plus a trinket or tool slot (pickaxe, fishing rod, lantern) tied to gathering.
- **Affixes and identity**: each item rolls a base type plus 0 to 4 affixes (for example "of Embers": fire damage, "Warded": less poison damage, "Swift": faster cooldowns) so no two drops feel the same and builds differ. Tie affixes to the enemy weakness system (`Weakness.java`): fire, ice, holy, arcane, poison.
- **Named and legendary items** with a story (dropped from specific bosses, found in town secrets, rewarded by quests), some changing how an ability works.
- **Item sets** (a Cindergard Watch set, Stonefang miner set, Lanternfall shroud) with 2, 4 and 6 piece bonuses.
- **Crafting and upgrading**: use gathered materials, specialty towns (see town services above), repair, reforge an affix, enchant, socket gems. Keep the existing upgrade and protect system working.
- **Class and level gating** with clear requirements, class-specific weapon types and stances (see the roadmap's weapon moves), and comparison tooltips that always show the stat difference and affix text.
- **Consumables and food**: potions beyond the single health potion (resource, antidote, strength, fire resistance), cooked meals with timed buffs from farming and fishing towns, scrolls from scholar towns.
- **Quality of life**: stacks, sort and filter, favourites (lock), quick-equip (best by stat), quick-sell junk, salvage into materials, a bigger bag via upgrades, and a safe vault or stash in each town.
- **Economy**: vendor buy and sell prices by town trade (see specialty towns), rarer loot from elites and harder difficulties, no guaranteed best item at one shop, and coins sinks (repair, reforge, travel) so the economy stays balanced.
- **Server and tests**: items live in `Equipment.java` and the save in `GameSave` (schema versioned); extend with a migration, keep the 102 tests green, and add tests for affix rolls, set bonuses and balance (the balance harness in `SoloBalanceTest` must still pass the bands).
- **Presentation**: icons per item type and rarity colour borders, an inspect panel, hover compare, and equipped gear shown on the hero sprite when art allows.

### Equipping menu: not static (clarified by the user)
The user clarified the main complaint: the equipment screen feels static. Today `PackScene` shows a flat 6-column grid of icons, a detail panel on the right and buttons (equip, improve, protect, sell, open chest) driven from the dock menu. Rebuild it as a lively, direct-manipulation screen:
- **Paper-doll layout**: the hero sprite in the middle with slots arranged around it (head, chest, hands, feet, weapon, off-hand, rings, amulet, cloak, trinket). Equipped gear is visible on the sprite when art allows.
- **Drag and drop** items from the bag onto slots (and back), with snap, glow on valid slots and a red flash on invalid ones; click-to-equip and right-click or hold for a context menu (equip, compare, improve, protect, favourite, sell, salvage). Keyboard and controller support must still work (the dock menu mirrors the DOM `#panel`; keep entries reachable by number keys).
- **Live comparison**: hovering any item shows its stats beside the equipped one with green and red deltas, affix text, set progress and requirements; show the effect on total attack, defence, health and resource, and on weakness and resistance coverage.
- **Animation and feedback**: items slide into slots, rarity shimmer, upgrade success and failure effects, sell coin pop, a satisfying equip sound; the hero idle plays a small reaction.
- **Tabs and filters**: all, weapons, armour, accessories, consumables, materials; sort by level, rarity, power, recent; search box; favourites and lock; bag capacity shown, with quick-sell junk and salvage.
- **Presets (loadouts)**: save and swap gear sets (for example "Fire damage", "Tank") in one click, available in town and at camps.
- **Where it opens**: the Esc menu, a hotkey (I), and every town's inn or stash, with the bag also reachable mid-route without leaving the scene as a slide-in overlay.
- **Performance**: reuse icon textures and update in place instead of rebuilding the whole scene on each selection (this scene is the slowest in the scan, see `docs/BUGS_AND_IMPROVEMENTS.md`).
Interpretation of the earlier loose wording ("enter a better like item part") is now settled: it means both a deeper item system (above) and this more dynamic equipping interface.

## One continuous world, not a menu of areas (user direction)
The user's words: the map should feel like you are in a whole world, not areas in a button-clicking version. Today the overworld is walkable, but the game still works like a menu: walk to a node, press a button on a panel ("Set out"), and a separate scene loads (route road, combat screen, town screen, dungeon). Make the world seamless:
- **Remove the "pick an area from a panel" flow.** Regions, routes, towns and dungeons are places you walk to and through on the same continuous map. A road literally leads from the capital to the Woods; the Woods are a stretch of forest you enter; a cave is a mouth in a hillside you walk into. Entrances are physical (gates, doors, cave mouths, bridges), with no "enter" dialog beyond a context key.
- **No hard scene cuts for travel.** Expedition routes (`RouteScene`) should be segments of the overworld itself: the same camera, tiles and lighting, with the stops (encounters, waystations, shrines, the guardian gate) placed along the road. Use a short transition or a loading fade only for interiors (houses, shops, dungeons), not for walking between places.
- **Enemies and events live in the world.** Wandering creatures, patrols, bandits, travellers and caravans are visible sprites you can avoid, fight or help (the overworld already has some mobs and road events). Combat starts from contact in place: the camera zooms into a battle arena drawn from the surrounding terrain, then returns you to the same spot (the current combat backdrops already depend on enemy family, extend that to the actual biome under the player).
- **Towns are places on the map** (see the bigger-towns, buildings and kingdom-map sections): walk up to the wall, through the gate and into streets using the same camera; no "Enter Cindergard" button. Services (shops, inn, guild) are buildings you step into.
- **Environment tells you where you are.** Terrain and biome change smoothly across the map (field to forest to hills to snow or ash), weather and light shift, roads change surface, ambient sound and music cross-fade by region, and distant landmarks (the Spire's glow, the capital's bell towers) are visible from far away so the world has a shape you can navigate by.
- **Fog of war and exploration**: keep the existing fog and discovery system, add landmarks, hidden camps, shortcut paths and vistas as rewards for wandering off the road.
- **Menus are overlays, not places.** The world map (M) and Esc menu stay as overlays on top of the continuous world. Quests show markers in the world and on the minimap instead of requiring panel trips. Fast travel (waystations, caravans, ferries) is a deliberate shortcut in a world that is otherwise walkable.
- **Co-op and presence fit naturally**: other players are visible walking the same world, and invites and dungeon lobbies open from physical lodges and gates (the invite prompt already works from the map).
- **Technical notes**: `MapScene` is currently a fixed 38 x 30 tile world; move to chunked or streamed tiles (RenderTexture or Tilemap with culling) before enlarging, drive the biome and road layout from a data map (see `docs/KINGDOM_MAP.md`), and keep the existing server model (`GameSession` modes TOWN, TRAIL, COMBAT, etc.) by mapping world position to those modes on the client; the server does not need to know about coordinates except for presence.
- **Migration path**: (1) enlarge and stream the overworld, (2) turn region nodes into physical entrances and fold `RouteScene` into the overworld, (3) make towns walk-in on the same map, (4) replace panel-driven "Set out" with world-based quest and route markers, (5) polish transitions and ambient life.

### Capital blueprint (see `docs/CAPITAL_CINDERGARD.md`)
The user asked to make the capital a truly big, realistic capital. `docs/CAPITAL_CINDERGARD.md` is the build spec: a 140 x 100 tile scrolling walled city on a hill beside the Cinder River, four gates (grand King's Gate south), six districts (Crown Hill with the Ember Keep, Noble Quarter, Market Square, Guild Quarter, Craft Row, Lowtown and Riverside), roads, canal, residents with homes and schedules, atmosphere, standardised services and a seven-step build order. Not implemented yet; the current `TownScene` is still the small one-screen town.

### Art assets and prompts (see `docs/ART_ASSETS.md`)
The user wants the game to look much better and asked for a list of every image needed with prompts they can use in ChatGPT. `docs/ART_ASSETS.md` has a style guide to paste into every prompt, then sheets for terrain, props, modular buildings (including a proper King's Gate), characters and equipment layers, enemies and bosses, combat effects, UI and icons, world map art, animations, and audio sourcing, with example prompts and a delivery checklist (folder, filenames, grid sizes). Wiring new sheets into `kload` in `map.js` is a follow-up task.

### Collision is inconsistent (user report)
The user reports they sometimes get caught on trees or parts of buildings and sometimes can walk through trees and other objects, so it is unpredictable where they can walk. Known cause: collision exists only on the overworld (trees block via a hand-placed list in `MapScene`); `TownScene`, `VillageScene` and `RouteScene` have no collision at all, and building collision was never added there. Make it consistent:
- Define one **collision model** shared by every walkable scene: a tile or rectangle grid per scene built from the same data that draws the tiles (trees: trunk only, not the canopy; buildings: the footprint from the wall base to the roof edge but leave doors walkable; water, walls, fences, boulders, props with a base box). Keep the **hero's collision box small and at the feet** (about 20 x 12 px) so passing behind canopies feels natural.
- Collision must be **data-driven** (a `solid` flag in tile or prop data) so every town, village and the capital get it for free; do not hand-place per scene.
- **Sliding, not sticking**: resolve movement per axis so the hero slides along walls instead of stopping dead, and add a small push-out if the hero ever starts inside a solid. Also fix click-to-walk so it paths around obstacles (simple A* on the grid) rather than walking straight into them.
- Make sure doors, the gate, and interaction points sit on walkable tiles, wandering villagers and mobs respect the same grid, and add a debug overlay (toggle) that draws the solid boxes so artists and testers can see what blocks.
- Add a test or script that loads each scene and reports unreachable doors or spawn points inside solids.

#### Collision update (done in `TownScene` and `VillageScene`)
First version shipped: each scene keeps `this.solids` (rectangles in hero-feet space) filled where buildings, tree trunks, boulders and the gatehouse towers are drawn; hero movement resolves per axis so you slide along walls, you are never trapped if you start inside one, and click-to-walk stops when blocked. Verified: walking up into the inn stops at its wall, the gap between buildings stays open, doors stay reachable. Still to do: the same for `RouteScene` and the overworld's canopy-versus-trunk inconsistency, villagers and mobs respecting solids, A* click pathing, a debug overlay, and the data-driven model above.

## Chapter I complete (2026-12-20)
The Woods (levels 1–15) is now a finished chapter, so new areas can be added on top of it.
- `src/Chapters.java` holds the chapter data: `CHAPTERS` (number, region, title, reward, closing line), `SIDE_STORIES` (village resident givers; `TOKEN` = item found after wins on one route, `HUNT` = defeat enemies whose names match) and `BEATS` (waystation and guardian scenes per route index).
- Commands: `side_accept`, `side_turnin` (town only). View keys: `sideStories`, `chapter` (checklist, done/total, epilogue parts), `route.waystation`, `route.guardianScene`. Finished chapters are added to `storyArchive`.
- Reporting to Elin grants the chapter reward once (also granted on the next town action for players who reported before this update).
- Lasting change: finishing "The lost patrol" makes Woods waystation springs heal 60% instead of 45%.
- Client: Hearthglen villagers show `!` (new) or `?` (ready) markers and open a quest panel; Journal lists side stories and a Chapter screen; the waystation shows the companion scene; reporting shows a Chapter complete banner and card.
- To add Chapter II: add a `Chapter` for STONEFANG_CAVES, side stories with `village` "Stonefang Camp" (givers must match folk names in `VILLAGES` in `map.js`), beats for routes 3–5, and call `Chapters.complete(Area.STONEFANG_CAVES, ...)` when the Caves are reported. `Chapters.open` currently requires Elin's first commission; give later chapters their own start condition.
- Tests: `web-tests/ChaptersTest.java`.

## All four chapters complete (2026-12-20)
Cindergard's campaign is now four finished chapters: I The Eastern Road (Hearthglen), II Under the Mountain (Stonefang Camp), III What the Kingdom Swore (Lanternfall), IV At the End of the Sky (Ashwatch). Each has three village side stories, waystation and guardian scenes on its routes, a report to Elin (`report`, `report_caves`, `report_ruins`, `report_spire` in `StoryPath`) and a one-time reward with an epilogue. A chapter's side stories open only after the previous chapter's report. Cedric's sealed-order choice is now made at Elin's desk in the 2D client and is a required step of Chapter II. Lasting perks: Woods springs heal 60% (lost patrol), Stonefang and Spire caches give an extra potion (night shift, wishing stones), Ruins springs restore 40 resource (lantern names). The Chapter IV closing line points past the sea for the next kingdom.
Known gap: a careful bot finishes the whole campaign with zero deaths; difficulty needs a pass.

## Difficulty pass (2026-12-20)
- Route enemy health now grows with player damage (`Balance.enemyHealth`, gentle until about level 6, full from level 22). Normal fights last 4–8 turns instead of 1–3; bosses 8–17 turns.
- Route guardians sit two levels above you (between the route's minimum+2 and maximum) instead of always at the route maximum. This removed the early spikes such as Rogue at Hollow Reach.
- Standard difficulty ramps enemy damage up to +55% (bosses +40%) by level 22. Region bosses hit 25% harder and have 1.4x health.
- Warrior's KO Slash and Execution hit harder (1.9x, 3.0x) to keep pace with fire and holy damage.
- Result: careful play wins 90–100% of routes but spends 2–3 potions and drops to 20–30% health. Mashing Attack loses from the second route on. A careless player dies at bosses whose mechanics they ignore. Heroic punishes skipping gear upgrades.
- `web-tests/PacingTest.java` guards these bands.

## Cindergard finished (2026-12-20)
The first kingdom is complete. Everything below is pushed to `claude/amazing-cannon-q0p743`.
- **Route hazards** (`src/RouteHazard.java`): each of the 12 routes has one rule, shown in the route HUD and as a box in fights. Most give a fourth fight button (⚑, command `combat OBJECTIVE`): escort the convoy, search for signal fires, cleanse blight, relight lamps, open a sluice, douse the ritual, brace for the siege, rally the company. Rockfall, war drums and thin air are passive. State lives in `mission:hz_*` flags. Tests: `RouteHazardTest`, and `HazardBot` used by `PacingTest` and `CampaignTest`.
- **Boss fights** (`BossPattern.signature`, `BossCounters`, `Enemy`): Alpha Wolf calls its pack (damaging abilities scatter it), the Orc Chieftain frenzies when desperate, the Lich raises a two-hit bone shield, and Ashwing takes to the air (Attack misses; defend against the dive). Co-op keeps the old shared cycle. Each boss tells you its lesson when the fight starts.
- **Ending**: reporting Chapter IV plays `EndingScene` (court walk, the queen, credits). It can be replayed from the journal.
- **Choices in the world**: `ECHOES` in `map.js` adds villager lines and extra residents depending on flags (rescued patrol, Jem's night shift, Cedric's choice and others).
- **Post-game** (`src/PostGame.java`): after Ashwing, the noticeboard offers 8 bounties and 4 boss rematches, at most 5 a day, scaled to level 60 or higher.
- **Promotions** (`WorldNames.POWERS`): each region boss's first kill gives a rank with a real power (more health, stronger potions, better Defend, more attack). `gearAdvice` puts upgrade hints in the quest tracker.
- **Opening**: new characters see `OpeningScene` (Elin at the King's Gate) and then a guided fight with a stray wolf (`tutorial` command; losing costs nothing).
- **Interface**: route instructions sit on a dark card, banners end on a full sentence, corner buttons move above open menus, fight bars are clear of the dock, and the unused `TrailScene` is gone.
- **Data files**: Cindergard's routes, chapters, side stories, waystation and guardian scenes, bounties and rematch bosses are in `resources/kingdoms/cindergard.json`, loaded by `src/KingdomData.java` (`KingdomDataTest`). The next kingdom adds its own file; the rules stay in Java. Client-side kingdom content (village folk, `ECHOES`, map layouts) is still in `map.js`.
- **Not done**:
  - `map.js` (about 3,000 lines) is still one file. Its scenes share one async scope, so splitting it is a larger refactor that is worth doing before the second kingdom's client content goes in.
  - `app.js` stays because it still holds the Developer Lab and character deletion.
  - Safari was not tested (only Chromium is available here).
  - The Caves route background uses tinted grass.

## The Nine Peaks slice (2026-12-20)
- **Homelands:** character creation picks Cindergard or The Nine Peaks (`homeland` in the create POST; flags `origin:<id>` and `kingdom:current:<id>`, none = Cindergard). Kingdom data: `resources/kingdoms/ninepeaks.json`; client town data: `play/kingdoms/ninepeaks.js`.
- **Nine Peaks:** hub Cloud Gate (village scene `cloudgate`), region Cloudfoot Valley, routes 12–14 (Misty Stair, Bamboo Sea, Black Wind Pass). Clearing it opens travel and joins Cindergard at route 3 (the Caves).
- **Ascension** (`src/Ascension.java`, generic for every kingdom with an `ascension` block): a wall every 10 levels. Insight comes from fights (+1), bosses (+3) and meditation (+3, once per trip). The Heart Demon trial is a no-potion duel against a copy of you. Win: next realm and +4% stats. Loss: lose 30% of Insight.
- **Cultivation** (`src/Cultivation.java`): four sects from stage 5 and two manuals (route 12 and route 13 rewards); mastery stars from use.
- **Tests:** `web-tests/NinePeaksTest.java`, where a bot plays every class through the region and its first breakthrough. A browser bot also cleared routes 12–14 with no console errors.
- **Art:** `docs/ART_ASSETS.md` → "ChatGPT art handoff" lists every planned image with exact file names. Drop folders are under `resources/static/play/art/` (`ninepeaks`, `cindergard`, `combat`, `ui`, `world`). Wire in whatever appears there; anything missing keeps the current art.
- **Next:** walk-in town gates (no Confirm) and town-shaped overworld icons; the Cindergard holy rework using Ascension; real Cloud Gate buildings once art arrives.

## Real-time combat prototype (2026-12-21)
- **Where:** Nine Peaks fights (routes 12–14, the tutorial and the Heart Demon) run in real time on the route map. Cindergard keeps turn-based fights, and the classic `combat` command still works everywhere. A player flag `style:classic` turns real-time off; there is no UI toggle yet.
- **Server:** `src/RealTime.java` holds the timings, which live in `rt:*` flags. `GameSession.act` handles `tick`, `swing`, `dodge`, `ability:<id>`, `potion` and `flee`. `CombatEngine.playerMove` and `enemyBeat` are the two halves of a round. Enemy strikes resolve 250 ms after they land, so a dodge already in flight counts.
- **Client:** `play/live.js` (`LiveFight`), hosted by `RouteScene` when `game.action` is present. It shows the telegraph ring, HP bar, damage pops and a technique hotbar in the dock (`coHotbar`).
- **Tests:** `web-tests/RealTimeFightTest.java` uses a fake clock. It checks timing, dodges, counters and cooldowns; a bot with 80% dodges clears the valley with every class; on the Heart Demon, dodging wins 12/12 and mashing 3/12.
- **Known limits:** route hazards are off in real-time fights. Each action is one saved command, about 2–3 writes a second during a fight. The client is trusted to be in range when it swings.

## Painted art wired in (2026-12-21)
- `scripts/optimize_art.py` cleans ChatGPT's sprites in place (magenta fringe, strays from neighbouring atlas cells, padding), writes a WebP beside every image and regenerates `play/art-manifest.js`. Run it again after new art lands; it skips files it has done (`.clean2` marker per folder). Originals stay in `art/_atlases/`.
- `play/art.js` is the registry. Scenes queue what they show with `artNeed` in preload or `artLoad` later. When an image is missing, the old tile art is used.
- Heroes: `heroImg` uses the homeland and class art (`HERO_ART`), with the walk pose and a step sway while moving. Its feet sit where the old sprite's feet were.
- Enemies: `enemyImg(..., name)` picks by name first (`ENEMY_ART`), then by kind. Painted enemies face left, and `setFlipX(true)` still means "face left".
- Backdrops: `backdropName()` picks by route, then by area, with the Heart Demon trial as a special case. The classic fight covers the screen with it. Road fights show it as a slow parallax band above the road. Both openings use it too.
- Towns: `buildingArtName` paints over the old building lots. Collision is unchanged. The King's Gate and Cloud Gate use gate art, and Ashwatch tents stay drawn. Buildings, folk and the hero sort by depth (`ySort`).
- Also done: title key art, `bg-two-lands` and homeland hero art in the class picker, town icons above village gates on the world map, and dock button icons by label (`iconFor`).
- Not used yet: `loading-*`, `map-*` overview art, props, status and rarity icons. Part 2 (animation, tiles, portraits) is still to come.

## Part 2 art wired in (2026-12-21)

- `scripts/optimize_art.py` now keys out the magenta background of Part 2 art, splits every strip (`*-anim4`, `hero-*4`, `fx-*`, digit, marker, emblem, badge and villager sheets) into equal frames with feet on one ground line, and writes `frames`, `fw`, `fh`, `cx` and `ch` into `play/art-manifest.js`. Re-running it skips folders already done (`.clean2`, `.strips.json`).
- Heroes walk, attack, dodge, get hurt and fall using their 4-frame strips (`heroAnim`, `img.play`). Enemies with an `-anim4` strip use idle, wind-up, strike and hurt poses (`img.pose`). Without a strip they fall back to the single image.
- Real-time fights use the painted telegraph ring, damage digits, dodge trail, perfect-dodge, counter and wind-up effects, plus a glow on elites. Classic fights play attack and hurt animations.
- Route roads and the ground beneath them use the tile sheets (`ROUTE_TILES`, `paintGround`). Towns use `TOWN_TILES` under the buildings.
- Dialogue shows portraits. The opening uses the painted dialog box, and the status panel shows the hero portrait and a realm badge. Skill buttons sit in hotbar slots, and sect/manual icons come from their sheets. Towns have the minimap frame, an animated quest marker, and Nine Peaks villagers and sect disciples in the crowd. The canvas uses the painted arrow cursor.
- New Cloudfoot Valley enemies: Mountain Bear, Fox Spirit, Stone Guardian Lion and Black Wind Archer.
- Not used yet: `tiles-overworld` (the world map is still the 8 px canvas) and the hand cursor.

## Real-time fights everywhere (2026-12-21)

- `GameSession.actionFight()` is true for every fight now: Cindergard roads and guardians, the opening tutorial, rival duels, the Endless Tower, bounties, rematches and trials. Only a `style:classic` flag (nothing sets it) or the co-op dungeon (`CoopDungeon`, party turns) still use the turn-based screen. The classic `combat` command still works, so the older tests keep running.
- Route hazards tick on each enemy strike (`beats()` calls `afterResult` with the hazard after every strike). A dodge counts as Defend for the hazard (rockfall, the company's wounds).
- The hazard's task is the new `act objective` command (E key or the panel button). It locks swings for a second and counts at the next strike, like a round of work did. The action view adds `working` and `wave`. The client restarts the route scene when a siege wave brings a new foe.
- `RealTimeFightTest.cindergardRoadsPlayInRealTimeWithTheirHazards` runs a skilled bot through all 12 Cindergard routes, a rival duel and a tower floor for every class. A bot that never dodges dies in most fights (checked by hand: about 25 deaths in 30 runs).

## Real-time co-op dungeon (2026-12-21)

- `CoopDungeon.act(user,value,now,random)` runs co-op fights on a clock: the enemy strikes every `BEAT` (2 s), and each strike runs one round of the old `resolve()`. Defend, Protect and the task (`objective`) are stances held for the next strike. Swings, techniques, Mend, potions and Rally land at once (`applyNow`). A dodge just before a strike counts as jumping it, for any hit now. `high:1`/`high:0` tells the server when you stand on a ledge.
- Combos use each partner's last hit since the previous strike. Boss counters see the damage dealt since the last strike.
- `liveView` adds the strike timer, the next strike's targets, heavy/sweep, your own timers and both partners' stances (`party.live`).
- The client is `play/coop-live.js`. The dungeon scene builds it for BATTLE and HAZARD rooms and restarts only when the room, stage or enemy changes. Space or click strikes, Shift dodges, W jumps, E works the task, and 2–6 are Defend, Protect, Mend, Potion and the task.
- The turn-based `choose` and `cover` commands still work, so the older co-op tests keep running. `CoopRealTimeTest` covers the clock, dodges and stances, and runs bot pairs through every contract and a story route.

## Nine Peaks sect life (2026-12-21)

- `SectLife.java`: after joining a sect, disciples take **sect missions** (one at a time; win N fights on a valley road, counted in `GameSession.afterVictory`), earn **merit**, and spend it at the **sect treasury**: Spirit Recovery Pill (+2 potions), Qi Gathering Pill (+4 Insight, once per trip like meditation), Foundation Pill (next Heart Demon has 15% less health, used by `Ascension.startTrial`), and two manuals (Iron Root Stance, Falling Leaf Blade).
- **Tournament ladder** in the Training Yard (from stage 5, any disciple): five bouts against disciples of each sect, scaled to you. Health, resource and potions come back after each bout, win or lose. First wins pay merit and coins; the champion gets the Heaven-Splitting Fist manual; later bouts are exhibitions (+5 merit).
- Commands: `sect_task <id>`, `sect_turnin`, `treasury <id>`, `ladder`. View: `cultivation.life`.
- Client: Sect Hall has "Sect missions" and "Sect treasury" buttons (`vtasks`, `vtreasury` panels); one training post in the yard is the `vyard` service. Item text shows on highlight (`data-desc`).
- Tests: `SectLifeTest`.
- Not built yet: a second Nine Peaks region past level 15 (it needs painted art first), hidden caves.


## Cloud to local handoff (2026-12-21)

**Fixed in the last cloud commit:**
- **Frozen after a route win:** `RouteScene` kept the finished `LiveFight` across the scene restart, so `update()` fed the dead fight and the hero could not move. `create()` now clears `this.live`, and the dungeon scene does the same.
- **Teleporting in fights:** the strike lunge, a yoyo tween, snapped the hero back over a dodge slide. `LiveFight.slide()` now runs one hero slide at a time, and there is no lunge mid-dodge.
- **The road creature is the real enemy:** the server seeds the next road foe (`GameSession.foeRandom`, seeded once per trip with a `foe:seed:N` flag) and sends `nextEnemy`. `route.js` draws and preloads it.
- **Dungeon partners flickering:** the breathing tween no longer runs on painted partner heroes.

**Check first on local:**
- Run the full `./mvnw -q test` once. The last cloud run passed PacingTest, NinePeaksTest, SectLifeTest and RealTimeFightTest after the seeding fix, but the whole suite was not re-run after it.
- Play the Misty Stair by hand: enter, fight while dodging, win, and walk to stop 2.
- The browser check passed through the waystation. The bot only stopped there because the panel buttons are drawn in the dock.

**Queue, in the order the user asked for:**
1. **Game-style fight HUD.**
   - On screen: HP, resource, potions, technique bar and enemy health.
   - The bottom text box should show only for talking and menus.
   - Art: Part 3 section I.
2. **Towns: tighter layouts.**
   - Narrow streets and side alleys, fewer open squares.
   - Proper roads with kerbs, town walls and gates, fences.
   - More life: animals and townsfolk doing things.
   - Themed nooks to explore.
   - Art: `docs/art-packs/PART-7.md`.
3. **Later: enter most buildings.** Interiors are in Part 7 section G.
4. **Running ghost:** the user still sees a raised "ghost" frame while running. Foot lines match in every strip, and presence already filters you out. Next suspect: the walk strip frames vs the idle image when `img.rest()` fires between steps.
5. **Nine Peaks build-out:** follow `docs/NINE_PEAKS_PLAN.md`. Hidden caves first, then Region 2 once Part 4 art lands.

**Art packs for ChatGPT:**
- `docs/art-packs/PART-3.md` to `PART-7.md`.
- Each tells ChatGPT the folders and file names.
- Send them in order.

**Deploys:** push main and rework with the user's OK. Render deploys `rework`.

## Handoff to the next session (2026-12-21, end of cloud session)

**Where things stand**
- Branch `claude/amazing-cannon-q0p743` has everything, including the local session's continent, regions 2-4, caves, side stories, Gull Harbour and bigger villages.
- Full test suite passed (44 classes, no failures) after merging the local work.
- Last fix: new Nine Peaks characters are now welcomed to Cloud Gate and pointed to Elder Haneul, not Captain Elin (`firstRun()` in `play/world.js`).
- **main and rework are 4 commits behind the branch.** Ask the user, then fast-forward both (`git push origin HEAD:main HEAD:rework`). Render deploys `rework`.

**Check first (not yet verified in a browser)**
1. Hearthglen on the map: a screenshot at its node (216,313 x 19) showed only farmland. Probably a camera or teleport offset in the test script, but confirm the village draws.
2. Running ghost in towns: the local commit "Fix running pose" may have fixed it. If not, suspect `img.rest()` in `heroArt` (`play/art.js`).
3. Misty Stair through to the guardian, a sect ladder bout, a cave guardian fight, and one side-story offer and hand-in, all in the live client.
4. Co-op dungeon after the partner fix.

**Still to build** (see `docs/CONTINENT_PLAN.md`)
- Conclave ladder and the Heaven's Ladder endgame.
- Region-specific pills and manuals.
- A full play-through of routes 15-23 (regions 2-4).
- Nine Peaks mount art and level gates in the neutral lands.
- Towns: tighter streets, more townsfolk and animals, themed nooks (Part 7 art).


## Part 8 and 9 art integration (2026-12-21, second session)
**Merged** `claude/amazing-cannon-q0p743` into `claude/keen-edison-zck6zy`. Ran `scripts/optimize_art.py` (needs `pip install scipy numpy pillow`; it takes about 10 minutes): all 114 new images are registered in `art-manifest.js` (822 entries).

**Wired and checked in the browser**
- **Mounted Nine Peaks heroes:** the `hero-<saber|palm|monk|hidden>-ride-gallop4/idle4` strips work through the existing riding code with no changes (checked for the mage rider; the other classes use the same path).
- **Buildings and interiors:** `INTERIOR_FOR`, `DOOR_NAME` in `interior.js` and the `PAINT` / `PEAKS_PAINT` lists in `world-art.js` now include the new `bldg-peaks-*` and `bldg-cind-*` buildings. Only the homeland's set is preloaded in `world.js`. All 35 new interiors render with no failed requests. New buildings host no services yet (they are decorative doors); services stay on the old inn, shop and sect-hall buildings.
- **Landmarks:** border gates, waystation, caravan camp, hermit hut, lone shrine, crossroads sign, the ferry dock and the rope bridge use the new art.
- **World map:** `play/worldmap.js` uses the painted `map-continent` with markers fitted to the picture (piecewise anchors at the capital, both borders and Skyrest). The generated canvas map is the fallback.

**Not done yet**
- Terrain tiles and blends (`tiles/*`), bridges as walkable crossings, `life-horse-grazing`, `prop-horse-trough`, the `ui-mount-badge` and `ui-stamina-bar`, `map-continent-fog`, `ui-landmark-icons`.
- The cloud-bridge landmark is skipped because its cell is blocked (old placement rule).
- Door anchors for the long cloud-hall stair and warehouse ramp were not individually checked; mobile scaling of the new doors was not checked.

### Painted March ground (2026-12-21)
`play/terrain.js` (`PaintedGround`) paints the neutral March (cols 360–440) from the Part 8 tile sheets (`tiles-neutral-plain` fills, `tiles-highway-dirt` roads with grass edges). It draws 16×16-tile chunks into render textures near the camera and destroys them when they leave, so nothing large is built up front. Water, estates, town footprints and camp sites keep the code ground. Edges fade over 8 tiles into the neighbouring kingdoms. Browser check: renders, no page errors. Edge-frame indices (4–15) were assigned from the sheet layout and eyeballed only; check road corners up close.
Also wired: mount badge (shows while riding, world.js), grazing horse and trough (Cindergard capital props in `world-art.js`; no errors, but not yet seen on screen, so check placement).
Deliberately not wired: `ui-stamina-bar` (there is no stamina mechanic, and the power rules say no extra resources), `map-continent-fog` and `ui-landmark-icons` (atlas polish; the icon cell order needs a look first).
Still open: kingdom blend tile sheets, walkable bridges (the cloud bridge's cell is `walk.blocked`), door anchors for the cloud-hall stair and warehouse ramp, and a phone-size check of the new doors.

### Charm slot (2026-12-21)
`Equipment.Slot.CHARM`: one accessory slot. A charm's power is split between attack and defence (`GameSession.applyEquipment`). Bosses drop one about 15% of the time (`GameSession.drop`): Jade talisman, Sword-spirit pendant, Cloudglass bead (Nine Peaks) or Holy symbol, Prayer beads, Saint's relic (Cindergard). The backpack shows a third slot (`gear.js`, filler icon). Test: `web-tests/CharmTest.java`. Not done yet: unique charm effects, the natal weapon that grows with you, Faith-path rite hooks.

### Visible power: realm aura (2026-12-21)
`world.js` draws a soft glowing ellipse under the hero on the area map. It grows and shifts colour with realm tier (Nine Peaks, Peak counts half a step) or Cindergard rank. No gameplay effect. Browser check: no errors; the look was not reviewed closely. Still open from "realm abilities and visible power": abilities per realm, and the aura in fights and towns.
Known and unfixed: the running "ghost" frame. I read `heroArt` and `rest()` and found no cause by reading; it needs a live repro.

### Natal weapon (2026-12-21)
At level 10 every hero bonds one weapon (`GameSession.bondNatal`, flag `natal:bonded`): "Spirit-bound" in the Nine Peaks, "Oath-bound" elsewhere. Its power is `Equipment.natalPower(level)` = 6 + level/2, worked out when equipped, so it keeps pace with you. It cannot be sold or upgraded. Test in `CharmTest`. Not done: showing it beside the hero, unique effects, and the backpack shows the power it had when bonded (the equipped stats are right).

### Realm techniques (2026-12-21)
`BuildAbilities.late`: one new technique per class at level 25 (Sundering Blow, Starfall, Judgement, Deathblossom), open to both kingdoms (Nine Peaks late Qi Condensation, Cindergard Paladin). Cooldown 5, cost 28-30, 3.0-3.4x. It joins the normal four-slot loadout. Bots still pass the full suite; no new sim was written for it, so check the late-game difficulty band. The natal weapon is not loot, so `RouteRewardTest` now ignores it.

### World reacts to strength, first step (2026-12-21)
`respectLines()` in `world.js`: village folk add one line about your realm (Nine Peaks) or rank (Cindergard) from tier 1 up. Backpack equipment row now fits three slots beside the detail panel (checked in browser). Charm icon is a filler sword frame.

### Items 1-10 pass (2026-12-21)
- Charm and natal effects (Equipment.effectDescription; GameSession.itemEffects): Jade +1 Insight per boss win, pendant +2 attack, bead 20% potion, holy symbol 5% heal, prayer beads small coins, relic 3%/10% heal, natal 2% heal. Backpack shows the natal weapon's current power. Charm icons use the painted gem/amulet/ring. A small bonded blade floats beside the hero while the natal weapon is equipped (uses the old sword frame).
- Art checked in browser: all 8 mounted hero strips; grazing horse and trough (moved to the village's east side, shown in Cindergard and Nine Peaks villages); village door anchors for the cloud hall stair and warehouse ramp sit on the building foot; the cloud bridge landmark now moves to the nearest open cell and stays walkable (bridge landmarks add no collision).
- World atlas: painted landmark icons for towns and landmarks (strip order: town, village, inn, shrine, gate, bridge, ruin, camp), and a parchment fog over places you have not visited.
- Decided against: the kingdom blend tile sheets. They are irregular rectangular patches, not clean autotiles, and the March edge already fades smoothly into the neighbouring ground. The three unused bridge pieces (`bridge-peaks-arch`, `bridge-stone-long`, `bridge-wood-plank`) and the stamina bar remain unwired.

### Items 1 and 10-20 pass (2026-12-21)
- Blend sheets are now used: near each March border the neighbour's ground (row 0 of `tiles-blend-cind-neutral` / `tiles-blend-peaks-neutral`) fades in under the March ground over 12 tiles. Edge and corner cells of those sheets are still unused.
- Realm techniques: a second class technique at level 45 (Mountain Falls, Heaven's Ruin, Dawn Verdict, Unseen Hundred). Aura can be switched off with V (saved in the browser).
- Co-op loot follows the path: about a third of victories give each member a charm of their own kingdom (`CoopController.finish`). Trading is not built.
- Full suite passes (exit 0).
- NOT done, needs design before code: tighter towns, a signature rule per region, the Cindergard Faith path (turning Cindergard into a walled ladder would break its bot sims, so it needs its own plan), origins/physique/elements, trading, enemies reacting to realm. The running ghost frame still needs a live repro. The three spare bridge pieces are unplaced.

### Pass 3 (2026-12-21): area rules, Faith, origins
- **Area signature rules** (`RealTime.rule(Area)`): dodge window and counter strength per region (woods and valley gentle; caves, ruins, spire, gorges, sect peaks and the ridge tighter with bigger counters). Sent to the client as `action.rule` and shown on the fight screen. Not re-simmed beyond the existing bot suite.
- **Faith and Rite of Mending** (Cindergard): `Ranks.onVictory/rite`, flags `faith:N`. +1 per win, +3 per boss, cap 99; a rite costs 8 and restores health and resource. Button on the Path screen. Not built: Vigil trial, Orders, other rites.
- **Origins** (`Ranks.chooseOrigin`, command `origin`): hardy (+defence), keen (+attack), swift (wider dodge window), chosen once on the Path screen. Not built: elements, a full physique system.
- Villagers and victories add flavour for strong heroes. Enemies do not scale or change their stats (by design).
- Ghost frame: ran an unmounted rogue at running speed and watched the texture, frame, alpha and ride/horse sprites each 110 ms. Nothing wrong showed. Not reproduced; still open if it happens on a mounted or other-class hero.
- Not built: tighter towns (no concrete spec to build from), trading, the three spare bridge pieces, the stamina bar (no stamina in the game).

### Combat v2 first pass and painted ground (2026-12-21)
- **Combat v2:** see `docs/COMBAT_V2.md`. Built: Flow pips (strike builds, techniques spend), ultimates (level-45 technique, full bar, once per fight), move kinds and roles (`Moves.java`), per-kind technique animations with hit-stop and screen shake (`play/moves.js`, drawn stand-ins until Part 10 art exists), pip bar under the hero. Tests: `FlowTest`, `RealTimeFightTest` (bot builds Flow before techniques). Checked in the browser: a Cindergard mage builds 2 Flow from swings and Fireball plays and hits. The bottom hotbar does not show Flow cost yet (the panel buttons do).
- **Rule:** simple is never worse (`CLAUDE.md` checks and `COMBAT_V2.md`).
- **Painted ground for every region** (`terrain.js`): block-scale painting from the biome tile sheets, staggered second layer to hide seams, ragged mixing at biome edges, painted water (`tiles-ford`). Faint grid seams remain in rocky biomes. Part 10 section F asks for seamless variants and decals to fix this properly.
- **Ideas files:** `docs/ideas/` holds the three long texts the owner pasted.
- **Part 10 art brief:** `docs/art-packs/PART-10.md` (technique effects, ultimates, hit feedback, hero cast/heavy/ult strips, natal weapon stages, ground variants).

### Checklist pass (2026-12-21, later)
- **Technique mastery** (`Moves.practise/stars/cooldownScale`): every technique use counts, 6 uses per star up to 10. 3 stars -15% cooldown, 6 stars -30%, 10 stars one less Flow pip (never below 1, not for ultimates). Same for every class, no menu. Test in `FaithTest`.
- **Orders** (Cindergard, from Knight, level 10): one oath chosen on the Path screen, all sidegrades: Dawn (+1 Faith per win), Shield (rites cost 6), Lance (heal 2% per win). Command `order`.
- **Hotbar** shows Flow cost as pips under each technique; a technique is dimmed until you have the Flow.
- **Natal blades**: one more floating blade at each second realm or rank (up to 4).
- **Still not built:** tighter towns (needs a layout pass: tighter streets, walls and gates, townsfolk at work, themed nooks; start with the Cindergard capital and Cloud Gate), trading, elements, boss spiritual shields, charged strikes, Flow in co-op, the Vigil trial, seamless ground variants (Part 10).

### Charged strike, boss spirit shield, Vigil (2026-12-21)
- **Charged strike** (key C, command `charge`): costs 1 Flow, three times a swing, ~0.4 s gathering ring on the client. Simple-is-never-worse: plain strike and dodge still clear everything.
- **Boss spirit shield** (`RealTime.SHIELD_PERCENT` = 20% of max health): damage goes to the shield first and the boss keeps its health; finishers, ultimates and charged strikes break it twice as fast; it never regenerates; breaking it staggers the boss (+0.7 s before its next strike) and gives +1 Flow. Shown as "SPIRIT SHIELD n%" above the boss.
- **The Vigil** (Cindergard, Champion, level 40, `vigil` command): a boss fight against "Your Doubt", no penalty for losing. Win: Faith +10, 300 coins, and the Rite of Mending also clears ailments. Button on the Path screen.
- Tests: `FlowTest` (charge, shield, vigil).
- Ground: a third blending layer made the painting washed-out grey, so I removed it. Seams will be solved with the Part 10 variants.
- Not built: Flow in co-op, trading, elements, tighter towns, mastery that unlocks new attacks, teacher NPCs and sect libraries.

- Character creation is now 3 steps (homeland, class, name) instead of one crowded page; fixed the oversized selected hero in that scene (`menus.js`).
- Next: Opus tidy/optimisation/QoL pass (user request). Still not built: Flow in co-op, trading, elements, tighter towns, mastery-unlocked attacks, teacher NPCs.

### Mastery evolutions, teachers, co-op Flow (2026-12-21)
- **Evolutions** (`MasteryArts`): 30 uses (5 stars) of a starter technique evolves it into a stronger form with its own mastery (16 total, four per class). In the default loadout the evolved form takes its parent's place, so the hotbar never grows. Announced with "Mastery! X evolves into Y."
- **Taught techniques**: two per class per homeland (16 total). Learn from the teacher in the Build screen (120 + 12 x level coins, level 12+) or find a page after about one boss in four. Optional: only a custom loadout uses them (default stays complete). New Build screen sections: Teacher and Loadout (pick up to 4, or "Use the default loadout"). Commands `learn`, `default_loadout`.
- **Co-op Flow**: swings build Flow (+1), techniques spend it, same costs as solo; pips shown in the co-op panel.
- Tests: `MasteryArtsTest`. Prompt for the follow-up tidy pass: `docs/OPUS_TIDY_PROMPT.md`.
- Ghost-frame bug removed from the known-bug list (user confirmed fixed).

## Tidy, speed and quality-of-life pass (2026-12-21)
Following `docs/OPUS_TIDY_PROMPT.md`. No new features.
- **Fight state:** an idle real-time fight (12 s) restarts its timers but keeps Flow, the boss spirit shield and the used ultimate (`RealTime.restartClock`). Before, the shield refilled and the ultimate could be used again. Every fight start clears leftover real-time state (`GameSession.newFight`). Co-op Flow resets when a stage changes. Tests in `FlowTest`.
- **Homeland region:** the first lesson, the sect ladder and breakthrough trials use the homeland's first region (`homeArea`), so Nine Peaks disciples see Cloud Gate and the valley's dodge rule. Caves and rival duels use their route's region.
- **Map speed:** `terrain.js` paints each chunk inside one `beginDraw/endDraw` with `batchDraw` (one framebuffer bind per chunk instead of one per tile; in headless Chrome the map update fell from about 700 ms to about 3 ms whenever a chunk was painted). It also skips work when nothing new is in view. The ~6,300 backdrop props are grouped in 640 px cells and only cells near the camera are visible (`cullProps`). Server `view()` measured at about 0.4 ms, left alone.
- **Phone and touch:** touch hints in the dock, 'Tap A' prompts, a Skip button and 'Tap: continue' in the opening, a CHARGE button in solo fights, touch fight help text, a slimmer header on short landscape screens, a 'turn sideways' hint when upright. Power aura switch in Settings.
- **Small fixes:** HUD XP bar no longer crosses the area counter and tracker; Build screen title no longer says 'Build · None'; '1-1 techniques' wording; dead `ferry:used` flag removed; two duplicated blocks turned into helpers (`practiceFight`, `MasteryArts.book`).
- **Art brief:** `PART-10.md` section H asks for painted map scenery to replace the code-drawn trees, rocks and reeds.
- **Not done:** a two-browser co-op run (partner leaving mid-fight was checked by reading the code only: `leave` ends the party, a closed tab leaves the fight running for the other player); the town scene's per-frame `nextQuest()` call (cheap, left alone); headless frame times stay high because the test browser renders in software, so judge smoothness on a real machine.

### Loading, Faith rites, towns check (2026-12-21)
- **Loading:** Spring Security was sending `Cache-Control: no-store` on everything, so every visit re-downloaded about 2.5 MB. `WebSecurity.CachePolicy` now caches `/play/art/**` and the engine for a day, makes scripts revalidate, keeps `/api` no-store; text files are gzipped (`application.properties`); `index.html` shows a loading screen until the first scene is up. Measured: first load 2.6 MB to 1.6 MB; the page reload fetches about 0.5 MB.
- **Faith, second half:** Rite of Blessing (10 Faith, 3 victories of +attack and +armour) and Rite of Valour (14 Faith, after the Vigil, 5 victories, double strength). Shield order makes them 2 cheaper. Path screen shows one rites row. Test in `FaithTest`.
- **Towns:** townsfolk art is now preloaded so they never show as placeholder boxes. NOT done: a tighter capital and Cloud Gate. Their layout has many hard-coded coordinates (wall towers, reserved lots, Cloud Gate pavilion), and the headless test browser cannot create textures in town scenes (same on the old client), so a re-layout could not be checked visually here. It needs a session on a real GPU with a layout plan first.

### Part 10 art wired in (2026-12-21)
- **Ground:** `terrain.js` uses the `ground-v2-*` sheets for every biome (old `tiles-*` sheets are the fallback). Each 4x4-tile block shows one of the 16 cells at random, mirrored at random. Turning cells was tried and removed (it tips plants and waves sideways). Scatter decals (`decals-*`, transparent) are sprinkled on about one tile in nine.
- **Scenery:** `sceneryProp()` in `world-art.js` replaces the code-drawn trees, rocks and reeds with the painted strips (6 cells of 64x72 per region); the code silhouette stays as the fallback. `scripts/optimize_art.py` now keeps `scenery-*` strips untrimmed and keeps `decals-*` transparent.
- **Looks:** much richer, but two flaws remain. (1) Each sheet is one 512 picture with a motif per 128 px cell, so a lavender or blossom lattice shows over large areas. (2) Where two biomes meet, the ragged mix draws hard rectangles of the neighbour's ground. A Part 11 brief should ask for border/transition tiles per biome pair and ground with less regular motifs.
- **Not wired yet:** `ground-v2-shore-edges` (needs shore autotile logic), the new bridges, and Part 10 A-E (technique effects `fx-move-*`, ultimates, hit effects, hero cast/heavy/ult strips, natal strips): they are registered in the manifest; `moves.js` already plays `fx-move-<kind>` if it exists, the rest need code.
- Headless Chromium here blocks Phaser's blob images under the page CSP in the map and town scenes, so browser checks of those scenes need `bypassCSP: true`. Real browsers were not affected as far as anyone has reported.

### Part 10 A-E wired in (2026-12-21)
- `scripts/optimize_art.py` now has exact cell counts for the new strips (fx-move 4-8, fx-ult 10, hit/shield/charge, natal 4, flow pips 2, hero ult 6). The first run cut them as 4-frame strips; fixed and re-cut from the originals.
- `moves.js`: plays the painted effect for each technique kind (heavy slash for finishers, flying bolt then burst for fire and ice openers, self effects on the hero, wide `fx-ult-*` for ultimates), and picks the hero strip by role (`cast`, `heavy`, `ult` in `art.js` `HERO_PLAY`). `fxNames()` preloads what a fight needs. Counters add `fx-hit-crit`; breaking a boss shield plays `fx-shield-break`; the charged strike plays `fx-charge-ring`.
- `world.js`: the natal weapon is one painted companion whose frame is its stage (one stage per two realms or ranks); the old floating blades remain as a fallback.
- Checked in the browser (mage Fireball: painted burst and cast pose, no errors). Not checked: each ultimate, each hero's ult strip, natal stages above 0. `ui-flow-pips` is registered but the pips are still text.

### House style, art fixes and handoff 2 pass (2026-12-21)
- **Direction from the user:** "beautiful but cozy". It should look amazing, but never like a cheap gacha game. The user loves the big painted backdrops; the houses are fine (new ones a touch simpler); the bar over enemies and the effects felt cheap. Guide: `docs/art-packs/STYLE.md`. Brief: `docs/art-packs/PART-11.md` (style block first, then icons, HUD frames, effects, framed map icons, a few characters, then the calm ground). About 140 of the 900 images get remade; backdrops, towns, props and maps stay.
- **Code side of the style:** additive effect art at 78% (`FX_SOFT`, `art.js`); smaller ultimates, a gentler shake, hit-stop and flash (`moves.js`); a slim foe bar and soft name in solo and co-op (`live.js`, `coop-live.js`). Still loud and only fixable with new art: the gold-framed icons, the skull enemy HUD bar, the magenta wind-up vortex, the starburst crit.
- **Fixes:** CSP and versioned art caching; ground lattice and borders; painted Flow pips; realm-aura sheet re-cut; pages only on a boss's first defeat; jar without source PNGs (86 MB); "Origin: undefined" on the Path screen.
- **Open:** see the status list in `docs/OPUS_HANDOFF_2.md` (towns, co-op two-browser run, sims, phone and Nine Peaks browser runs, lazy art, re-profile, roadmap, the server cause of the `origin` value).

## Co-op art, sims and loading (2026-12-21, later)
- **Co-op dungeon looks like the rest of the game now.**
  - The co-op view sends `area`. `dungeon.js` draws that region's painted backdrop (dimmed) in place of the old tile cave, torches, grass and mushrooms. Ledges are plain stone shelves; Part 11 asks for a painted ledge (`ui-ledge-stone`).
  - Heroes, foes and backdrop preload whenever there is a party, so they no longer fall back to placeholder sprites after a reload. `heroArt(..., feet)` can now stand a hero with its feet at y.
  - The room track moved right of the hero frame.
  - Painted Flow pips show under your hero.
- **Co-op timing bug fixed.** The 2-second poll used to replace `party` mid-fight, which threw away the fight's own answers and froze the strike clock. It now stands down during a live fight.
- **Sims:** `docs/design-sims/TechniquesSim.java` covers evolved and taught techniques and the 20% Spirit Shield. Every kit wins 100% with careful play and 0% with attack-only, and techniques only shorten fights (0 to 2 turns, at most 10 to 5).
- **Loading:** the title screen no longer waits for about 380 KB of hero fight strips. It draws first and fetches them in the background.
- **Still open:** see the status list in `docs/OPUS_HANDOFF_2.md`.
  - Shore-edge autotile and bridges.
  - Tighter towns (needs a layout plan and a machine that renders towns).
  - Re-profiling on real hardware.
  - Roadmap items 16 to 19.
  - The user's decisions (item 20).

## Part 11 in, loading pass, soft roads (2026-12-22)
- **Part 11 art** is wired in. Ground-v3 sheets are seamless paintings, tiled continuously and never cut or flipped. The scatter comes from `ground-v3-objects-*`, and land beside water uses `ground-v3-shore` cells.
- **Border strips dropped:** the `ground-v3-border-*` strips were tried across north–south seams and dropped, because their colours don't match the fills. Biomes blend over three tiles instead.
- **Roads:** outside the March, roads are soft round brushes cut from the road sheet and drawn over the ground (`PaintedGround.brushes`). The March road keeps its edge cells.
- **Loading:**
  - The first scene needs only `heroArtCore` plus the backdrop and the foe. Effects and the cast, heavy and ultimate strips load just after it shows (`artLater`), and any code that uses them already checks `artReady`.
  - Scripts in `index.html` carry `?v=<hash>` and are cached for a year. Run `python3 scripts/version_scripts.py` after any client script edit; `ScriptVersionsTest` checks this.
  - The map requests every missing ground sheet at once.
  - Locally, the first scene now shows at 5.8 s instead of 8.6 s. Most of what remains is the headless software renderer uploading textures; on Render, a cold start adds about a minute, which the KeepAlive ping prevents once the server is up.
- **Combat:** a swing flashes, knocks back and sparks the foe at once (`LiveFight.impact`); the damage number still comes from the server.

## Life in town: cooking, hands-on gathering, bonds (2026-12-22)
The game leans toward a small fantasy life: what you do between fights matters, and none of it is required. No timers, no energy, no failure.
- **Cooking** (`Cooking.java`, the kitchen screen in every inn):
  - Three dishes per kingdom, cooked from gathered fish and forage, or with ingredients bought for a few coins. The first dish is free.
  - Eat one in town; it starts when you set out and lasts that outing.
  - Effects are small: Hearty heals 12% after a won fight, Keen adds 8% to strikes, Calm widens the dodge window by 60 ms.
- **Hands-on gathering** (`Gathering.cast/reel`, `gatherPlay` in menus.js):
  - Cast, wait for the cue, press. The server times the press: a clean reel adds one material, and a miss gathers as before.
  - The cue uses wall-clock timers.
- **Bonds** (`Bonds.java`): share a dish with three townsfolk per capital. Any dish is one point and their favourite is two; two points make a heart.
  - At 3 hearts: half-price ingredients (inn), 10% off gear (shop), or 6-coin potions (friend).
  - At 5 hearts: a keepsake line and 60 coins, once.
- **Next for this direction:**
  - A home to furnish (needs furniture art: Part 12 section G).
  - Gathering for the Nine Peaks (today only Cindergard has gathering sites; Peaks heroes cook with bought ingredients).
  - More dishes from mining finds.
  - Bond scenes in the walk-in towns (the NPC says their line in person).

## Combat rework, part 1: enemy attacks and dodging (2026-12-22)
- **Rhythm per attack** (`RealTime.gapBefore`, `RealTime.tell`):
  - A quick jab (ATTACK) comes 250 ms sooner, with a 500 ms wind-up and an orange ring.
  - A heavy blow, charge or dive comes 500 ms later, with a 900 ms wind-up, a red ring and "! HEAVY !".
  - Moves that deal no damage keep the plain beat.
  - The view sends `tell`, `heavy`, `staggered` and `hits`.
- **Stagger** (`RealTime.landHit`): three strikes landed between two enemy blows push a regular foe's next blow back 600 ms, once per exchange. Bosses stagger only when their spirit shield breaks.
- **Dodge** (client, `live.js`):
  - Hold a direction to dodge that way. Holding toward a close foe rolls past it.
  - A dodge cancels a dash-in, and the hero turns translucent for its brief untouchable moment.
  - A perfect dodge adds a beat of slow motion.
- **Strikes** (earlier today): they dash in from any distance, chain into a three-hit combo with a heavy finisher, and the finisher has a short hit-stop.
- **Co-op** (`CoopDungeon`) keeps its own clock and is unchanged.
- **Next:**
  - Techniques and the hotbar: fewer, clearer techniques bound to 1–4, with icons for all of them.
  - Enemy variety: a two-hit combo move, and ranged foes.

## Combat rework, part 2: combos, hotbar, sites (2026-12-22)
- **Two-hit combo** (`Enemy.Move.FRENZY`):
  - Plain foes at level 8 and up use it every fourth move.
  - In real time it is two blows 700 ms apart (`RealTime.FOLLOW`). `CombatEngine.enemyFirstSwing` resolves the first without ending the round, then the beat plays only the second (`Enemy.halfFrenzy`).
  - Each blow needs its own dodge: the server clears the first dodge, so one dodge can't cover both.
  - Classic turns and co-op still resolve both blows together.
- **Co-op:**
  - The view sends `tell`, so the wind-up lengths match solo.
  - The beat stays steady. A trial of the varied rhythm let mashing pairs win every contract (CoopRealTimeTest), so it was left out.
- **Hotbar:**
  - Every missing icon loads in one request; this was the source of the empty boxes.
  - Silent Blade now has an icon.
  - A gold flash shows when a technique comes ready.
- **Survey sites:** the kiln uses the painted forge and the weir the painted boathouse, so no site is code-drawn while art is loaded.
- **Ranged foes** (client, `LiveFight.ranged`): archers, scouts, cultists, acolytes, elementals, harpies, wraiths, spirits and ghosts (not bosses) keep about 330 px away and fire a bolt that lands with the blow. Dodging is unchanged, and a strike still dashes in.
- **Chain and finisher** (`RealTime.chain`): swings within 1.1 s chain, and every third is a finisher at 1.6× damage. Swings are 450 ms apart (was 500). The base is .15 (was .2), so a steady chain keeps the old damage rate. The counter multiplier went up to 4, so a counter still hits about as hard as before. The hero is knocked back when hit, further by a big blow.
- **Techniques respond:**
  - A press up to 380 ms early (still swinging, or the cooldown almost done) is remembered and fires the moment it's ready.
  - Close-range techniques (slash, bash, blades, stealth, poison) dash in first.
  - The lock after a technique is 700 ms (was 1000).
  - Not enough energy says so.
- **Cues:**
  - A boss entering its desperate phase gets a banner, a shake and a flash.
  - Below 30% health the screen pulses red.
  - A foe hops back after landing a blow.
- **Co-op client** (`coop-live.js`): early presses are buffered, swings flash the foe at once and chain with a bigger third arc, and dodges follow the held direction. The server is unchanged.
- **Still open:**
  - A cleaner technique set (the four-slot loadout already exists in CharacterBuild).
  - The capital's inner walls are still code-drawn (Part 12).
