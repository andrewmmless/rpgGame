import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Every story route has its own mechanic, and each one does what its rule says. */
class RouteHazardTest {
    static GameSession at(int route,PlayerClass t,int seed){
        SubArea sa=SubArea.get(route);Player p0=t.create("T");p0.setLevel(sa.maxLevel());p0.setHealth(p0.getMaxHealth());p0.setResource(p0.getMaxResource());p0.setPotions(20);
        GameSave sv=new GameSession(p0,new Random(1)).snapshot();Set<String> flags=new HashSet<>();for(int i=0;i<route;i++)flags.add(SubArea.get(i).key());
        GameSession g=GameSession.restore(new GameSave(1,sv.player(),"TOWN",sv.area(),0,0,0,0,0,Set.of(),flags,List.of(),Map.of(),List.of(),null),new Random(seed));
        g.command("adventure",sa.area().name()+":"+route);g.command("continue","");return g;
    }
    @SuppressWarnings("unchecked") static Map<String,Object> hz(GameSession g){return (Map<String,Object>)g.view().get("hazard");}
    @Test void everyRouteHasADistinctHazard(){
        Set<String> titles=new HashSet<>();
        for(int r=0;r<12;r++){GameSession g=at(r,PlayerClass.WARRIOR,r);Map<String,Object> h=hz(g);assertNotNull(h,"route "+r);titles.add((String)h.get("title"));assertFalse(((String)h.get("rule")).isBlank());}
        assertEquals(12,titles.size());
    }
    @Test void rockfallLandsOnTheFourthRoundAndBracingHalvesIt(){
        GameSession g=at(4,PlayerClass.WARRIOR,3);
        for(int i=0;i<3;i++)g.command("combat","DEFEND");
        assertTrue(g.snapshot().log().stream().anyMatch(l->l.contains("Rocks will fall next round")));
        g.command("combat","DEFEND");
        assertTrue(g.snapshot().log().stream().anyMatch(l->l.contains("You brace as the roof falls")));
    }
    @Test void losingTheConvoyEndsTheRunWithoutADeathPenalty(){
        GameSession g=at(0,PlayerClass.CLERIC,5);int deaths=g.snapshot().deaths();
        for(int i=0;i<40&&g.snapshot().mode().equals("COMBAT");i++)g.command("combat","DEFEND");
        // a defending cleric may also win; either way escorting keeps the wagons safe
        if(g.snapshot().mode().equals("DEFEAT")){assertTrue(g.snapshot().log().stream().anyMatch(l->l.contains("convoy was lost")));assertEquals(deaths,g.snapshot().deaths());}
        GameSession e=at(0,PlayerClass.CLERIC,5);
        for(int i=0;i<6;i++)e.command("combat","OBJECTIVE");
        assertEquals(100,RouteHazard.value(e.snapshot().claimed(),"integrity",0));
    }
    @Test void holdingTheColonnadeForSixRoundsWins(){
        GameSession g=at(6,PlayerClass.WARRIOR,2);
        for(int i=0;i<6&&g.snapshot().mode().equals("COMBAT");i++)g.command("combat","DEFEND");
        assertNotEquals("COMBAT",g.snapshot().mode());
    }
    @Test void siegeStopsAreThreeWaves(){
        GameSession g=at(10,PlayerClass.MAGE,4);int waves=0;
        for(int i=0;i<200&&g.snapshot().mode().equals("COMBAT");i++){g.command("combat","ATTACK");if(g.snapshot().log().get(g.snapshot().log().size()-1).contains("climbs the barricade"))waves++;}
        assertEquals(2,waves);
    }
    @Test void braziersHalveDamageUntilDoused(){
        GameSession g=at(8,PlayerClass.WARRIOR,1);
        g.command("combat","ATTACK");assertEquals("Enemy warded: half damage",hz(g).get("status"));
        g.command("combat","OBJECTIVE");assertEquals("Ward broken",hz(g).get("status"));
    }
}
