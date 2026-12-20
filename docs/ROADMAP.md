# Wayfarer roadmap: a strong baseline

This is the working plan for making Cindergard (realm one) a complete, great game on its own. Realm expansion is last, after launch. `GAME_PLAN.md` holds the vision; this file holds the work.

How to read it:
- **P0** must have for a good game. **P1** should have. **P2** nice to have.
- **S / M / L** is rough size: under a day, a few days, a week or more.
- **Done when** says how we know it is finished.
- Items are checkboxes. Tick them as they ship and add a line to `docs/history-highlights.json`, then run `python3 scripts/update_history.py`.

## What "great" means here (the fun checklist)

A session of 20 minutes should include most of these. If a milestone does not move one of them, question it.

1. **A clear next goal** at all times (tracker, compass, a person asking for help).
2. **A decision with a trade-off** at least every few minutes: fight, flee, spend, save, help one person over another.
3. **A surprise**: a secret, a rare encounter, a world event, a line of dialogue that reacts to you.
4. **A reward you can feel**: new ability, new look, new place, a story beat, a stronger weapon.
5. **Never a dead end or a grind wall.** If you are stuck, the game points to a way forward.
6. **Other people**: seeing, helping, trading and fighting beside them.
7. **Responsive and readable**: you always know what is happening, what is dangerous and what you can do.

Target numbers (measure them, do not guess):
- First fight within 90 seconds of creating a character; first level up within 4 minutes.
- Normal fight lasts 4 to 8 turns. Boss fight 10 to 16 turns.
- A route takes 10 to 15 minutes. Level 1 to 10 in about 40 minutes of play.
- Death rate on level-appropriate routes for an attentive player: under 1 in 10 fights; for an Attack-only player: 1 in 3 from route two onward.
- Page loads and is playable in under 5 seconds on a normal laptop; 60 fps in towns, 30 fps minimum on a weak phone.

---

## M0. Foundations and stability

Goal: nothing breaks, nothing is lost, and we can change things safely.

- [ ] **P0 S** Console and network error sweep: load every scene (title, create, map, town, trail, combat, pack, dungeon, all menu screens) with a script and fail on any console error. Done when a single command reports zero errors.
- [ ] **P0 M** Browser smoke test (Playwright or similar) that signs in a test account, walks, opens the map, starts and finishes a fight, opens inventory, signs out. Runs before every push.
- [ ] **P0 S** Fix the "Request failed" path on hunting: reproduce on Render, read server logs, fix the cause; keep the clearer error messages.
- [ ] **P0 M** Save safety: version every save, keep the last N snapshots per character, add a one-click restore for support. Done when a bad deploy cannot lose a character.
- [ ] **P0 S** Verify which branch Render deploys, document the deploy steps, and set `REMEMBER_ME_KEY` and other required settings.
- [ ] **P0 S** Verify the keep-alive ping works on Render (no sleep) and document how to check it.
- [x] **P0 M** Rebuild lost work: co-op balance pass (shipped: forgiving early-route threat curve, regression test where careful pairs win every route and mashing Attack wins routes one and two); still to do: the auto-attack option.
- [ ] **P1 M** Server input validation and abuse limits on every API (rate limits, payload size, name filters). Done when fuzzing finds no 500s.
- [ ] **P1 S** Structured logging with a request id; log combat and save errors with enough context to reproduce.
- [ ] **P1 M** Client code split: break `map.js` (about 1,400 long lines) into modules (ui, scenes, screens, net, presence). Done when no file is over about 500 lines and behaviour is unchanged.
- [ ] **P1 S** Run the full Java test suite and the browser smoke test in CI on every push.
- [ ] **P1 M** Performance budget: profile the overworld (fog texture, 4x scrolling world), cap particles, reuse textures; document fps on a low-end laptop.
- [ ] **P2 S** Lint and format the client; add a `make check` command.

## M1. The first fifteen minutes

Goal: a new player understands the game, feels clever, and wants to continue.

