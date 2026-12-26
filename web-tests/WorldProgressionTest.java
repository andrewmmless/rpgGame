import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
class WorldProgressionTest {
    @Test void roadMarkersMatchActualEncountersAfterReload() {
        GameSave base=new GameSession(new Warrior("Scout"),new Random(1)).snapshot();
        for(SubArea road:SubArea.ALL)for(int room=0;room<=4;room++){
            Set<String> flags=Set.of("route:active:"+road.index(),"foe:seed:731");
            GameSave stop=new GameSave(base.schemaVersion(),base.player(),"TRAIL",road.area(),room,
                2,0,0,0,base.cleared(),flags,base.inventory(),base.equipped(),base.log(),null);
            Object marker=GameSession.restore(stop,new Random(42)).view().get("nextEnemy");
            GameSession reloaded=GameSession.restore(stop,new Random(99));
            reloaded.command("continue","");
            if(room==2){
                assertNull(marker);
                assertEquals("SHRINE",reloaded.snapshot().mode());
            }else{
                assertEquals(reloaded.snapshot().battle().name(),marker,road.name()+" stop "+(room+1));
            }
        }
    }

    @Test void storyClearsUnlockRoutesWhileLevelsCannotBypassThem() {
        Player high=new Mage("High");high.setLevel(100);
        GameSession locked=new GameSession(high,new Random(1));
        assertTrue(locked.unlocked(Area.WHISPERING_WOODS));assertFalse(locked.unlocked(Area.STONEFANG_CAVES));
        assertThrows(IllegalArgumentException.class,()->locked.command("adventure","DRAGONS_SPIRE"));
        assertThrows(IllegalArgumentException.class,()->locked.command("adventure","WHISPERING_WOODS:2"));
        assertEquals(5,locked.view().get("shopLevel"));
        GameSave s=new GameSession(new Mage("Low"),new Random(1)).snapshot();
        GameSession opened=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),Set.of("WHISPERING_WOODS"),s.claimed(),s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        assertTrue(opened.unlocked(Area.STONEFANG_CAVES));assertFalse(opened.unlocked(Area.FORGOTTEN_RUINS));
        opened.command("adventure","STONEFANG_CAVES");assertEquals(Area.STONEFANG_CAVES,opened.snapshot().area());
    }

    @Test void anyFourRegionsOpenTheTowerAndMoreNeverCloseIt(){
        GameSave s=new GameSession(PlayerClass.WARRIOR.create("Tower"),new Random(1)).snapshot();
        for(var e:Map.of(Set.of("WHISPERING_WOODS","STONEFANG_CAVES","FORGOTTEN_RUINS"),false,Set.of("CLOUDFOOT_VALLEY","WHISPERING_WOODS","STONEFANG_CAVES","FORGOTTEN_RUINS"),true,
                Set.of("CLOUDFOOT_VALLEY","WHISPERING_WOODS","STONEFANG_CAVES","FORGOTTEN_RUINS","DRAGONS_SPIRE"),true).entrySet()){
            GameSession g=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),0,0,e.getKey(),s.claimed(),s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
            assertEquals(e.getValue(),((Map<?,?>)g.view().get("tower")).get("open"),e.getKey().toString());
        }
    }
}
