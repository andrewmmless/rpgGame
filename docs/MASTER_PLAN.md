# Master plan

Principles, what is built, and later ideas. `QUEUE.md` is the only list of open work. Each step says what it is in one line. Detail lives in the linked doc.

## Principles (so everything stays balanced)
- **Fun first.** Before building a feature, ask: is it more fun, does it strengthen the fantasy, does it connect to what exists, will it be used, will it stay interesting for hundreds of hours, and is it worth the cost? If it fails several, cut or simplify it.
- **Keep it simple.** One ladder, one resource, one trial per kingdom. No random failure, no extra currencies, no daily timers.
- **Never lose progress.** Saves migrate; failure is mild.
- **Two kingdoms, two feels.** The Nine Peaks (cultivation) leads; Cindergard (holy) catches up later, not by copying.
- **Big map stays.** Not overly cozy: dangerous roads, tight towns, a huge world.
- **Every area has checks.** See "Checks and balances" in `AGENTS.md`.

## Done
Real-time fights with Flow, charged strikes, ultimates and boss spirit shields; technique mastery, evolutions and teachers; HUD and touch controls; Path screen, realms and Cindergard ranks; Faith, Rite of Mending, Orders and the Vigil; origins; charm slot and the natal weapon; realm techniques at 25 and 45 and the power aura; one signature rule per region; path-aware co-op loot; the continent with Nine Peaks regions 2-4, side stories, hidden caves, landmarks and the ferry; walk-in buildings and interiors; the tidy, speed and phone pass (2026-12-21); three Nine Peaks class mechanics, the combat rework, big towns, cooking, hands-on gathering and townsfolk bonds (2026-12-22).

## Later (not started; checked against the code 2026-12-23)
- **Growth:** technique grades, artifacts (start with a shield, a mirror and storage), pills and weapon refinement, a lightning trial at late realms, optional automated sect management, orthodox or demonic reputation, companions, secret realms, Sacred Domain realms.
- **Places:** new kingdoms and shared lands (`docs/NEW_AREAS.md`), an Endless Tower whose floors change each run, a Crossroads Fair event town, more ferries and coaches.
- **Living world:** townsfolk with daily routines, shared world events, seasons, a town that rebuilds from your choices, prices that follow each town's trade.
- **Hero:** appearance choices, cosmetic looks separate from gear, pets, a personal home, emotes.
- **Story:** more choices with visible results, replayable scenes, several endings.
- **Together:** friendly duels, quick chat, trading, a second multi-room dungeon. Reporting and blocking must come before any chat.
- **Endgame:** harder versions of cleared regions, rotating challenge dungeons, named rare items with one special mechanic each and visible progress toward a guaranteed drop.
- **Comfort:** rebindable keys, text size, colour-blind cues, patch notes at login.
- **Sound:** town, map, fight and boss themes; background loops for markets, forests, caves and the sea; footsteps, hits, spells and menu sounds. Use CC0 or licensed packs, never copyrighted game music.
- **Operations:** tests on every push, a tested database backup and restore, account recovery, a load test.

## Skipped on purpose
Full NPC life simulation, reincarnation, daily timers and energy gates, a 2^n power curve, gambling and casino games.

## Design docs
| Doc | What it holds |
|---|---|
| `docs/POWER_SYSTEM.md` | The power-system skeleton every kingdom shares |
| `docs/CULTIVATION.md` | Nine Peaks cultivation rules |
| `docs/COMBAT.md` | Real-time fight rules |
| `docs/NEW_AREAS.md` | Classes per kingdom, the Wilds, the Academy, the Gate Lands |
| `docs/NINE_PEAKS_CLASSES.md` | Nine Peaks classes in detail |
| `docs/NINE_PEAKS_PLAN.md` | The four Nine Peaks regions and what is left |
| `docs/WORLD.md` | Cindergard's story, people and places |
| `docs/KINGDOM_MAP.md` | Map, town and capital design |
| `docs/NAMES_REWORK.md` | Name changes, applied and proposed |
| `docs/ideas/` | The raw idea sources |
| `docs/art-packs/` | Art direction (`STYLE.md`) and the newest art packs (Parts 10 to 12; Part 12 is not made yet) |
| `docs/DEPLOYMENT.md` | Hosting |
| `docs/BROWSER_CHECKS.md` | How to test the game in a browser |
| `docs/OLD_LOG.md`, `docs/HISTORY.md` | Session notes up to 2026-12-22, and the generated history |
