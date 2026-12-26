# Wayfarer: rules for every AI

A browser RPG made of connected kingdoms: Cindergard, the holy kingdom, and the Nine Peaks, a martial cultivation kingdom
inspired by manhwa. It is one world, not a story game. Fights are real time, towns are walk-in, and there are two-player
co-op dungeons.

Read `docs/MASTER_PLAN.md` for the principles and an index of the design docs.

<!-- standard-files:start. Same text in every project. Change it in the brain repo's template/AGENTS.md first. -->
## Project files

| File | What goes in it | When to update it |
|---|---|---|
| `README.md` | For people: what this is and how to run it | When either changes |
| `AGENTS.md` | Rules, commands and layout for every AI | When Andrew sets a lasting rule or a command changes |
| `CLAUDE.md` | Loads `AGENTS.md`, plus Claude-only notes | Rarely |
| `QUEUE.md` | Only what is still open | Before starting a request, and when finishing or stopping |
| `LOG.md` | What was done and by which AI, newest first | With every finished piece of work |
| `DECISIONS.md` | Lasting choices and why, newest first | When Andrew makes a choice that affects later work |
| `docs/` | Long designs and plans | Only when something won't fit above |

Put each fact in one file. Don't create other handoff, roadmap, checkpoint or to-do files.

## Queue and log

1. **Starting:** pull, then read `QUEUE.md` and the newest few entries in `LOG.md`. If they disagree with the code, trust
   the code and fix the note.
2. **When Andrew asks for something, or mentions an idea or bug for later:** add it to `QUEUE.md` before starting, in
   their words, one item per request. Quick questions don't need an item.
3. **While working:** move the item to "In progress" with the AI and branch. If a new request arrives, queue it too;
   don't drop the old one.
4. **Finished and checked:** add a `LOG.md` entry and remove the item, in the same commit as the work. If only Andrew
   can check it, move it to "Waiting on Andrew" instead.
5. **Stopping early, or Andrew says "handoff":** write on the item what works, what's left and what already failed. Then
   commit and push.
6. **Never remove an unfinished item** unless Andrew says to drop it. End your reply with what is still open from the
   request.

Never put passwords or keys in these files. If the repo is public, keep personal details out too.

## If the brain repo isn't available
Skip this section if the `brain` repo is open in the chat.
- Keep replies short and plain. Search before opening files, and don't reread unchanged ones.
- Test before saying something works. Say what wasn't done.
- **"start":** read the queue and newest 3 log entries, check other branches for unfinished work, then recommend one next step
  and wait for an OK.
- **"handoff" or "close chat":** save open work to the queue and finished work to the log, push to a branch, then say what
  exists only in this chat.
- Push without asking, including to a live `main`, once it's tested. Ask first only if it could seriously break things (lost
  data or saves, database changes, broken login or app, anything hard to undo). Still ask before deleting anything.
<!-- standard-files:end -->

## What Andrew wants from the game
- **Non-stop work only when he says so in that chat** ("keep going", "don't stop"). It never carries over to a new chat.
- **Fun for tens of hours,** with more to do than fighting. Combat must feel great and not be a headache to grind, with
  clean, responsive controls.
- **Simple, nice graphics:** not a cheap mobile-game look, not blocky pixel-3D, not Pokemon style.
- **Borrow what works** from successful games without copying any one of them.

## Art sessions (one-command startup)

When Andrew says **"Wayfarer art"**, **"start art"**, or **"continue art"**, resume the art workflow directly, without asking him to copy a prompt into another chat. This is permission for the next queued art step only, not for non-stop generation or deployment.

1. Pull/check the latest remote branch `art/outlined-pixel-hero-test` (or a successor recorded in the queue); use that branch for the isolated art trial. Read the latest queue, log, decision and entire `docs/art-packs/STYLE.md`. Do not take another chat's in-progress work.
2. Use `docs/art-packs/HERO-ANIMATION-TEST.md` as the executable brief, and the exact official reference in its `references/` subfolder. If the reference is missing or ambiguous, request it once; never guess or substitute the existing live hero.
3. If no test sheets are saved, generate the four-frame walk with the reference using the available image-generation tool. Inspect it and save the original PNG under the exact name in the brief. On Andrew's "next", generate the four-frame attack with the same reference. If a sheet already exists, skip its generation. Use the full saved style block internally; do not return a prompt for Andrew to recopy.
4. When both sheets exist, test at actual gameplay size in an isolated local phone preview (portrait and landscape); save results in the queue/log, and report what still needs approval or real-device checking. Do not generate further art before the test passes. Keep existing assets untouched.
5. After the test passes, resume only the next requested queued art pack, following STYLE.md, file names, and the queue priorities. Batch when safe, minimise generation calls without cutting corners, and record exactly what was saved or skipped.
6. Commit and push finished art-source/notes to the art branch, verify the remote ref, and never force-push or deploy from the art test. Respect the shared Render limit. If a tool cannot generate or save images, clearly state the blocker; do not claim the file was saved.

## Design rule

