import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Squires and disciples: recruited once, a material each every third won fight, finer with experience. */
class CrewTest {
    static Player hero(int level,int coins){Player p=PlayerClass.WARRIOR.create("K");p.setLevel(level);p.setCoins(coins);return p;}
    @Test void recruitingNeedsLevelAndCoinsAndCostsMoreEachTime(){
        Set<String> f=new HashSet<>();
        assertThrows(IllegalArgumentException.class,()->Crew.recruit("MINING",hero(1,9999),f));
        assertThrows(IllegalArgumentException.class,()->Crew.recruit("MINING",hero(Crew.MIN_LEVEL,199),f));
        Player p=hero(Crew.MIN_LEVEL,1200);
        Crew.recruit("MINING",p,f);assertEquals(1000,p.getCoins());
        assertThrows(IllegalArgumentException.class,()->Crew.recruit("MINING",p,f));
        Crew.recruit("FISHING",p,f);Crew.recruit("FORAGING",p,f);assertEquals(0,p.getCoins());
        assertThrows(IllegalArgumentException.class,()->Crew.recruit("BAKING",p,f));
    }
    @Test void theyBringOneEveryThirdWinAndImprove(){
        Set<String> f=new HashSet<>();assertTrue(Crew.afterVictory(f).isEmpty());assertTrue(f.isEmpty(),"no followers, nothing stored");
        Crew.recruit("MINING",hero(Crew.MIN_LEVEL,500),f);
        assertTrue(Crew.afterVictory(f).isEmpty());assertTrue(Crew.afterVictory(f).isEmpty());assertTrue(Crew.afterVictory(f).isPresent());
        assertEquals(1,Gathering.MINING.owned(f,0));
        for(int i=0;i<Crew.FIGHTS_PER_TRIP*40;i++)Crew.afterVictory(f);
        assertEquals(9,Gathering.MINING.owned(f,0));assertEquals(20,Gathering.MINING.owned(f,1));assertEquals(12,Gathering.MINING.owned(f,2));
        assertEquals(Crew.VETERAN,Crew.trips(f,Gathering.MINING));
    }
    @Test void namesSuitTheHomeland(){
        assertEquals("squire",Crew.word(Set.of()));
        assertEquals("disciple",Crew.word(NinePeaksTest.disciple(PlayerClass.ROGUE,1).snapshot().claimed()));
    }
}
