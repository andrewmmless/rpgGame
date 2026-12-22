# Wayfarer: start here (for Claude)

A browser RPG made of connected kingdoms: Cindergard, the holy kingdom, and the Nine Peaks, a martial cultivation kingdom inspired by manhwa. It is one world, not a story game. Fights are real time, towns are walk-in, and there are two-player co-op dungeons.

## Where to pick up
1. Read `docs/MASTER_PLAN.md`, then `docs/HANDOFF.md` (last two sections, including "Handoff to the next session"), then `docs/POWER_SYSTEM.md` (the power-system design) and `docs/CULTIVATION_V2.md` (the cultivation spec adapted to this game).
2. Run the full test suite once (see Commands). It last passed in full before the realm rename and the Path screen buttons.
3. Play it: a Nine Peaks hero (Path screen, meditate, break through at the Peak) and a Cindergard hero (rank ladder). Try it on a phone-sized screen with touch emulation.

## What is built (2026-12-21)
- Real-time fights everywhere, HUD (hero frame, XP bar, enemy bar, technique bar), Path screen (`play/path.js`), touch controls (`play/touch.js`).
- Nine Peaks: realms (Foundation Establishment to Ethereal, Layer 1-9 plus Peak), Insight, Heart Demon trial, sects, manuals, 4 regions, side stories, hidden caves.
- Cindergard: order ranks (Squire to Saint) paid out by level. No walls.
- Stay-signed-in cookie (30 days); set `REMEMBER_ME_KEY` on Render.

## Queue
The single ordered plan is `docs/MASTER_PLAN.md`. Short version: (1) integrate Part 8 and 9 art, (2) natal treasure, (3) realm abilities and visible power, (4) the world reacts to your strength, (5) towns (tighter, not overly cozy, huge map stays), (6) each area plays differently, (7) path-aware co-op loot, (8) Cindergard Faith path, (9) origins and a physique.

Keep power systems simple: one ladder, one resource, one trial per kingdom. No random failure, no extra currencies, no mandatory quest grinding.

The user's open questions: keep the name "The Nine Peaks"? Keep the four shared classes in the Nine Peaks? Which kingdoms are 3 and 4 (ideas: Gate Lands, the Wilds, the Academy)?

## Checks and balances (every area, every change)
Before calling an area or feature done, it needs all of these:
- **Server rule + test:** the rule lives in the server and has a test in `web-tests/` (structure, a locked state, a full win).
- **Bot playthrough:** a skilled bot clears the area for all four classes with few deaths; an attack-only bot loses on bosses. Heart Demon style trials get a sim in `docs/design-sims/`.
- **Difficulty band:** an area's enemies sit in its level band. Going back to an easier area should feel easy; going early to a harder one should be possible but risky. No auto-scaling to the player.
- **Rewards in line:** XP, coins, drops and Insight per trip are checked against the next wall (Insight need grows 25, 35, 45, 55, 65). No area is a farm that beats every other area.
- **Failure is mild:** a loss costs a little (30% Insight, half health), never hours of progress.
- **Both kingdoms:** a change to a shared system (Ascension, Ranks, loot, HUD, touch) is checked with a Cindergard hero and a Nine Peaks hero.
- **Phone check:** works with touch emulation (move pad, strike, dodge, action, menus readable).
- **Client check:** `node --check` on every client file; no console errors in a Playwright run.
- **Simple is never worse:** any new power option is a sidegrade. The default loadout and plain strike-and-dodge play must still clear the area, with no required menus (see `docs/COMBAT_V2.md`).
- **Docs and history:** HANDOFF section for big features, `docs/history-highlights.json` entry for player-facing changes.

## Commands
- Build: `./mvnw -q package -DskipTests`
- Tests: `./mvnw -q test`. This takes about 5 minutes. For failures, run `grep -l "<failure\|<error " target/surefire-reports/*.xml`.
- Run locally:
  ```bash
  java -jar target/rpg-game-4.1.0.jar --server.port=18080 --spring.web.resources.static-locations=file:resources/static/
  ```
  Then open http://localhost:18080/play/index.html. The static-locations flag serves the client files live, so you don't need to rebuild for client edits.
- Browser checks: Playwright with throwaway local accounts. Register through `/api/register`, then create the character with `/api/character` and `{name, playerClass, homeland:'ninepeaks'|'cindergard'}`.
- After any client edit, run `node --check <file>`.
- After any client script edit, also run `python3 scripts/version_scripts.py`: scripts are cached for a year under a content hash, and `ScriptVersionsTest` fails on a stale stamp.

## Layout
- **Server:** `src/` (Java 17, Spring Boot), `src/web/` (controllers).
  - `GameSession.java` holds all solo game commands and the view.
  - Other key files: `RealTime.java` (fight clock), `CoopDungeon.java`, `Cultivation.java` / `Ascension.java` / `SectLife.java` (Nine Peaks).
- **Kingdom data:** `resources/kingdoms/*.json`. Routes 0–11 are Cindergard and 12+ are the Nine Peaks. Areas are listed in `src/Area.java`.
- **Client:** `resources/static/play/`. These are Phaser 3 classic scripts that share globals; the load order is set in `index.html`.
  - Scenes: `route.js` (roads), `live.js` (real-time fight), `town.js` / `village.js` (towns), `world.js` (map), `dungeon.js` and `coop-live.js` (co-op), `menus.js`.
  - Per-kingdom client data is in `play/kingdoms/`.
- **Art:** `resources/static/play/art/<folder>/`, listed in `play/art-manifest.js`.
  - `scripts/optimize_art.py` cleans and slices new art and writes the manifest.
  - ChatGPT makes the art from `docs/art-packs/PART-*.md`. Parts 3–7 are not made yet.
- **Tests:** `web-tests/`.

## Rules
- **Git and deploys:**
  - Work on branch `claude/amazing-cannon-q0p743` and push it after each piece of work.
  - Render deploys from the **`rework`** branch, not main.
  - After a major part, ask the user before pushing `HEAD` to both `main` and `rework`. Only fast-forward, never force-push.
  - Before pushing, run `git fetch origin <branch> && git merge --ff-only FETCH_HEAD`.
- **Commit messages** end with `Co-Authored-By: Claude <noreply@anthropic.com>`. Never put model names in commits or code.
- **History entries** for player-facing changes:
  1. Add an entry to `docs/history-highlights.json` (key `highlights`, fields title/commit/tags/text) with `"commit":"HEAD"`.
  2. Run `python3 scripts/update_history.py`.
  3. In a follow-up commit, replace HEAD with the real short hash.
- **Bigger features** get a section in `docs/HANDOFF.md`.
- **Client code:** no inline scripts in HTML. The CSP is `script-src 'self'`.
- **Things not to bring back:** the enemy warning bars, and code-drawn art wherever ChatGPT art exists.
- **Writing:** keep dialogue short and in character.
- **Originality:** no recreations of existing games.
- **Privacy:** no real personal data in tests or requests.
