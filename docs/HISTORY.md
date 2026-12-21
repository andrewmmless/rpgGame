# Wayfarer: Chronicles of Cindergard

A browser RPG you walk through: 2D pixel world, noble-era manhwa story, solo or together.

Stack: Java 17, Spring Boot, Phaser 3, Supabase (Postgres), Render

## Stats

- commits: 81
- activeDays: 4
- firstCommit: 2026-12-16
- lastCommit: 2026-12-21
- linesOfCode: 9434
- testLines: 1702
- regions: 4
- routes: 12
- classes: 4

## Highlights

- ****: Console game becomes a web RPG. Started as a Java console warrior game with shop and combat; became a Spring Boot service with accounts, saves and a combat engine.
- ****: Classes, story, crafting, gathering, guilds. Four classes with abilities and builds, a 12-route campaign across four regions with bosses, crafting, gathering, rivals, NPC quests and private guild halls.
- ****: Two-player co-op dungeons. Shared expeditions, four-room contract dungeons, duo combos and boss jump-dodges.
- ****: 2D Phaser client. In-canvas title, sign-in and character creation, walkable town and overworld, side-on dungeon rooms and a Pokemon-style dialogue box.
- ****: Full in-world menus. Equipment, journal, build, forge, rival bouts, adventurers board and guild hall inside the game canvas.
- ****: Exploration overworld. Scrolling 4x world with fog of war, minimap, 12 lore discoveries, roaming monsters and day and night. Town with six villagers and five secrets.
- ****: Fullscreen, help panel, wide-screen canvas. F for fullscreen, in-game How to Play, and a canvas that matches the window shape.
- ****: Shared map presence. Guild mates appear as walking heroes with name tags in the overworld and town.
- ****: Action box redesign. Dark gold panels, card buttons with number badges, keycap hints, colour grading and hero shadows.
- ****: Sign-in fixes. Shortcut keys no longer steal typing in password fields; clearer account errors.
- ****: One shared world, stay signed in, world map. Everyone online is visible (guildmates highlighted). Stay-signed-in for 30 days. World map (M or minimap) with waypoints and fast travel only to visited places. Denser menus, fullscreen refit, clearer errors.
- ****: Chapter I: The Eastern Road is complete. The Whispering Woods is now a finished chapter: three Hearthglen side stories (the lost patrol, wolves at the fold, the glowing feather) with markers on the villagers, companion scenes at each waystation and guardian, a chapter checklist in the journal, and a chapter reward and epilogue that remembers who you helped when you report to Captain Elin.
- **2026-12-15**: Game plan, balance measurement, quest tracker. Full plan in docs/GAME_PLAN.md. Bot harness measured class and route difficulty; tuned class stats (Warrior and Cleric attack up, Mage armour up, Rogue attack down). On-screen quest tracker with a compass waypoint. Classic view removed from the menus.
- **2026-12-15**: Baseline roadmap. docs/ROADMAP.md: eleven milestones with prioritised, sized, checkable items and target numbers for what makes the game fun.
- **2026-12-15**: World bible. docs/WORLD.md: the identity of the Kingdom of Cindergard, its history, cast, regions, factions, magic, tone, visuals, sound, and open questions. Marks what is in the game and what is proposed.
- **2026-12-16**: Walkable expedition roads. Routes are now a scrolling road you walk along: enemies stand on the road, walking into one starts the fight with a charge-in, a campfire waystation, a boss gate, objectives as props, and a return-to-camp sign. Combat actions animate (lunge, block, potion sparkle). Replaces the Continue-button slideshow.
- **2026-12-16**: Difficulty modes. Story, Standard and Heroic. Heroic enemies hit 50% harder and pay 40% more XP and coins; Story enemies hit 30% softer.
- **2026-12-16**: Weaknesses, road events, creature journal. Enemies have damage weaknesses and resistances shown in combat. Six roaming road events with choices appear in the overworld, with a daily cap. A creature journal records every enemy met. Trees block movement. Fixed restored fights losing weaknesses and difficulty scaling.
- **2026-12-16**: First-run intro and one-time tips. New heroes get a three-page story intro. Short one-time tips teach movement, the map, attacking, heavy strikes, weaknesses and low health, then never repeat.
- **2026-12-16**: Elite enemies. Roughly one in seven road fights is now an Elite: tougher, gold-named, and worth more than double the rewards.
- **2026-12-16**: Day and night on the overworld. The overworld now cycles through day, evening, night and dawn on an eight-minute loop, with warm dusk tones and a deep blue night.
- **2026-12-16**: Co-op balance pass. Co-op story routes now ramp their threat from about half strength at route one to full strength by route seven. A new balance test proves careful pairs win all twelve routes and that simply mashing Attack still wins the first two.
- **2026-12-16**: Invite players from the map. Walk up to another adventurer on the shared map, press Enter and pick a dungeon. They get an Accept or Decline prompt and join your party instantly. No more reading codes aloud.
- **2026-12-16**: Partner shown in dungeons, fixes and speed-ups. Dungeon partners are now drawn beside you instead of on top of you. Fixed a stuck state where plain-text conversations had no Close option, overlapping panel titles, and full-screen sizing now follows the real window area. Removed a full-screen post effect and slowed presence polling to reduce lag.
- **2026-12-16**: Cleaner fights and road prompts. Fights now have layered backdrops (sky, silhouettes, scenery, lit floor) per arena. Held keys no longer auto-attack. After a won fight, one press secures the site and a Return to camp option is always offered. Long dock text is shortened to one glanceable line.
- **2026-12-16**: Steadier town prompts and Safari fixes. Town prompts are sticky: doors beat wandering villagers, Tab switches between what is in reach, villagers avoid doorways, and the prompt no longer flickers. Full screen now works through the page itself (including Safari), and gradient overlays are drawn once instead of every frame to cut lag.
- **2026-12-16**: No more enemy warnings, no more ward step. The enemy warning bar is gone: learn each enemy's pattern instead. The separate Disrupt the ward / Escort objective step is removed; felling the guardian now secures the site automatically. Network hiccups retry once with a clearer message.
- **2026-12-16**: Harder, fairer fights and a balance harness. Standard difficulty now ramps up enemy damage from mid levels, bosses enrage at half health, and a new solo balance test has every class play every route (mashing Attack loses, skilled play wins). Q drinks a potion anywhere and a welcome-back line shows your next objective.
- **2026-12-16**: Easier to read, more character. Dialogue text is larger and Cindergard's townsfolk now have distinct voices. Five village markers appear on the overworld; walking into them is coming soon.
- **2026-12-16**: Five walkable villages. Hearthglen, Stonefang Camp, Lanternfall, Ashwatch and Saltreach are now enterable from the world map, each with an inn, a shop, an elder, villagers with their own voices, and hidden secrets.
- **2026-12-16**: Walking around obstacles. Click to walk around obstacles in town, in villages, on the kingdom map and on expeditions. Walk behind treetops, slide along walls and pass through the open gates.
- **2026-12-16**: The streets of Cindergard. Walk the royal capital and five expanded settlements. Visit the Ember Keep, cross the river bridges or explore Saltreach’s piers. Hold Shift to run, press M for directions or ride a coach between districts.
- **2026-12-16**: The king’s roads. Explore a larger kingdom, find roadside landmarks, ride a horse from the Royal Stable, and link town waystones. Follow the grain wagons to Hearthglen and see the market reopen after Old Timberline.
- **2026-12-16**: A home for the Warden antlers. See your partner’s locked move during a shared fight. Visit your guild’s shared house to see placed rugs, furnishings, banners and trophies.
- **2026-12-16**: Co-op combat shortcuts. Use fixed number keys for co-op moves, see partner choices, and finish a stalled round after the timer. Dark Cultists have a bone mask, ragged robes and a ritual lantern.
- **2026-12-16**: Rootbound Warden. Fight a newly drawn Warden and track how many roots your party has severed. After victory, guildmates with the trophy can mount their antlers and visit the shared house.
- **2026-12-16**: Co-op rewards you can use right away. Compare a dungeon drop with your equipped gear and equip it from the victory screen. Reloading returns you to unread party results.
- **2026-12-16**: Cover your partner at Rootbound Gate. Pair Protect with Sever the roots to cut a second root in the same round. The dungeon also shows when mixed-class combos are ready.
- **2026-12-16**: Bridgewatch in the Mist. Choose separate targets in a new two-player dungeon. Defeat the Mistbinder to stop its healing, earn a Waybond weapon that supports your partner, and display the Banner of Bridgewatch in your guild house.
- **2026-12-17**: A wider kingdom and a quieter guild home. Explore a wider kingdom with a toggleable quest tracker. Invite friends directly from the guild menu, grow flowers together, and earn weekly supplies by clearing different contracts.
- **2026-12-20**: Every route plays differently. Each of the twelve story routes now has its own mechanic: a wagon convoy, signal fires, blighted ground, failing lamps, a collapsing shaft, war drums, a colonnade to hold, rising water, ritual braziers, thin air, a siege in waves and the company fighting at your side.
- **2026-12-20**: Four bosses, four fights. The Alpha Wolf calls its pack, the Orc Chieftain throws away its shield and goes berserk, the Lich Acolyte hides behind a bone shield, and Ashwing takes to the air where plain attacks cannot reach.
- **2026-12-20**: An ending worth the climb. Reporting the last chapter walks you into the court of Cindergard past everyone you helped, names you Dragonbane, then rolls the credits. Replay it from the journal.
- **2026-12-20**: The towns remember. Finished side stories, cleared regions and your choice about Cedric's sealed order change what people say in Cindergard and the villages. Rescued watchmen, miners and spirits now walk the streets, and Cedric waits in the market square.
- **2026-12-20**: Bounties and rematches. After Ashwing, the capital Noticeboard posts eight named bounties and rematches with the four region bosses, scaled to your level, with gear and trophies for the first win and five hunts a day.
- **2026-12-20**: Promotions with real powers. Each promotion now grants a lasting power: more health, stronger potions, better Defend recovery and, as Dragonbane, more attack. The quest tracker also points you to the forge when your gear falls behind or a better item sits in your pack.
- **2026-12-20**: A real first fifteen minutes. New heroes meet Captain Elin at the King's Gate at dusk, then fight a stray wolf while Elin explains each step: attack, read the wind-up, defend, use an ability. Losing costs nothing.
- **2026-12-20**: Cleaner, easier-to-read screens. Route instructions sit on a dark card so they read over any background, story banners end on a full sentence, the corner buttons move above an open menu, and the fight health bars no longer touch the bottom panel.
- **2026-12-20**: Kingdom story moved into a data file. Cindergard's routes, chapters, side stories, scenes and bounties now load from one data file, so the next kingdom can be written as data instead of code.
- **2026-12-20**: Ready for more than one kingdom. Kingdoms are listed in a data file and chained together: routes, regions, loot names and boss trophies come from each kingdom's file, and Saltreach's harbourmaster will offer ships once a second kingdom exists. A trial kingdom played through eight routes at levels 61 to 100 before being removed.
- **2026-12-21**: The Nine Peaks: a second homeland. New heroes now choose a homeland. The Nine Peaks starts at Cloud Gate, a mountain village, with three routes up to the Black Wind Bandit King. Levels stop at realm walls every ten stages; you gather Insight from fights and meditation, then defeat your own Heart Demon, without potions, to break through. Sects and martial manuals add techniques that improve with use.
- **2026-12-21**: Real-time fights in the Nine Peaks (prototype). Nine Peaks fights now happen on the road itself, in real time. The enemy strikes on a clock while a red ring closes on you. Dodge as it closes, and a last-moment dodge opens a counter. Swing between strikes and fire techniques from the hotbar with 1 to 9. The server keeps the clock, so timing is fair. Tested: dodging wins the Heart Demon 12 times out of 12, button-mashing 3.
- **2026-12-21**: Walk into villages. Villages work like the capital: walk onto one on the map, or click it, to go in, and walk out through its gate to leave. A short fade replaces the Enter-then-Confirm step.
- **2026-12-21**: Painted art in both homelands. Fights, road fights, the opening, towns, the title screen and the class picker now use painted backdrops, heroes, enemies, bosses, buildings and townsfolk. Your hero switches to a walking pose as it moves, villages show on the world map, and fight buttons carry skill icons.
- **2026-12-21**: Animated heroes, foes and effects. Heroes and many enemies now animate when they walk, wind up, strike, dodge and get hit. Road fights show painted warning rings, damage numbers and dodge effects, and elites glow. Roads and towns have painted ground, dialogue shows portraits, and four new creatures roam Cloudfoot Valley.

