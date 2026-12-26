import java.util.*;

/** How much a hero can carry: 30 pieces, or more with a bigger bag bought in town. Nothing already carried is ever dropped. */
final class Bags {
    private Bags(){}
    static final int[] SIZE={30,40,50},PRICE={0,400,1500};
    private static int tier(Set<String> flags){return flags.contains("bag:2")?2:flags.contains("bag:1")?1:0;}
    static int size(Set<String> flags){return SIZE[tier(flags)];}
    /** How many pieces the hero may own before the bag is full: gear in the chest at home does not count. */
    static int limit(Set<String> flags){return size(flags)+Homes.storedCount(flags);}
    static String upgrade(Set<String> flags,Player player){
        int next=tier(flags)+1;if(next>=SIZE.length)throw new IllegalArgumentException("Your bag is as big as they come.");
        if(!player.spendCoins(PRICE[next]))throw new IllegalArgumentException("That bag costs "+PRICE[next]+" coins.");
        flags.add("bag:"+next);return "You buy a bigger bag: room for "+SIZE[next]+" pieces.";
    }
    static Map<String,Object> view(Set<String> flags){int t=tier(flags);return Map.of("size",SIZE[t],"next",t+1<SIZE.length?SIZE[t+1]:0,"price",t+1<SIZE.length?PRICE[t+1]:0);}
}
