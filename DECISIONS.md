# Decisions

Lasting choices and why, newest first.

- **2026-12-23: Port feats, music and weather; drop Fury and daily bounties.** They come from an unmerged branch. Andrew's
  rule was to keep what fits: Fury overlaps Flow, and daily bounties break "no daily timers".

- **2026-12-23: What fights and progression should feel like** (Andrew's notes, brought over from ChatGPT):
  - Each realm feels clearly stronger. Any grinding shows visible progress, and quests are never forced.
  - Every technique has a clear job. Group attacks and single-target attacks both matter.
  - Hard fights are hard because of skill, not huge health bars or enemies that dodge everything.
  - Few controls and menus. Magic Emperor is an inspiration, but the system stays simple.
  - The art should never look like a cheap, generic cultivation game.
- **2026-12-22: Combat timing** (the numbers are in `src/RealTime.java`):
  - Co-op keeps a steady enemy beat. With the varied solo rhythm, pairs who only mashed attack won every contract.
  - Blows in a two-hit enemy combo are weakened. At full strength they broke `PacingTest`.
  - Chained swings keep the old damage rate, so the finisher adds feel, not power.
- **2026-12-22: Town scale.** The capital is a huge city with endless shops. Villages are smaller and plainer. The ground
  stays calm, and the whole map may be redone if that makes it look better.
- **2026-12-22: No widescreen, side-art or stretched-view setting.** Andrew said to drop it.
- **2026-12-22: Tried and dropped:** border strips between biomes (colours clash), rotated road brushes (look like fish
  scales), and Phaser timers for timed presses (they stretch when the game runs slowly, so use clock time).
  Also dropped: bond info as plain `<p>` lines (the panel is drawn on the canvas from buttons, so they never showed), a thin
  red edge glow for low health (drew partly off-screen on the wide canvas; a full-screen pulse replaced it), and JVM flags
  for faster server start (no gain, about 12 s locally).
- **2026-12-22: How Andrew wants to work** (said in that chat): keep replies short and say only where feedback is needed;
  keep working without asking for approvals; pushing to `main` and `rework` was allowed without asking once the full suite
  passes. `AGENTS.md` (newer) still says to ask before pushing to both, so that rule stands until Andrew decides.
- **2026-12-23: Use the standard project files.** The same files in every project, so any AI knows what goes where.

## 2026-12-21: what to take from outside ideas
Verdicts on the notes in `docs/ideas/`. Unbuilt "yes" and "later" ideas are in `docs/MASTER_PLAN.md`.
- **Adapt, small:** one physique and a few elements, as a bonus and not a second progression tree. Pills and weapon refinement only. Secret places: fewer, each with one unique reward.
- **Not everyone worships you:** townsfolk react to your strength, but some don't care.
- **No full townsfolk simulation:** large cost, little visible effect. A few scripted rivals instead.
- **No forced reincarnation, daily timers or energy gates:** they break persistent progress.
- **No free-form estate building:** one home that upgrades, later.

## 2026-12-21 (moved from `docs/MASTER_PLAN.md`)
- Each kingdom gets its own classes (about 3 each), so every homeland plays differently. Basic controls (move, strike, dodge) stay shared.
- Order: finish the Nine Peaks first (its own classes, qi combos), then the Wilds (beast companion, tracking, Seasons ladder).
- The Wilds is kingdom 3.
- The Academy is a shared city, not a homeland: every hero visits it for co-op, trading and cross-kingdom teachers. No classes or ladder of its own.
- Gate Lands: proposed as the shared endgame. Not decided yet.
- Full plan for the classes, the Academy, the Wilds and the Gate Lands: `docs/NEW_AREAS.md` (Nine Peaks classes in `docs/NINE_PEAKS_CLASSES.md`). Art: Part 11 (rework) then Part 12 (new).
- Cindergard classes: Holy Knight, Flamebinder, Priest, Inquisitor (existing art). Cindergard techniques renamed around the Sacred Flame (applied).
