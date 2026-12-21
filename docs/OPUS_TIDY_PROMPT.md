# Prompt for the Opus tidy, optimise and quality-of-life pass

Copy everything below the line into a fresh session on branch `claude/keen-edison-zck6zy` (or its successor).

---

You are joining **Wayfarer**, a browser RPG: Java 17 Spring Boot server in `src/`, Phaser 3 classic-script client in `resources/static/play/`, tests in `web-tests/`. Two kingdoms share one world: Cindergard (holy kingdom, order ranks) and the Nine Peaks (martial cultivation, realms). Fights are real time. Towns are walk-in. Co-op dungeons are for two players.

Read first, in this order: `CLAUDE.md`, `docs/MASTER_PLAN.md`, the last three sections of `docs/HANDOFF.md`, `docs/COMBAT_V2.md`, `docs/POWER_SYSTEM.md`. Then run `./mvnw -q package -DskipTests`, start the server (command in `CLAUDE.md`) and **play it for ten minutes as both a Cindergard hero and a Nine Peaks hero** before changing anything. A phone-size touch-emulated run is part of that.

## The job
A previous model built a lot quickly. Your task is to make it tidy, fast and pleasant, not to add features. Work in this order and commit after each step.

1. **Correctness sweep.** Read the recent diffs (`git log --stat -40`) with `/code-review` style attention. Look for: rules that live only in the client, flags set but never read, views that expose fields the client ignores, race conditions in `RealTime.java` and `CoopDungeon.java` (the co-op live path now has Flow too), save/restore gaps (anything stored in the `claimed` set or `Member.timers` must survive a save and reload), and test gaps for the recent systems: Flow and charge, boss Spirit Shield, the Vigil, Faith and Orders, mastery evolutions and taught techniques (`MasteryArts.java`), charms and natal weapons.
2. **Dead code and duplication.** `GameSession.java` is a very large file. Remove dead code and extract cohesive pieces (for example the Vigil, Faith and mastery commands) into their own classes **only where the move is mechanical and the tests stay green**. Do not redesign.
3. **Performance.** Profile the client in Playwright: the world map (`world.js`, `terrain.js` painted ground chunks, `worldmap.js` fog), town scenes, and the live fight (`live.js`, `moves.js`). Targets: no frame over 50 ms during walking, no per-frame allocations in `update()` loops, art loaded on demand (nothing preloaded that is not on screen), render-texture chunks destroyed off screen, no memory growth after 5 minutes of walking back and forth. Check server hot paths too (`view()` is built on every command; avoid rebuilding large structures that did not change).
4. **Quality of life.** The list below is a starting point; add what you find while playing. Keep every change small and optional.
   - Every screen reachable and readable on a phone (move pad, strike, dodge, charge, menus). The Build screen is long; group it and keep the loadout controls compact.
   - A fresh player must understand the first fight without reading anything. Check the first ten minutes of both kingdoms and cut every point of friction.
   - Remember settings (aura toggle, difficulty, loadout selection state) across reloads.
   - Clear feedback for every denied action (no silent buttons).
   - Co-op: Flow pips and costs visible, reconnect works, nothing hangs if a partner leaves mid-fight.
   - Consistent wording: Flow, Faith, Insight, Mastery, Stars. One name per idea.
5. **Visual consistency.** Anything that still looks code-drawn where ChatGPT art exists, or still shows a visible grid or repeating pattern on the ground, goes in `docs/art-packs/PART-10.md` with a precise brief. Do not draw filler art yourself unless it fixes a bug.
6. **Docs.** Update `docs/HANDOFF.md` with a section for this pass, add a `docs/history-highlights.json` entry for player-facing changes (then run `python3 scripts/update_history.py` and replace HEAD with the real short hash in a follow-up commit), and reorder `docs/MASTER_PLAN.md` so it matches reality.

## Hard rules (from `CLAUDE.md`, repeated because they matter)
- **Simple is never worse.** Every power option is a sidegrade. The default loadout and plain strike-and-dodge play must still clear every area, with no required menus. If a change makes the default path harder, revert it.
- No random failure, no extra currencies, no mandatory quest grinding. Failure is mild.
- Both kingdoms: a change to a shared system is checked with a Cindergard hero and a Nine Peaks hero. Phone check on every UI change. `node --check` on every edited client file. No console errors in Playwright.
- Server rule plus a test for every rule. The full suite (`./mvnw -q test`, about five minutes) must pass before every push; run it alone, never two Maven runs at once, and never `pkill -f mvnw` (it also kills the local server).
- No inline scripts in HTML (CSP `script-src 'self'`). Do not bring back enemy warning bars. No recreations of existing games. No real personal data in tests.
- Commit messages end with the attribution lines your session gives you. Never put model names in code or commits.
- Push your dev branch after each step. **Do not push to `main` or `rework`**; ask the user first. Only fast-forward, never force-push. No PR unless asked.

## Known loose ends (do these only if you are in the area)
Tighter towns (a layout pass, start with the Cindergard capital and Cloud Gate); trading between players; elements; terrain seams and blocky biome boundaries (waiting on Part 10 art); two unused bridge art pieces.

## How to report
When finished, list only: what you changed, anything you could not fix, and any decision the user must make. Keep it short. Send a push notification when you are done.
