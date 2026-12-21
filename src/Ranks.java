import java.util.*;

/**
 * The steady path for homelands without realm walls (Cindergard): an order of ranks reached by level.
 * No walls and no trial, so progress never stops; each new rank pays out once (potions and coins).
 * Homelands with an "ascension" block use Ascension instead. Flags: rank:N (highest rank rewarded).
 */
public final class Ranks {
    private Ranks(){}
    public static final List<String> NAMES=List.of("Squire","Knight","Paladin","Champion","Saint");
    public static final int[] AT={1,10,25,40,55};

    public static boolean active(Set<String> flags){return !Ascension.active(flags);}
    public static int index(int level){int r=0;for(int i=0;i<AT.length;i++)if(level>=AT[i])r=i;return r;}
    static int rewarded(Set<String> flags){return flags.stream().filter(f->f.startsWith("rank:")).mapToInt(f->Integer.parseInt(f.substring(5))).max().orElse(0);}

    /** Pays each rank reached since the last call. Returns a line, or null. */
    public static String onLevel(Player p,Set<String> flags){
        if(!active(flags))return null;
        int now=index(p.getLevel()),done=rewarded(flags);if(now<=done)return null;
        flags.removeIf(f->f.startsWith("rank:"));flags.add("rank:"+now);
        int coins=40*now,potions=1+now/2;p.addCoins(coins);p.setPotions(p.getPotions()+potions);
        return "Rank earned: "+NAMES.get(now)+". +"+coins+" coins and "+potions+" potion"+(potions==1?"":"s")+".";
    }

    public static Map<String,Object> view(Player p,Set<String> flags){
        if(!active(flags))return null;
        int i=index(p.getLevel());Map<String,Object> m=new LinkedHashMap<>();
        m.put("names",NAMES);m.put("at",Arrays.stream(AT).boxed().toList());m.put("index",i);m.put("title",NAMES.get(i));
        m.put("next",i+1<NAMES.size()?NAMES.get(i+1):"");m.put("nextLevel",i+1<AT.length?AT[i+1]:0);
        return m;
    }
}
