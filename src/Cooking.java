import java.util.*;

/**
 * Cooking: turn the day's catch and forage into a meal. One meal at a time, eaten in town; it lasts the next outing
 * (until you set out again). Meals are small, optional comforts, never needed to clear an area. Ingredients come from
 * gathering, or the cook sells them to you for a few coins, so heroes of every kingdom can cook.
 */
public enum Cooking {
    HEARTY("Hearth stew","Ginseng broth","After each fight you win, recover 12% of your health.",new int[][]{{1,0,2},{0,0,2}},18),
    KEEN("Ember-grilled trout","Pepper-roasted carp","Your strikes hit 8% harder.",new int[][]{{1,1,2},{0,1,1}},30),
    CALM("Wildleaf tea","Cloud-mist tea","Your dodge window is a little wider.",new int[][]{{0,0,3}},12),
    PILGRIM("Traveller's pie","Sect dumplings","Each fight you win pays a few extra coins.",new int[][]{{0,1,2},{0,0,1}},24),
    DEEP("Silverfin soup","Moonfin soup","After each fight you win, recover 15% of your resource.",new int[][]{{1,1,2},{0,1,1}},40);

    static final int MAX_DISHES=9;
    static final double HEARTY_HEAL=.12,KEEN_SCALE=1.08;static final long CALM_MS=60;
    /** ingredients: {profession index (0 foraging, 1 fishing), tier, amount} */
    final String cindName,peaksName,effect;final int[][] ingredients;final int coins;
    Cooking(String cindName,String peaksName,String effect,int[][] ingredients,int coins){this.cindName=cindName;this.peaksName=peaksName;this.effect=effect;this.ingredients=ingredients;this.coins=coins;}

