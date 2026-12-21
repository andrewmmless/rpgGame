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
Real-time fights, HUD, Path screen (meditate, break through), realm names with Layer and Combat Power, mastery rank names, Cindergard ranks, touch controls, stay-signed-in fix, delete heroes, Area map and World map, Nine Peaks regions 2-4, side stories, hidden caves, full test suite passing.

## Now
1. **Finish integrating the Part 8 and 9 art** (buildings, interiors, landmarks, mounted heroes and the painted world map are done; terrain tiles, bridges, grazing horses and the stamina bar remain) (mounted heroes, terrain tiles, bridges, landmarks, buildings, interiors, continent map, UI). Register it, wire it in, test in the browser, phone check. See `docs/CLAUDE_ART_HANDOFF.md`.

## Next (in this order)
2. **Natal treasure and a small set of path items:** one bonded weapon that grows with you and shows beside you, plus one accessory slot (a charm). Items have unique effects, not just stats, and there are few of them. Nine Peaks: jade talisman and sword spirit. Cindergard (Faith path): a holy symbol, prayer beads and a relic that unlock or strengthen rites.
3. **Realm abilities and visible power:** one new ability and one aura per realm, enemies react to higher realms, aura off switch.
4. **The world reacts:** NPC recognition lines by realm and reputation, one far landmark per region.
5. **Towns:** tighter streets, walls and gates, animals, townsfolk doing things, themed nooks. Cindergard capital and Cloud Gate first.
6. **Each area plays differently:** one signature rule per region.
7. **Path-aware co-op loot,** then trading.
8. **Cindergard Faith path** (parity), with its own genre.
9. **Choices:** a few origins, one physique, a few elements.

## Later
Technique grades, artifacts, alchemy and refinement, sect management, orthodox or demonic reputation, companions, secret realms, Sacred Domain realms, new kingdoms (Gate Lands, Wilds, Academy), estates.

## Skipped on purpose
Full NPC life simulation, reincarnation, daily timers and energy gates, a 2^n power curve.

## Known issues
Running "ghost" frame in towns (next suspect `img.rest()` in `heroArt`). Open questions: keep the name "The Nine Peaks"? Which kingdoms are 3 and 4?

## Reference docs
`docs/POWER_SYSTEM.md` (power design), `docs/CULTIVATION_V2.md` (cultivation rules), `docs/DESIGN_REVIEW.md` (verdicts on the inspiration notes), `docs/HANDOFF.md` (what changed, session by session).
