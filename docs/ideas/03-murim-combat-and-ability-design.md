# Idea source 3: Murim RPG, martial arts, combat and ability design

Pasted by the user as inspiration for improving combat. Not a requirement: parts of it may be too complicated, and that is the reason it is kept as ideas only. The adapted plan is `docs/COMBAT_V2.md`.

---

My personal recommendation for your RPG
The four combat systems I would prioritize above everything else are:
Natal weapon progression
A signature sword that evolves throughout your entire adventure and eventually develops independent attacks.
Technique mastery
Learning a scripture should open an entire progression path, not just give you one attack.
Spectacular ultimates
Reaching a new cultivation realm should eventually allow attacks that would have seemed unimaginable at the beginning.
Situational abilities
Freezing, trapping, piercing, homing, defending and area damage should all have meaningful purposes.
These ideas build on the modpack's documented bonded swords, mastery-based formations, homing barrages and varied spell activation mechanics. The proposed control scheme, balance and implementation phases are my recommendations for your RPG, rather than exact replicas of the modpack.

document:
Murim RPG — Martial Arts, Combat and Ability System Design

Use the combat mechanics of the Xiaoxiang Cultivation World Minecraft modpack as inspiration for improving my existing RPG. Adapt these ideas into original abilities appropriate for our game's perspective, art style, controls and architecture.

The goal is to create a satisfying martial arts combat system with enormous long-term progression potential, without making it unnecessarily complicated.

## 1. Understanding the cultivation modpack's combat system

The modpack separates combat progression into several systems:

* Cultivation realm.
* Character attributes.
* Spiritual affinities.
* Cultivation techniques.
* Technique mastery.
* Learned spells.
* Equipped weapons.
* Natal treasures.
* Other spiritual artifacts.

A player can have an extremely high cultivation realm without having mastered their martial arts.

This is a great concept because becoming stronger involves more than increasing a single level.

However, all these systems need to interact clearly. The player should understand exactly why their attacks are powerful or weak.

## 2. How attacks are unlocked

In the modpack, abilities can be obtained through methods such as:

* Learning a martial arts manual.
* Reading an individual spell book.
* Increasing cultivation realm.
* Practicing a cultivation technique.
* Developing a natal weapon.
* Selecting an appropriate starting origin.
* Discovering rare inheritances.

Some abilities become available immediately after learning a book, while advanced techniques progressively unlock more abilities as mastery improves.

Our RPG should support multiple methods of discovering martial arts:

Sect libraries: Joining a sect grants access to its teachings. Higher sect ranks grant access to more prestigious techniques.

Martial masters: Powerful NPCs can teach signature skills to worthy disciples.

Ancient inheritances: Ruins, tombs and secret realms can contain exceptionally rare techniques.

Enemy encounters: Defeating martial artists can occasionally reward manuals associated with their fighting style.

Technique mastery: Practicing a martial art unlocks stronger and more advanced abilities within that art.

Cultivation breakthroughs: Certain abilities require sufficient cultivation strength to function.

Do not make every ability obtainable from a generic shop.

## 3. Separate cultivation, techniques and skills

These should be three distinct concepts that are easy to understand.

Cultivation realm: Determines the player's overall spiritual strength.

Technique: Represents a martial art or cultivation path the player studies.

Skill: An individual attack or ability learned from that technique or another source.

For example:

A player learns a Crimson Heaven Sword Scripture.

Initially, they can only release a basic sword projectile.

Further mastery unlocks protective blades, rapid sword strikes, sword formations and ultimately a heavenly sword manifestation.

The player should not need to find an entirely new martial art every time they advance.

## 4. Technique mastery progression

The modpack's best sword techniques grow alongside the character, gradually unlocking increasingly spectacular attacks.

Implement a similarly intuitive mastery system.

Example:

| Mastery | Unlock |
| --- | --- |
| Novice | Basic sword energy projectile |
| Adept | Improved sword energy and an additional attack |
| Expert | Floating spiritual sword |
| Master | Multiple independent blades |
| Grandmaster | Defensive sword formation |
| Transcendent | Large-scale sword storm |
| Supreme | Unique cinematic ultimate |

Mastery should come naturally from using the technique during combat.

Avoid requiring thousands of purposeless attacks against a stationary training dummy.

