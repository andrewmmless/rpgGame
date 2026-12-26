# Queue

Only what is still open. Finished items go to `LOG.md`. Rules: `AGENTS.md`.

## In progress
- **Left by the test chat (closed 2026-12-26).** Not yet seen in a browser: selling five materials, waystation Rescue/Scout,
  and the Academy under Pastimes on the merged menu. Academy still open: walk-in city, Training Yard, Great Library, Market.
- **Non-stop build (Andrew, 2026-12-25: "do NOT stop or ask", for the next 2 days).** Claude Code,
  `claude/funny-heisenberg-1rb16p`. Work down the order below. Two scheduled tasks wake that chat at :07 and :37
  (`trig_01Pe38ZBN27LgW9H25C9JXFN`, `trig_01WVbNoNroikhz8SdTz2DTWB`); turn both off when Andrew stops the build.
  Anything that could lose saves, change the database, break login or delete data goes under "Waiting on Andrew".
  Answer Andrew in short plain words.
- **While you were away (2026-12-25):** all on `rework` as of 0fda4c0: Cindergard class abilities (Knight's oath in
  Settings), forge timing and maker ranks, Deeds book, two discoverable dishes, a little XP for trades, treasure maps,
  full-size menus on a sideways phone, foe families and weapon fittings, less XP from outgrown foes, village works, readable path and help screens on a phone, Second Circuit, named treasures, Tower floor twists. Forging, digging,
  oath and fitting are tested through the server, not played by hand. Live already: parry and
  break combat, fight scenes, jog, Journal directions. Phone screens and sign-in were rebuilt the same day; check them on a real phone.
  Pushed to `rework` 2026-12-26 00:05 UTC: co-op phone panel, faster first load, Cindergard class abilities and Nine Peaks arts
  in two-player dungeons, no keyboard hints on phones. None of it is played by hand on a real phone.
  Second push 2026-12-26: Endless Tower button with a boon for each floor, ultimate wind-up, tap hints on phones.
  Third push 2026-12-26: ability training, material selling, catch-up and waystation buttons brought back to the game screen,
  bigger bags, the Watchfires board game, townsfolk stories, a dog or cat (stand-in art), six hidden places with puzzles, and
  a much faster server start. Checked by tests and an emulated phone, not by hand on a real phone.
  Fourth push 2026-12-26, over the limit because phones were broken (menu taps also pressed hidden buttons): that fix,
  no stretched picture, tablet sign-in, minimap; plus squires and disciples, Academy and Party Board, Pastimes menu,
  class strike rhythms, co-op ultimate wind-up, "Details" on phone menus. **Please try it on your real phone.**
  Fifth push 2026-12-26, asked for by Andrew: co-op lobby and fight buttons on a sideways phone, Equipment and guild room on phones.

**Waiting on Andrew (art):** the outlined pixel hero's 4-frame walk and 4-frame attack from ChatGPT, to test at real size
(direction in `DECISIONS.md`).

### What Andrew wants (said 2026-12-25)
1. **Combat that is super fun and not a headache to grind**, clean and responsive. Plan "Read, Break, Finish" at the end of
   `docs/COMBAT.md`, approved ("I like that plan"). Borrow from successful games without copying one. Andrew said yes to
   Opus working on it (a new chat on Opus can build it).
2. **Tens of hours without boredom**: `docs/NEW_AREAS.md` section 11 (long play) and 12 (things besides fighting).
3. **Nice but simple graphics**: not a cheap mobile-game look, not a blocky "pixel 3D" look. Fights need bigger fighters, a
   calmer background and clearer technique buttons; effects need painted art (Part 12 A2 and I).
4. **Three kingdoms** (Claude recommended stopping at three), then Academy and Gate Lands.

### Said 2026-12-25 (during the non-stop build)
- "I wanna ramp up content make more stuff outside of fighting since it's almost like a life sim for whatever world you
  pick. I want to improve and optimize not only fighting but movement and all other aspects of the game more tasks more
  content to play through but also not drag as a game or be boring keep in mind I wanna have a long term playability with
  enough stuff throughout to keep playing but NOT make it overly grinding or make a bunch of side quests I honestly hate
  quests and like sandboxes but also need enough direction to know what you're doing"

