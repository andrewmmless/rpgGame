import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class HeroStatsTest {
    private final long[] now={1_800_000_000_000L};
    private GameSession hero(){GameSession g=new GameSession(PlayerClass.WARRIOR.create("Tester"),new Random(1));g.useClock(()->now[0]);return g;}
    private long stat(GameSession g,String n){return ((Number)g.stats().get(n)).longValue();}

    @Test void countsOnlyTimeSpentPlaying(){
        GameSession g=hero();
        g.beat();assertEquals(0,stat(g,"millis"));
        now[0]+=30_000;g.beat();now[0]+=30_000;g.beat();assertEquals(60_000,stat(g,"millis"));
        now[0]+=3_600_000;g.beat();assertEquals(60_000,stat(g,"millis"),"time away is not counted");
        now[0]+=30_000;g.beat();
        assertEquals(90_000,stat(GameSession.restore(g.snapshot(),new Random(1)),"millis"),"kept in the save");
    }
    @Test void countsAFightFromStartToFinish(){
        GameSession g=hero();
        g.command("adventure","WHISPERING_WOODS:0");g.command("continue","");
        for(int i=0;i<400&&g.snapshot().mode().equals("COMBAT");i++){now[0]+=1000;g.command("act","swing");}
        assertNotEquals("COMBAT",g.snapshot().mode());
        assertEquals(1,stat(g,"expeditions"));
        assertEquals(1,stat(g,"won")+stat(g,"lost"));
        assertTrue(stat(g,"damage")>0);assertTrue(stat(g,"biggest")<=stat(g,"damage"));assertTrue(stat(g,"taken")>0);
    }
    @Test void aRefusedCommandCountsNothing(){
        GameSession g=hero();
        assertThrows(IllegalArgumentException.class,()->g.command("cook","nothing"));
        assertEquals(0,stat(g,"cooked"));
    }
}