- [ ] **P0 M** Opening sequence: a short in-world scene (arriving at the gate, Captain Elin, the missing wagons) instead of text menus.
- [ ] **P0 M** Guided first fight that teaches Defend, abilities and potions one at a time, with the enemy warning highlighted. Skippable.
- [ ] **P0 S** Character creation: name, class with a short playable preview, appearance basics (see M8), one starting choice with a real trade-off.
- [x] **P0 S** First-run hints that appear once (shipped: story intro card for new heroes plus one-time tips for move, map, first fight, heavy strikes, weaknesses, low health) (move, interact, map, menu) and never again; replace the long help panel as the primary teaching.
- [ ] **P0 S** First quest chain with obvious markers: Elin, the woodcutter camp, first fight, first chest, first level up, first shop.
- [ ] **P1 S** Safe first minutes: no death possible in the first two fights; gentle failure afterwards with a clear hint.
- [ ] **P1 M** Returning-player recap: "Last time you..." and the next objective on login.
- [ ] **P2 S** Optional skip for veterans (new character on an existing account).

## M2. Moment-to-moment feel

Goal: walking, fighting and picking things up feel good.

- [ ] **P0 M** Movement (trees now block the overworld; still to do: water, buildings, road routes, acceleration): smooth acceleration, collision with trees, water and buildings (currently open ground), camera follow with a slight lead, click-to-walk with pathing around obstacles.
- [ ] **P0 M** Hotbar (keys 1 to 4): potion, two abilities, a tool or consumable; usable in the overworld and in fights. No menu needed.
- [ ] **P0 L** Backpack grid overlay with drag and drop, hover compare, rarity colours, quick sell and quick equip, sort and filter, stack counts, and a clear capacity.
- [ ] **P0 M** Combat feel (started: hero lunges, block flash, potion sparkle): hit flashes, damage numbers, screen shake on heavy hits, status icons, enemy telegraph animations, ability effects, victory and defeat moments.
- [ ] **P0 S** Combat readability: the enemy warning always shown large with an icon (Heavy: defend; Guard: wait; Charge: heal or attack). Done when a new player can state what to do from the screen alone.
- [ ] **P1 M** Animation: replace static frames with simple walk and attack cycles (use the new art when it arrives, see M10).
- [ ] **P1 S** Audio feedback for every action (step, pickup, UI, hit, block, level up) and ambient loops per area.
- [ ] **P1 S** Controls: full keyboard, mouse and touch; rebindable keys; controller optional.
- [ ] **P1 S** Quick-use potion key (Q) and a context key (Enter, E, click) that always does the obvious thing.
- [ ] **P2 S** Screenshot and photo mode button.

## M3. Combat depth and balance

Goal: no single best button; the correct play changes each fight; hard but fair.

- [x] **P0 M** Enemy families with a weakness and a counter (shipped: fire, ice, holy, arcane weaknesses and poison, physical, ice, fire resistances per enemy, shown in combat and the creature journal; still to do: weapon-based armour piercing, evasive and swarm families): armoured (use armour piercing, heavy hits), evasive (stun, area), swarming (area, guard), casters (interrupt), healers (burst), summoners (kill the source), tanks (guard-break).
- [ ] **P0 M** Resource tension: abilities cost resource, Defend and specific actions restore it, potions are limited and cost coins; tune so a route needs planning.
- [x] **P0 M** Elites (shipped: 14% of non-boss road fights, 1.6x health, 2.2x rewards, gold name) and ambushes: a surprise second enemy, mid-fight behaviour change at half health, a timed objective. At least one per route.
- [ ] **P0 M** Group fights (two enemies) with target choice.
- [ ] **P0 L** Class identity pass, each with a clear role and a skill ceiling:
  - Warrior: guard and counter, protects partners, wins by timing.
  - Mage: burst and control, fragile, wins by planning cooldowns.
  - Cleric: sustain and support, slower, strongest in co-op, strong solo with attrition.
  - Rogue: damage over time and evasion, wins by chaining effects.
