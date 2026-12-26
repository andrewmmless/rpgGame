# Decisions

Lasting choices and why, newest first.

- **2026-12-26: A fight shows four techniques and the ultimate.** Claude recommended it on 2026-12-22; done under Andrew's
  "auto approve everything". A saved loadout picks the four.
- **2026-12-26: Build the Wilds now** (Andrew: "when you get there you can build the wilds"). It stays hidden from players
  until it looks right.
- **2026-12-26: A bigger continent, about 3 times the area** (Andrew asked for the plan; timing left to Claude).
- **2026-12-26: Simple and nice looking, not over-Chinese** (Andrew). The Nine Peaks keeps a light martial-arts flavour:
  fewer pagoda roofs, lanterns, red and gold and ornament; calm, readable scenes. Applies to all new art.
- **2026-12-25: Medium difficulty, overlevelling allowed.** Not too easy, not Elden Ring hard. Spending time to outlevel a
  wall makes it easier but is slower than moving on, and must not be boring.
- **2026-12-25: Claude may push tested work live when it sees fit** (Andrew, during the long build), and reports errors.
  Anything that could lose saves, change the database, break login or delete data still waits for him.
- **2026-12-25: Art can change gradually.** If the style changes, mixed old and new art is fine; no full redraw first. New
  pieces go live as they arrive, most-seen first, one screen or area at a time.
- **2026-12-25: A sandbox life sim, not a quest list.** Andrew hates quests and likes sandboxes, but needs enough direction
  to know what to do. New content is things to do at will (outside fighting too) with a light guide, not side-quest chains or grind.
- **2026-12-25: Art style comparison** (settled 2026-12-26). Clean hand-painted 2D was compared with outlined pixel art;
  Andrew chose outlined pixel art. See the 2026-12-26 art direction decision below; only the phone-size animation test remains.
- **2026-12-25: Non-stop, no-asking work only when Andrew says so in that chat.** While it is on, keep working and push without
  asking, and plans waiting only for an OK are approved.
  Anything that could lose saves, change the database, break login or delete data still waits for him.
- **2026-12-25: The repo is now `wayfarer`** (it was `rpgGame`). Andrew renamed it; GitHub forwards the old address.
- **2026-12-24: Hero stats live in the save as `stat:` flags,** not a new table, so there was no database change. The playtime
  heartbeat doesn't raise the save version, or open tabs would go stale. Claude's choice.
- **2026-12-24: Walk-in towns are street plans written as data** (`town-plans.js`). Buildings stand in rows with the door on the
  street below, so no door is hidden. Heroes walk behind buildings, which fade. Claude's choice; Andrew has not reviewed the look yet.
- **2026-12-23 (decided in an earlier planning chat, saved now): Grind and story stay separate.** Heroes can level and farm
  gear whenever they like, and finishing a story beat opens more (areas, quests, rank-ups) instead of gating the grinding. Real
  quests come from townsfolk, not from a board that hands out a checklist. The noticeboard is for small jobs only. This agrees
  with "no mandatory quest grinding" and "no auto-scaling" in `AGENTS.md`.
- **2026-12-23 (same chat): Hosting address.** The wayfarer.gg domain had not been bought. The free `.onrender.com` address was
  the fallback, with a free `is-a.dev` subdomain as another option. Render's own usage was far under every free limit.
  Check Render for what is live now.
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
  passes. Andrew confirmed this on 2026-12-23; `AGENTS.md` now says so.
- **2026-12-23: Use the standard project files.** The same files in every project, so any AI knows what goes where.
- **2026-12-21 (saved 2026-12-23): Power options stay optional depth.** An evolved technique (30 uses of a starter move)
  replaces its parent in the default loadout, so the hotbar never grows. Taught techniques (two per class per homeland, from a
  town teacher or a page) only show in a custom four-slot loadout, so plain play never needs a menu. Blessing and Valour are
  sidegrades that last 3 or 5 victories. Andrew's rule behind it: depth is fine if the simple choice is never worse.
- **2026-12-21: Only `/api` is `no-store`.** Spring Security marked every response `no-store`, so each visit re-downloaded about
  2.5 MB. Static files get their own caching rules.
- **2026-12-21: Report failures, not successes.** When work goes fine Andrew wants only what failed or couldn't be fixed, plus a
  push notification when a long job finishes.
- **2026-12-21: Tried and dropped (ground):** squeezing 128 px sheet cells into 48 px tiles (looked like wallpaper), turning
  ground cells (tips plants and waves sideways), and a third blending layer (washed out the colour). A sheet cut into 16
  cells also showed a visible lattice; Part 11's seamless ground-v3 replaced it.
## 2026-12-26 · Art direction: outlined pixel art
- Andrew compared a hand-painted and an outlined pixel hero and chose outlined pixel, refined: slightly chunkier without
  being chibi; strong silhouettes readable on phones; muted colours with one accent per class; rich painterly-pixel
  environments; more detailed hand-painted portraits; expressive combat without heavy glow or clutter.
- Keep existing assets. Before making many new ones, test the new hero's walk and attack at real gameplay size.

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
