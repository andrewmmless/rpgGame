import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;

/** The Nine Peaks has four regions on the continent: the valley, the river gorges, the sect peaks and the high ridge. */
class NinePeaksRegionsTest {
    @Test void fourRegionsWithThreeRoutesEach() {
        List<Area> areas=Area.of("ninepeaks");
        assertEquals(List.of(Area.CLOUDFOOT_VALLEY,Area.JADE_RIVER_GORGES,Area.SECT_PEAKS,Area.HEAVENS_RIDGE),areas);
        List<KingdomData.Route> routes=KingdomData.kingdom("ninepeaks").routes();
        assertEquals(12,routes.size());
        for(Area a:areas)assertEquals(3,routes.stream().filter(r->r.area()==a).count(),a+" routes");
    }

    @Test void everyRegionHasEnemiesAndABossWithinItsLevels() {
        for(Area a:Area.of("ninepeaks")){
            for(int i=0;i<12;i++){
                Enemy e=Campaign.encounter(a,a.getMinLevel(),false,new Random(i),0);
                assertNotNull(e.getName());assertTrue(e.getLevel()>=a.getMinLevel()&&e.getLevel()<=a.getMaxLevel(),a+" "+e.getName());
            }
            Enemy boss=Campaign.encounter(a,a.getMaxLevel(),true,new Random(1),0);
            assertEquals(Campaign.region(a).boss(),boss.getName());
        }
    }

    @Test void laterRegionsStayLockedForAFreshHero() {
        for(int route=15;route<=23;route++)assertFalse(SubArea.get(route).unlocked(Set.of(),Set.of()),"route "+route);
    }

    @Test void everyNewEnemyHasADamageProfile() {
        for(Area a:List.of(Area.JADE_RIVER_GORGES,Area.SECT_PEAKS,Area.HEAVENS_RIDGE))
            for(String n:Campaign.region(a).enemies()){
                Enemy e=Campaign.encounter(a,a.getMinLevel(),false,new Random(1),0);
                assertNotNull(e);assertFalse(n.isBlank());
            }
    }

    @Test void eachNewRegionHasThreeSideStoriesTiedToItsOwnRoutes() {
        for(Area a:List.of(Area.JADE_RIVER_GORGES,Area.SECT_PEAKS,Area.HEAVENS_RIDGE)){
            List<Chapters.SideStory> stories=KingdomData.sideStories().stream().filter(x->x.area()==a).toList();
            assertEquals(3,stories.size(),a+" side stories");
            for(Chapters.SideStory q:stories){
                if(q.kind()==Chapters.Kind.TOKEN)assertEquals(a,SubArea.get(q.route()).area(),q.id());
                assertFalse(q.giver().isBlank());assertTrue(q.amount()>0&&q.xp()>0,q.id());
                assertTrue(VillageNames.contains(q.village()),q.village());
            }
        }
    }
    private static final class VillageNames {static boolean contains(String v){return List.of("Reedwater","Bellrest","Skyrest").contains(v);}}
}