Keep power systems simple: one ladder, one resource, one trial per kingdom. No random failure, no extra currencies, no mandatory quest grinding.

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
- **Simple is never worse:** any new power option is a sidegrade. The default loadout and plain strike-and-dodge play must still clear the area, with no required menus (see `docs/COMBAT.md`).
- **Docs and history:** `LOG.md` entry, `docs/history-highlights.json` entry for player-facing changes.

## Commands
- Build: `./mvnw -q package -DskipTests`
- Tests: `./mvnw -q test -DforkCount=3 -DreuseForks=true`. This takes about a minute. For failures, run `grep -l "<failure\|<error " target/surefire-reports/*.xml`.
- Run locally:
  ```bash
  java -jar target/rpg-game-4.1.0.jar --server.port=18080 --spring.web.resources.static-locations=file:resources/static/
  ```
  Then open http://localhost:18080/play/index.html. The static-locations flag serves the client files live, so you don't need to rebuild for client edits.
- Browser checks: Playwright with throwaway local accounts. `docs/BROWSER_CHECKS.md` has a ready helper. Register through `/api/register`, then create the character with `/api/character` and `{name, playerClass, homeland:'ninepeaks'|'cindergard'}`.
- After any client edit, run `node --check <file>` on each file separately; with several files it only checks the first.
- After any client script edit, also run `python3 scripts/version_scripts.py`: scripts are cached for a year under a content hash, and `ScriptVersionsTest` fails on a stale stamp.

## Layout
- **Server:** `src/` (Java 17, Spring Boot), `src/web/` (controllers).
  - `GameSession.java` holds all solo game commands and the view.
  - Other key files: `RealTime.java` (fight clock), `CoopDungeon.java`, `Cultivation.java` / `Ascension.java` / `SectLife.java` (Nine Peaks).
- **Kingdom data:** `resources/kingdoms/*.json`. Routes 0–11 are Cindergard and 12+ are the Nine Peaks. Areas are listed in `src/Area.java`.
- **Client:** `resources/static/play/`. These are Phaser 3 classic scripts that share globals; the load order is set in `index.html`.
  - Scenes: `route.js` (roads), `live.js` (real-time fight), `world.js` (map, with the walk-in towns: `town-plans.js` for the capital and Cloud Gate, `world-art.js` for the villages), `town.js` / `village.js` (older separate town scenes, whose panels are still used), `dungeon.js` and `coop-live.js` (co-op), `menus.js`.
  - Per-kingdom client data is in `play/kingdoms/`.
- **Art:** `resources/static/play/art/<folder>/`, listed in `play/art-manifest.js`.
  - `scripts/optimize_art.py` cleans and slices new art and writes the manifest.
  - ChatGPT makes the art from `docs/art-packs/`, starting with `STYLE.md`. Parts 2-11 are delivered; Part 12 is not.
- **Tests:** `web-tests/` (the Maven suite). `tests/` holds older smoke scripts.

## Rules
- **Git and deploys:**
  - Work on branch `claude/amazing-cannon-q0p743` and push it after each piece of work.
  - Render deploys from the **`rework`** branch, not main.
  - Push `HEAD` to `main` once tested, without asking; push to `rework` only as below. Ask first only if it could seriously
    break things (lost saves, database changes, broken login or game). Only fast-forward, never force-push.
  - **Render build minutes** (free plan, 500 a month; Andrew never wants to get close). This replaces any instruction to push
    to `rework` more often:
    - Only pushes to `rework` build. Push there only when a finished, fully tested batch is ready for players, never after
      each small change.
    - At most 3 deploying pushes to `rework` a day, counting all chats. Check with `git log origin/rework` and Render's deploy
      list first. A real broken-game fix can go over; tell Andrew when it does.
    - Do follow-up commits (history hash, log, queue) before that push, in the same push.
    - If a push to `rework` changes nothing players see (docs, notes, tests), put `[skip render]` in the last commit's message.
    - If Render is connected, check this month's builds now and then, and warn Andrew if it looks past 300 minutes.
  - The Dockerfile builds with `-DskipTests`, so Render doesn't run the tests. Always run `./mvnw -q test` and confirm it
    passes before pushing to `rework`.
  - Before pushing, run `git fetch origin <branch> && git merge --ff-only FETCH_HEAD`.
- **Commit messages:** never put model names in commits or code.
- **History entries** for player-facing changes:
  1. Add an entry to `docs/history-highlights.json` (key `highlights`, fields title/commit/tags/text) with `"commit":"HEAD"`.
  2. Run `python3 scripts/update_history.py`.
  3. In a follow-up commit, replace HEAD with the real short hash.
- **Finished work** gets a `LOG.md` entry. `docs/OLD_LOG.md` is the record up to 2026-12-22; don't add to it.
- **Client code:** no inline scripts in HTML. The CSP is `script-src 'self'`.
- **Things not to bring back:** the enemy warning bars, and code-drawn art wherever ChatGPT art exists.
- **Writing:** keep dialogue short and in character.
- **Originality:** no recreations of existing games.
- **Privacy:** no real personal data in tests or requests.
