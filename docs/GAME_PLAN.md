# Wayfarer: plan to make it a living world

The detailed, checkable work list is in `ROADMAP.md`. This file is the vision.

Goal: less "beat mob, next mob". Every five minutes of play should give the player a place to go, someone to meet, a choice to make, or a thing to discover. Play happens in the world, not in menus.

## 1. Design pillars

1. **Walk the world.** Towns, roads, camps, gates and dungeons are places you walk into. Menus are only for deep things (build, crafting detail).
2. **Every area has a personality.** Its own look, music, weather, creatures, people, secrets and a problem the player helps solve.
3. **The story pulls you forward.** One clear main thread (the sealed order, the missing patrol, the dragon pact) told through people you come to care about, with side stories that change the world.
4. **Never grindy.** Progress comes from variety: a quest, a discovery, a new ability, a new place every session. Mob fights are one of many activities.
5. **Fair and fun fights.** Enough threat that choices matter, with comebacks: a hard fight is winnable by playing well, never by repeating one button.
6. **Together by default.** One shared world, a guild home, co-op events and things only two or more can do.

## 2. The world: towns and regions

| Place | Role | Look and feel | What makes it alive |
|---|---|---|---|
| **Cindergard** (capital) | Hub. Inn, forge, market, guild hall, notice board, arena | Warm stone, lamps, bell tower | Day/night crowds, festivals, rotating market stalls, a bounty board that refreshes daily |
| **Hearthglen** (frontier village) | First outpost, farm and fishing hamlet | Fields, mills, wagons | Rebuilding quests: your choices decide which buildings return (smithy, chapel, orchard) |
| **Whispering Woods** | Learn the game. Gentle then eerie | Autumn forest, fireflies, mist | Wolf dens, hidden glades, a lost patrol story, the woodcutters' camp as a mini-town |
| **Stonefang Caves** | Mid-game mining region | Torches, ore veins, underground lake | Miner's camp (shop, rest), a collapsing-tunnel puzzle, rival clan scene |
| **Forgotten Ruins** | Mystery region | Drowned halls, cold light, bells | Ghost townsfolk with memories you restore, a flooding puzzle, the Lantern Crypt |
| **Dragon's Spire** | Endgame | Ash, storm, broken stair | Refugee camp at the base, siege events, the Ashwing finale |
| **Port town of Saltreach** (new) | Trade and fishing hub, unlocked mid-game | Harbour, ships, market | Merchant ships bring rare stock on a timer, fishing contests, smuggler questline |
| **The Crossroads Fair** (new) | Rotating weekly event town | Tents, games, music | Mini-games, cosmetics, shared leaderboards |

Each region gets: an **entrance gate** (a real structure you walk through with a short arrival moment and region banner), a **camp** (safe place to rest, shop, save a fast-travel point), a **landmark** (a visible tower, bridge or ruin that guides exploration), and at least three **secrets**.

## 3. Things that give the world life

- **Living NPCs.** Villagers walk routines (work, eat, sleep, gossip). Lines change with time of day, your story progress and rumours from other players' feats. Named recurring people with small arcs (Tilda's lost brother, Mira's recipe, Pell's debt).
- **Weather and time.** Rain, fog, storms, night. Some creatures, merchants and secrets only appear at certain times or weather.
- **World events.** Every ~20 minutes a shared event appears on the map for everyone online: a wolf pack raid on Hearthglen, a merchant caravan to escort, a meteor crater to loot. Everyone online sees a banner and can join.
- **Roaming encounters with choices.** Not only fights: a stranded merchant, a wounded knight, a trapped fox, a fork in the road. Fight, talk, help, avoid, each with consequences.
- **Discoveries.** Lore stones, hidden grottos, treasure maps, old graves, ruined shrines giving permanent small boons. The world map shows what you have found.
- **Collections.** Creature journal, recipe book, fish and herb log, outfit pieces. Completing sets gives titles and cosmetics.
- **Jobs and side activities.** Fishing, mining, foraging, cooking, a pit-fighting arena, a bounty board, delivery runs, photograph-the-landmark requests, a card or dice game at the inn.
- **Pets and companions.** Adopt a fox or hound that follows you and helps with finding secrets. Story companions (Elin, Cedric, Tessa) join certain routes and talk.
- **Housing.** The guild hall is customisable (decor from quests and crafting), and gives bonuses.

