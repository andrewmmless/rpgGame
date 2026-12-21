# Combat v2 (real-time fights)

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
- Next, not built: sect library ranks and master NPCs that teach one signature technique each; enemy drops of manuals.

## Not built yet (in priority order)
1. Technique mastery for class techniques (stars from use, like manuals) with one visible upgrade at 3, 6 and 10 stars (more hits, wider arc, lower cost).
2. Charged strike (hold) for finishers; show a ring while charging.
3. Natal weapon stages (more floating blades at each realm) tied to the aura.
4. Enemy types that favour a kind (armoured: pierce; shielded: sustained). `Weakness.java` and `BossCounters.java` already exist and can carry this.
5. Spiritual shield on bosses with a clear break moment.
6. Co-op real-time uses its own rules; Flow is solo only for now.

## Deliberately left out
Toggles, channeling, summons, twelve martial paths, hidden elemental maths, many keybinds, training-dummy grinding. They are in the ideas file if we ever want them.
