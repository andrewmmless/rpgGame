import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The bag limit as the server enforces it: buying, a bigger bag, selling in bulk, and a saved hero keeping it. */
class BagLimitsTest {
    private static GameSession rich(){Player p=PlayerClass.WARRIOR.create("K");p.addCoins(100000);return new GameSession(p,new Random(1));}
    private static List<String> ids(GameSession g){return g.snapshot().inventory().stream().map(Equipment::id).toList();}
    @Test void aFullBagRefusesUntilABiggerOneIsBought(){
        GameSession g=rich();
        for(int i=0;i<30;i++)g.command("buy_gear","WEAPON");
        int coins=g.snapshot().player().coins();
        assertThrows(IllegalArgumentException.class,()->g.command("buy_gear","WEAPON"));
        assertEquals(coins,g.snapshot().player().coins(),"a refused purchase costs nothing");
        g.command("bag_upgrade","");
        for(int i=0;i<10;i++)g.command("buy_gear","ARMOUR");
        assertThrows(IllegalArgumentException.class,()->g.command("buy_gear","ARMOUR"));
        GameSession again=GameSession.restore(g.snapshot(),new Random(1));
        assertEquals(40,((Map<?,?>)again.view().get("bag")).get("size"));assertEquals(40,again.snapshot().inventory().size(),"nothing carried is dropped by saving");
    }
    @Test void bulkSellingTakesFiftyAndSparesProtectedAndWorn(){
        GameSession g=rich();g.command("bag_upgrade","");g.command("bag_upgrade","");
        for(int i=0;i<50;i++)g.command("buy_gear",i%2==0?"WEAPON":"ARMOUR");
        String kept=ids(g).get(0),worn=ids(g).get(1);g.command("protect_item",kept);g.command("equip",worn);
        List<String> all=ids(g);
        assertThrows(IllegalArgumentException.class,()->g.command("sell_many",String.join(",",all)));
        assertEquals(50,g.snapshot().inventory().size(),"a refused sale sells nothing");
        List<String> plain=all.stream().filter(i->!i.equals(kept)&&!i.equals(worn)).toList();
        int before=g.snapshot().player().coins(),value=g.snapshot().inventory().stream().filter(i->plain.contains(i.id())).mapToInt(Equipment::value).sum();
        g.command("sell_many",String.join(",",plain));
        assertEquals(before+value,g.snapshot().player().coins());assertEquals(Set.of(kept,worn),new HashSet<>(ids(g)));
    }
}