## 4. Story structure

Main thread in five acts, one per region, with a mid-act twist and a character-driven finale each:

1. **The Muster** (Woods): the wagons stop; find the missing patrol; first meeting with Cedric's sealed order.
2. **Under the Mountain** (Caves): the drums; the miners; the choice about the order (reveal or protect the witness).
3. **What the Kingdom Swore** (Ruins): the ghosts remember; the pact; the Lich's bargain.
4. **The Pact Breaks** (Spire approach): the refugees; the siege; allies you made now matter.
5. **Ashwing** (Finale): the choice ripples through towns you rebuilt and people you helped.

Rules: each act opens with a short scene at the region gate, has 3 side stories, one rival bout, one dungeon, and an act-end world change (a town grows, a road opens, a shop appears).

## 5. Combat and balance

- Target: normal fights take 4–8 turns; a level-appropriate player wins by using Defend, abilities and potions sensibly. Attack-spam loses from the second route onward.
- Add variety: elites with a stated weakness, ambushes, group fights (2 enemies), a fight-or-flee option with a real flee chance, and terrain modifiers.
- Fix grind: XP and gold tuned so one route completes in about 10–15 minutes, with a side activity worth doing between fights. No area requires repeating fights to progress.
- Death is a setback not a wall: keep the current penalty but offer a retry from the last camp.
- Tools: an automated "bot" harness measures win rate and potion use per route for attack-only vs smart play, so tuning is evidence-based.

## 6. Interface: fewer menus

- **On-screen hotbar** (1–4): potion, two abilities, a tool. Use potions without opening anything.
- **Inventory as a backpack grid** with drag, equip and compare on hover, shown as an overlay not a screen swap.
- **Interact in place:** talk, shop and craft at the actual stall, forge or noticeboard; the dialogue box is the only UI.
- **Quest tracker** on the screen edge with the next step and a compass arrow.
- **Map** (M) with fast travel only to visited camps; walking stays the default.
- Retire the classic page once every screen has a 2D equivalent. Remaining classic-only features to port: character slots, promotions, guild leadership transfer, crafting filters, developer tools.

## 7. Multiplayer

- One shared world (done): everyone online is visible; guildmates highlighted.
- Next: emotes and wave, quick chat bubbles, party up by walking together, shared world events, co-op dungeons entered from the gate, trading between players, guild hall projects visible in the world, a town square leaderboard board.

## 8. Build order

| Phase | Deliver |
|---|---|
| **A. Stabilise** | Bug scan of every scene, fix errors, remove classic fallbacks that can no longer trigger, bot-based balance pass |
| **B. Entrances and flow** | Walk-in gates for each region with arrival banners, camps with rest and fast travel, quest tracker, hotbar |
| **C. Cities** | Hearthglen and Saltreach as walkable towns with NPC routines, shops in place, notice boards |
| **D. Life** | World events, roaming choice encounters, weather, creature journal, pets |
| **E. Story acts** | Scene scripts per act, companions on routes, act-end world changes |
| **F. Multiplayer** | Emotes, parties, shared events, trading, co-op from the gate |
| **G. Art and sound pass** | Replace placeholder art with the ChatGPT-generated sheets once supplied, region music |
| **H. Polish** | Onboarding, balance retune from data, accessibility, performance |

Phases A and B are in progress now.

## 9. Depth: no brainless play