## Up next

- M0 stability: browser smoke test, save snapshots, Render checks
- Hotbar, backpack grid, readable combat
- Combat depth: enemy weaknesses, elites, difficulty modes, balance bot in CI
- Region gates, camps and a full Whispering Woods pass
- Story acts, NPC routines, world events
- Customisation, parties, trading, art and audio pass
- After launch: more realms and sides (docs/GAME_PLAN.md section 11)

## Every commit

- `fe63a0a` 2026-12-21 Wire in Part 2 art: animations, tiles, portraits, effects, UI and new foes
- `e4a80cc` 2026-12-20 Add Part 2 artwork
- `430672b` 2026-12-21 History: link the painted-art entry
- `2f7836b` 2026-12-21 Title key art, class picker portraits, map settlement art and dock icons
- `f55f547` 2026-12-21 Painted buildings, gates and townsfolk in every town
- `6b4951c` 2026-12-21 Wire in the painted art: fights, roads, openings, heroes and enemies
- `2a5a81f` 2026-12-20 Add Wayfarer artwork and integration handoff
- `46e173d` 2026-12-21 Art Part 2: only add art files, pull before pushing, never force-push
- `7fa8763` 2026-12-21 Art handoff Part 2: animation, tiles, portraits, sects, UI and combat effects
- `aa24aa5` 2026-12-21 History: real-time combat and walk-in villages
- `1e76aa0` 2026-12-21 Walk into villages and out through their gates
- `4a0635b` 2026-12-21 Real-time combat prototype for the Nine Peaks
- `c5ca657` 2026-12-21 Art handoff: one ready-to-paste ChatGPT file per pack
- `195810f` 2026-12-21 Nine Peaks slice: homeland picker, Cloud Gate hub, realm UI, cave floor, art handoff
- `107a2e2` 2026-12-20 Nine Peaks server: homelands, Cloudfoot Valley, realms and the Heart Demon
- `90b2a5c` 2026-12-20 Add the world plan: holy Cindergard, a cultivation kingdom, starting anywhere
- `579938e` 2026-12-20 Make the game hold more than one kingdom
- `0ad7411` 2026-12-20 Split the 2D client into scene files and a Cindergard content file
- `28f2489` 2026-12-20 Move Cindergard story content into resources/kingdoms/cindergard.json
- `3eab661` 2026-12-20 Polish interface: readable route HUD card, whole-sentence banners, corner buttons above menus, fight bars clear of dock
- `5198cc2` 2026-12-20 Add the opening scene at the King's Gate and a guided first fight
- `1eec876` 2026-12-20 Give promotions real powers and nudge gear upgrades
- `dffc6e7` 2026-12-20 Add post-game bounties and boss rematches
- `cf8e073` 2026-12-20 Show the player's choices in the towns
- `56c72aa` 2026-12-20 Give each region boss its own fight and add the court ending
- `5e77b4d` 2026-12-20 Give every story route its own mechanic
- `c1daaf2` 2026-12-20 Difficulty pass: longer fights, fairer bosses, pacing test
- `90293cc` 2026-12-20 Polish chapter UI: keep Elin's report beside the sealed-order choice
- `e307894` 2026-12-20 Add Chapters III and IV and close the Cindergard campaign
- `29ceb1e` 2026-12-20 Add Chapter II: Under the Mountain
- `2438360` 2026-12-20 Finish Chapter I: Woods side stories, chapter checklist and epilogue
- `3257af7` 2026-12-17 Build distinct kingdom terrain and settlement exteriors
- `2b87089` 2026-12-17 Add explorable countryside landmarks
- `ac4e0f4` 2026-12-17 Expand Wayfarer overworld and simplify game menus
- `d937dfd` 2026-12-17 Show quest directions in towns and fix empty hero slots
- `6582df9` 2026-12-16 Release Bridgewatch co-op contract and split targeting
- `0b4308c` 2026-12-16 Complete Rootbound co-op rewards and victory recovery
- `19672f4` 2026-12-16 Build a walk-through royal gate and polish co-op and guild access
- `4f1cca3` 2026-12-16 Make co-op parties accessible from the main menu
- `553fb83` 2026-12-16 Guide the opening expedition through Hearthglen
- `907365f` 2026-12-16 Expand kingdom roads, travel and pixel art
- `7e6f7df` 2026-12-16 Expand walkable towns and fix gate entrances
- `2bab49b` 2026-12-16 Collision for buildings, trees, boulders and gate towers in town and villages with sliding movement
- `b8e1526` 2026-12-16 Add art asset list with prompts; handoff notes on art and consistent collision
- `27c5c97` 2026-12-16 New gatehouse (towers, banners, open arch) for Cindergard and villages; cave mouth on the overworld replaces the grey slab
- `0ea8b73` 2026-12-16 Capital blueprint doc and handoff pointer
- `2bc2063` 2026-12-16 Resting auto-closes the panel with a result message instead of a lone Close button
- `29a50ef` 2026-12-16 Handoff: continuous seamless world direction
- `beca917` 2026-12-16 Handoff: dynamic equipping menu plan
- `e6214ec` 2026-12-16 Handoff: better item system plan
- `2e8a900` 2026-12-16 Kingdom map: real-world feel principles
- `56308ed` 2026-12-16 Add kingdom map design doc and handoff pointer
- `60b0e9e` 2026-12-16 Handoff: towns full of buildings and homes
- `cd5576c` 2026-12-16 Handoff: standard services everywhere, specialty towns
- `1d6864a` 2026-12-16 Handoff: bigger towns, much larger world, transportation
- `a3ec239` 2026-12-16 Restore multi-character slots in the 2D client, move top bar script out of inline (CSP), centre player name, update handoff
- `f196737` 2026-12-16 Map prompts keep their target while still in the wider leave range (no edge flicker)
- `9cf99c4` 2026-12-16 Update handoff with end-of-session status
- `f7325c0` 2026-12-16 Fix POST retry double-submit risk and fit long dock text
- `af19202` 2026-12-16 Add bugs and improvements list, history entry
- `ac7184f` 2026-12-16 Enable walkable villages, reposition markers, expose game handle for debugging
- `7e017bb` 2026-12-16 Add handoff document for continuing development
- `f85398e` 2026-12-16 Larger dock text and more characterful townsfolk lines
- `6ddfddd` 2026-12-16 Village nodes on the overworld and a data-driven village scene (entry disabled until tested), pack back button
- `a636c72` 2026-12-16 Mage and Rogue vitals, keep guardian levels, update rally test
- `11d4508` 2026-12-16 Tune Mage and Rogue vitals, guardian level scales with the player
- `9981e01` 2026-12-16 Solo balance harness, harder standard difficulty ramp, boss enrage at half health
- `3350205` 2026-12-16 Welcome-back recap with next objective on load
- `737ba37` 2026-12-16 Q quick-drink potion outside fights, with test
- `51f36fc` 2026-12-16 Remove enemy telegraph bar and the ward objective step, retry network blips
- `1d2529b` 2026-12-16 New top bar: brand, signed-in chip and Settings menu (sound, full screen, help, sign out); sticky overworld targets
- `9eef923` 2026-12-16 Sticky town interaction targets with Tab switching, villagers avoid doors, Safari fullscreen, cached gradients to cut lag, pack back button returns to origin
- `1438a2d` 2026-12-16 Combat button descriptions, clearer cave backdrop
- `e7324d9` 2026-12-16 Fix stuck menu after route end (stale panel), add Return to camp at waystation, clear cleared gate, tidy menu labels
- `edc5748` 2026-12-16 Layered fight backdrops, one-press site objective with Return to camp, shorter dock text
- `dc44792` 2026-12-16 Ignore held-key repeats so fights no longer auto-swing
- `656fffe` 2026-12-16 Fix stuck text-only dialogues, overlapping panel titles, fullscreen sizing; show co-op partner; reduce lag
- `872d721` 2026-12-16 Invite nearby players to a dungeon party from the shared map
- `477828b` 2026-12-16 Co-op balance: early-route threat curve and regression tests for careful and mashing pairs
- `7a8e372` 2026-12-16 Day and night cycle on the overworld
- `1a757e0` 2026-12-16 Elite enemies (tougher, better rewards, saved across reloads), intro Enter fix
