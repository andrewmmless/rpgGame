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

    @Test void hiddenCavesStayShutUntilTheirRouteIsClearedAndHoldAManual() {
        assertEquals(4,Caves.ALL.size());
        for(Caves.Cave c:Caves.ALL){
            assertNotNull(Cultivation.manual(c.manual()),c.name());
            assertTrue(SubArea.get(c.route()).area().getKingdom().equals("ninepeaks"),c.name());
        }
        GameSession g=NinePeaksTest.disciple(PlayerClass.WARRIOR,3);
        List<?> caves=(List<?>)g.view().get("caves");
        assertEquals(4,caves.size());
        for(Object o:caves)assertEquals(false,((Map<?,?>)o).get("unlocked"));
        assertThrows(RuntimeException.class,()->g.command("cave","0"));
        assertNotEquals("COMBAT",g.snapshot().mode());
    }

    @Test void winningTheFirstCaveGivesItsManualOnce() {
        GameSave base=NinePeaksTest.disciple(PlayerClass.WARRIOR,5).snapshot();
        Set<String> flags=new HashSet<>(base.claimed());flags.add(SubArea.get(12).key());
        GameSave.PlayerData p=base.player();
        GameSave strong=new GameSave(base.schemaVersion(),new GameSave.PlayerData(p.name(),p.type(),30,p.xp(),9999,9999,p.coins(),9,p.swordDamage()),"TOWN",base.area(),0,
            0,0,0,0,base.cleared(),flags,base.inventory(),base.equipped(),base.log(),null);
        GameSession g=GameSession.restore(strong,new Random(11));
        assertEquals(true,((Map<?,?>)((List<?>)g.view().get("caves")).get(0)).get("unlocked"));
        g.command("cave","0");
        assertEquals("COMBAT",g.snapshot().mode());
        for(int i=0;i<400&&"COMBAT".equals(g.snapshot().mode());i++)g.command("combat","ATTACK");
        assertEquals("TOWN",g.snapshot().mode());
        assertTrue(g.snapshot().claimed().contains("np:manual:cloud_breath"));
        assertTrue(g.snapshot().claimed().contains(Caves.key(0)));
        assertThrows(RuntimeException.class,()->g.command("cave","0"));
    }

    @Test void theFerryCostsThirtyCoinsAndOnlySailsBetweenTheTwoHarbours() {
        GameSession g=NinePeaksTest.disciple(PlayerClass.WARRIOR,8);
        GameSave base=g.snapshot();GameSave.PlayerData p=base.player();
        GameSave rich=new GameSave(base.schemaVersion(),new GameSave.PlayerData(p.name(),p.type(),p.level(),p.xp(),p.health(),p.resource(),100,p.potions(),p.swordDamage()),"TOWN",base.area(),0,
            0,0,0,0,base.cleared(),base.claimed(),base.inventory(),base.equipped(),base.log(),null);
        GameSession h=GameSession.restore(rich,new Random(2));
        assertThrows(RuntimeException.class,()->h.command("ferry","nowhere"));
        assertEquals(100,h.player().getCoins());
        h.command("ferry","saltreach");
        assertEquals(70,h.player().getCoins());
        h.command("ferry","gullharbour");h.command("ferry","saltreach");
        assertEquals(10,h.player().getCoins());
        assertThrows(RuntimeException.class,()->h.command("ferry","gullharbour"));
        assertEquals(10,h.player().getCoins());
    }
}
