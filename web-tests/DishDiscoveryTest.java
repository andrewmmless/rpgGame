import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class DishDiscoveryTest {
    @Test void aDishIsDiscoveredByHoldingItsIngredients(){
        Set<String> f=new HashSet<>();assertNull(Cooking.discover(f));
        assertThrows(IllegalArgumentException.class,()->Cooking.cook("PILGRIM",PlayerClass.MAGE.create("M"),f));
        f.add("gather:FORAGING:item0:1");f.add("gather:FORAGING:item1:2");
        assertTrue(Cooking.discover(f).contains("pie"));assertNull(Cooking.discover(f),"only once");
        Player p=PlayerClass.MAGE.create("M");Cooking.cook("PILGRIM",p,f);Cooking.eat("PILGRIM",f);Cooking.setOut(f);
        int before=p.getCoins();assertTrue(Cooking.afterVictory(p,f).isPresent());assertTrue(p.getCoins()>before);
    }
}
