/** Shared tuning rules. XP targets roughly five early encounters per level, increasing gradually. */
public final class Balance {
    private Balance() {}
    public static final int MAX_LEVEL = 100;
    public static int xpNeeded(int level) { return 50 + 20 * (level - 1) + (level - 1) * (level - 1) / 2; }
    public static int storyClearXp(int level,int xp,int route){
        SubArea path=SubArea.get(route);int target=storyTarget(route);int gap=-xp;
        for(int n=level;n<target;n++)gap+=xpNeeded(n);
        return Math.max(xpNeeded(path.minLevel())*2,Math.max(0,gap));
    }
    /** The level a story clear should bring you to: the next route's minimum in the same kingdom, or this route's maximum after its kingdom's last route. */
    public static int storyTarget(int route){SubArea r=SubArea.get(route);return route+1<SubArea.ALL.size()&&SubArea.get(route+1).area().getKingdom().equals(r.area().getKingdom())?SubArea.get(route+1).minLevel():r.maxLevel();}
    /** Route enemy health. Grows with player damage so fights stay 4 to 6 turns at every level; the first levels stay gentle. */
    public static int enemyHealth(int level) { return 28 + 6 * (level - 1) + (int)Math.round(6 * (level - 1) * Math.max(0.0, Math.min(1.0, (level - 6) / 16.0))); }
    public static int enemyXp(int level) { return 10 + 4 * (level - 1); }
    /** A foe well below you teaches less (15% per level past a three-level grace, never under a quarter), so moving on beats farming. */
    public static int outgrown(int xp,int playerLevel,int foeLevel){int over=playerLevel-foeLevel-3;return over<=0?xp:Math.max(1,(int)Math.round(xp*Math.max(.25,1-.15*over)));}
    public static int damage(int raw, int defence, DamageType type) {
        if (raw <= 0) return 0;
        return Math.max(1, (int)Math.round(raw * (type == DamageType.TRUE ? 1.0 : 50.0 / (50 + defence))));
    }
}
