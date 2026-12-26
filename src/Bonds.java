import java.util.*;

/**
 * Townsfolk bonds: give a cooked dish to the innkeeper, the smith or a friend in your capital. Any dish is one point,
 * their favourite two; two points make a heart, five hearts at most. Three hearts bring a small standing kindness, five
 * a keepsake. Gifts cost a dish, so there is no timer and nothing to grind: it moves at the pace you cook.
 */
public enum Bonds {
    INN(Cooking.HEARTY,"Mara","innkeeper","Granny Sook","teahouse keeper","Market ingredients for your cooking cost half."),
    SHOP(Cooking.KEEN,"Iven","blacksmith","Merchant Dal","trader","Shop equipment costs 10% less."),
    FRIEND(Cooking.CALM,"Nell","herbalist","Senior Sister Yeon","senior disciple","Health potions cost 6 coins.");

    static final int MAX_POINTS=10,KIND_HEARTS=3,KEEPSAKE_COINS=60;
    final Cooking favourite;final String cindName,cindRole,peaksName,peaksRole,perk;
    Bonds(Cooking favourite,String cindName,String cindRole,String peaksName,String peaksRole,String perk){this.favourite=favourite;this.cindName=cindName;this.cindRole=cindRole;this.peaksName=peaksName;this.peaksRole=peaksRole;this.perk=perk;}

    private static final Map<String,String[]> LINES=Map.of(
        "INN:cind",new String[]{"Mara wipes her hands. ‘You cook like someone who has eaten alone too often. Sit. Eat with us next time.’","‘I keep a bowl warm on the back of the stove now. Don’t tell the others it’s yours.’","Mara presses a worn ladle into your hands. ‘My mother’s. It has fed more heroes than you’d believe. Now it’s yours.’"},
        "SHOP:cind",new String[]{"Iven grunts and eats standing at the anvil. ‘Hm. Not bad. Not bad at all.’","‘Bring the blade by when it’s dull. I’ll not charge a friend for an edge.’","Iven hands you a small iron charm still warm from the forge. ‘First thing I ever made. Kept it thirty years. Keep it thirty more.’"},
        "FRIEND:cind",new String[]{"Nell sniffs the cup and smiles. ‘Wildleaf, steeped too long. I’ll show you the proper way.’","‘The road wears on you. I can see it. Take these at cost, and come back whole.’","Nell gives you a pressed flower in a fold of paper. ‘From the first garden I ever kept. For luck, and for coming home.’"},
        "INN:peaks",new String[]{"Granny Sook tastes the broth and says nothing for a long moment. ‘Your grandmother would scold you for the salt. But it is honest.’","‘The corner table is yours now. Sit with your breath there. No one will bother you.’","Granny Sook unwraps a chipped celadon cup. ‘My master’s. Tea tastes better from it, they say. I never believed it. Now I do.’"},
        "SHOP:peaks",new String[]{"Merchant Dal counts the peppers with a merchant’s eye. ‘Well spiced. You could sell these.’","‘For you, a disciple’s price. Do not tell the outer court.’","Dal slides a lacquered abacus bead across the counter. ‘It never added a false sum. Carry it and you will not either.’"},
        "FRIEND:peaks",new String[]{"Senior Sister Yeon sips and looks away. ‘…It is acceptable. Do not look so pleased.’","‘I will put in a word with the pill hall. Do not get lost in the Bamboo Sea; I will not come looking.’","Yeon ties a faded sword tassel to your belt. ‘My first. It saw me through my first trial. It will see you through yours. Probably.’"});

    /** Their own story, told in two parts at two and four hearts. */
    private static final Map<String,String[]> TALES=Map.of(
        "INN:cind",new String[]{"‘My boy marched with the gate company. I still set his place some nights. Daft, isn’t it?’",
            "‘I took his bowl down. Not to forget him. So somebody hungry could use it. That was you, you know.’"},
        "SHOP:cind",new String[]{"‘See this burn? First blade I ever made for a soldier. It broke. He didn’t come to complain.’",
            "‘I test every edge twice now. You’re the first I’ve told why. Don’t make me regret it.’"},
        "FRIEND:cind",new String[]{"‘My teacher could name any leaf by smell. Near the end she couldn’t name me.’",
            "‘I’ve been writing it all down, every leaf. If I forget one day, someone can read it back to me.’"},
        "INN:peaks",new String[]{"‘I climbed the stair once, when my legs were young. The elders said my root was too thin.’",
            "‘So I feed the ones who climb. Half the masters on that peak have eaten at this table. I count them as mine.’"},
        "SHOP:peaks",new String[]{"‘My father sold one bad pill recipe and lost our name in three valleys.’",
            "‘I open every jar before I sell it. A merchant’s name is his root. I mean to leave my daughter a sound one.’"},
        "FRIEND:peaks",new String[]{"‘I failed my first trial. Twice. Nobody at the sect speaks of it, because I asked them not to.’",
            "‘If your wall does not break today, sit beside me. Sitting is also practice.’"});
    /** Everything they have told you so far, in order. */
    static List<String> told(Set<String> flags,Bonds b){
        int h=hearts(flags,b);String key=b.name()+(peaks(flags)?":peaks":":cind");List<String> out=new ArrayList<>();
        String[] l=LINES.get(key),t=TALES.get(key);
        if(h>=1)out.add(l[0]);if(h>=2)out.add(t[0]);if(h>=KIND_HEARTS)out.add(l[1]);if(h>=4)out.add(t[1]);if(h>=5)out.add(l[2]);
        return out;
    }

    static boolean peaks(Set<String> flags){return Kingdoms.from(flags,"ninepeaks");}
    String name(Set<String> flags){return peaks(flags)?peaksName:cindName;}
    String role(Set<String> flags){return peaks(flags)?peaksRole:cindRole;}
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
            String[] lines=LINES.get(b.name()+(peaks(flags)?":peaks":":cind"));
            if(after==1)out.append(" ").append(lines[0]);
            String[] tale=TALES.get(b.name()+(peaks(flags)?":peaks":":cind"));
            if(before<2&&after>=2)out.append(" ").append(tale[0]);
            if(before<4&&after>=4)out.append(" ").append(tale[1]);
            if(after==KIND_HEARTS)out.append(" ").append(lines[1]).append(" (").append(b.perk).append(")");
            if(after==5&&flags.add("bond:keepsake:"+b.name())){out.append(" ").append(lines[2]).append(" (+").append(KEEPSAKE_COINS).append(" coins)");p.addCoins(KEEPSAKE_COINS);}}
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
