import java.util.*;

/** Region encounters. Region text and enemy names come from the kingdom data files. */
public final class Campaign {
    /** gearPrefix names loot found in the region, e.g. "Woodland"; gatheringArea is its gathering spot, or empty; bossMaterial is the trophy its boss drops. */
    public record Region(Area area, String subtitle, String story, String boss, String quest, String[] enemies, String gearPrefix, String gatheringArea, String bossMaterial) {}
    /** Region text and enemy lists for every kingdom, from resources/kingdoms (see KingdomData). */
    public static final List<Region> REGIONS = KingdomData.regions();
    public static Region region(Area area) { return REGIONS.stream().filter(r -> r.area() == area).findFirst().orElseThrow(() -> new IllegalStateException("No region data for " + area)); }
    public static Enemy encounter(Area area, int playerLevel, boolean boss, Random random, int towerFloor) {
        Region region=region(area);
        int level = towerFloor>0 ? Math.min(100,playerLevel+Math.min(8,towerFloor/3)) : Math.max(area.getMinLevel(), Math.min(area.getMaxLevel(), playerLevel));
        String name=towerFloor>0 ? (boss?"Tower Sentinel":"Tower Shade") : boss?region.boss():region.enemies()[random.nextInt(region.enemies().length)];
        int hp=(int)((Balance.enemyHealth(level))*(boss?1.4:1));
        int attack=(int)((9+2*(level-1))*(boss?1.25:1));
        int xp=Balance.enemyXp(level)*(boss?2:1);
        Enemy enemy=new Enemy(name,level,hp,attack,4+level,4+level,8+level*2,xp,xp);Weakness.apply(enemy);
        return boss?enemy.asBoss():enemy;
    }
}
