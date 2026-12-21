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

    /** Faith: Cindergard's one resource. Victories earn it (1, or 3 for a boss, up to 99); a rite in town spends it. */
    public static final int FAITH_MAX=99,RITE_COST=8;
    public static int faith(Set<String> flags){return flags.stream().filter(f->f.startsWith("faith:")).mapToInt(f->Integer.parseInt(f.substring(6))).max().orElse(0);}
    static void setFaith(Set<String> flags,int v){flags.removeIf(f->f.startsWith("faith:"));flags.add("faith:"+Math.max(0,Math.min(FAITH_MAX,v)));}
    public static void onVictory(Set<String> flags,boolean boss){if(active(flags)){setFaith(flags,faith(flags)+(boss?3:1)+("dawn".equals(order(flags))?1:0));int w=blessWins(flags);if(w>0)setBless(flags,w-1,blessTier(flags));}}
    /** Rites of the second half: Blessing (any rank) and Valour (after the Vigil) give attack and armour for the next few victories. Sidegrades: plain play never needs them. Flag bless:wins:tier. */
    public static final int BLESS_COST=10,VALOUR_COST=14;
    public static int blessWins(Set<String> f){for(String x:f)if(x.startsWith("bless:")){String[] a=x.split(":");return Integer.parseInt(a[1]);}return 0;}
    public static int blessTier(Set<String> f){for(String x:f)if(x.startsWith("bless:")){String[] a=x.split(":");return Integer.parseInt(a[2]);}return 0;}
    static void setBless(Set<String> f,int wins,int tier){f.removeIf(x->x.startsWith("bless:"));if(wins>0)f.add("bless:"+wins+":"+tier);}
    public static int blessingCost(Set<String> f,boolean valour){int c=valour?VALOUR_COST:BLESS_COST;return "shield".equals(order(f))?c-2:c;}
    public static String bless(Player p,Set<String> flags,boolean valour){
        CoopDungeon.require(active(flags),"Your homeland teaches no rites.");
        CoopDungeon.require(!valour||vigilDone(flags),"The Rite of Valour is taught to those who kept the Vigil.");
        int cost=blessingCost(flags,valour);CoopDungeon.require(faith(flags)>=cost,"This rite needs "+cost+" Faith. Earn it in battle.");
        int tier=valour?2:1;CoopDungeon.require(blessWins(flags)==0||blessTier(flags)<=tier,"A greater blessing already rests on you.");
        setFaith(flags,faith(flags)-cost);setBless(flags,valour?5:3,tier);
        return valour?"Rite of Valour: your arm and armour are blessed for five victories.":"Rite of Blessing: your arm and armour are blessed for three victories.";
    }
    /** Orders (Cindergard, from Knight): one choice, all sidegrades. dawn = +1 Faith per victory; shield = rites cost 6; lance = heal 2% after each victory. */
    public static final List<String> ORDERS=List.of("dawn","shield","lance");
    public static String order(Set<String> flags){for(String o:ORDERS)if(flags.contains("order:"+o))return o;return null;}
    public static int riteCost(Set<String> flags){return "shield".equals(order(flags))?6:RITE_COST;}
    public static String chooseOrder(Player p,Set<String> flags,String id){
        CoopDungeon.require(active(flags),"Your homeland has no orders.");
        CoopDungeon.require(p.getLevel()>=AT[1],"Orders accept Knights (level "+AT[1]+").");
        CoopDungeon.require(ORDERS.contains(id),"Unknown order.");
        CoopDungeon.require(order(flags)==null,"You already swore an oath.");
        flags.add("order:"+id);return "You swear to the Order of the "+(id.equals("dawn")?"Dawn":id.equals("shield")?"Shield":"Lance")+".";
    }
    public static void addFaith(Set<String> flags,int n){setFaith(flags,faith(flags)+n);}
    public static boolean vigilDone(Set<String> flags){return flags.contains("vigil:done");}
    /** Rite of Mending: spend Faith to restore all health and resource. No random failure. */
    public static String rite(Player p,Set<String> flags){
        CoopDungeon.require(active(flags),"Your homeland teaches no rites.");
        CoopDungeon.require(faith(flags)>=riteCost(flags),"A rite needs "+riteCost(flags)+" Faith. Earn it in battle.");
        setFaith(flags,faith(flags)-riteCost(flags));p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());if(vigilDone(flags))p.clearStatuses();
        return "Rite of Mending: your wounds close and your strength returns. Faith left: "+faith(flags)+".";
    }
    /** Origin: one small permanent gift, chosen once. hardy = defence, keen = attack, swift = a wider dodge window. */
    public static final List<String> ORIGINS=List.of("hardy","keen","swift");
    public static String origin(Set<String> flags){for(String o:ORIGINS)if(flags.contains("origin:"+o))return o;return null;}
    public static String chooseOrigin(Set<String> flags,String id){
        CoopDungeon.require(ORIGINS.contains(id),"Unknown origin.");
        CoopDungeon.require(origin(flags)==null,"You have already chosen your origin.");
        flags.add("origin:"+id);return "Your origin is set. It will not change.";
    }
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
        m.put("faith",faith(flags));m.put("vigil",vigilDone(flags));m.put("riteCost",riteCost(flags));m.put("order",Objects.toString(order(flags),""));m.put("faithMax",FAITH_MAX);m.put("blessWins",blessWins(flags));m.put("blessCost",blessingCost(flags,false));m.put("valourCost",blessingCost(flags,true));m.put("names",NAMES);m.put("at",Arrays.stream(AT).boxed().toList());m.put("index",i);m.put("title",NAMES.get(i));
        m.put("next",i+1<NAMES.size()?NAMES.get(i+1):"");m.put("nextLevel",i+1<AT.length?AT[i+1]:0);
        return m;
    }
}
