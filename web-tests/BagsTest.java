import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class BagsTest {
    @Test void abiggerBagIsBoughtTwiceAndNoMore(){
        Set<String> flags=new HashSet<>();Player p=PlayerClass.WARRIOR.create("K");
        assertEquals(30,Bags.size(flags));assertThrows(IllegalArgumentException.class,()->Bags.upgrade(flags,p));
        p.addCoins(5000);int before=p.getCoins();
        Bags.upgrade(flags,p);assertEquals(40,Bags.size(flags));Bags.upgrade(flags,p);assertEquals(50,Bags.size(flags));
        assertEquals(before-1900,p.getCoins());assertThrows(IllegalArgumentException.class,()->Bags.upgrade(flags,p));
    }
    @Test void theViewCarriesTheBag(){
        GameSession g=new GameSession(PlayerClass.MAGE.create("M"),new Random(1));
        assertEquals(30,((Map<?,?>)g.view().get("bag")).get("size"));
    }
}
