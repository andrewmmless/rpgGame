import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Watchfires: bad input changes nothing, a game survives a save, and each homeland pays its own first wins. */
class WatchfiresEdgeTest {
    private static Map<?,?> view(GameSession g){return (Map<?,?>)g.view().get("watchfires");}
    @Test void badMovesAreRefusedAndChangeNothing(){
        GameSession g=new GameSession(PlayerClass.WARRIOR.create("K"),new Random(4));
        assertThrows(IllegalArgumentException.class,()->g.command("watchfire","place:0"),"no game yet");
        for(String bad:List.of("","start","start:3","start:-1","start:x"))assertThrows(IllegalArgumentException.class,()->g.command("watchfire",bad),bad);
        g.command("watchfire","start:0");String board=(String)view(g).get("board");
        for(String bad:List.of("place:"+Watchfires.WELL,"place:25","place:-1","place:"+board.indexOf(Watchfires.THEIRS),"place:x","move:1"))
            assertThrows(IllegalArgumentException.class,()->g.command("watchfire",bad),bad);
        assertEquals(board,view(g).get("board"));
    }
    @Test void aGameSurvivesSavingAndEndsOnce(){
        GameSession g=new GameSession(PlayerClass.MAGE.create("M"),new Random(5));g.command("watchfire","start:2");
        g.command("watchfire","place:"+((String)view(g).get("board")).indexOf('.'));
        String board=(String)view(g).get("board");
        GameSession again=GameSession.restore(g.snapshot(),new Random(5));
        assertEquals(board,view(again).get("board"));assertEquals("Old Maud the archivist",view(again).get("foe"));
        while(!Boolean.TRUE.equals(view(again).get("over")))again.command("watchfire","place:"+((String)view(again).get("board")).indexOf('.'));
        assertEquals(24,((Number)view(again).get("mine")).intValue()+((Number)view(again).get("theirs")).intValue());
        assertThrows(IllegalArgumentException.class,()->again.command("watchfire","place:0"));
    }
    @Test void eachHomelandHasItsOwnPlayersAndPrizes(){
        Set<String> flags=new HashSet<>(Set.of("wf:won:c0"));
        assertEquals(true,((Map<?,?>)((List<?>)Watchfires.view(flags).get("opponents")).get(0)).get("beaten"));
        Set<String> peaks=new HashSet<>(Set.of("wf:won:c0","kingdom:current:ninepeaks","origin:ninepeaks"));
        Map<?,?> first=(Map<?,?>)((List<?>)Watchfires.view(peaks).get("opponents")).get(0);
        assertEquals("Little Ren of the inn",first.get("name"));assertEquals(false,first.get("beaten"));
    }
}