Players should primarily gain mastery through meaningful combat, sparring, cultivation practice and training with masters.

## 5. Types of abilities

One of the most interesting aspects of the modpack is that abilities function differently rather than all being instant damage attacks.

Our RPG should incorporate the following categories.

Instant attacks: Activate immediately and usually have short cooldowns. Examples: sword energy, flame strike, lightning bolt, palm strike. Best for responsive everyday combat.

Charged attacks: Holding the attack increases its power, area or impact. Examples: heavenly sword strike, accumulated lightning blast, demonic energy beam. Best against stationary opponents, stunned enemies or large bosses. Include visible charge indicators.

Channeled attacks: Continue functioning while the player maintains the ability. Examples: a continuous sword barrage, a sweeping spiritual beam, a freezing blizzard, a persistent lightning storm. These consume Qi over time rather than releasing everything in a single attack.

Toggle abilities: Remain active until disabled or until their resource requirements can no longer be met. Examples: weapon spiritual reinforcement, protective sword formation, spiritual aura, body transformation, flight. Avoid requiring the player to repeatedly reactivate the same buff.

Passive abilities: Provide benefits automatically when equipped or learned. Examples: increased sword damage, faster Qi recovery, improved resistance, enhanced spiritual perception, chance to release an additional sword strike. Passive abilities should not consume active ability slots.

Counterattacks: Activate after a successful defensive action. Examples: sword counter, deflecting palm strike, returning lightning attack, spiritual reflection. These reward combat skill rather than raw statistics alone.

Summons: Create independent allies or temporary spiritual weapons. Examples: spirit beasts, flying swords, captured souls, martial puppets, spiritual avatars. Summons should complement the player's abilities rather than completely replacing combat.

## 6. Attack geometry and positioning

Different abilities should excel in different situations based on how they hit enemies.

Useful attack shapes include:

* Short melee arcs.
* Wide frontal cones.
* Straight piercing projectiles.
* Circular explosions.
* Persistent circular fields.
* Linear beams.
* Expanding rings.
* Targeted strikes from above.
* Homing projectiles.
* Orbiting weapons.
* Ground-targeted attacks.

Do not make every powerful attack a circular explosion.

Positioning, timing, enemy movement and terrain should influence the best ability to use.

## 7. Sword combat inspiration

The modpack's sword progression is particularly appealing because sword cultivators eventually gain visually impressive spiritual weapons rather than merely swinging stronger swords.

Adapt this into several original sword paths.

Sword energy specialist: Focuses on ranged sword slashes, piercing attacks and precision. Strengths: fighting from medium range, eliminating individual targets, breaking enemy defenses. Weaknesses: limited crowd control; some attacks require careful aiming.

Flying sword specialist: Controls independent spiritual swords. Strengths: homing attacks, sustained damage, pursuing mobile targets, fighting multiple enemies. Weaknesses: higher Qi consumption; requires strong technique mastery.

Sword formation specialist: Creates formations of floating blades. Strengths: area control, defense, fighting groups, protecting allies. Weaknesses: some formations are stationary; requires preparation or sustained Qi.

Destruction sword specialist: Focuses on overwhelmingly powerful techniques. Strengths: extremely high burst damage, armor penetration, powerful ultimates. Weaknesses: longer attack preparation, higher resource costs, greater vulnerability when charging.

Players should be able to specialize while still learning complementary techniques.

## 8. Specific ability inspiration from the modpack

These examples explain why certain attacks are enjoyable and how their underlying concepts could be adapted.

Sword Convergence: In the modpack, this is a sustained sword barrage that increases in intensity while the ability is held. Flying swords pursue the aimed target and can redirect during the attack. Why it is appealing: builds up visually; feels significantly more powerful than a normal projectile; can pressure moving opponents; rewards maintaining a favorable combat position. Our adaptation could gradually increase the number of spectral blades as the player channels spiritual energy.

Myriad Swords Return: An advanced sword technique involving an extremely large number of independently moving spiritual blades. Why it is appealing: visually communicates enormous mastery; feels like obtaining a genuinely legendary technique; can pressure multiple enemies; creates the feeling of commanding an entire arsenal. Our adaptation should use an original animation and ability name, with scalable projectile counts based on performance limits.

