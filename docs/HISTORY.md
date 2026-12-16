# Wayfarer: Chronicles of Cindergard

A browser RPG you walk through: 2D pixel world, noble-era manhwa story, solo or together.

Stack: Java 17, Spring Boot, Phaser 3, Supabase (Postgres), Render

## Stats

- commits: 102
- activeDays: 6
- firstCommit: 2026-08-24
- lastCommit: 2026-12-16
- linesOfCode: 4935
- testLines: 967
- regions: 4
- routes: 12
- classes: 4

## Highlights

- **2026-09-14**: Console game becomes a web RPG. Started as a Java console warrior game with shop and combat; became a Spring Boot service with accounts, saves and a combat engine.
- **2026-09-15**: Classes, story, crafting, gathering, guilds. Four classes with abilities and builds, a 12-route campaign across four regions with bosses, crafting, gathering, rivals, NPC quests and private guild halls.
- **2026-09-15**: Two-player co-op dungeons. Shared expeditions, four-room contract dungeons, duo combos and boss jump-dodges.
- **2026-12-15**: 2D Phaser client. In-canvas title, sign-in and character creation, walkable town and overworld, side-on dungeon rooms and a Pokemon-style dialogue box.
- **2026-12-15**: Full in-world menus. Equipment, journal, build, forge, rival bouts, adventurers board and guild hall inside the game canvas.
- **2026-12-15**: Exploration overworld. Scrolling 4x world with fog of war, minimap, 12 lore discoveries, roaming monsters and day and night. Town with six villagers and five secrets.
- **2026-12-15**: Fullscreen, help panel, wide-screen canvas. F for fullscreen, in-game How to Play, and a canvas that matches the window shape.
- **2026-12-15**: Shared map presence. Guild mates appear as walking heroes with name tags in the overworld and town.
- **2026-12-15**: Action box redesign. Dark gold panels, card buttons with number badges, keycap hints, colour grading and hero shadows.
- **2026-12-15**: Sign-in fixes. Shortcut keys no longer steal typing in password fields; clearer account errors.
- **2026-12-15**: One shared world, stay signed in, world map. Everyone online is visible (guildmates highlighted). Stay-signed-in for 30 days. World map (M or minimap) with waypoints and fast travel only to visited places. Denser menus, fullscreen refit, clearer errors.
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

## Up next

- M0 stability: browser smoke test, save snapshots, Render checks
- First fifteen minutes: opening scene, guided first fight
- Hotbar, backpack grid, readable combat
- Combat depth: enemy weaknesses, elites, difficulty modes, balance bot in CI
- Region gates, camps and a full Whispering Woods pass
- Story acts, NPC routines, world events
- Customisation, parties, trading, art and audio pass
- After launch: more realms and sides (docs/GAME_PLAN.md section 11)

