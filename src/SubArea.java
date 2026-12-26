import java.util.*;

/** Twelve authored routes. Story clears open the next route; levels describe its threats. */
public record SubArea(int index,Area area,String name,int minLevel,int maxLevel,String captain,String mission,String opening,String ending,String guardian) {
    public String key(){return "route:clear:"+index;}
    public static final List<SubArea> ALL=KingdomData.routes().stream()
        .map(r->new SubArea(r.index(),r.area(),r.name(),r.minLevel(),r.maxLevel(),r.captain(),r.mission(),r.opening(),r.ending(),r.guardian())).toList();
    public static SubArea get(int index){return ALL.get(index);}
    public boolean complete(Set<String> flags,Set<String> cleared){return flags.contains(key())||cleared.contains(area.name());}
    /** A kingdom's first route opens with the kingdom; later routes open when the previous one in the same kingdom is done.
     *  A kingdom's joinsRoute (the first shared route) also opens when that kingdom's home region is cleared. */
    public boolean unlocked(Set<String> flags,Set<String> cleared){
        if(complete(flags,cleared))return true;
        KingdomData.Kingdom k=KingdomData.of(area);
        if(Kingdoms.hiddenFrom(k.id(),flags))return false;
        boolean first=ALL.stream().filter(r->r.area().getKingdom().equals(k.id())).mapToInt(SubArea::index).min().orElse(index)==index;
        if(first)return Kingdoms.unlocked(k,flags,cleared);
        if(get(index-1).area().getKingdom().equals(k.id())&&get(index-1).complete(flags,cleared))return true;
        return KingdomData.ALL.stream().anyMatch(o->o.joinsRoute()!=null&&o.joinsRoute()==index&&cleared.contains(o.home().name()));
    }
    public Enemy encounter(int room,int playerLevel,Random random){
        int level=room==4?(index==0?Math.min(maxLevel,playerLevel+1):Math.max(minLevel+2,Math.min(maxLevel,playerLevel+2))):Math.max(minLevel,Math.min(maxLevel,playerLevel));
        Enemy enemy=Campaign.encounter(area,level,room==4,random,0);
        if(room!=4)return enemy;
        int xp=Balance.enemyXp(level)*2;
        return new Enemy(guardian,level,enemy.getMaxHealth(),enemy.getAttackPower(),enemy.getDefence(),4+level,8+level*2,xp,xp).asBoss().signatureFight();
    }
}
