# Wayfarer: start here (for Claude)

A browser RPG made of connected kingdoms: Cindergard, the holy kingdom, and the Nine Peaks, a martial cultivation kingdom inspired by manhwa. It is one world, not a story game. Fights are real time, towns are walk-in, and there are two-player co-op dungeons.

## Where to pick up
1. Read the last section of `docs/HANDOFF.md`, "Handoff to the next session". It lists what was just fixed, what to check first and what to build next. It replaces the queue below where they differ (the HUD and hidden caves are now built).
2. Run the full test suite once (see Commands). The last cloud session did not re-run the whole suite after its final fix.
3. Play the Misty Stair by hand:
   - Make a Nine Peaks character and enter the route.
   - Fight while dodging, win, then walk on to stop 2.
   - Confirm three things: no teleporting, no freeze, and the creature on the road is the enemy you fight.
4. Then work the queue below, in order.

## Queue (the user's priorities)
1. **Game-style fight HUD.**
   - On screen during fights and exploring: HP, resource, potions, a technique bar and enemy health.
   - The bottom text box (`#panel` dock, `play/ui.js`) should show only for talking, shops and menus, not all the time.
   - Art pieces: `docs/art-packs/PART-3.md`, section I.
2. **Towns that feel real.**
   - Tighter layouts: narrow streets and side alleys, fewer open squares.
   - Proper roads with kerbs and edges, town walls and gates, fences and hedges, street clutter.
   - Animals, and townsfolk doing things.
   - Themed nooks to explore.
   - This applies to Cindergard's capital and Cloud Gate first.
   - Layout code: `play/towns.js` and `play/town.js`. Art: `docs/art-packs/PART-7.md`.
3. **Running "ghost".** The user still sees a raised ghost frame while running in towns.
   - Already ruled out: foot lines (they match in every strip), your own presence marker (filtered out), and the breathing tween (already fixed).
   - Next suspect: `img.rest()` in `heroArt` (`play/art.js`) firing between walk frames.
4. **Hidden caves in the Nine Peaks**, then Region 2 (the Jade River Gorges) once the Part 4 art lands. The full plan is `docs/NINE_PEAKS_PLAN.md`.
5. **Later:** being able to enter most buildings (interiors are in Part 7, section G).

The user's open questions:
- Whether to keep the name "The Nine Peaks".
- Whether the Nine Peaks keeps the four shared classes.
- Which kingdoms 3 and 4 will be (ideas: the Gate Lands, the Wilds, the Academy).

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
