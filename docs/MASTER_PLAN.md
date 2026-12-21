# Master plan (one list, in order)

This replaces the scattered queues in the other docs. When docs disagree, this wins. Each step says what it is in one line. Detail lives in the linked doc.

## Principles (so everything stays balanced)
- **Fun first.** Every feature must pass the feature test in `docs/DESIGN_REVIEW.md`.
- **Keep it simple.** One ladder, one resource, one trial per kingdom. No random failure, no extra currencies, no daily timers.
- **Never lose progress.** Saves migrate; failure is mild.
- **Two kingdoms, two feels.** The Nine Peaks (cultivation) leads; Cindergard (holy) catches up later, not by copying.
- **Big map stays.** Not overly cozy: dangerous roads, tight towns, a huge world.
- **Every area has checks.** See "Checks and balances" in `CLAUDE.md`.

## Done
Real-time fights with Flow, charged strikes, ultimates and boss spirit shields; technique mastery, evolutions and teachers; HUD and touch controls; Path screen, realms and Cindergard ranks; Faith, Rite of Mending, Orders and the Vigil; origins; charm slot and the natal weapon; realm techniques at 25 and 45 and the power aura; one signature rule per region; path-aware co-op loot; the continent with Nine Peaks regions 2-4, side stories, hidden caves, landmarks and the ferry; walk-in buildings and interiors; the tidy, speed and phone pass (2026-12-21).

## Now
1. **Part 10 art (waiting on ChatGPT):** technique effects, ultimates, hero attack strips, natal weapon stages, seamless ground variants (F) and painted map scenery (H). Wire each part in as it lands.
2. **Towns that feel real:** tighter streets, walls and gates, animals, townsfolk at work, themed nooks. Cindergard capital and Cloud Gate first. Needs a layout plan before code.

## Next (in this order)
3. **Play-test the new regions end to end:** routes 15-23, side stories, caves and the ladder in the browser, both kingdoms, phone included.
4. **Nine Peaks endgame:** the conclave ladder and Heaven's Ladder; region-specific pills and manuals.
5. **Cindergard Faith path, second half:** more rites, so Faith feels like its own genre.
6. **Trading between players.**
7. **Choices:** one physique and a few elements (origins are done).

## Later
Technique grades, artifacts, alchemy and refinement, sect management, orthodox or demonic reputation, companions, secret realms, Sacred Domain realms, new kingdoms (Gate Lands, Wilds, Academy), estates.

## Skipped on purpose
Full NPC life simulation, reincarnation, daily timers and energy gates, a 2^n power curve.

## Known issues
None open. Open questions: keep the name "The Nine Peaks"? Which kingdoms are 3 and 4?

## Reference docs
`docs/POWER_SYSTEM.md` (power design), `docs/CULTIVATION_V2.md` (cultivation rules), `docs/DESIGN_REVIEW.md` (verdicts on the inspiration notes), `docs/HANDOFF.md` (what changed, session by session).

## Decisions (2026-12-21)
- Each kingdom gets its own classes (about 3 each), so every homeland plays differently. Basic controls (move, strike, dodge) stay shared.
- Order: finish the Nine Peaks first (its own classes, qi combos), then the Wilds (beast companion, tracking, Seasons ladder).
- The Wilds is kingdom 3.
- The Academy is a shared city, not a homeland: every hero visits it for co-op, trading and cross-kingdom teachers. No classes or ladder of its own.
- Gate Lands: proposed as the shared endgame. Not decided yet.
- Full plan for the classes, the Academy, the Wilds and the Gate Lands: `docs/NEW_AREAS.md` (Nine Peaks classes in `docs/NINE_PEAKS_CLASSES.md`). Art: Part 11 (rework) then Part 12 (new).
- Cindergard classes: Holy Knight, Flamebinder, Priest, Inquisitor (existing art). Cindergard techniques renamed around the Sacred Flame (applied).
