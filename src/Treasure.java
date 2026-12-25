import java.util.*;

/**
 * Treasure maps: now and then a beaten foe carries one. It names a place out in the world; walk there and dig.
 * No quest, no timer, one map at a time, and no dice: the map comes after a set number of fights.
 */
final class Treasure {
    private Treasure(){}
    static final int EVERY=19,AT=7,SPOTS=20;
    static String held(Set<String> flags){return flags.stream().filter(f->f.startsWith("tmap:")).map(f->f.substring(5)).findFirst().orElse("");}
    /** After a victory: the line to say when a map turns up, or null. */
    static String find(Set<String> flags,int kills){
        if(kills%EVERY!=AT||!held(flags).isEmpty())return null;
        flags.add("tmap:poi"+Math.floorMod(kills*7+(int)HeroStats.get(flags,"treasure")*5,SPOTS));
        return "Among their things, a torn map with a place marked on it. Your Journal knows the way.";
    }
    static String dig(String spot,Player p,Set<String> flags){
        CoopDungeon.require(!spot.isEmpty()&&spot.equals(held(flags)),"There is nothing marked here.");
        flags.remove("tmap:"+spot);HeroStats.add(flags,"treasure",1);
        int coins=40+5*p.getLevel();p.addCoins(coins);
        int tier=p.getLevel()<15?0:p.getLevel()<35?1:2;Gathering g=Gathering.values()[(int)(HeroStats.get(flags,"treasure")%Gathering.values().length)];
        for(int i=0;i<3;i++)g.bonus(tier,flags);
        return "You dig: "+coins+" coins and 3 "+g.materials[tier]+".";
    }
}