## Every commit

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
- `f8160ae` 2026-12-16 First-run story intro and one-time teaching tips
- `28c220a` 2026-12-16 Creature journal, restore fix for weaknesses and difficulty, combat HUD layout, roadmap and history updates
- `297dd7d` 2026-12-16 Enemy weaknesses and resistances (shown in combat), roaming road events with choices (daily cap), tree collision
- `9a149b7` 2026-12-16 Difficulty modes (Story / Standard / Heroic) with server-side scaling and a menu toggle
- `ce2f9b7` 2026-12-16 Walkable expedition roads replace the slideshow trail: visible encounters, waystation, boss gate, in-world objectives; combat action animations
- `3ea942e` 2026-12-16 World bible: identity, history, cast, regions, factions, magic, tone
- `20e6d7b` 2026-12-15 Baseline roadmap (11 milestones), realm expansion moved post-launch
- `6bd26a4` 2026-12-15 Plan: realm and side expansion beyond Cindergard
- `da3f243` 2026-12-15 Game plan, class balance pass (bot-measured), quest tracker with compass, region banners, defeat tips, classic links removed, history export for the website
- `e20d532` 2026-12-15 One shared world (everyone online visible), stay-signed-in, world map (M / minimap) with waypoints and visited-only fast travel, denser choice menus, fullscreen refit, clearer errors
- `f302e09` 2026-12-15 Fix sign-in: shortcut keys no longer steal typing (h, f, ?), clearer account errors, native key handling
- `6ec14a9` 2026-12-15 Redesign action and dialogue boxes (dark gold panels, card buttons, number badges, keycap chips), colour grading, hero shadows, wider fog reveal
- `6f5ddeb` 2026-12-15 Shared map: guild mates appear as walking heroes with name tags in the overworld and town (presence service)
- `f9849f2` 2026-12-15 Wide-screen canvas that matches the window shape, side scenery, smoother sign-in (type immediately, Enter/Tab, paste, caret)
- `4c255db` 2026-12-15 Fullscreen button and F key, in-game How to Play panel (? / H), clearer controls strip
- `e5511c7` 2026-12-15 Town: six talkable villagers with rotating dialogue, five hidden secrets, dusk lighting with glowing lanterns, footstep dust
- `db8bee6` 2026-12-15 Exploration overworld: 4x scrolling world with fog of war, minimap, hidden discoveries with lore, roaming chasing monsters, day/night, footstep dust
- `e5f69fd` 2026-12-15 Guild hall screens in the in-game menu: create/join, treasury, house, projects, guestbook, settings
- `ba14e87` 2026-12-15 In-canvas menu hub: journal and quests, build, forge crafting, gathering trips, rival bouts, adventurers board
- `912f145` 2026-12-15 2D is now the default: in-game title/login, account and hero creation; classic UI at /?classic=1
- `c364570` 2026-12-15 In-canvas Pokemon-style dialogue box and menu: panels mirror into the game, interact with Enter, Esc/Menu button opens the main menu
- `085d91b` 2026-12-15 Boss jump dodges: telegraphed heavy blows and sweeps in the boss room can be jumped; timed jump reported by the client, ledge no longer stops heavy hits
- `73473b2` 2026-12-15 Side-on rooms: red target marker and sweep warning strip; ledges moved clear of the party
- `ec3aca0` 2026-12-15 Make position matter in side-on dungeons: ledge dodges single hits and hazard damage, cannot disarm, weaker attacks; partner must stay on the ground
- `c60102c` 2026-12-15 Side-on Terraria-style dungeon rooms: ground, platforms, walk/jump hero, lunge attacks, rising hazards
- `d40485f` 2026-12-15 Pixel-art gear icons, better ruins and spire, coloured hazard shapes; verified two-player four-room dungeon in 2D
- `fcf40c3` 2026-12-15 Replace flat SVG art with Kenney CC0 pixel art; walkable pixel-art town and overworld
- `995c493` 2026-12-15 Rebuild contract dungeons as four rooms: guard, vault-or-shrine, hazard, boss task
- `49b399d` 2026-12-15 Add polish: synthesised sound and music, particles, screen shake, vignette, wandering villagers, victory/defeat animations, level-up banner
- `3f8f302` 2026-12-15 Add 2D equipment screen: equip, improve, protect, sell, open chests
- `e1cc4b3` 2026-12-15 Add walkable 2D town: inn, forge, apothecary, noticeboard, Captain Elin and gate
- `de716ad` 2026-12-15 Add 2D combat scene and objective handling; full expedition playable in /play
- `83c0d40` 2026-12-15 Add self-ping keepalive (DB query + own /health every 10 min) for free-tier hosting
- `5589452` 2026-12-15 Add 2D expedition trail scene to /play; combat still opens in classic UI
- `637b3ef` 2026-12-15 Link 2D map from classic header; show expedition resume on map
- `52a50e8` 2026-12-15 Add original SVG map art, hero sprite and drifting clouds to /play
- `4f1b104` 2026-12-15 Add Phaser 2D Cindergard map prototype at /play
- `170a053` 2026-09-16 Polish shared chapter and add level-synced dungeon contracts
- `3345db9` 2026-09-16 Render building icons inline and verify campaign playthrough
- `40443c3` 2026-09-16 Add Cedric rival duels and fix quest screen after company acceptance
- `1352f38` 2026-09-15 Add profession tools collections and building icons
- `384f350` 2026-09-15 Add confirmed character deletion and resident requests
- `1847d28` 2026-09-15 Deepen story choices boss counters rewards and campaign progression
- `fc2c02e` 2026-09-15 Add boss phases mission approaches guild projects and Crownward gear
- `b829db1` 2026-09-15 Add lightweight enemy artwork and clearer combat arenas
- `1f9d77f` 2026-09-15 Polish Forge browsing and equipment feedback
- `e4627c7` 2026-09-15 Add regional boss trophies and legendary crafting goals
- `6755017` 2026-09-15 Add character builds specialisations loadouts and co-op combinations
- `4d8c18a` 2026-09-15 Add lightweight class-specific weapon and armour artwork
- `d9701d5` 2026-09-15 Improve enemy tactics combat feedback and guild leadership transfer
- `075362f` 2026-09-15 Add solo objectives material crafting and meaningful death penalties
- `92aee5d` 2026-09-15 Add shared story objectives capital gathering sites and eight-member guilds
- `a510443` 2026-09-15 Make the main quest prominent with readable dialogue and direct progression
- `c0a2602` 2026-09-15 Apply crimson and ember theme throughout the interface
- `e2a5faf` 2026-09-15 Add crimson kingdom presentation dark mode and world service buildings
- `7c22a2b` 2026-09-15 Add twelve story routes through level sixty and illustrated kingdom map
- `cc19339` 2026-09-15 Fix Focus defend expectation after resource recovery rebalance
- `a2c1115` 2026-09-15 Center adventure on Cindergard and story-gated region routes
- `729ee93` 2026-09-15 Apply Cindergard naming and milestone rank titles
- `bc0749f` 2026-09-15 Tune recovery and combat difficulty and improve bulk selling
- `eee5e1b` 2026-09-15 Add four character slots and preserve development plan
- `043993b` 2026-09-15 Add private guild housing, bond rewards and regional loot tiers
- `157b7a2` 2026-09-15 Add partner rescue, protected equipment and development handoff
- `bfae4fc` 2026-09-15 Improve co-op invites, reward summaries and equipment management
- `7101462` 2026-09-14 Add persistent two-player co-op dungeon with atomic rewards
- `15aca4c` 2026-09-14 Add town shops, equipment and chest UI, weapon attributes and isolated developer lab
- `ef4a398` 2026-09-14 Changed
- `10d7a64` 2026-09-14 Remove web save imports and verify leaderboard tamper protection
- `a040b96` 2026-09-14 Rename game branding to Wayfarer
- `ea44377` 2026-09-14 Build browser RPG campaign, autosaves, and player leaderboard
- `b79870f` 2026-09-14 Optimized
- `0a141d0` 2026-09-14 Optimized
- `449f489` 2026-08-24 Add leveling system and rebalance enemies into areas
- `ab99374` 2026-08-24 VIBE CODED added Save Data
- `402c9b8` 2026-08-24 VIBE CODED after learning OOP to not go back Split all into different classes and categorized Added 3 new classes Added 2 new mobs Added Special attacks MORE...
- `2749082` 2026-08-24 ept the main game and game loop in Main.java
- `426c99a` 2026-08-24 Created Attack.java for games attack methods Moved stabAttack, killAttack, normalAttack, and koSlash into Attack.
- `ad3901d` 2026-08-24 Created Character.java for character information
- `0719b9a` 2026-08-24 refactor: organize warrior game and add sword upgrades
- `4198f4f` 2026-08-24 Add shop system and expand combat
- `e853f82` 2026-08-24 Initial commit
