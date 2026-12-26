# Combat (real-time fights)

Design goals (from the owner): cooler, customizable, **not complicated, not tedious**. Ideas came from `docs/ideas/03-murim-combat-and-ability-design.md`; most of that file is deliberately NOT used.

## The rule that decides everything: simple is never worse
Depth is optional and always sideways. A player who only strikes, dodges and uses the default four techniques must be able to clear everything the game asks for, and must never be locked out of power. Deeper choices (loadout swaps, mastery perks, origins, charms, a natal weapon build, combos with Flow) give more style and a higher skill ceiling, not more raw power than the simple path. Every new option needs: a default that is already good, no required menu, no number the player has to track in their head. Checks: a bot using only default techniques clears each area; options are tested as sidegrades.

## The loop in one line
Strike to build **Flow**, spend Flow on **techniques**, dodge at the last moment for a **counter**, and use your **ultimate** once per fight.

## What is built (server rules, all in the real-time fight)
- **Flow** (0 to 3 pips, `RealTime.FLOW_MAX`). A landed swing +1. A counter swing +2. A perfect dodge +1. Resets every fight.
- **Techniques spend Flow** (`Moves.flowCost`): quick openers 1, mid techniques 2, heavy finishers 2 (capped below a full bar). Resource-restoring Focus is free. This is what ends "unlock the strongest attack and spam it": the strongest move needs strikes first, and it still has its cooldown and resource cost.
- **Ultimates:** the level-45 technique of each class (`role=ultimate`) costs a full Flow bar and works once per fight.
- **Move kinds and roles** (`Moves.java`) tell the client what to draw: slash, bash, fire, ice, sky, pillar, blades, heal, guard, focus, stealth, poison; roles opener, finisher, defence, recovery, ultimate.
- **Area rules** (`RealTime.rule`): each region changes the dodge window and counter strength.
- **Loadout stays the existing four-slot pick** (customizable without a new menu). Origins (hardy, keen, swift), natal weapon, charms and sect manuals are the other customization.

## What the player sees (`play/moves.js`, `live.js`)
- A pip bar under the hero (◆◆◇). Technique buttons show their Flow cost and are greyed until you have it.
- Every technique plays its own effect by kind. Finishers shake the camera and freeze the frame for a moment (hit-stop). Ultimates add a screen flash, a banner and a bigger version of the effect.
- Effects are drawn stand-ins today. If painted art named `fx-move-<kind>` exists it plays instead (see `docs/art-packs/PART-10.md`).

## Unlocking techniques (kept simple)
- Class techniques open by level (existing). Realm techniques at 25 and 45 (the 45 one is the ultimate).
- Sect manuals (Nine Peaks) add techniques that gain stars with use (existing mastery, 10 stars).
- Teachers in town and first boss defeats give taught techniques. Not built: sect library ranks.

## Added since this was written
Technique mastery with evolutions, charged strikes, natal weapon stages, boss spirit shields, Flow in co-op, and the 2026-12-22 rework (chains, quick and heavy blows, stagger, two-hit combos). Numbers are in `src/RealTime.java`; session details are in `docs/OLD_LOG.md`.

## Not built yet
Enemy types that favour a kind of move in real-time fights (armoured: pierce; shielded: sustained). `Weakness.java` and `BossCounters.java` could carry this.

## Deliberately left out
Toggles, channeling, summons, twelve martial paths, hidden elemental maths, many keybinds, training-dummy grinding. They are in the ideas file if we ever want them.

## Read, Break, Finish (planned 2026-12-25; built 2026-12-26)

**Andrew (2026-12-25):** it must feel super fun and not be a headache when grinding; no trial needed first. So: ordinary
foes stay quick and relaxed (break in a few hits, finisher ends it; no tell ever has to be answered), elites and bosses use
the full system, and a setting switches back to today's fights.

**Feel is a requirement (Andrew, 2026-12-25: "good to use, clean, responsive and nice"):** a press shows on screen at once,
before the server answers, and a press made slightly early is remembered; tells read at a glance on a phone (colour plus
shape, for colour-blind players); nothing covers the fighters; every parry, break and finisher has its own sound, short
freeze and shake; no new menus. Test with a slow connection.

**Why fights feel flat:** every blow has the same answer (dodge when the ring closes), strike is pressed nonstop, and where
you stand hardly matters.

**Borrowed ideas:** Sekiro (a break bar that rewards good defence), Punch-Out!! (read the tell, pick the answer), Hades
(marked ground, a dash that matters), Octopath Traveler (each foe has a weakness that breaks it faster).

**The system, on the same three buttons:**

| The foe shows | Your answer | Reward |
|---|---|---|
| Orange flash: quick blow | Strike just before it lands (parry), or dodge | Parry fills the break bar a lot |
| Red flash: heavy blow | Dodge (cannot be parried) | Counter, some break |
| Blue glow: gathering power | Charged strike or a technique to interrupt | Big break, the move is cancelled |
| Marked ground | Walk or dash out | Free hits while it recovers |

- **Break bar** on every foe (today's boss shield grows into it). Full: the foe drops for 3 seconds and you land a
  **finisher**, one per class, using the class art's look.
- **Foe families** want different answers: armoured (break with charged hits), swift (parry), caster (interrupt).
- **Bosses** have two phases with their own patterns.
- **Co-op:** both fill one bar by reading (plain strikes do not); each has one finisher, the second hits harder.
- **Unchanged:** Flow, techniques, ultimates, class mechanics. No new buttons.
- **Simple is never worse:** dodging and striking still wins; reading just wins faster.
- **Lag:** the parry window is as wide as today's dodge window (about 450 ms), so a slow connection is not punished.

**Build order:** (1) one boss with all four tells, to try on a phone; (2) if it is more fun, all foes and the break bar;
(3) families, boss phases, co-op. Stop after step 1 if it is not clearly better.

## Next after stage 1: classes, weapons and areas that play differently (Andrew, 2026-12-25)

Same buttons, no big move lists. Three things differ:
- **Class rhythm:** each class's strike chain and charged strike behave their own way (quick chains, a heavy guard breaker,
  placed marks or traps, bursts from stealth), per homeland.
- **Three weapon types:** cut, crush, pierce. Each is better against one foe family (swift, armoured, caster) and breaks its
  bar faster. The wrong type still works (no penalty). Crafted and found weapons come in these types.
- **Areas** (built 2026-12-26): foes fight like their family (`Enemy.move`), so each region leans on the tells of the foes
  that live there, on top of its dodge rule. A new foe name must fit a family; `FamiliesTest` checks.