    String name(Set<String> flags){return Kingdoms.from(flags,"ninepeaks")?peaksName:cindName;}
    private static Gathering prof(int i){return i==1?Gathering.FISHING:Gathering.FORAGING;}
    static int dishes(Set<String> flags,Cooking c){String p="dish:"+c.name()+":";return flags.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).findFirst().orElse(0);}
    private static void putDishes(Set<String> flags,Cooking c,int n){String p="dish:"+c.name()+":";flags.removeIf(f->f.startsWith(p));if(n>0)flags.add(p+n);}
    boolean free(Set<String> flags){return !flags.contains("cook:first")&&!haveIngredients(flags);}
    boolean haveIngredients(Set<String> flags){for(int[] g:ingredients)if(prof(g[0]).owned(flags,g[1])<g[2])return false;return true;}
    static Optional<Cooking> active(Set<String> flags){return Arrays.stream(values()).filter(c->flags.contains("fed:"+c.name())).findFirst();}
    static Optional<Cooking> waiting(Set<String> flags){return Arrays.stream(values()).filter(c->flags.contains("meal:"+c.name())).findFirst();}

    /** The first three are common knowledge; the others come to you once you have held everything that goes in them. */
    boolean known(Set<String> flags){return this==HEARTY||this==KEEN||this==CALM||flags.contains("knows:"+name());}
    /** After gathering: a new dish may occur to you. Returns the line, or null. */
    static String discover(Set<String> flags){
        for(Cooking c:values())if(!c.known(flags)&&c.haveIngredients(flags)){flags.add("knows:"+c.name());return "With all this in your pack, a new dish occurs to you: "+c.name(flags)+".";}
        return null;
    }
    /** Cook one dish: gathered ingredients if you have them all, otherwise buy them from the cook. */
    static String cook(String id,Player p,Set<String> flags){
        Cooking c=parse(id);
        CoopDungeon.require(c.known(flags),"You have not thought of that dish yet.");
        CoopDungeon.require(dishes(flags,c)<MAX_DISHES,"Your pack holds "+MAX_DISHES+" of that dish. Eat or share some first.");
        String how;
        if(c.haveIngredients(flags)){for(int[] g:c.ingredients)prof(g[0]).consume(flags,g[1],g[2]);how="from your own ingredients";}
        else if(flags.add("cook:first"))how="with ingredients the innkeeper gives you, on the house";
        else{int price=Bonds.ingredientPrice(flags,c.coins);CoopDungeon.require(p.spendCoins(price),"The cook wants "+price+" coins for the ingredients.");how="with ingredients from the market ("+price+" coins)";}
        putDishes(flags,c,dishes(flags,c)+1);
        return "You cook "+c.name(flags)+" "+how+".";
    }
    static void take(Set<String> flags,Cooking c){putDishes(flags,c,dishes(flags,c)-1);}
    /** Eat a dish in town: it becomes your meal for the next outing, replacing any meal not yet started. */
    static String eat(String id,Set<String> flags){
        Cooking c=parse(id);
        CoopDungeon.require(dishes(flags,c)>0,"You have no "+c.name(flags)+".");
        putDishes(flags,c,dishes(flags,c)-1);
        for(Cooking o:values())flags.remove("meal:"+o.name());
        flags.add("meal:"+c.name());
        return "You eat "+c.name(flags)+". "+c.effect+" (Lasts your next outing.)";
    }
    /** Setting out: yesterday's meal wears off and the one you just ate starts. */
    static void setOut(Set<String> flags){
        flags.removeIf(f->f.startsWith("fed:"));
        waiting(flags).ifPresent(c->{flags.remove("meal:"+c.name());flags.add("fed:"+c.name());});
    }
    static double strikeScale(Set<String> flags){return flags.contains("fed:KEEN")?KEEN_SCALE:1;}
    static long dodgeBonus(Set<String> flags){return flags.contains("fed:CALM")?CALM_MS:0;}
    static Optional<String> afterVictory(Player p,Set<String> flags){
        if(flags.contains("fed:PILGRIM")){int coins=2+p.getLevel()/4;p.addCoins(coins);return Optional.of("Your meal keeps your wits about you: +"+coins+" coins.");}
        if(flags.contains("fed:DEEP")&&p.getResource()<p.getMaxResource()&&!p.isDead()){p.restoreResource(Math.max(1,(int)Math.round(p.getMaxResource()*.15)));return Optional.of("The soup clears your head.");}
        if(!flags.contains("fed:HEARTY")||p.getHealth()>=p.getMaxHealth()||p.isDead())return Optional.empty();
        int heal=Math.max(1,(int)Math.round(p.getMaxHealth()*HEARTY_HEAL)),before=p.getHealth();
        p.setHealth(Math.min(p.getMaxHealth(),before+heal));
        return Optional.of("The warm meal steadies you: +"+(p.getHealth()-before)+" health.");
    }
    private static Cooking parse(String id){try{return valueOf(id);}catch(Exception e){throw new IllegalArgumentException("Unknown dish.");}}

    static Map<String,Object> view(Player p,Set<String> flags){
        List<Map<String,Object>> list=new ArrayList<>();
        for(Cooking c:values()){
            if(!c.known(flags))continue;
            List<Map<String,Object>> ing=new ArrayList<>();
            for(int[] g:c.ingredients)ing.add(Map.of("name",prof(g[0]).materials[g[1]],"amount",g[2],"owned",prof(g[0]).owned(flags,g[1])));
            list.add(Map.of("id",c.name(),"name",c.name(flags),"effect",c.effect,"coins",c.free(flags)?0:Bonds.ingredientPrice(flags,c.coins),"free",c.free(flags),"have",c.haveIngredients(flags),"dishes",dishes(flags,c),"ingredients",ing));
        }
        Map<String,Object> v=new LinkedHashMap<>();v.put("recipes",list);
        v.put("meal",waiting(flags).map(c->c.name(flags)).orElse(""));v.put("fed",active(flags).map(c->c.name(flags)).orElse(""));
        v.put("fedEffect",active(flags).map(c->c.effect).orElse(""));
        return v;
    }
}