- [x] **P0 M** Difficulty options: Story (70% damage), Standard, Heroic (150% damage, 40% more XP and coins). Per character, changed from the menu in the capital. Titles for Heroic clears still to do.
- [ ] **P0 M** Balance harness in CI: a bot plays every class on every route (attack-only, average, expert) and fails the build if win rates, turn counts or potion use leave the target bands. Keep `scripts` copy of the current bot.
- [ ] **P1 M** Boss mechanics per region: phases, adds, arena hazards, enrage timers; every boss teaches one new idea.
- [ ] **P1 M** Status effects readable and counterable (poison, stun, burn, bleed, weaken, ward).
- [ ] **P1 S** Flee has a real chance and a cost; some fights cannot be fled.
- [ ] **P1 M** Co-op scaling: enemy health and damage scale for two players; combo moves that only work together; revive and rescue.
- [ ] **P2 M** Weapon-specific moves (stances) and a stagger meter.

## M4. World and places

Goal: every area looks, sounds and plays differently, and entering one is an event.

- [x] **P0 M** Expedition roads: each route is a walkable scrolling road with visible encounters (walk into one to fight), a campfire waystation, a boss gate, objectives as props on the road, and a return-to-camp sign. Replaces the Continue slideshow.
- [ ] **P0 M** Region gates: a real gate structure per region; walking in triggers an arrival moment (banner, music change, camera pan), and shows level range and danger.
- [ ] **P0 M** Camps: one safe camp per region with rest, a small shop, a quest board, a fast-travel point that unlocks when you reach it; shared by players.
- [ ] **P0 L** Whispering Woods full pass: woodcutters' camp, wolf dens, glades, hunters' trail, the lost patrol, fog and fireflies, 3 secrets, 1 elite zone, boss lair entrance.
- [ ] **P0 L** Stonefang Caves: miners' camp, ore veins as gathering spots, torch lighting, collapsing tunnel set-piece, underground lake, 3 secrets, the Orc Chieftain's hall.
- [ ] **P0 L** Forgotten Ruins: flooded halls, ghost residents, memory puzzles, the Lantern Crypt, 3 secrets, the Lich's chapel.
- [ ] **P0 L** Dragon's Spire: refugee camp, siege events, broken stair climb, storm weather, 3 secrets, Ashwing's summit.
- [ ] **P1 L** Hearthglen village: rebuildable buildings that return based on your quests (smithy, chapel, orchard), farm and mill, villagers with arcs.
- [ ] **P1 L** Saltreach port (mid-game): harbour market with rotating stock, fishing contests, a smuggler questline, ships.
- [ ] **P1 M** Dungeons: entrances placed in the world, each a different mechanic (keys, switches, timed doors, escort), with a unique boss and a first-clear reward.
- [ ] **P1 M** Weather and time (shipped: shared rain, fog and storms that change every four minutes for everyone, birds; still to do: weather affecting spawns, shops and secrets): rain, fog, storms, day and night affecting spawns, shops and secrets.
- [ ] **P1 S** Landmarks visible from far away so the world can be navigated by sight.
- [ ] **P2 M** A rotating event town, the Crossroads Fair (mini-games, cosmetics).
- [ ] **P2 M** Interior spaces (inn, forge, chapel, guild hall) as walkable rooms.

## M5. A living world

Goal: the world acts when you are not looking at it.

- [ ] **P0 M** NPC routines: villagers walk between work, meals, home and sleep by time of day; lines change with time and your story progress.
- [x] **P0 M** Roaming encounters with choices (six shipped: merchant, wounded knight, lost pup, shrine, fork, trap; daily cap; more to add), not only fights: stranded merchant, wounded knight, trapped animal, fork in the road. Each choice has a visible consequence.
- [ ] **P0 M** World events every ~20 minutes (raid on a village, caravan escort, meteor crater, festival) announced to everyone online, with a shared reward.
- [ ] **P1 M** Discoveries expanded to about 40 across all regions, with lore that connects to the main story; discovery log and map markers.
- [ ] **P1 M** Collections (creature journal shipped; fish and herb log, recipe book, lore set still to do): creature journal, fish and herb log, recipe book, lore set; sets give titles and cosmetics.
- [ ] **P1 M** Jobs and side activities (daily bounty board shipped: three contracts a day in `Bounties.java`; weekly targets still to do): fishing, mining, foraging with mini-games; cooking; a pit-fighting arena; bounty board with daily and weekly targets; delivery runs; an inn card game.
- [ ] **P1 M** Companions: Elin, Cedric and Tessa join certain routes and talk; a follower pet with small perks.
- [ ] **P1 S** Rumours: a town gossip system that mentions what other players recently achieved.
- [ ] **P2 M** Seasonal changes and holidays.
- [ ] **P2 M** Ambient life: birds, deer, fish, smoke from chimneys, boats.

