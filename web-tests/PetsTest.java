import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** A dog or cat: paid once, swapped freely, never more than one at your side. */
class PetsTest {
    @Test void takenInOnceThenSwappedForFree(){
        Player p=PlayerClass.WARRIOR.create("K");Set<String> f=new HashSet<>();p.setCoins(Pets.PRICE*2);
        Pets.choose("dog",p,f);assertEquals("dog",Pets.active(f));assertEquals(Pets.PRICE,p.getCoins());
        Pets.choose("cat",p,f);assertEquals("cat",Pets.active(f));assertEquals(0,p.getCoins());
        Pets.choose("dog",p,f);assertEquals("dog",Pets.active(f));
        Pets.choose("none",p,f);assertEquals("",Pets.active(f));assertTrue(Pets.owns(f,"dog")&&Pets.owns(f,"cat"));
    }
    @Test void refusesWithoutCoinsOrANonsenseAnimal(){
        Player p=PlayerClass.MAGE.create("M");Set<String> f=new HashSet<>();p.setCoins(Pets.PRICE-1);
        assertThrows(IllegalArgumentException.class,()->Pets.choose("cat",p,f));
        assertThrows(IllegalArgumentException.class,()->Pets.choose("wolf",p,f));
        assertThrows(IllegalArgumentException.class,()->Pets.choose("none",p,f));
        assertTrue(f.isEmpty());assertEquals(Pets.PRICE-1,p.getCoins());
    }
}
