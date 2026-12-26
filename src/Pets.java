import java.util.*;

/** A dog or a cat that trots after you. Company only: it never touches a fight, a price or a reward. */
final class Pets {
    private Pets(){}
    static final int PRICE=150;
    static final List<String> KINDS=List.of("dog","cat");

    static String active(Set<String> flags){return KINDS.stream().filter(k->flags.contains("pet:"+k)).findFirst().orElse("");}
    static boolean owns(Set<String> flags,String kind){return flags.contains("pet:own:"+kind);}

    /** "dog" or "cat" takes one in (paid once) or calls it to your side; "none" leaves it at home. */
    static String choose(String kind,Player p,Set<String> flags){
        CoopDungeon.require("none".equals(kind)||KINDS.contains(kind),"Choose the dog or the cat.");
        if("none".equals(kind)){CoopDungeon.require(!active(flags).isEmpty(),"Nobody is following you.");
            KINDS.forEach(k->flags.remove("pet:"+k));return "You leave them by the fire.";}
        boolean mine=owns(flags,kind);
        if(!mine){CoopDungeon.require(p.spendCoins(PRICE),"Taking in a "+kind+" costs "+PRICE+" coins.");flags.add("pet:own:"+kind);}
        KINDS.forEach(k->flags.remove("pet:"+k));flags.add("pet:"+kind);
        return (mine?"Your "+kind+" comes to your side.":"The "+kind+" is yours. It falls into step behind you.");
    }
    static Map<String,Object> view(Set<String> flags){
        return Map.of("price",PRICE,"active",active(flags),"owned",KINDS.stream().filter(k->owns(flags,k)).toList());
    }
}