## M6. Story

Goal: a clear main thread with characters people care about, and choices that matter.

- [x] **P0 M** Story bible: premise, cast, factions, five acts, what each region reveals, what is hidden until the end. First draft in `docs/WORLD.md`; review the proposed parts and answer its open questions.
- [ ] **P0 L** Five acts as in-world scenes at the region gates and bosses (short, skippable, replayable from the journal).
- [ ] **P0 M** The sealed-order choice (reveal or protect the witness) with consequences you can see in towns, shops and the finale.
- [ ] **P0 M** Three side stories per region with their own small casts and rewards, each ending with a world change.
- [ ] **P1 M** Rival arc (Cedric) with four bouts tied to the story and a dialogue that reflects your choices.
- [ ] **P1 M** Companion arcs and loyalty events.
- [ ] **P1 M** Multiple endings and an epilogue that names the towns and people you helped.
- [ ] **P1 S** Story archive in the journal: read any scene again.
- [ ] **P2 M** New Game Plus with changed dialogue and an extra ending.

## M7. Progression and economy

Goal: always something worth working toward, never a grind.

- [ ] **P0 M** XP and gold sources balanced so each route gives about one level band; side activities give comparable XP so variety is the best way to level.
- [ ] **P0 M** Gold sinks that matter without being traps: gear upgrades, potions, house and guild projects, cosmetics, fast travel fees optional.
- [ ] **P0 M** Gear tiers and traits that change tactics (siphon, piercing, ward, conduit), sets with bonuses, upgrade paths, no strictly-better hand-me-downs.
- [ ] **P0 S** Loot that is interesting: fewer, better drops; guaranteed first-clear rewards; pity timers for chests.
- [ ] **P1 M** Crafting redesign: recipes discovered in the world, materials from activities, a crafting station you use in place, filters and quick craft.
- [ ] **P1 M** Skills and talent tree: a choice per region so two players of one class play differently; respec in camps for a small fee.
- [x] **P1 S** Titles and ranks from achievements, visible on name tags (shipped: 20 feats in `Feats.java`, wearable titles shown on the HUD and on other players' name tags with level).
- [x] **P1 M** Achievements list with rewards (shipped: Feats & titles screen; one-time coin rewards plus titles, no stat power).
- [ ] **P2 M** Endgame: heroic routes, tower floors, weekly challenges, leaderboards.

## M8. Customisation

Goal: players look and play differently and show it off.

- [ ] **P0 M** Appearance: hair, skin, eye and outfit colours at creation and from a mirror in town.
- [ ] **P1 L** Cosmetic slots (head, cape, outfit, weapon skin) unlocked from quests, crafting and events, visible to other players.
- [ ] **P1 M** Dyes and transmog so gear stats and looks are separate.
- [ ] **P1 M** Pets and companions with names and small perks.
- [ ] **P1 L** Housing: guild hall rooms and a personal house with furniture from crafting and events.
- [ ] **P1 S** Emotes (wave, bow, cheer, sit, point) and chat bubbles.
- [ ] **P2 S** Banners, emblems, profile cards, name colours.

## M9. Multiplayer

Goal: playing with others is the best way to play, and solo is fully complete.

- [x] **P0** One shared world with everyone online visible.
- [ ] **P0 M** Presence polish: smooth interpolation, name tags with title and level, mute and block, a toggle to hide others.
- [ ] **P0 M** Parties: invite by walking up and pressing a key; party shares objectives and sees each other on the compass.
- [ ] **P0 M** Co-op start (invite from the map shipped: walk up to a nearby player, Enter, choose a dungeon, they get an Accept prompt) from region gates and dungeon entrances, with solo and co-op both balanced and both rewarding.
- [ ] **P0 M** Safety: report, block, profanity filter on names and chat, rate limits, and an admin view of reports.
- [ ] **P1 M** Quick chat and an optional text chat with filters; guild chat.
- [ ] **P1 M** Shared world events with participation rewards.
- [ ] **P1 M** Trading with a confirmation screen and anti-scam rules.
- [ ] **P1 M** Guild: roles, leadership transfer, guild quests, a visible guild house, guild events.
- [ ] **P1 S** Leaderboards in the town square (level, clears, discoveries, fastest bosses).
- [ ] **P2 L** Optional arena PvP with fair rules and no power loss.
- [ ] **P2 M** Friends list and presence, join-on-friend.

## M10. Art, audio and polish

Goal: it looks and sounds like a real game.

- [ ] **P0 L** Replace placeholder art with a consistent set (heroes, monsters, tiles, buildings, UI). Use the ChatGPT-generated sheets from the prompts already shared; slice and wire them in. Keep a style guide in `docs/ART.md`.
- [ ] **P0 M** Music per region and per mood (shipped: composed procedural themes for map, town, road, combat and bosses with a separate music switch; still to do: per-region variations) (town, danger, boss, victory); sound design pass.
- [ ] **P0 M** UI polish: consistent dark-gold theme, no text overflow, clear focus states, scrolling avoided where possible.
- [ ] **P1 M** Mobile and touch: on-screen joystick and buttons, layouts for portrait and landscape, safe areas.
- [ ] **P1 M** Accessibility: colour-blind safe palettes, text size option, reduced motion, subtitles for sounds, full keyboard navigation.
- [ ] **P1 S** Loading screens with tips and lore; fast first paint.
- [ ] **P1 S** Settings screen (sound, music, controls, difficulty, accessibility, hide others).
- [ ] **P2 M** Localisation structure (strings in one place).

### Art and interiors queue

- Give the Dark Cultist a ragged hood, mask, and ritual focus. Give each enemy family its own silhouette and palette, including separate art for player classes and humanoid enemies.
- Give each guild building a walkable room with a distinct layout. Use the shared decoration slots already stored by the guild to place rugs, wall hangings, trophies, and furniture in the room.

## M11. Operations and release

Goal: we can ship safely and learn from players.

- [ ] **P0 S** Deploy checklist and rollback steps in `docs/OPS.md`.
- [ ] **P0 M** Backups for the database, restore tested.
- [ ] **P0 S** Privacy-respecting basic metrics (session length, funnel from sign-up to first level, where players quit), with no personal data in logs.
- [ ] **P1 S** In-game feedback button and bug report with the last errors attached.
- [ ] **P1 S** Patch notes shown on login from a file; version number in the corner.
- [ ] **P1 S** History export for the website kept up to date (`docs/HISTORY.json`, `scripts/update_history.py`).
- [ ] **P1 M** Load test with dozens of simulated players for presence and saves.
- [ ] **P2 S** Status page or health endpoint with a simple dashboard.

---

## Suggested order of work

1. **M0** (stability and tests) alongside the cheap wins from **M1** (first fifteen minutes) and **M2** (hotbar, backpack, readable combat).
2. **M3** (combat depth, balance harness) and **M4** gates, camps and Whispering Woods full pass. This is the first release that feels like a real game.
3. **M6** story acts one and two with the story bible, **M5** NPC routines and roaming choices, **M7** economy and gear traits.
4. Remaining regions in order (Caves, Ruins, Spire) each with its dungeon, story act and side stories.
5. **M8** customisation, **M9** parties, trading and shared events, **M10** art and audio pass in parallel with each region.
6. **M11** release hardening and launch.

## After launch: more realms

Cindergard is realm one. After the baseline ships we add further realms and sides (see `GAME_PLAN.md`, section 11). To keep that cheap, during the baseline we only do two things: keep regions, routes, enemies, NPCs and story in data files rather than hard-coded names, and keep `realm` and `side` as fields we can add to saves and presence later. Everything else about expansion waits.
