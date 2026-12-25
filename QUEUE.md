# Queue

Only what is still open. Finished items go to `LOG.md`. Rules: `AGENTS.md`.

## In progress
- **Keep working around the clock without asking** (Andrew, 2026-12-25). Claude Code, `claude/sharp-clarke-r5debz`. An hourly
  scheduled task ("Wayfarer keep working") restarts the work; disable it when Andrew says stop. Working through "the long
  build" in `docs/NEW_AREAS.md`; task 2 (handheld) is live; task 3 (panels on a phone) done for sign-up, menus and full screens; 5 (Taoist Seals) done; 6 (class art tiers) done for solo fights (balance sim and co-op effects still open); 7 (named moves and ultimates) done; 8 (bot play-test), 9 (side stories and caves), 10 (Heaven's Ladder) done; next 11 (sect library, masters, inheritances). Task 1 (loading) has more to do.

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