Heavenly sword manifestation: A colossal spiritual sword appears above the battlefield and descends onto a target area. Why it is appealing: strong visual spectacle; excellent ultimate ability; communicates overwhelming cultivation strength; provides dramatic combat moments. Our version should include a brief charge, an obvious impact zone, a powerful sound effect and a massive but balanced impact.

Glacier Burial: The modpack features an immortal-grade blizzard that freezes the surrounding battlefield. Why it is appealing: useful against groups; controls enemy movement; effective against opponents who constantly reposition; changes the appearance of the battlefield temporarily. Our adaptation should emphasize slowing, freezing and sustained area damage rather than simply making it a larger explosion.

Sacred tree manifestation: A powerful spiritual tree manifests and sends roots and branches toward enemies. Why it is appealing: offers an alternative to direct damage; traps and restricts mobile enemies; creates an unusual battlefield environment; synergizes with slower, charged attacks. Our version could create a temporary spiritual grove that roots enemies and provides opportunities to use other abilities.

Weapon aura: A martial weapon becomes reinforced by spiritual energy, improving its combat effectiveness. Why it is appealing: makes ordinary attacks feel powerful; visually distinguishes a cultivator from an ordinary swordsman; provides sustained combat utility. Our version could extend attack reach, add elemental effects and improve weapon damage according to mastery.

## 9. Other martial paths

Sword cultivation should be excellent, but other paths should be equally interesting.

| Path | Main combat identity |
| --- | --- |
| Sword | Precision, flying weapons, formations |
| Demonic | Life absorption, corruption, explosive damage |
| Body cultivation | Martial combos, grappling, durability |
| Fire | Explosions, burning, area damage |
| Lightning | Speed, chains, burst damage |
| Ice | Freezing, slowing, battlefield control |
| Wood | Healing, roots, summons, sustained combat |
| Soul | Spiritual attacks, curses, summoned souls |
| Wind | Mobility, piercing strikes, evasion |
| Earth | Defensive walls, shockwaves, disruption |
| Spear | Reach, piercing, sweeping attacks |
| Formation | Traps, defensive zones, area enhancements |
| Poison | Damage over time, weakening opponents |

Each path should have unique animations, strengths, weaknesses and long-term progression.

Avoid creating twelve paths that all function identically with different particle colors.

## 10. Elemental and ability synergies

Encourage combining abilities intelligently.

Examples:

* Root an enemy before releasing a charged heavenly sword.
* Freeze a group before shattering the ice with a heavy strike.
* Apply a spiritual mark before launching homing swords.
* Use a defensive formation while channeling an offensive technique.
* Apply demonic corruption before absorbing enemy vitality.
* Use lightning to disrupt an enemy's casting.
* Create a shadow clone before repositioning.
* Pull enemies together before activating an area attack.

These combinations should be intuitive and discoverable.

Avoid adding dozens of hidden elemental calculations that require memorization.

## 11. Natal weapon combat

A bonded natal weapon should be a major source of long-term character attachment.

A natal sword could evolve through the following stages:

1. Ordinary bonded weapon.
2. Spiritually reinforced weapon.
3. Floating companion sword.
4. Independently controlled sword.
5. Multiple spiritual sword manifestations.
6. Protective sword formation.
7. Legendary weapon with exclusive ultimate abilities.
8. Awakened weapon spirit.

The weapon should visually evolve through different appearances, spiritual effects and movement patterns.

Natal weapons should remain relevant much longer than ordinary equipment.

Players should feel proud of the weapon they raised from humble beginnings.

## 12. Combat resources

The modpack uses Qi to power many abilities and higher cultivation can introduce stronger spiritual resources such as Immortal Force.

Our RPG should keep this concept readable.

Primary combat statistics: health, Qi or spiritual energy, physical attack, spiritual attack, defense, spiritual defense, agility, critical chance.

Higher cultivation realms can improve the strength or capacity of spiritual energy.

Possible ability costs: fixed Qi cost; Qi consumed continuously; cooldown; limited charges; combination of resource cost and cooldown.

Avoid making the player manage too many separate energy bars.

Basic attacks should remain useful without constantly consuming significant Qi.

## 13. Spiritual shields

One feature of the modpack is the ability to protect health through Qi-based defenses.

This is a good cultivation concept because powerful cultivators should be able to withstand attacks without immediately suffering physical injuries.

However, this became frustrating when fighting strong enemies, because their Qi shields absorbed nearly everything.

