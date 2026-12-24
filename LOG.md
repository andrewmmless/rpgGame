# Log

What was done and by which AI, newest first. Earlier work is in `docs/HISTORY.md` and `docs/OLD_LOG.md`.

## 2026-12-23 · Saved an earlier planning chat before deletion
- **By:** Claude Code
- The chat was a long planning session: a build-order roadmap, the Cindergard naming and rank lines, the grind-and-story rule,
  and hosting questions. Nearly all of it is already built or noted. Checked against the code: bulk selling with rare select and
  scroll kept, level-ups that heal only the gain, no item level cap below 100, sub-areas, four character slots, 6-character
  party codes, rival fights, NPC quests, the Endless Tower, and the three gathering areas under the chat's names.
- Added only what the notes lacked: two open decisions and a "may be done" item to `QUEUE.md`, and two lasting choices to
  `DECISIONS.md`. Left out the chat's sub-area and rank names, which the game already replaced with its own.
- **Checked:** notes only; no game files changed and no tests ran.
- **Pushed:** `claude/wayfarer-planning-chat-save` only.

## 2026-12-23 · Browser-check fixes sent live
- **By:** Claude Code
- Andrew approved it. Fast-forwarded `main` and `rework` to `claude/dazzling-tesla-t7iiwr` after the full test suite passed on
  the final code. The live site itself was not opened from the cloud session.

## 2026-12-23 · Repo notes organized
- **By:** Claude Code
- Andrew approved the list. Merged the capital blueprint into `docs/KINGDOM_MAP.md`, without its technical frame and build order
  (written for the old separate city map). Deleted 12 finished art prompt files: `ART_ASSETS` and packs G, H, I and Parts 2 to 9.
- Before deleting, checked every image name against the game: all of G to I and Parts 2 to 9 are in. The first packs had 16 unmade
  names; the 6 with no replacement are in `PART-12.md` section H, and the audio wish list is in `docs/MASTER_PLAN.md`.
- Added today's testing tips to `docs/BROWSER_CHECKS.md`.
- **Checked:** links, and that only notes changed. **Pushed:** `claude/dazzling-tesla-t7iiwr` only.

## 2026-12-23 · Browser checks of the untested screens, and the faults they showed
- **By:** Claude Code
- Combined the notes from `claude/amazing-cannon-q0p743` and `claude/keen-edison-zck6zy` on `claude/dazzling-tesla-t7iiwr`.
- **Fixed:** the Vigil foe was drawn as a bandit (now the mirror figure); the boss bar covered the hero's bars; labels on the
  Path screen overlapped their buttons; "Save loadout" was refused because every technique started selected; the ? and
  full-screen buttons covered the last fight slots (hidden in fights); phone controls covered the technique bar (now at the
  screen edges); the CHARGE button showed in co-op, where it does nothing; the co-op log covered the technique bar; some
  techniques had no icon; character creation used "Mage" where the kingdom says "Taoist".
- **Checked in a browser:** 3-step creation, Path, Build and loadout, the rites, the Vigil and Heart Demon fights won with a
  charged strike and a broken Spirit Shield, the touch charge button, co-op Flow pips, natal weapon stages 1 and 2, every
  technique kind, all four ultimates, and the technique poses of all eight heroes. Both kingdoms, desktop and phone size. The
  `kd` placeholder boxes did not appear: the sheet loaded each time. `RitesSim` was rerun: plain play still wins 100%.
- **Not checked:** real phones, speed, and natal stage 3. High-level heroes were made by editing throwaway local saves.
- **Tests:** full suite passed (214). Two small client edits (co-op log, CHARGE button) came during that run; the script and
  cache tests were rerun after them.
- **Pushed:** `claude/dazzling-tesla-t7iiwr` only. Not live.

## 2026-12-23 · Saved the combat-rework chat before deletion
- **By:** Claude Code
- Compared the chat with the notes; nearly all was already imported. Added three dropped attempts and Andrew's working
  preferences to `DECISIONS.md`. No requests were added to `QUEUE.md`: every open one is already there.
- **Checked:** notes only; no game files changed.
- **Pushed:** `claude/amazing-cannon-q0p743` only.

