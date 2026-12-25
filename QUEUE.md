# Queue

Only what is still open. Finished items go to `LOG.md`. Rules: `AGENTS.md`.

## In progress

## Road to the third kingdom (stages in `docs/NEW_AREAS.md`; Andrew asked 2026-12-25, order not yet approved)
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
- **Handheld mode, like a DS or GBA** (Andrew, 2026-12-25): the game on top and controls below, sized for a small phone so
  nothing is tiny. Note: this is a controls layout, not a smaller picture.
- **A map that makes sense** (Andrew, 2026-12-25): a real continent, big mountains on the edges, water and so on, like a real
  world. Plan written at the top of `docs/KINGDOM_MAP.md`; waiting for Andrew's OK before building.
- **Theme change** (Andrew, 2026-12-25): main screens are Cindergard orange, which feels off now there is a second kingdom.
  Andrew asked about green and white or dark. Claude recommends dark charcoal, soft white text, jade buttons,
  ember kept for Cindergard places; waiting for a yes. Andrew: "Wayfarer sounds green to me" (green is the main colour), "not a super bright green" (muted pine).
- **Faster load into the game** (Andrew, 2026-12-25: "my biggest annoyance when trying to play"). First step done: far-off
  landmarks load after the world appears (throttled test: first visit 9.7 s to 8.7 s; return visit about 4 s, unchanged).
  Left: most of a first visit is still pictures loaded before the world (animal strips, village buildings); a return visit is
  drawing the ground and uploading pictures, not downloading. Also check the live server's wake-up time.
- **Nine Peaks looks bad** (Andrew, 2026-12-25: "nine peaks was kinda looking ass"). Cloud Gate first. Ties into item 10.
1. **Towns that feel real, the other nine villages:** the capital and Cloud Gate are rebuilt (2026-12-24). Give each village its own
   street plan in `resources/static/play/town-plans.js` (fields explained at the top). Hearthglen first.
   Claude asked Andrew on 2026-12-24; recommended yes once the new Cindergard runs smoothly on a phone. They still share one
   old layout in `world-art.js`, with flat ground at the edges. Town ideas: `docs/KINGDOM_MAP.md`.
2. **Play-test the new regions end to end:** routes 15-23, side stories, caves and the ladder. Both kingdoms, phone included.
3. **Nine Peaks endgame:** the conclave ladder and Heaven's Ladder; region-specific pills and manuals.
4. **Cindergard Faith path, second half:** more rites. Mending, Blessing and Valour are built.
5. **Trading between players:** server rules and abuse protection first.
6. **Choices:** one physique and a few elements.
7. **Combat:** a cleaner technique set. Waiting on the hotbar answer below.
8. **Town life:** gathering sites for the Nine Peaks, more dishes from mining finds, bond scenes in the walk-in towns,
   and the active meal shown in the fight HUD.
9. **Bring over what fits from `claude/project-thread-mwprz5`** (commit `1726997`, 2026-12-20, never merged): feats with
   titles, mood music and weather. That branch is far behind, so port by hand and don't merge it. Leave out Fury (overlaps
   Flow) and daily bounties (breaks "no daily timers"), plus the feats that depend on them. Keep the branch until this is done.
10. **Make the world look good everywhere,** towns a little nicer. A full map redo is allowed.
11. **Speed and bug pass, the rest** (Andrew asked 2026-12-25; the first part is in `LOG.md`): the map keeps about 7,000 pictures
    in its list with about 900 showing, so check it on a real phone; look for more bugs in fights, shops and co-op.
12. **Class mechanics:** the Taoist's Seals (`docs/NINE_PEAKS_CLASSES.md`), then the four Cindergard ones. After that, the
    Academy and the Wilds (`docs/NEW_AREAS.md`).

## Left from the 2026-12-25 fixes
- **Two bridge pictures have nowhere to go** (`bridge-wood-plank-v2`, `bridge-stone-long-v2`): no walk-in town or road has a
  river yet. They go in with the rivers in `docs/KINGDOM_MAP.md`.

## Waiting on art (`docs/art-packs/PART-12.md`)
- Section F redesigns first: roads, borders, town ground, wide backdrops, lighter HUD, map markers, quieter scatter.
- Wide fight backdrops; today they repeat as mirrored copies.
- A home to furnish (section G).

## Waiting on Andrew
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
