import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Cindergard's story content comes from resources/kingdoms/cindergard.json and stays complete. */
class KingdomDataTest {
    @Test void cindergardLoadsEveryRouteChapterAndStory(){
        KingdomData.Kingdom k=KingdomData.load("cindergard");
        assertEquals("Cindergard",k.kingdom());
        assertEquals(12,k.routes().size());
        assertEquals(4,k.chapters().size());
        assertEquals(12,k.sideStories().size());
        assertEquals(8,k.bounties().size());
        assertEquals(4,k.bosses().size());
        for(int i=0;i<12;i++){
            SubArea r=SubArea.get(i);
            assertEquals(i,r.index());
            assertFalse(r.name().isBlank());assertFalse(r.opening().isBlank());assertFalse(r.guardian().isBlank());
            assertNotNull(Chapters.beat(i),"route "+i+" has scenes");
        }
        for(Area a:new Area[]{Area.WHISPERING_WOODS,Area.STONEFANG_CAVES,Area.FORGOTTEN_RUINS,Area.DRAGONS_SPIRE}){
            assertNotNull(Chapters.chapter(a));
            assertEquals(3,Chapters.SIDE_STORIES.stream().filter(s->s.area()==a).count(),a+" has three side stories");
        }
        assertTrue(SubArea.get(0).opening().contains("‘"),"curly quotes survive the file");
    }
    @Test void registryChainsKingdomsAndRoutes(){
        assertEquals("cindergard",KingdomData.ALL.get(0).id());
        assertEquals(KingdomData.routes().size(),SubArea.ALL.size());
        for(int i=0;i<SubArea.ALL.size();i++)assertEquals(Area.values()[i/3],SubArea.get(i).area(),"three routes per region, in order");
        for(Area a:Area.values()){assertNotNull(Campaign.region(a));assertNotNull(KingdomData.of(a));}
        assertEquals(RouteHazard.CONVOY,RouteHazard.of(0));assertEquals(RouteHazard.COMPANY,RouteHazard.of(11));
        assertEquals(60,Balance.storyTarget(11),"the last route levels you to its maximum");
        assertEquals(SubArea.get(4).minLevel(),Balance.storyTarget(3));
        assertEquals(List.of(Area.WHISPERING_WOODS,Area.STONEFANG_CAVES,Area.FORGOTTEN_RUINS,Area.DRAGONS_SPIRE),Area.of("cindergard"));
    }
    @Test void heroStartsInCindergardAndCannotSailToItAgain(){
        Set<String> flags=new HashSet<>();
        assertEquals("cindergard",Kingdoms.current(flags).id());
        List<Map<String,Object>> view=Kingdoms.view(flags,Set.of());
        assertEquals(true,view.get(0).get("current"));assertEquals(true,view.get(0).get("unlocked"));
        assertThrows(IllegalArgumentException.class,()->Kingdoms.travel("cindergard",flags,Set.of()));
        assertThrows(IllegalArgumentException.class,()->Kingdoms.travel("nowhere",flags,Set.of()));
        flags.add("kingdom:current:gone");
        assertEquals("cindergard",Kingdoms.current(flags).id(),"an unknown saved kingdom falls back to the first");
        GameSession g=new GameSession(PlayerClass.MAGE.create("K"),new Random(3));
        assertEquals("cindergard",g.view().get("kingdom"));
        assertFalse(((List<?>)g.view().get("kingdoms")).isEmpty());
    }
    @Test void missingKingdomFailsClearly(){
        IllegalStateException e=assertThrows(IllegalStateException.class,()->KingdomData.load("nowhere"));
        assertTrue(e.getMessage().contains("kingdoms/nowhere.json"));
    }
}
