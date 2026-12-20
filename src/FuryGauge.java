import java.util.*;

/**
 * Fury: a gauge that fills as you trade blows and, when full, unleashes a class finishing move.
 * Inspired by the "limit break" / "overdrive" idea from classic console RPGs. Solo combat only.
 * Stored in the save's flag set as "fury:N" so no schema change is needed.
 */
public final class FuryGauge {
    public static final int MAX = 100;
    private FuryGauge() {}

    public static int value(Set<String> flags) {
        return flags.stream().filter(f -> f.startsWith("fury:")).mapToInt(f -> Integer.parseInt(f.substring(5))).findFirst().orElse(0);
    }
    public static void set(Set<String> flags, int value) {
        flags.removeIf(f -> f.startsWith("fury:"));
        int v = Math.max(0, Math.min(MAX, value));
        if (v > 0) flags.add("fury:" + v);
    }
    /** Fury earned from one combat turn: mostly from wounds taken, a little from landing hits. */
    public static int gain(int healthLost, int maxHealth, int damageDealt, boolean defended) {
        int gain = 0;
        if (healthLost > 0) gain += Math.min(35, Math.max(4, healthLost * 100 / Math.max(1, maxHealth)));
        if (damageDealt > 0) gain += 6;
        if (defended && healthLost > 0) gain += 4;
        return gain;
    }

    public record Move(String name, String description) {}
    public static Move move(PlayerClass type) {
        return switch (type) {
            case WARRIOR -> new Move("Cinderbreaker", "A crushing overhead blow: heavy physical damage that stuns the enemy for a turn.");
            case MAGE -> new Move("Starfall", "Calls down falling stars: massive arcane damage and 15 resource back.");
            case CLERIC -> new Move("Dawn's Mercy", "Heals 45% of your health and scorches the enemy with holy light.");
            case ROGUE -> new Move("Hundred Cuts", "Four lightning strikes that leave a deep bleeding wound.");
        };
    }

    public static Ability ability(PlayerClass type) {
        Move m = move(type);
        return new Ability("fury_" + type.name().toLowerCase(Locale.ROOT), m.name(), 0, 0, 1, (user, target, random, events) -> {
            events.add("FURY! " + user.getName() + " unleashes " + m.name() + ".");
            switch (type) {
                case WARRIOR -> {
                    int dealt = target.receiveDamage((int) Math.round(user.rollDamage(random, 0, 3) * 2.6), DamageType.PHYSICAL);
                    events.add(m.name() + " dealt " + dealt + " damage.");
                    if (!target.isDead()) {target.applyStatus(new StatusEffect("fury_stun", StatusEffect.Kind.STUN, 1, 1)); events.add(target.getName() + " is stunned.");}
                }
                case MAGE -> {
                    int dealt = target.receiveDamage((int) Math.round(user.rollDamage(random, 0, 3) * 3.0), DamageType.ARCANE);
                    user.restoreResource(15);
                    events.add(m.name() + " dealt " + dealt + " damage. You recover 15 resource.");
                }
                case CLERIC -> {
                    int before = user.getHealth();
                    user.heal(Math.max(1, user.getMaxHealth() * 45 / 100));
                    int dealt = target.receiveDamage((int) Math.round(user.rollDamage(random, 0, 3) * 1.8), DamageType.HOLY);
                    events.add(m.name() + " restored " + (user.getHealth() - before) + " health and dealt " + dealt + " damage.");
                }
                case ROGUE -> {
                    int total = 0;
                    for (int i = 0; i < 4 && !target.isDead(); i++) total += target.receiveDamage((int) Math.round(user.rollDamage(random, -1, 2) * 0.8), DamageType.PHYSICAL);
                    events.add(m.name() + " dealt " + total + " damage in four strikes.");
                    if (!target.isDead()) target.applyStatus(new StatusEffect("fury_bleed", StatusEffect.Kind.DAMAGE_OVER_TIME, Math.max(3, user.getLevel() + 2), 3));
                }
            }
        });
    }

    public static Map<String, Object> view(Set<String> flags, PlayerClass type) {
        Move m = move(type);
        int v = value(flags);
        return Map.of("value", v, "max", MAX, "ready", v >= MAX, "name", m.name(), "description", m.description());
    }
}