Improve the system through:

* Clearly visible shield strength.
* Shield damage animations.
* A noticeable shield-breaking moment.
* Abilities specialized in breaking spiritual defenses.
* A vulnerability period after significant shield depletion.
* Limited regeneration during sustained combat.

Do not allow bosses to regenerate shields faster than the player can reasonably damage them.

Spiritual shields should create an additional combat layer, not turn every fight into an excessively long damage-sponge encounter.

## 14. Evasion and mobility

The modpack's high-level enemies sometimes dodge so frequently that actually landing attacks becomes frustrating.

Avoid this.

Evasion should depend primarily on: attack timing, movement, available dodge charges, cooldowns, clearly telegraphed defensive actions.

High agility can improve mobility and dodge effectiveness.

It should not make a character permanently untouchable.

Provide ways to counter mobile enemies: homing attacks, wide-area attacks, slowing abilities, roots, stuns, predictable openings, counterattacks.

Make powerful opponents challenging because they are skilled, not because the game arbitrarily prevents attacks from connecting.

## 15. Enemy-specific combat design

Different enemies should encourage different approaches.

| Enemy type | Recommended approach |
| --- | --- |
| Weak enemy groups | Wide sword sweeps and area damage |
| Fast swordsmen | Homing attacks, roots and counters |
| Heavily armored enemies | Piercing and defense-breaking techniques |
| Spiritual shield users | Sustained pressure and shield-breaking attacks |
| Large spiritual beasts | Charged attacks and concentrated damage |
| Ranged cultivators | Mobility and gap-closing skills |
| Summoners | Area attacks and interrupting their casting |
| Powerful sect elders | Carefully timed combinations |
| Large legendary bosses | Movement, defense, openings and ultimates |

Do not require players to completely rebuild their character for every enemy.

A well-developed character should have enough versatility to handle most situations.

## 16. Environmental combat

Make different environments favor different abilities.

Narrow corridors: piercing attacks, straight beams and defensive counters.
Open fields: flying swords, wide sweeps and mobility abilities.
Dense forests: close-range combat, traps, roots and surprise attacks.
Large arenas: powerful formations, charged attacks and legendary ultimates.
Towns and civilian areas: precision attacks and abilities with limited collateral damage.
Secret realms: special environmental hazards, unusual enemies and tactical opportunities.

Terrain should influence combat without making abilities unnecessarily restrictive.

## 17. Suggested control scheme

The Minecraft modpack requires opening a cultivation interface, managing spell slots, selecting an active spell and then activating it with another key.

This provides flexibility but is unnecessarily cumbersome for our RPG.

Instead, prioritize direct access to abilities.

Example keyboard layout:

| Input | Action |
| --- | --- |
| Left mouse | Basic attack |
| Right mouse | Block or special weapon action |
| Space | Dodge |
| Shift | Sprint |
| Q | Ability 1 |
| E | Ability 2 |
| R | Ability 3 |
| F | Ability 4 |
| 1 or another accessible key | Ultimate |
| G | Cultivation and character menu |

Adapt these suggestions to existing bindings rather than replacing controls without considering conflicts.

Support controller-friendly inputs where practical.

Players should be able to learn dozens of abilities but only need to manage approximately four active combat abilities and one ultimate at a time.

More advanced players can have optional secondary loadouts.

## 18. Ability loadout design

A good all-purpose loadout should contain:

* Reliable basic combat ability.
* Area-of-effect ability.
* Defensive or mobility ability.
* Specialized or powerful offensive ability.
* Signature ultimate.

For example, a sword cultivator could equip:

1. Piercing sword projectile.
2. Wide spiritual sword sweep.
3. Defensive orbiting blades.
4. Homing sword barrage.
5. Colossal heavenly sword ultimate.

This creates a complete combat experience without requiring dozens of keybindings.

Allow players to customize their build outside combat.

## 19. Visual and audio combat feedback

Combat should feel satisfying even at low cultivation realms.

Include: directional attack animations; brief hit-stop on powerful impacts; controlled screen shake; distinct impact sounds; weapon trails; enemy hit reactions; readable damage numbers; spiritual particles; clear charging animations; ground impact indicators; visual shield-breaking effects.

Higher-realm attacks should become more visually impressive.

