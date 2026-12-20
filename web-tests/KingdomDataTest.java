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
    @Test void missingKingdomFailsClearly(){
        IllegalStateException e=assertThrows(IllegalStateException.class,()->KingdomData.load("nowhere"));
        assertTrue(e.getMessage().contains("kingdoms/nowhere.json"));
    }
}
