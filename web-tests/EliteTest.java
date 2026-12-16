import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
class EliteTest {
    @Test void eliteIsTougherPaysMoreAndSurvivesSave(){
        Enemy base=new Enemy("Wolf",5,50,10,5,4,8,20,20),el=new Enemy("Wolf",5,50,10,5,4,8,20,20).elite(true);
        assertTrue(el.isElite());assertTrue(el.getMaxHealth()>base.getMaxHealth());assertTrue(el.getAttackPower()>base.getAttackPower());
        assertTrue(el.rollXpReward(new Random(1))>=2*base.rollXpReward(new Random(1)));
        Enemy restored=new Enemy("Wolf",5,el.getMaxHealth(),el.getAttackPower(),5,4,8,20,20).elite(false);
        assertEquals(el.getMaxHealth(),restored.getMaxHealth());assertTrue(restored.isElite());
    }
}
