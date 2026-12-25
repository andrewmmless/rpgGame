import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class TradeXpTest {
    @Test void aNewDishTeachesOnce(){
        Player p=PlayerClass.MAGE.create("M");p.addCoins(50);GameSession g=new GameSession(p,new Random(1));
        g.command("cook","CALM");assertTrue(g.snapshot().log().contains("+20 XP."),g.snapshot().log().toString());
        g.command("cook","CALM");assertEquals(1,g.snapshot().log().stream().filter("+20 XP."::equals).count(),"only the first time");
    }
}
