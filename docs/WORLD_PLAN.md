# World plan: a big manhwa-style world

Status: proposal, 2026-12-20. Nothing here is built yet except the shared systems listed in section 2.

## 1. The idea in one paragraph
Wayfarer becomes one large world made of several kingdoms. Each kingdom has its own **power system** and its own **reason to play**, inspired by the kinds of worlds popular in manhwa: holy empires, martial cultivation, monster gates, endless towers. You **choose where to start** when you create a character. Later you can travel, keeping your level and gear, and every power system you learn stays with you. That way a holy knight who later learns cultivation plays differently from a pure martial artist. Story stays light: short scenes that set the mood, never a chapter you have to follow.

Everything is original: names, characters, art and rules. We borrow broad genre ideas (sects, realms, breakthroughs, holy orders, gates), never a specific series' characters, names or signature systems.

## 2. What every kingdom shares (already built)
- Levels 1–60 (the engine allows up to 100), the turn-based combat engine, wind-up and defend reading, abilities and cooldowns.
- Gear, rarities, upgrades, the forge, gathering and crafting.
- Routes of 5 stops with a hazard per route, region bosses with their own mechanics, bounties and rematches.
- Co-op dungeons, villages with residents, side requests, the quest tracker.
- Kingdom data files (`resources/kingdoms/*.json`) and the kingdom list. The server already accepts more than one kingdom, and a trial kingdom played 8 routes cleanly.

A kingdom adds three things on top: **theme** (names, art, enemies), **its power system**, and **its signature activity**.

## 3. Cindergard: the Holy Kingdom (rework of what we have)
**Pitch:** be the knight in shining armour. Protect people, hold the line, smite the undead and the dragon.

**What changes**
- The Ward becomes the **Sacred Flame** (the "cinder" in Cindergard), kept by the Church of the Flame. The broken pact, the stolen ward-stones and Ashwing all stay; they now read as a holy kingdom that lost its fire.
- Class names inside Cindergard:

  | Class | New name |
  |---|---|
  | Warrior | Holy Knight |
  | Cleric | Priest, rising to Saint |
  | Mage | Flamebinder (fire becomes holy fire) |
  | Rogue | Inquisitor |

  Promotion ranks follow (for example Squire → Knight → Paladin → Templar → Knight-Commander).
- **Power system: Vows and Radiance.**
  - **Vows:** at the chapel you swear up to two vows. Each one gives a power with a rule:
    - *Vow of the Shield:* escort and rescue objectives count double, but you can never flee.
    - *Vow of Zeal:* +20% damage against undead, demons and dragons, −10% defence.
    - *Vow of Mercy:* heal yourself and your co-op partner after each victory, but you cannot use poison.
    - *Vow of Poverty:* you earn devotion instead of coins from bounties.

    Breaking a vow's rule ends it until you re-swear it at the chapel.
  - **Radiance:** a meter that fills when you protect people: escort and guide actions, rescued miners, a defended co-op partner. When it is full, you can spend it on **Judgement**, a holy strike, or **Sanctuary**, a group heal.
- **Signature activity:** protection missions. Most of the current route hazards (convoy, miners, families, the company) are already about protecting people, so they gain Radiance.
- **Best for:** players who like being the hero, supporting in co-op, and big boss fights.

## 4. The cultivation kingdom (new): working name "The Nine Peaks"
**Pitch:** start as a nobody with no talent, train, break through realm after realm, and climb the martial rankings until people whisper your name. Your reason to play is power, not plot.

**Realms instead of plain levels**
Levels 1–60 stay underneath, so all of the existing balance still applies. Each block of 10 levels is a **realm**, and each level is a **stage** inside it:

| Realm | Levels | Route fights in this realm (simulated) |
|---|---|---|
| Third-rate | 1–10 | about 54 |
| Second-rate | 11–20 | about 65 |
| First-rate | 21–30 | about 78 |
| Peak | 31–40 | about 90 |
| Transcendent | 41–50 | about 103 |
| Mystic | 51–60 | about 103 |

**Breakthroughs.** At stage 10 of a realm your experience stops. You hit a wall. To break through you need **Insight** and must win a **Heart Demon duel** against a dark copy of yourself. Insight comes from meditating, from mastering a manual, and from beating stronger foes. Winning gives the realm jump with a visible burst of power. Losing is cheap: you lose some Insight and can try again. **Spirit pills** made from gathered herbs (existing crafting) weaken the demon by 10%.

**Martial arts manuals.** Techniques drop as manual loot, for example "Seven Steps of the Drifting Cloud" (footwork that dodges heavy strikes). Each manual has **mastery stars (1–10)** that grow when you use it. Five stars unlocks its secret technique, and ten stars makes it a finishing move.

