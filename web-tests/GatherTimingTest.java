import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Hands-on gathering: cast, wait for the bite, reel. Reeling in the window earns one extra material; a miss still gathers normally. */
class GatherTimingTest {
    static long[] t={1_000_000};
    static GameSession game(){GameSession g=new GameSession(new Mage("Angler"),new Random(7));g.useClock(()->t[0]);return g;}
    static int owned(GameSession g){return Gathering.FORAGING.owned(g.snapshot().claimed(),0);}

    @Test void reelingOnTheBiteEarnsOneMore(){
        GameSession g=game();g.command("cast","FORAGING:0");long bite=((Number)g.view().get("castBite")).longValue();
        assertTrue(bite>=Gathering.BITE_MIN&&bite<Gathering.BITE_MIN+Gathering.BITE_SPREAD);
        t[0]+=bite+100;g.command("reel","FORAGING:0");
        assertNull(g.view().get("castBite"),"the reel ends the cast");
        String log=String.valueOf(g.view().get("log"));assertTrue(log.contains("A clean cut!"),log);
        GameSession plain=game();plain.command("gather","FORAGING:0");
        assertTrue(owned(g)>=2,"a clean reel adds one to the normal haul");
    }
    @Test void reelingTooEarlyOrLateStillGathers(){
        GameSession g=game();g.command("cast","FORAGING:0");long bite=((Number)g.view().get("castBite")).longValue();
        t[0]+=100;g.command("reel","FORAGING:0");
        assertTrue(owned(g)>=1,"never worse than the menu button");assertTrue(String.valueOf(g.view().get("log")).contains("timing was off"));
        g.command("cast","FORAGING:0");bite=((Number)g.view().get("castBite")).longValue();
        t[0]+=bite+Gathering.WINDOW+Gathering.SLACK+400;int before=owned(g);g.command("reel","FORAGING:0");
        assertTrue(owned(g)>before);assertTrue(String.valueOf(g.view().get("log")).contains("timing was off"));
    }
    @Test void lockedSitesAndEmptyPocketsRefuseTheCast(){
        GameSession g=game();
        assertThrows(IllegalArgumentException.class,()->g.command("cast","MINING:0"),"story locked");
        for(int i=0;i<5;i++)g.command("gather","FORAGING:0");
        assertThrows(IllegalArgumentException.class,()->g.command("cast","FORAGING:0"),"out of resource");
        GameSession h=game();assertDoesNotThrow(()->h.command("reel","FORAGING:0"),"a reel without a cast is a plain gather");
    }
}
