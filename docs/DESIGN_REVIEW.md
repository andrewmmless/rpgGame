# Design review: what to take from the modpack notes and the genre survey

Two inspiration documents (a cultivation modpack brief and a survey of successful games) were reviewed against what Wayfarer already has. Verdicts: **Yes** (build), **Adapt** (take the idea, simplify), **Later** (good, but after the core), **No** (skip).

## What the game already does well
Real-time dodge combat, a clear realm ladder with a trial, sects and manuals that gain stars with use, hidden caves, two kingdoms with different feel, a huge walkable map, co-op, phone controls, a Path screen and world map.

## Weaknesses (honest)
1. **Power is mostly numbers.** Realms add +4% and manuals add stars. A breakthrough does not change how you fight or look.
2. **Equipment is flat.** Weapon and armour only, no bonded gear, no artifacts with unique functions.
3. **Little reason to roam.** Towns and routes are good, but the open map has few discoveries that change your build.
4. **Cindergard lags** the Nine Peaks in depth.
5. **No reaction to your strength.** NPCs treat a level 1 and a level 80 hero the same.

## Verdicts
| Idea | Verdict | Why and how |
|---|---|---|
| Natal treasure (a bonded weapon that grows with you) | **Yes, top priority** | Fixes weakness 2 and 1 together. One bonded weapon per hero, grows with kills and mastery, evolves visually, floats beside you at the Profound Heaven realm. Cindergard version: a consecrated blade or relic. |
| Technique mastery ranks | **Yes, started** | Manual stars already exist; the Path screen now names ranks (Novice to Transcendent; Divine reserved). Next: each rank unlocks a stronger version or new effect. |
| Realm abilities that change play (flight, shield, domain) | **Yes** | One new ability per realm from `docs/CULTIVATION_V2.md`, reusing existing effects. |
| Visible power (aura, bigger effects, enemy reactions) | **Yes** | Aura per realm with an off switch, larger telegraph and impact effects, enemies flinch from higher realms. |
| NPC recognition | **Yes** | Dialogue lines gated by realm and reputation. Cheap and very rewarding. Not everyone worships you. |
| Heavenly tribulation at big breakthroughs | **Adapt** | Make the Heart Demon trial the template; late realms add a lightning-dodge fight. No hard failure. |
| Secret realms and inheritances | **Adapt** | Hidden caves exist. Add realm-gated sites with one unique reward each. Fewer, better. |
| Origins (sword prodigy, demonic survivor, etc.) | **Adapt** | Four to six origins at character creation, each a starting technique and small bonus, no lock-in. |
| Physiques and elements | **Adapt** | One physique choice, a few elements. Keep it a bonus, not a second progression tree. |
| Artifacts (bell, mirror, gourd, banner) | **Later** | After natal treasures. Start with three: shield, mirror, storage. |
| Sect management | **Later** | Make it optional and automated, and only after the core is solid. |
| Orthodox vs demonic path | **Later** | A reputation axis on top of sects, no new system. |
| Alchemy, refinement, formations | **Adapt, small** | Pills and weapon refinement only. Formations are Later. |
| Companions and beasts that evolve | **Later** | Fits the Wilds kingdom. |
| NPC simulation (ageing, rivalries) | **No for now** | Large cost, little visible effect. A few scripted rivals instead. |
| Mandatory reincarnation, daily timers, energy gates | **No** | Against the persistent-progress rule. |
| Building a personal estate | **Later** | A single residence upgrade, not free placement. |
| Elden Ring style landmarks | **Yes** | Each region gets one visible far landmark that invites exploration (see `docs/POWER_SYSTEM.md` regional rules). |
| Terraria style milestones | **Yes** | Each big breakthrough or boss unlocks several things at once (technique, item, place, enemy). |

## Phases
1. **Feel:** mastery ranks (started), realm abilities, auras, enemy reactions, hit feedback.
2. **Bond:** natal treasure, with growth, evolution and a floating-sword effect.
3. **World reacts:** NPC recognition by realm and reputation, landmarks, realm-gated hidden sites.
4. **Choice:** origins, one physique, elements.
5. **Depth:** artifacts, alchemy and refinement, Cindergard parity (Faith path).
6. **Faction:** optional sect management, orthodox or demonic reputation, companions.

## Feature test (apply before building anything)
Does it make the game more fun, strengthen the fantasy, connect to what exists, will it be used, stay interesting for hundreds of hours, and is the cost worth it? If it fails several, cut or simplify it.
