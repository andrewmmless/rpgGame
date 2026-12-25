import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class TreasureTest {
    @Test void aMapComesAndIsDugOnce(){
        Set<String> f=new HashSet<>();assertNull(Treasure.find(f,1));assertNotNull(Treasure.find(f,Treasure.AT));
        String spot=Treasure.held(f);assertTrue(spot.startsWith("poi"));assertNull(Treasure.find(f,Treasure.AT+Treasure.EVERY),"one map at a time");
        Player p=PlayerClass.MAGE.create("M");int coins=p.getCoins();
        assertThrows(IllegalArgumentException.class,()->Treasure.dig("poi999",p,f));
        Treasure.dig(spot,p,f);assertTrue(p.getCoins()>coins);assertEquals("",Treasure.held(f));
        assertThrows(IllegalArgumentException.class,()->Treasure.dig(spot,p,f));
    }
}
