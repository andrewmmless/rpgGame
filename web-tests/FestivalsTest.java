import org.junit.jupiter.api.Test;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class FestivalsTest {
    private static long at(String utc){return Instant.parse(utc).toEpochMilli();}
    @Test void aFestivalRunsFridayToSundayAndTheyTakeTurns(){
        assertFalse(Festivals.on(at("2026-12-24T23:59:59Z")));assertTrue(Festivals.on(at("2026-12-25T00:00:00Z")));assertTrue(Festivals.on(at("2026-12-27T23:59:59Z")));assertFalse(Festivals.on(at("2026-12-28T00:00:00Z")));
        Set<String> seen=new HashSet<>();for(int i=0;i<4;i++)seen.add(Festivals.of(Festivals.week(at("2026-12-25T00:00:00Z")+i*7*86_400_000L)).id());assertEquals(4,seen.size());
        assertEquals(24L,Festivals.view(new HashSet<>(),at("2026-12-27T00:00:00Z")).get("hours"));assertEquals(48L,Festivals.view(new HashSet<>(),at("2026-12-30T00:00:00Z")).get("hours"));
        assertEquals(Festivals.of(Festivals.week(at("2027-01-01T00:00:00Z"))).id(),Festivals.view(new HashSet<>(),at("2026-12-30T00:00:00Z")).get("id"),"between two, it names the next");
    }
    /** Each festival: only what you do after joining counts, the keepsake exists, and it pays once. */
    @Test void theListPaysOnceAndOnlyForNewDeeds(){
        for(int i=0;i<4;i++){
            long now=at("2026-12-26T12:00:00Z")+i*7*86_400_000L;Festivals.Festival f=Festivals.of(Festivals.week(now));Player p=PlayerClass.MAGE.create("F");Set<String> s=new HashSet<>();
            for(Festivals.Task t:f.tasks())HeroStats.add(s,t.stat(),50);
            assertThrows(IllegalArgumentException.class,()->Festivals.claim(p,s,now));Festivals.join(s,now);assertThrows(RuntimeException.class,()->Festivals.claim(p,s,now),f.id());
            for(Festivals.Task t:f.tasks())HeroStats.add(s,t.stat(),t.need());
            int had=p.getCoins();Festivals.claim(p,s,now);assertEquals(had+f.coins(),p.getCoins());assertTrue(s.contains("home:own:"+f.keepsake()+":1"));
            assertThrows(RuntimeException.class,()->Festivals.join(s,now));assertThrows(RuntimeException.class,()->Festivals.claim(p,s,now));
        }
    }
    /** The counters a list names must be ones the game really moves. */
    @Test void everyTaskUsesARealCounter(){for(Festivals.Festival f:Festivals.ALL)for(Festivals.Task t:f.tasks())assertTrue(HeroStats.view(new HashSet<>()).containsKey(t.stat()),t.stat());}
}