However, avoid covering the entire screen in effects that make enemy attacks impossible to see.

Include adjustable particle intensity, screen shake and flashing effects.

## 20. Adapting abilities to a 2D pixel-art RPG

Do not attempt to simulate hundreds of expensive independent 3D entities.

Use efficient 2D systems: directional sword sprites; animated projectile trails; sprite-based particle emitters; shared effect animations; reusable projectile pools; circular and rectangular collision zones; ground decals; temporary spiritual manifestations; layered sprites for large attacks.

For massive sword barrages, visually represent numerous blades while using a smaller number of efficient collision checks.

A spectacular ability does not need hundreds of physically simulated objects to feel powerful.

Keep attack visuals consistent with the existing game's pixel-art style.

## 21. Example original sword progression

This is an illustrative design rather than a requirement to replace our existing system.

| Progression | Ability | Function |
| --- | --- | --- |
| Beginner | Iron Crescent | Basic ranged sword slash |
| Apprentice | Twin Edge | Two directional sword strikes |
| Intermediate | Spirit Pursuit | Homing spectral sword |
| Advanced | Jade Blade Circle | Defensive orbiting blades |
| Expert | Azure Tempest | Sustained sword barrage |
| Master | Heaven-Sealing Formation | Area control with spiritual blades |
| Grandmaster | Thousand Edge Dominion | Battlefield-wide sword strikes |
| Supreme | Sovereign Skyfall | Colossal signature ultimate |

Each ability should have a distinct animation, purpose and progression requirement.

Earlier abilities should remain useful through their lower resource costs, shorter cooldowns or distinctive tactical functions.

## 22. Power fantasy without destroying balance

A high-level cultivator should feel overwhelmingly powerful against lower-level opponents.

Do not scale every enemy to match the player's strength.

When revisiting the starting region, the player should be able to effortlessly defeat opponents that were previously difficult.

Maintain meaningful combat through: higher-level regions; legendary cultivators; spiritual beasts; sect conflicts; secret realms; challenges designed around higher cultivation.

Do not balance powerful characters by making every enemy excessively durable or evasive.

The player earned their power. Let them enjoy it.

## 23. Combat practice

Introduce training grounds where players can freely experiment.

Useful practice features: stationary training dummies; moving targets; friendly sparring NPCs; adjustable training opponent strength; damage-per-second displays; ability previews; resource restoration after practice.

Training should help players understand abilities, not become the optimal way to grind everything.

## 24. What NOT to include

Avoid these problems experienced in the Minecraft modpack:

* Excessive keyboard bindings.
* Having to open multiple menus before using an attack.
* Confusing realm and equipment requirements.
* Attacks that appear learned but cannot be activated without explanation.
* Constant enemy dodging.
* Excessively large regenerating Qi shields.
* Unclear technique mastery progression.
* Abilities that drain all Qi after one or two uses.
* Rare abilities that are nearly identical to common ones.
* Excessively long cooldowns for ordinary attacks.
* Hundreds of meaningless statistics.
* Automatically scaling every enemy to the player.
* Excessive particle effects that obscure combat.
* Mandatory crafting for every minor weapon improvement.
* Repetitive exercises that provide mastery but are not enjoyable.
* Extremely complicated systems requiring an external guide.
* Making the combat system impressive in theory but frustrating in actual gameplay.

## 25. Implementation priorities

Before implementing new abilities, review the existing combat architecture.

Work in this order:

Phase 1: Combat foundation: responsive basic attacks; consistent combat collision; damage calculations; health and Qi; movement and evasion; attack feedback.

Phase 2: Technique system: learning techniques; ability unlock requirements; technique mastery; active ability loadouts; cooldowns and resource costs.

Phase 3: Distinct combat abilities: projectiles; melee arcs; area attacks; charged attacks; channeled attacks; defensive abilities; homing projectiles.

Phase 4: Advanced cultivation combat: natal weapons; sword formations; spiritual shields; summons; powerful ultimates; visual realm progression.

Phase 5: Combat refinement: enemy variety; boss design; environmental combat; balance; optimization; animation polish.

Use data-driven ability definitions so new martial arts can be added without rewriting the combat engine.

Test each system through actual gameplay before moving on to the next.

The final combat system should feel accessible during the first five minutes, satisfying after five hours and still exciting after hundreds of hours of cultivation progression.
