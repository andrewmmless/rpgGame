import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class LettersTest {
    private static Set<String> home(String... more){Set<String> f=new HashSet<>(List.of("home:size:1","home:at:door:a:1|int-cind-cottage|Emberwick"));f.addAll(List.of(more));return f;}
    @Test void lettersNeedAHomeAndAReasonAndComeOnce(){
        Player p=PlayerClass.MAGE.create("L");Set<String> f=new HashSet<>(Set.of("stat:won:100"));assertTrue(Letters.waiting(f).isEmpty());
        f.add("home:size:1");assertEquals(List.of("key","hundred"),Letters.waiting(f).stream().map(Letters.Letter::id).toList());
        assertThrows(IllegalArgumentException.class,()->Letters.open("last",p,f));
        Letters.open("key",p,f);assertThrows(IllegalArgumentException.class,()->Letters.open("key",p,f));
        assertTrue(f.contains("home:own:flowerpots:1"));assertEquals(1,((List<?>)Letters.view(f).get("kept")).size());
    }
    /** Every letter can be earned in every homeland, and whatever it encloses exists. */
    @Test void everyLetterOpensForEveryHomeland(){
        for(KingdomData.Kingdom k:KingdomData.ALL)for(Letters.Letter l:Letters.ALL){
            Set<String> f=home("origin:"+k.id(),"home:grew","pet:own:dog","stat:crafted:3","stat:lost:3","stat:won:100","stat:treasure:3");f.remove("home:size:1");f.add("home:size:2");
            for(SubArea a:SubArea.ALL)f.add(a.key());
            assertTrue(Letters.waiting(f).contains(l),k.id()+" "+l.id());
            assertTrue(Letters.open(l.id(),PlayerClass.CLERIC.create("L"),f).contains("Enclosed"),l.id());
        }
    }
    @Test void aFullPackKeepsTheParcelWaiting(){
        Set<String> f=home("home:grew","dish:HEARTY:9");Player p=PlayerClass.ROGUE.create("L");
        assertThrows(IllegalArgumentException.class,()->Letters.open("harvest",p,f));assertTrue(Letters.waiting(f).stream().anyMatch(l->l.id().equals("harvest")));
    }
}