**Sects.** At stage 5 you join one sect. Each sect sets your style and your reputation (orthodox or unorthodox):
- **Azure Crane Sword Sect:** sword arts, speed, counter-attacks.
- **Iron Bell Monastery:** body tempering, defence, punishing heavy hits.
- **Crimson Lotus Cult:** forbidden arts that drain life. More powerful, but forcing a breakthrough risks **qi deviation**, a temporary weakness.
- **Hundred Venoms Valley:** poisons and hidden weapons.

**Classes become martial paths:**

| Class | Martial path |
|---|---|
| Warrior | Saber path |
| Mage | Palm and qi arts |
| Cleric | Monk path (body and healing qi) |
| Rogue | Hidden weapons |

**Signature activities**
- The **Martial Tournament ladder**: ranked duels with a shared leaderboard (the "Heavenly Rankings"). Duels are against copies of real players' builds controlled by the game.
- **Hidden caves:** rare route events that lead to an old master's inheritance, such as a manual or an Insight surge.
- **Sect missions** instead of story chapters.

**Best for:** players who love watching numbers jump, collecting techniques, building a style and climbing rankings.

## 5. Later kingdoms (ideas, not committed)
- **The Gate Lands:** monster gates open across the cities. Hunters are ranked E to S, gates are random dungeons by rank, and you build a guild and run raids. This uses the existing co-op and dungeons.
- **The Endless Tower:** climb floors that change every run and rebuild your character each time. The existing `tower` command is a seed for this.
- **The Academy City:** a magic academy with exams, spell research, rival students and class rankings.
- **The Northern Wilds:** beast taming and mounted combat. Mounts already exist.

## 6. Choosing where to start
- The character creation screen shows one card per kingdom: its pitch, its power system and its difficulty.
- Every kingdom runs from level 1 to 60 at its own pace and has its own opening and guided first fight.
- Travel opens once you beat your kingdom's first region boss (around level 15). You keep your level, gear and coins. The power systems you learned stay with you, so mixing them is the late-game build variety.
- Technical changes needed:
  - Kingdoms become independent instead of chained. The level ranges in `src/Area.java` go per kingdom, `Area.recommendedFor` takes the kingdom, and `Balance.storyTarget` stops at the end of each kingdom.
  - The create command takes a starting kingdom. Existing characters start in Cindergard.
  - `unlockedBy` is replaced by a travel requirement.

## 7. Tests run on this plan
`docs/design-sims/HeartDemonSim.java` uses the real game classes: the level curve, the combat engine, all four classes, and equipment at each level.
- **Pacing:** the table in section 4. A realm wall comes roughly every 11–21 route runs, often enough to feel like regular big moments without being constant.
- **Heart Demon tuning:** 100 duels per class at levels 10, 20, 30, 40 and 50, with no potions. A careful bot (defends against wind-ups, uses abilities) is compared with a careless bot (Attack only).

  | Demon (compared with you) | Careful | Careless |
  |---|---|---|
  | Same health, 0.8× attack | 100% | 100% (too easy) |
  | 2× health, 1.2× attack | 100% everywhere except the Cleric at level 10 (0%) | 0% |
  | 1.8× health, 1.2× attack, level 10 only | 100% for all classes | 0% |
  | 2.5–3× health, 1.3–1.6× attack | many 0% results | 0% (too hard) |

- **Chosen tuning:** the first wall is 1.8× your health and 1.2× your attack; later walls are 2× and 1.2×. The duel then tests reading the demon's wind-ups, not luck.
- **Finding:** combat has almost no randomness, so outcomes are all-or-nothing. Breakthroughs should test a skill (reading the pattern) and failure must stay cheap. Pills and Insight should be the preparation that makes a hard wall winnable, rather than a dice roll.

## 8. Proposed build order
1. **Start anywhere:** independent kingdoms and a starting choice at character creation. Small; it builds on what is already in place.
2. **Cindergard holy rework:** names, Vows and Radiance. It improves the game that already exists and proves the "kingdom power system" layer.
3. **Nine Peaks first slice:** the Third-rate realm only (levels 1–10, 3 routes, 1 village with the sect gate), meditation and Insight, two manuals with mastery, and the first Heart Demon breakthrough. Playtest, then build the rest.

## 9. Open questions for the user
- The cultivation kingdom's name ("The Nine Peaks" is a placeholder).
- Should martial paths ride on the four classes, as proposed, or should the Nine Peaks have its own classes?
- Tournament ladder: duels against game-controlled copies of real players' builds (proposed, safe), or live player-versus-player later?
