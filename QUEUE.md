# Queue

Only what is still open. Finished items go to `LOG.md`. Rules: `AGENTS.md`.

## In progress
- **Keep building, don't stop** (Andrew, 2026-12-25: "save everything I want and like the keep building steps don't stop
  etc"; new chat because the old one got long). On "start": carry on without waiting for an OK, never ask to push, keep
  working while tests run (use a separate `git worktree`). Anything that could lose saves, change the database, break login
  or delete data goes under "Waiting on Andrew"; then do other work. Never force-push.
  - **First:** set up an hourly scheduled task into the new chat so work restarts by itself (the old one,
    `trig_01G38ay7dDVJcyt57BScicrG`, is disabled).
  - Answer Andrew in short plain words. Keep a short "while you were away" summary in the chat, not the repo.
  - Start from `main`; push finished, tested parts to `main` and `rework`.

### What Andrew wants (said 2026-12-25)
1. **Combat that is super fun and not a headache to grind**, clean and responsive. Plan "Read, Break, Finish" at the end of
   `docs/COMBAT.md`, approved ("I like that plan"). Borrow from successful games without copying one. Andrew said yes to
   Opus working on it (a new chat on Opus can build it).
2. **Tens of hours without boredom**: `docs/NEW_AREAS.md` section 11 (long play) and 12 (things besides fighting).
3. **Nice but simple graphics**: not a cheap mobile-game look, not a blocky "pixel 3D" look. Fights need bigger fighters, a
   calmer background and clearer technique buttons; effects need painted art (Part 12 A2 and I).
4. **Three kingdoms** (Claude recommended stopping at three), then Academy and Gate Lands.

### Order of work
1. **Combat stage 1.** A first server draft (`src/BreakSystem.java`, parry, break bar, finisher, interrupt) is commit
   `fe4ce2f` on `origin/claude/sharp-clarke-r5debz`, not on `main`. It makes mashing too strong: the Heart Demon test
   fails (a strike-only bot wins 6 of 12, limit 3). Fix that first. Left: that fix, client (tell colours and shapes,
   break bar, finisher look, instant feedback, a setting to switch back: flag `fight:plain` has no command yet), balance,
   then co-op, foe families and boss phases.
2. Long build tasks 11 onward in `docs/NEW_AREAS.md`; 51 to 54 and 65 to 76 as noted there. 41 to 48 bring the Wilds.
3. Open from earlier tasks: 1 loading; 3 village and dungeon screens on a phone; class art and named moves in co-op; a
   balance sim for high art tiers; ultimate charge-up and marked zone; the Heaven's Ladder panel unseen in a browser.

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
  `world-art.js` need their life art at create). A return visit is mostly painting the ground canvas in `world.js` and
  uploading pictures, not downloading. Also check the live server's wake-up time. Failed: running the boot API calls in
  parallel caused 401 errors on the signed-out title screen (reverted).
- **A map that makes sense** (Andrew, 2026-12-25): a real continent, big mountains on the edges, water and so on, like a real
  world. Plan at the top of `docs/KINGDOM_MAP.md`; approved by "never ask" (2026-12-25), tasks 13 to 16 of the long build.
- **Nine Peaks looks bad** (Andrew, 2026-12-25). Main cause fixed (towns sat under exploration fog). Waiting on Andrew to say
  whether it looks right on a phone, and what still doesn't.
- **Two bridge pictures have nowhere to go** (`bridge-wood-plank-v2`, `bridge-stone-long-v2`): no walk-in town or road has a
  river yet. They go in with the rivers in `docs/KINGDOM_MAP.md`.

## Waiting on art (`docs/art-packs/PART-12.md`)
- Section F redesigns first: roads, borders, town ground, wide backdrops, lighter HUD, map markers, quieter scatter.
- Wide fight backdrops; today they repeat as mirrored copies.
- A home to furnish (section G).

## Waiting on Andrew
- **Art style test first** (ChatGPT, from about 6 pm on 2026-12-26). Claude recommends switching to clean hand-painted 2D
  with thin ink outlines if the test holds up: one hero with walk and attack frames, one enemy, one backdrop. Switch if the
  hero stays the same across frames and Andrew likes it more; then rewrite `docs/art-packs/STYLE.md` and redo the art.
  Otherwise keep pixel art and run Part 12 F, I, A, D. No Wilds art before this is decided. Not Pokemon style.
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
