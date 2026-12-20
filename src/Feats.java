import java.util.*;
import java.util.function.ToIntFunction;

/**
 * Feats: achievement-style milestones with a one-time coin reward, many of which unlock a title
 * shown beside the hero's name. Claims are stored as "feat:id"; the chosen title as "title:id".
 */
public final class Feats {
    private Feats() {}
    /** Numbers a feat can measure. Supplied by GameSession so this class stays pure data. */
    public record Stats(int level, int kills, int elites, int furies, int bounties, int routes, int regions, int tower, int deaths, int coins, int heroic, int rivals) {}
    public record Feat(String id, String name, String description, String title, int coins, int goal, ToIntFunction<Stats> metric) {}

    public static final List<Feat> ALL = List.of(
        new Feat("first_blood", "First blood", "Win your first fight.", "", 10, 1, Stats::kills),
        new Feat("road_warden", "Road warden", "Win 50 fights.", "Roadwarden", 50, 50, Stats::kills),
        new Feat("relentless", "Relentless", "Win 250 fights.", "the Relentless", 150, 250, Stats::kills),
        new Feat("gold_hunter", "Gold hunter", "Defeat an elite enemy.", "", 25, 1, Stats::elites),
        new Feat("elitebane", "Elitebane", "Defeat 10 elite enemies.", "Elitebane", 100, 10, Stats::elites),
        new Feat("unleashed", "Unleashed", "Use a Fury move.", "", 20, 1, Stats::furies),
        new Feat("furious", "Fury incarnate", "Use 25 Fury moves.", "the Furious", 120, 25, Stats::furies),
        new Feat("contractor", "Contractor", "Claim a daily bounty.", "", 20, 1, Stats::bounties),
        new Feat("bountymaster", "Bountymaster", "Claim 15 daily bounties.", "Bountymaster", 150, 15, Stats::bounties),
        new Feat("seasoned", "Seasoned", "Reach level 10.", "", 30, 10, Stats::level),
        new Feat("veteran", "Veteran", "Reach level 30.", "the Veteran", 80, 30, Stats::level),
        new Feat("legend", "Living legend", "Reach level 60.", "the Legendary", 250, 60, Stats::level),
        new Feat("trailblazer", "Trailblazer", "Complete 6 story routes.", "Trailblazer", 60, 6, Stats::routes),
        new Feat("woodsworn", "Woodsworn", "Clear the Whispering Woods.", "Woodsworn", 40, 1, Stats::regions),
        new Feat("dragonbane", "Dragonbane", "Defeat Ashwing and clear all four regions.", "Dragonbane", 300, 4, Stats::regions),
        new Feat("spirewalker", "Spirewalker", "Reach floor 10 of the Endless Tower.", "Spirewalker", 120, 10, Stats::tower),
        new Feat("unbowed", "Unbowed", "Fall in battle and get back up.", "the Unbowed", 15, 1, Stats::deaths),
        new Feat("hoard", "Dragon's hoard", "Hold 1,000 coins at once.", "the Wealthy", 50, 1000, Stats::coins),
        new Feat("bold", "Glutton for punishment", "Finish a route on Heroic difficulty.", "the Bold", 75, 1, Stats::heroic),
        new Feat("rival", "Rivals to allies", "Win all four practice duels with Cedric.", "Cedric's Equal", 100, 4, Stats::rivals)
    );

    public static Feat get(String id) {
        return ALL.stream().filter(f -> f.id().equals(id)).findFirst().orElseThrow(() -> new IllegalArgumentException("Unknown feat."));
    }
    public static boolean claimed(Set<String> flags, String id) { return flags.contains("feat:" + id); }
    public static String chosenTitle(Set<String> flags) {
        return flags.stream().filter(f -> f.startsWith("title:")).map(f -> f.substring(6)).findFirst()
            .filter(id -> ALL.stream().anyMatch(f -> f.id().equals(id))).map(id -> get(id).title()).orElse("");
    }

    public static int claim(Set<String> flags, String id, Stats stats) {
        Feat f = get(id);
        if (claimed(flags, id)) throw new IllegalArgumentException("You already claimed this feat.");
        if (f.metric().applyAsInt(stats) < f.goal()) throw new IllegalArgumentException("Not earned yet: " + f.description());
        flags.add("feat:" + id);
        return f.coins();
    }
    public static void chooseTitle(Set<String> flags, String id) {
        flags.removeIf(x -> x.startsWith("title:"));
        if (id == null || id.isBlank()) return;
        Feat f = get(id);
        if (f.title().isBlank() || !claimed(flags, id)) throw new IllegalArgumentException("Claim that feat first to wear its title.");
        flags.add("title:" + id);
    }

    public static List<Map<String, Object>> view(Set<String> flags, Stats stats) {
        return ALL.stream().map(f -> {
            Map<String, Object> m = new LinkedHashMap<>();
            int v = f.metric().applyAsInt(stats);
            m.put("id", f.id()); m.put("name", f.name()); m.put("description", f.description()); m.put("title", f.title());
            m.put("coins", f.coins()); m.put("goal", f.goal()); m.put("progress", Math.min(f.goal(), v));
            m.put("earned", v >= f.goal()); m.put("claimed", claimed(flags, f.id())); m.put("worn", flags.contains("title:" + f.id()));
            return m;
        }).toList();
    }
}
