import java.util.*;
import java.util.function.LongSupplier;

/**
 * Daily bounty board: three fresh hunting contracts every day (UTC), in the spirit of monster-hunting
 * contract boards. Progress and claims are stored in the save's flag set, keyed by day, so yesterday's
 * board simply disappears.
 */
public final class Bounties {
    private Bounties() {}
    /** Days since the epoch, UTC. Package-private so tests can move the calendar. */
    static LongSupplier clock = () -> java.time.LocalDate.now(java.time.ZoneOffset.UTC).toEpochDay();
    public static long today() { return clock.getAsLong(); }

    public enum Kind { HUNT, ELITE, PATROL }
    public record Bounty(int slot, Kind kind, String target, int count, String title, String giver, String text) {}

    private static final String[] GIVERS = {"Captain Elin", "Tessa Reed", "Keeper Rowan", "Mara", "Iven"};

    /** The board for one day, seeded by character name so partners see different but stable contracts. */
    public static List<Bounty> board(long day, String seedName, Set<String> claimed, Set<String> cleared) {
        List<Campaign.Region> open = new ArrayList<>();
        for (Campaign.Region r : Campaign.REGIONS) if (SubArea.get(r.area().ordinal() * 3).unlocked(claimed, cleared)) open.add(r);
        if (open.isEmpty()) open.add(Campaign.REGIONS.get(0));
        Random r = new Random(day * 1_000_003L ^ seedName.hashCode());
        Campaign.Region top = open.get(open.size() - 1);
        String first = top.enemies()[r.nextInt(top.enemies().length)];
        Campaign.Region any = open.get(r.nextInt(open.size()));
        String second = any.enemies()[r.nextInt(any.enemies().length)];
        for (int i = 0; second.equals(first) && i < 10; i++) second = any.enemies()[r.nextInt(any.enemies().length)];
        int a = 3 + r.nextInt(3), b = 2 + r.nextInt(3);
        List<Bounty> list = new ArrayList<>();
        list.add(new Bounty(0, Kind.HUNT, first, a, "Cull: " + a + " " + plural(first, a), GIVERS[r.nextInt(GIVERS.length)], "Too many on the " + top.area().getDisplayName() + " roads. Thin them out."));
        list.add(new Bounty(1, Kind.HUNT, second, b, "Hunt: " + b + " " + plural(second, b), GIVERS[r.nextInt(GIVERS.length)], "Travellers keep reporting them. Bring proof."));
        if (day % 2 == 0) list.add(new Bounty(2, Kind.ELITE, "", 1, "Gold-marked quarry", "Captain Elin", "Defeat one elite on any road. They hit hard, so prepare."));
        else list.add(new Bounty(2, Kind.PATROL, "", 1, "Keep the roads open", "Tessa Reed", "Finish any expedition route, start to guardian."));
        return list;
    }
    private static String plural(String name, int n) {
        if (n == 1) return name;
        if (name.endsWith("Wolf")) return name.substring(0, name.length() - 4) + "Wolves";
        if (name.endsWith("Harpy")) return name.substring(0, name.length() - 5) + "Harpies";
        if (name.endsWith("Golem") || name.endsWith("Rat") || name.endsWith("Knight") || name.endsWith("Spider") || name.endsWith("Troll") || name.endsWith("Grunt") || name.endsWith("Boar") || name.endsWith("Scout") || name.endsWith("Goblin") || name.endsWith("Wraith") || name.endsWith("Gargoyle") || name.endsWith("Wyvern") || name.endsWith("Cultist") || name.endsWith("Guardian") || name.endsWith("Elemental") || name.endsWith("Skeleton") || name.endsWith("Bandit")) return name + "s";
        return name;
    }

    private static String key(long day, int slot) { return "bounty:" + day + ":" + slot; }
    public static int progress(Set<String> flags, long day, int slot) {
        String prefix = key(day, slot) + ":p:";
        return flags.stream().filter(f -> f.startsWith(prefix)).mapToInt(f -> Integer.parseInt(f.substring(prefix.length()))).findFirst().orElse(0);
    }
    public static boolean done(Set<String> flags, long day, int slot) { return flags.contains(key(day, slot) + ":claimed"); }
    private static void setProgress(Set<String> flags, long day, int slot, int value) {
        String prefix = key(day, slot) + ":p:";
        flags.removeIf(f -> f.startsWith(prefix));
        flags.add(prefix + value);
    }
    /** Drop flags from earlier days so the save does not grow. */
    public static void expire(Set<String> flags, long day) {
        String keep = "bounty:" + day + ":";
        flags.removeIf(f -> f.startsWith("bounty:") && !f.startsWith(keep));
    }

    /** Record an event; returns messages for any bounty that just became complete. */
    public static List<String> record(Set<String> flags, Set<String> cleared, long day, String seedName, Kind kind, String enemyName) {
        List<String> out = new ArrayList<>();
        for (Bounty b : board(day, seedName, flags, cleared)) {
            if (b.kind() != kind || done(flags, day, b.slot())) continue;
            if (kind == Kind.HUNT && !b.target().equals(enemyName)) continue;
            int p = progress(flags, day, b.slot());
            if (p >= b.count()) continue;
            setProgress(flags, day, b.slot(), p + 1);
            if (p + 1 == b.count()) out.add("Bounty complete: " + b.title() + ". Claim it at the bounty board.");
        }
        return out;
    }

    public static int coins(Bounty b, int level) { return b.kind() == Kind.HUNT ? 8 + b.count() * (4 + level) : 20 + level * 5; }
    public static int xp(Bounty b, int level) { return Balance.enemyXp(level) * (b.kind() == Kind.HUNT ? b.count() : 4); }

    public static List<Map<String, Object>> view(Set<String> flags, Set<String> cleared, String seedName, int level) {
        long day = today();
        List<Map<String, Object>> list = new ArrayList<>();
        for (Bounty b : board(day, seedName, flags, cleared)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("slot", b.slot()); m.put("kind", b.kind().name()); m.put("target", b.target()); m.put("count", b.count());
            m.put("title", b.title()); m.put("giver", b.giver()); m.put("text", b.text());
            m.put("progress", Math.min(b.count(), progress(flags, day, b.slot()))); m.put("claimed", done(flags, day, b.slot()));
            m.put("coins", coins(b, level)); m.put("xp", xp(b, level));
            list.add(m);
        }
        return list;
    }
}