Measured with the bot harness (`scratchpad/sim.py`, 5 routes, no gear): a player who reads the enemy warning and defends/uses abilities never dies through level 26 and rarely needs potions; an Attack-only player hits a wall at Blighted Grove, then levels past it. So the game is currently easy for good play and stalls bad play. Fixes, in order:

1. **More than one right answer.** Each enemy family gets a weakness and a counter (guard breakers, armoured, evasive, summoners, healers, swarms). The correct plan changes per fight, so there is no single best button.
2. **Real resource tension.** Abilities cost resource that only regenerates by Defending or specific actions; potions are limited and cost coins, so a long route needs planning (rest shrines, camps, crafted food).
3. **Risk and reward choices on the road.** Take the safer path or the elite for better loot; push on at low health or retreat; each choice has a cost.
4. **Elites and ambushes** that break the pattern: a surprise second enemy, an enemy that changes behaviour at half health, timed objectives.
5. **Difficulty options.** Story / Standard / Heroic (more damage taken, better drops, titles) so the same world fits different players.
6. **Co-op depth.** Two players get roles and combo moves that a solo player cannot do.

## 10. Customisation (so it is not static)

- **Character looks:** hair, skin, outfit colours, hats and capes as unlockable cosmetics from quests, crafting and events, visible to other players in the shared world.
- **Build identity:** attribute points, specialisations, ability loadouts, and a talent choice per region so two players of the same class play differently.
- **Gear with traits:** weapons and armour carry attributes (siphon, piercing, ward) that change tactics, plus dye and transmog slots.
- **Pets and companions:** pick and name a companion with its own small perks and look.
- **Home:** guild hall rooms and a personal house with furniture from crafting and events.
- **Emotes, titles, banners and emblems** to show off.

## 11. Expansion: Cindergard is realm one (post-launch, far down the line)

Cindergard is the first realm: a holy-knight, wizard and frontier-kingdom fantasy. The game grows into several realms, each with its own starting point, theme, factions and story, joined by one shared world.

**Realm model**
- A **realm** is a self-contained starting area: its own capital, three to four regions, a main story, a cast, music, art style, class flavour and enemies. Cindergard is "The Crown Realm".
- Each realm has **sides** you can pledge to (for example Crown Knights vs. the Ashen Court). The side you pick changes your starting town, quest givers, shops, gear sets, abilities flavour and some story outcomes. Rival sides can meet in contested regions and in PvP events.
- Players start in one realm and **travel between realms** later by road, ship (Saltreach port) or gate. Levels, gear and friends carry across.

**Candidate realms (to design later)**
| Realm | Theme | Sides |
|---|---|---|
| Crown Realm (Cindergard) | Holy knights, wizards, ember dragons | Crown Knights, Wardens of the Wood |
| Frostmarch | Northern clans, ice, rune smiths | Clan Hearth, the Ice Court |
| Sunscar Empire | Desert, caravans, scholar mages | Caravan League, the Sun Throne |
| The Drowned Coast | Pirates, sea gods, smugglers | Harbour Guild, the Tide Cult |
| The Gloam | Shadow courts, vampires, thieves | Night Court, the Lamplighters |

**What to do now so expansion is cheap later**
1. Make the world data-driven: regions, routes, enemies, NPCs, shops and story beats come from realm data files, not hard-coded Cindergard names in Java and the client.
2. Add a `realm` and `side` field to the save, the character and the presence data (shown on name tags and the map).
3. Keep classes realm-neutral at the core (Warrior, Mage, Cleric, Rogue) with realm-specific flavour, abilities and gear skins layered on top, so a new realm adds identity without rebalancing everything.
4. Build the world map and travel as "realm map" plus "world map": the world map shows realms; the realm map shows what we have now.
5. Plan the character-creation screen as origin first (realm and side), then class and look.
6. Keep the shared-world presence realm-aware so players meet in the right place, with a hub (ports, the Crossroads Fair) where realms mix.