- "I don't want it to be too easy and wipe everything nor too hard like Elden ring think of a balanced system even kinda
  like pokemon (if you think it's a good idea) like where it's medium hard but you can spend the time to overlevel and
  progress easier but it will be more time since you're hunting unoptimally but make sure it's NOT boring"
  Plan: medium by default; levelling past a wall is possible but slower (weaker foes pay less); check XP by level gap and
  boss win rates at under, on and over level with bots; some XP from non-fight activities.

- "I think our other areas are kinda weak (I haven't looked in over 2 days) and can be improved I wanna improve systems for
  other things besides combat almost like overgeared manhwa but I wanna keep the playthrough true to the area you start in
  like murim isn't gonna be shooting guns etc"

- "I think we should overhaul attacks to make the different areas and classes play different without having 1 billion moves
  and weapons that get confusing maybe even do add certain weapons that do better against certain things etc"

- "Just like make it a full in depth game not just a fighting sim etc"
- "Queue buying property like houses and stuff and animal crossing feel to decorate low priority maybe also a storage for
  your items and add like things since it's not realistic to carry everything on you always etc. upgraded bags etc you know
  all small stuff like that think of more things" (low priority)
- "Also make sure names of towns etc isn't corn ball names important should feel realistic but not too hard to understand"
- "Also I'm still not a huge fan of this long strip of road they have and the enemy 2 feet in front with nothing behind"
- "You don't have to rename everything only if it's bad and should make sense for the rest"

- "Also when someone plays they shouldn't have to be taught all the combat system etc form someone else should learn in the
  game / be natural as well" (fight prompts done; apply the same to every new system)

- "Don't worry too much about graphics now since I think I'm going to rework": gameplay first; no more scenery polish.

### Order of work
The plan and its reasons: section 13 of `docs/NEW_AREAS.md` (numbers below are its tasks). Andrew: ChatGPT can't make all
the designs until the night of 2026-12-26, so everything that needs no new art comes first.
1. **Combat stage 1 and the fight scene:** built; full test run, then live.
2. **Look at every screen for play problems** (not looks: graphics may be reworked). Town ground looks bad; leave it for the
   rework.
3. **Movement and speed:** jog (done), quick travel, touch, loading and frame time.
4. **Direction:** Horizons panel, Deeds book, bestiary. Teach everything at the moment it is used, no tutorial pages.
5. **Cindergard catch-up** (tasks 19 to 23): the four class mechanics and growing class arts.
6. **Crafts** (Overgeared style, true to each homeland), then **life:** fishing, rare gathering, cooking discoveries.
7. **Class rhythms, three weapon types, foe families** (end of `docs/COMBAT.md`), boss phases, co-op; balance pass.
8. **Art from Andrew as it arrives:** in the order in `docs/art-packs/ORDER.md`.
9. **People, places, small life things:** routines, stories without errands, property, storage, bags, decorating.
10. **Replayable fights and more to own:** Second Circuit, Tower twists (boon choice done), named treasures, secret realms, pets, sect,
    festivals, board game (done: Watchfires), seasons. (Also done: pets with stand-in art, six hidden places as the first secret realms, squires and disciples, the Academy's Teachers' Court and Party Board; these last two wait for the next push to `rework`.)
11. **Bigger steps:** deeper kingdoms (tasks 11 to 18), the Academy, data-driven kingdoms, the Wilds, the Gate Lands.
- Gaps in the new work: rebuilt villages look no different (needs art).
- Still open from earlier tasks, fitted in where they belong: co-op class arts
  have names and follow-up hits, but not the tier helpers.

### Done in the old chat (all live)
Handheld mode, faster map start, Taoist Seals, class art tiers, named moves and ultimates, Nine Peaks bot play-test, side
story and cave tests, Heaven's Ladder.

### Notes for a cloud session
- `./mvnw` cannot download here. Use `mvn`, with `~/.m2/settings.xml` mirroring central to `https://repo1.maven.org/maven2`.
- The full suite takes about 5 minutes. `docs/BROWSER_CHECKS.md` has the browser helper; software rendering needs long waits.

## Road to the third kingdom (stages in `docs/NEW_AREAS.md`; Andrew asked 2026-12-25, Andrew said "do everything in the order you think", 2026-12-25)
1. Feel good now: the load time, theme and Nine Peaks items below.
2. Finish the Nine Peaks: items 2, 3 and the Taoist part of 12.
3. A believable world: the map item below, then items 1 and 10.
4. Cindergard classes: items 4 and 12.
5. The Academy: Party Board and Teachers' Court.
6. Make room in the code: describe kingdoms by data instead of two-kingdom checks.
7. Wilds art: Part 12 section D (Andrew runs it in ChatGPT).
8. The Wilds, first slice: homeland, classes, companion, Elderlodge, Mossfall Wood, first Great Hunt.
9. The Wilds, the other three regions.

## Next (in this order)
Andrew's instruction (2026-12-25): "Start doing everything in the order you think". Done and live: queued snags, green theme,
town brightness. Order for the rest: faster loading, handheld mode, then stages 2 onward of the road above (stage 2 starts
with the Taoist's Seals). The live site was not checked after the last pushes.
- **Faster load into the game** (Andrew, 2026-12-25: "my biggest annoyance when trying to play"). First step done: far-off
  landmarks load after the world appears (throttled test: first visit 9.7 s to 8.7 s; return visit about 4 s, unchanged).
  Left: a first visit is still mostly pictures loaded before the world (animal strips, village buildings; old-style villages in
  `world-art.js` need their life art at create). Animal strips moved after the world on 2026-12-25 (about 0.6 s faster in a throttled test). Measured 2026-12-26: a first visit is about 3.6 MB; village buildings draw at once, so deferring far villages means
  reordering world building (not done). The bigger wait was the server waking: about 60 s on Render, cut to roughly a third on 2026-12-26 (check the live logs). A return visit is mostly painting the ground canvas in `world.js` and
  uploading pictures, not downloading. Also check the live server's wake-up time. Failed: running the boot API calls in
  parallel caused 401 errors on the signed-out title screen (reverted).
- **A map that makes sense** (Andrew, 2026-12-25): a real continent, big mountains on the edges, water and so on, like a real
  world. Plan at the top of `docs/KINGDOM_MAP.md`; approved by "never ask" (2026-12-25), tasks 13 to 16 of the long build.
- **Nine Peaks looks bad** (Andrew, 2026-12-25). Main cause fixed (towns sat under exploration fog). Waiting on Andrew to say
  whether it looks right on a phone, and what still doesn't.
- **Top art tier comes fast** (found 2026-12-25): a Nine Peaks hero reaches Supreme after about 60 uses, within one walk of
  the roads. Slowing it would lower some saved heroes' tiers, so it waits for Andrew. Suggested: keep earned tiers and make
  only new stars cost twice as much.
- **Remake later, stand-in art in use** (Andrew 2026-12-26: "implement replacement art now just remake the rest later"):
  dog and cat that follow you are one still pose each. Ask ChatGPT for both on a see-through background, walking and
  sitting, four frames each.
- **The server sleeps when idle** (Render free plan). A free outside pinger could keep it awake, but it would use most of
  the month's 750 free hours, shared with any other free service. Waiting on Andrew; recommended: leave it, start-up is now
  much shorter.
- **Two bridge pictures have nowhere to go** (`bridge-wood-plank-v2`, `bridge-stone-long-v2`): no walk-in town or road has a
  river yet. They go in with the rivers in `docs/KINGDOM_MAP.md`.

## Waiting on art (`docs/art-packs/PART-12.md`, then `PART-13.md`)
- Part 13 (in parts 13A to 13F): weapons, crafts, fishing and gathering, foe badges, running, guide icons. Nothing waits on it.
- Section F redesigns first: roads, borders, town ground, wide backdrops, lighter HUD, map markers, quieter scatter.
- Wide fight backdrops; today they repeat as mirrored copies.
- A home to furnish (section G).

## Phone screen sweep, paused 2026-12-26
Checked on emulated phones: sign-in to first fight, journal, map, equipment, co-op lobby and first fight. Not yet opened:
Guild, Stats, Adventure tools, Hero & settings, the guild room, building interiors, later dungeon rooms.

## Waiting on Andrew
- **Merge ChatGPT's art branch into `main`?** (asked 2026-12-26, no answer yet; recommended: yes.) `art/outlined-pixel-hero-test`
  holds the full style rules, the official hero reference, the walk/attack brief, the "Wayfarer art" command and an opt-in
  hero preview. Until merged, a new chat on `main` will not see that command. The only clash with `main` is `LOG.md`.
  Not merged or tested with the full suite by Claude.
- **Art:** say "Wayfarer art"; order in `docs/art-packs/ORDER.md`, starting with the hero walk/attack test. Outlined pixel
  art is chosen (`DECISIONS.md`).
- **Try the phone fixes on a real phone** (live 2026-12-26): sign-in, menus, turning the phone, equipment, co-op.
- **New combat system** (Andrew, 2026-12-25: fights feel "kinda meh"; the game must stay fun for tens of hours). Proposal
  "Read, Break, Finish" at the end of `docs/COMBAT.md`: build it in stages with a switch back, before task 11. Andrew
  judges it when there is time. Long-play plan:
  section 11 of `docs/NEW_AREAS.md`.
- **Wilds art:** run Part 12 section D in ChatGPT (Andrew: can from about 6 pm on 2026-12-26). Needed from task 44 only.
- **Handheld mode:** play it upright on your phone and say what feels too small or in the way (sent live 2026-12-25).
- **Look at the live site on your phone** (sent 2026-12-25): green theme, brighter towns, and the co-op return to town.
- **Speed pass check:** on the live site, see if fights feel quicker, and open co-op help on a phone (sent live 2026-12-25).
- **Old files on Andrew's PC:** two git stashes from the old work branch (local edits, and copies of `ground-v3` art). `main` already has
  files with those art names. Don't `stash pop`; look inside before dropping them.
- **Hotbar:** show only the 4 chosen techniques in each fight? (Asked 2026-12-22. Claude recommends yes: it fits "few controls",
  and the four-slot loadout already exists.)
- **Combat feel at real speed,** both kingdoms and a phone: stagger, the two-hit dodge, ranged foes, the low-health pulse.
- **Speed check, first thing:** walk through the rebuilt Cindergard on a real phone and computer. More is on screen since 2026-12-24.
  The cloud browser can't measure it. If it stutters, look at `updateTownLife` and the number of pictures first. To undo, `git revert`
  `5c0227d` (the live version before it was `76766c0`).
- **Co-op check** on real devices: one player leaves mid-fight.
- **Decide:** keep the name "The Nine Peaks"? Should the Gate Lands be the shared endgame?
- **Names to approve** (`docs/NAMES_REWORK.md`): Hearthglen to Emberwick, Ashen Moon to Withered Moon, and enemy renames.
- **Try one fight on a real phone** (boss bar, move pad, technique bar): the 2026-12-23 layout fixes were only checked in an
  emulated phone.
- **Delete leftovers?** `out/` (a compiled file) and `.idea/` (editor settings) are in the repo but look unneeded. The branches
  `claude/keen-edison-zck6zy` and `claude/amazing-cannon-q0p743` are fully in `main`.
- **Work branch rule:** `AGENTS.md` and `PART-12.md` still name `claude/amazing-cannon-q0p743`, which is behind `main`. Recommended:
  start from `main` and use each chat's own branch.
- **Gambling in taverns and inns** (asked in an earlier planning chat, saved 2026-12-23): drop the separate casino idea and
  put small gambling games in bars and inns instead. `docs/MASTER_PLAN.md` lists "gambling and casino games" under Skipped on
  purpose. Keep it skipped, or allow a tavern-only version? Not started.
- **Stronger death penalty** (same chat): lose some EXP and unequipped items on death, never equipped gear, only the player
  who died in co-op, and none in rival fights. This conflicts with "Failure is mild" in `AGENTS.md` (30% Insight, half health,
  never lose progress). The current rule stands until Andrew decides.

## Ideas, not started
- **Larger text on the Path screen and help on upright phones** (they are drawn in the game picture; found 2026-12-25).
- **A 3DS version (CIA file)** (Andrew asked how long, 2026-12-25). A rebuild, not a conversion: offline, C++ with devkitPro,
  shrunk art, needs a modded 3DS and Andrew to test. Guess: hours for a one-town demo, days or more for the whole game.
- **Desktop program with no online server** (Andrew asked 2026-12-21; only an answer, nothing built). Bundle the Java server
  with a runtime (`jpackage`) and show the game in an app window (Electron, Tauri or an embedded browser). Swap the hosted
  database for a local file database. Co-op would need a relay or peer-to-peer. Phones are harder.
- **From the earlier planning chat** (not found in the code, 2026-12-25):
  - A balanced auto-attack toggle (basic strikes only, off when a boss telegraphs). It was asked for in the turn-based game;
    fights are real time now and held keys deliberately don't auto-attack (`docs/HISTORY.md`, 2026-12-16), so it may be dropped.
  - A "run complete" summary after a dungeon listing everything gained (items, coins, XP, drops).
  - Lower sell prices (`Equipment.value()` is `2 + level + 4 per rarity + 2 per upgrade`).
  - Short combat banter lines.
- See "Later" in `docs/MASTER_PLAN.md`. Check the code before starting one.