## 2026-12-23 · Saved the 2026-12-21 checklist chat
- **By:** Claude Code
- Everything that chat built is already on `claude/amazing-cannon-q0p743` (branch `claude/keen-edison-zck6zy` is fully inside it
  and inside `main`) and is described in `docs/OLD_LOG.md`: charged strike, boss Spirit Shield, the Vigil, technique evolutions,
  teachers and the four-slot loadout, co-op Flow, 3-step character creation, the Rites of Blessing and Valour, the loading
  pass (caching, gzip, loading screen), and wiring of Parts 10 A to H.
- Added only the open requests, decisions and failed attempts that the notes lacked, to `QUEUE.md` and `DECISIONS.md`.
- **Checked:** compared with the newest notes and code. Already fixed there: `blob:` in the CSP, versioned script and art
  caching, ground lattice and borders (Part 11), shore cells and painted Flow pips; the old `OPUS_HANDOFF_2.md` is gone.
  Notes only; no game code changed and no tests ran.
- **Pushed:** `claude/keen-edison-zck6zy` only.

## 2026-12-23 · Notes matched to the brain's standards
- **By:** Claude Code
- Renamed the combat and cultivation docs, split `DESIGN_REVIEW.md` between `docs/MASTER_PLAN.md` and `DECISIONS.md`, trimmed
  the old art wish list, and updated what is built in the design docs. Queued the unbuilt class mechanics.
- Deleted `tools/wayfarer-test-scripts.tar.gz` after saving what was useful in `docs/BROWSER_CHECKS.md`.
- **Checked:** links, and that no game file changed. Ran the saved helper against a local server in both kingdoms and at phone
  size, with no console errors. The Java tests were not rerun.
- **Pushed:** `claude/amazing-cannon-q0p743` only.

## 2026-12-23 · Imported the previous chat's handoff
- **By:** Claude Code
- Added what the notes were missing: the 2026-12-22 entry below, known problems and open requests in `QUEUE.md`, and combat
  choices in `DECISIONS.md`. Commits and the main combat numbers were checked against the repo; the known problems were not reproduced.

## 2026-12-23 · Notes cleanup
- **By:** Claude Code
- Removed or merged the old handoff, roadmap, checkpoint and plan files. Open work is in `QUEUE.md`, unbuilt ideas are in
  `docs/MASTER_PLAN.md`, shared rules are in `AGENTS.md`, and older session notes are in `docs/OLD_LOG.md`.
- Rewrote `README.md` and fixed links. The removed files are still in Git history.
- **Checked:** the full test suite passed before the cleanup (214 tests). Notes only; the game was not played.
- **Pushed:** `claude/amazing-cannon-q0p743` only.

## 2026-12-23 · Standard project files
- **By:** Claude Code
- Added `AGENTS.md`, `QUEUE.md`, `LOG.md` and `DECISIONS.md`. Moved open work and decisions out of `docs/MASTER_PLAN.md`.
- **Checked:** open items compared with the latest handoff notes and commits. Docs only; the game was not run.
- **Pushed:** `claude/amazing-cannon-q0p743`, `main` and `rework`.

## 2026-12-22 · Combat rework, big towns and town life
- **By:** Claude Code (entry added 2026-12-23 from its handoff; details in `docs/OLD_LOG.md`)
- **Art and loading:** Part 11 art, soft painted roads, blended biomes, script caching and a faster first screen (8.6 s to
  5.8 s locally).
- **Town life:** cooking, hands-on gathering and townsfolk bonds.
- **Towns:** a city-sized capital, village outskirts, painted paving and survey sites.
- **Combat:** strikes reach from any distance, three-hit chains with a finisher, quick and heavy enemy attacks, stagger,
  two-hit enemy combos, ranged foes, directional dodge, buffered techniques and danger cues. Co-op got the client-side parts.
- **Checked, as reported:** the full suite passed at `94b09a9`; bots cleared every area with all four classes in both
  kingdoms; screenshots in a slow cloud browser, including one phone-sized fight.
- **Not checked:** timing at real speed, a real ranged enemy, stagger in a browser, real phones, Render.
