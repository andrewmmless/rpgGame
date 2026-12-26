// ==========================================================
// AREA — the zones the player can fight in
// ==========================================================
// Each area has a recommended level range. EnemyFactory uses
// this to decide which enemies (and what stats) to hand out.
// Adding a new zone = adding one line here + one case in
// EnemyFactory. No new classes needed.
// ==========================================================

public enum Area {

    // Cindergard. A new kingdom appends its four regions here, in story order, with its id
    // from resources/kingdoms/index.json. Routes are numbered three per region in this order.
    WHISPERING_WOODS("cindergard", "The King’s Forest", 1, 15),
    STONEFANG_CAVES("cindergard", "Stonefang Caves", 16, 30),
    FORGOTTEN_RUINS("cindergard", "Forgotten Ruins", 31, 45),
    DRAGONS_SPIRE("cindergard", "Dragon's Spire", 46, 60),
    // The Nine Peaks: Cloudfoot Valley, then the river, the sect mountains and the high ridge.
    CLOUDFOOT_VALLEY("ninepeaks", "Cloudfoot Valley", 1, 15),
    JADE_RIVER_GORGES("ninepeaks", "Jade River Gorges", 16, 30),
    SECT_PEAKS("ninepeaks", "The Sect Peaks", 31, 45),
    HEAVENS_RIDGE("ninepeaks", "Heaven's Ridge", 46, 60),
    // The Wilds: the lodge woods, the plains, the taiga and the old forest the Rot comes from.
    MOSSFALL_WOOD("wilds", "Mossfall Wood", 1, 15),
    WINDSEA_PLAINS("wilds", "Windsea Plains", 16, 30),
    WHITEPINE_TAIGA("wilds", "Whitepine Taiga", 31, 45),
    HEARTWOOD("wilds", "The Heartwood", 46, 60);

    private final String kingdom;

    private final String displayName;
    private final int minLevel;
    private final int maxLevel;

    Area(String kingdom, String displayName, int minLevel, int maxLevel) {
        this.kingdom = kingdom;
        this.displayName = displayName;
        this.minLevel = minLevel;
        this.maxLevel = maxLevel;
    }

    public String getDisplayName() { return displayName; }
    public String getKingdom() { return kingdom; }
    /** The regions of one kingdom, in story order. */
    public static java.util.List<Area> of(String kingdom) {
        return java.util.Arrays.stream(values()).filter(a -> a.kingdom.equals(kingdom)).toList();
    }
    public int getMinLevel() { return minLevel; }
    public int getMaxLevel() { return maxLevel; }

    // Picks whichever area's range best fits the player's current level.
    // Used to suggest a starting point, not to block anything.
    public static Area recommendedFor(int playerLevel) {
        Area best = WHISPERING_WOODS;
        for (Area area : values()) {
            if (playerLevel >= area.minLevel) {
                best = area;
            }
        }
        return best;
    }
}
