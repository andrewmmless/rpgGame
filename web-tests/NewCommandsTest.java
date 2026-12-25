import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The new town commands end to end through GameSession: forging on the beat, digging, oaths and fittings, and a reload. */
class NewCommandsTest {
    private static GameSession with(GameSession g,String... flags){
        GameSave s=g.snapshot();Set<String> f=new HashSet<>(s.claimed());f.addAll(List.of(flags));
        return GameSession.restore(new GameSave(1,s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),0,0,s.cleared(),f,s.inventory(),s.equipped(),s.log(),null),new Random(1));
    }
    private static GameSession hero(String... flags){
        Player p=PlayerClass.WARRIOR.create("Tess");p.setLevel(10);p.setHealth(p.getMaxHealth());p.addCoins(500);
        return with(new GameSession(p,new Random(1)),flags);
    }
    @Test void aStruckPieceIsFine(){
        GameSession g=hero("gather:FORAGING:item0:40");long[] now={1_800_000_000_000L};g.useClock(()->now[0]);
        g.command("temper","trail_coat");long bite=((Number)g.view().get("castBite")).longValue();assertTrue(bite>0);
        now[0]+=bite+100;g.command("craft","trail_coat");
        assertTrue(g.snapshot().inventory().stream().anyMatch(i->i.name().equals("Fine Reinforced trail coat")),g.snapshot().log().toString());
        assertDoesNotThrow(()->with(g),"the save loads again");
    }
    @Test void aHeldMapCanBeDugOnce(){
        GameSession g=hero("tmap:poi4");assertEquals("poi4",g.view().get("treasureMap"));
        int coins=g.snapshot().player().coins();g.command("dig","poi4");assertTrue(g.snapshot().player().coins()>coins);
        assertEquals("",g.view().get("treasureMap"));assertThrows(IllegalArgumentException.class,()->g.command("dig","poi4"));
    }
    @Test void oathsAndFittingsAreRememberedAcrossALoad(){
        GameSession g=hero();g.command("oath","stand");g.command("fit","heavy");
        GameSession loaded=with(g);assertEquals("heavy",loaded.view().get("fit"));assertTrue(loaded.snapshot().claimed().contains("oath:stand"));
    }
}
