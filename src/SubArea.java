import java.util.*;

/** Twelve authored routes. Story clears open the next route; levels describe its threats. */
public record SubArea(int index,Area area,String name,int minLevel,int maxLevel,String captain,String mission,String opening,String ending,String guardian) {
    public String key(){return "route:clear:"+index;}
    public static final List<SubArea> ALL=KingdomData.CINDERGARD.routes().stream()
        .map(r->new SubArea(r.index(),r.area(),r.name(),r.minLevel(),r.maxLevel(),r.captain(),r.mission(),r.opening(),r.ending(),r.guardian())).toList();
    public static SubArea get(int index){return ALL.get(index);}
    public boolean complete(Set<String> flags,Set<String> cleared){return flags.contains(key())||cleared.contains(area.name());}
    public boolean unlocked(Set<String> flags,Set<String> cleared){return complete(flags,cleared)||index==0||get(index-1).complete(flags,cleared);}
    public Enemy encounter(int room,int playerLevel,Random random){
        int level=room==4?(index==0?Math.min(maxLevel,playerLevel+1):Math.max(minLevel+2,Math.min(maxLevel,playerLevel+2))):Math.max(minLevel,Math.min(maxLevel,playerLevel));
        Enemy enemy=Campaign.encounter(area,level,room==4,random,0);
        if(room!=4)return enemy;
        int xp=Balance.enemyXp(level)*2;
        return new Enemy(guardian,level,enemy.getMaxHealth(),enemy.getAttackPower(),enemy.getDefence(),4+level,8+level*2,xp,xp).asBoss().signatureFight();
    }
}
