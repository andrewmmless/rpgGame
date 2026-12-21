# World plan: a big manhwa-style world

Status: agreed direction, 2026-12-20. Built so far: the shared systems in section 2 and the first Nine Peaks slice (section 8, step 3).

## 1. The idea in one paragraph
Wayfarer is **one connected world**, not several games in one. It is made of kingdoms inspired by the kinds of worlds popular in manhwa: holy empires, martial cultivation, monster gates, endless towers.
- **Your homeland sets your power system; your class sets how you fight.** A Warrior born in Cindergard is a Holy Knight with Vows and Radiance. A Warrior born in the Nine Peaks is a Saber cultivator with realms and breakthroughs.
- **One shared level (1–60)**, so gear, co-op and balance work everywhere.
- **Home regions, then shared lands.** Each kingdom has a home region for about levels 1–15, with its own opening and power system. Then everyone meets in shared frontier lands. Cindergard's Woods is its home region; the Caves, Ruins and Spire become the first shared lands.
- **Mixing powers is the late game.** Around level 60 you can study another kingdom's system: a holy knight who learns qi, or a cultivator who swears a vow.

Story stays light: short scenes that set the mood, never a chapter you have to follow.

Everything is original: names, characters, art and rules. We borrow broad genre ideas (sects, realms, breakthroughs, holy orders, gates), never a specific series' characters, names or signature systems.

## 2. What every kingdom shares (already built)
- Levels 1–60 (the engine allows up to 100), the combat engine (now played in real time: wind-ups read and dodged), abilities and cooldowns.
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
- The character creation screen shows a card per homeland: its pitch and its power system.
- Each homeland has a home region for about levels 1–15, with its own opening, guided first fight and hub village.
- Clearing your home region opens the road to the shared lands (today: Stonefang Caves onward) and to the other kingdoms. You keep your level, gear and coins wherever you go.
- Your homeland's power system grows with you everywhere. Learning a second kingdom's system is a late-game path (not built yet).
- Technical shape:
  - The kingdom data files list each kingdom's regions.
  - `Kingdoms` stores your origin (`origin:<id>`) and where you are now.
  - Route unlocking works per kingdom. The first shared route opens when any home region is cleared.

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

- **Chosen tuning:** the first wall is 1.8× your health and 1.1× your attack; later walls are 2× and 1.2×. A second pass without any gear showed that 1.2× attack at the first wall beat an ungeared Cleric even with careful play, so the first wall uses 1.1×. With these values, careful play wins for every class with or without gear, and mashing Attack always loses. The duel tests reading the demon's wind-ups, not luck.
- **Finding:** combat has almost no randomness, so outcomes are all-or-nothing. Breakthroughs should test a skill (reading the pattern) and failure must stay cheap. Pills and Insight should be the preparation that makes a hard wall winnable, rather than a dice roll.

## 8. Proposed build order
1. **Nine Peaks first slice** (built first, at the user's request):
   - Choose a homeland at character creation.
   - The Cloudfoot home region: 3 routes, levels 1–15, and the Cloud Gate village hub.
   - Realms and stages, meditation and Insight, the four sects, two manuals with mastery.
   - The first Heart Demon breakthrough at level 10.

   Playtest, then build the rest.
2. **Cindergard holy rework:** names, Vows and Radiance.
3. **Shared lands for everyone:** make the Caves, Ruins and Spire read as neutral frontier, with story steps that do not assume a Cindergard origin.
4. **Nine Peaks beyond the home region:** realms 2–6, hidden caves, a second region. Built: sect missions, merit, the sect treasury with spirit pills, three more manuals and the Training Yard tournament ladder.

## 9. Open questions for the user
- The cultivation kingdom's name ("The Nine Peaks" is a placeholder).
- Should martial paths ride on the four classes, as proposed, or should the Nine Peaks have its own classes?
- Tournament ladder: duels against game-controlled copies of real players' builds (proposed, safe), or live player-versus-player later?
