import java.util.*;

/**
 * Townsfolk bonds: give a cooked dish to the innkeeper, the smith or a friend in your capital. Any dish is one point,
 * their favourite two; two points make a heart, five hearts at most. Three hearts bring a small standing kindness, five
 * a keepsake. Gifts cost a dish, so there is no timer and nothing to grind: it moves at the pace you cook.
 */
public enum Bonds {
    INN(Cooking.HEARTY,"Market ingredients for your cooking cost half."),
    SHOP(Cooking.KEEN,"Shop equipment costs 10% less."),
    FRIEND(Cooking.CALM,"Health potions cost 6 coins.");

    static final int MAX_POINTS=10,KIND_HEARTS=3,KEEPSAKE_COINS=60;
    final Cooking favourite;final String perk;
    Bonds(Cooking favourite,String perk){this.favourite=favourite;this.perk=perk;}

    /** Their names, what they say as you grow closer and their own story (two parts) are in each kingdom's data file. */
    private KingdomData.Person person(Set<String> flags){return Kingdoms.words(flags).townsfolk().get(name());}
    /** Everything they have told you so far, in order. */
    static List<String> told(Set<String> flags,Bonds b){
        int h=hearts(flags,b);List<String> out=new ArrayList<>(),l=b.person(flags).lines(),t=b.person(flags).tales();
        if(h>=1)out.add(l.get(0));if(h>=2)out.add(t.get(0));if(h>=KIND_HEARTS)out.add(l.get(1));if(h>=4)out.add(t.get(1));if(h>=5)out.add(l.get(2));
        return out;
    }

    String name(Set<String> flags){return person(flags).name();}
    String role(Set<String> flags){return person(flags).role();}
    static int points(Set<String> flags,Bonds b){String p="bond:"+b.name()+":";return flags.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).findFirst().orElse(0);}
    static int hearts(Set<String> flags,Bonds b){return points(flags,b)/2;}
    static boolean kind(Set<String> flags,Bonds b){return hearts(flags,b)>=KIND_HEARTS;}

    /** Give one cooked dish. */
    static String gift(String value,Player p,Set<String> flags){
        String[] parts=value.split(":");CoopDungeon.require(parts.length==2,"Choose who and what.");
        Bonds b;Cooking c;try{b=valueOf(parts[0]);c=Cooking.valueOf(parts[1]);}catch(Exception e){throw new IllegalArgumentException("Choose who and what.");}
        CoopDungeon.require(points(flags,b)<MAX_POINTS,b.name(flags)+" could not be fonder of you.");
        CoopDungeon.require(Cooking.dishes(flags,c)>0,"You have no "+c.name(flags)+" to give.");
        Cooking.take(flags,c);
        int before=hearts(flags,b),pts=Math.min(MAX_POINTS,points(flags,b)+(c==b.favourite?2:1));
        String pre="bond:"+b.name()+":";flags.removeIf(f->f.startsWith(pre));flags.add(pre+pts);
        int after=hearts(flags,b);StringBuilder out=new StringBuilder("You give "+b.name(flags)+" "+c.name(flags)+"."+(c==b.favourite?" Their favourite!":""));
        if(after>before){out.append(" ♥ ").append(after).append("/5.");
            List<String> lines=b.person(flags).lines(),tale=b.person(flags).tales();
            if(after==1)out.append(" ").append(lines.get(0));
            if(before<2&&after>=2)out.append(" ").append(tale.get(0));
            if(before<4&&after>=4)out.append(" ").append(tale.get(1));
            if(after==KIND_HEARTS)out.append(" ").append(lines.get(1)).append(" (").append(b.perk).append(")");
            if(after==5&&flags.add("bond:keepsake:"+b.name())){out.append(" ").append(lines.get(2)).append(" (+").append(KEEPSAKE_COINS).append(" coins)");p.addCoins(KEEPSAKE_COINS);}}
        return out.toString();
    }
    static int potionPrice(Set<String> flags){return kind(flags,FRIEND)?6:8;}
    static int gearPrice(Set<String> flags,int base){return kind(flags,SHOP)?(int)Math.round(base*.9):base;}
    static int ingredientPrice(Set<String> flags,int base){return kind(flags,INN)?(base+1)/2:base;}

    static List<Map<String,Object>> view(Set<String> flags){
        List<Map<String,Object>> out=new ArrayList<>();
        for(Bonds b:values())out.add(Map.of("id",b.name(),"name",b.name(flags),"role",b.role(flags),"hearts",hearts(flags,b),"points",points(flags,b),"favourite",b.favourite.name(),"favouriteName",b.favourite.name(flags),"perk",b.perk,"kind",kind(flags,b),"told",told(flags,b)));
        return out;
    }
}
