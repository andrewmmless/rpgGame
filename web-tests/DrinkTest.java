import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
class DrinkTest {
    @Test void drinkHealsOutsideCombatAndRejectsWhenFull(){
        Player p=new Warrior("Sip");p.setLevel(5);p.setHealth(p.getMaxHealth());
        GameSession g=new GameSession(p,new Random(1));
        assertThrows(RuntimeException.class,()->g.command("drink",""));
        p.setHealth(10);int potions=p.getPotions();
        g.command("drink","");
        assertTrue(p.getHealth()>10);assertEquals(potions-1,p.getPotions());
    }
}
