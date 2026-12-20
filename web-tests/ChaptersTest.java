import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;

/** Story chapters: side stories, checklists, reports and one-time chapter rewards. */
class ChaptersTest {
    private static Map<?,?> side(GameSession g,String id){
        return ((List<?>)g.view().get("sideStories")).stream().map(m->(Map<?,?>)m).filter(m->m.get("id").equals(id)).findFirst().orElseThrow();
    }
    private static void play(GameSession g,int route){
        g.command("rest","");if(g.view().get("mode").toString().equals("TOWN"))g.command("adventure","WHISPERING_WOODS:"+route);
        for(int i=0;i<400&&!Set.of("TOWN","COMPLETE","DEFEAT").contains(g.view().get("mode").toString());i++){
            String m=g.view().get("mode").toString();
            switch(m){case "TRAIL"->g.command("continue","");case "SHRINE"->g.command("spring","");case "OBJECTIVE"->g.command("objective","");
                default->{Map<?,?> p=(Map<?,?>)g.view().get("player");if((int)p.get("health")*3<(int)p.get("maxHealth")&&(int)p.get("potions")>0)g.command("combat","POTION");else g.command("combat","ATTACK");}}
        }
        String m=g.view().get("mode").toString();if(m.equals("DEFEAT"))g.command("recover","");else if(!m.equals("TOWN"))g.command("town","");
    }

    @Test void sideStoriesNeedTheCommissionAndTrackProgress(){
        GameSession g=new GameSession(new Warrior("Test"),new Random(3));
        assertTrue(((List<?>)g.view().get("sideStories")).isEmpty());
        assertThrows(IllegalArgumentException.class,()->g.command("side_accept","wolves_fold"));
        g.command("story","brief");g.command("story","accept");
        assertEquals(3,((List<?>)g.view().get("sideStories")).size());
        g.command("side_accept","wolves_fold");
        assertThrows(IllegalArgumentException.class,()->g.command("side_accept","wolves_fold"));
        assertThrows(IllegalArgumentException.class,()->g.command("side_turnin","wolves_fold"));
        for(int i=0;i<40&&(int)side(g,"wolves_fold").get("progress")<5;i++)play(g,0);
        assertEquals(5,side(g,"wolves_fold").get("progress"));
        int coins=(int)((Map<?,?>)g.view().get("player")).get("coins");
        g.command("side_turnin","wolves_fold");
        assertEquals(true,side(g,"wolves_fold").get("complete"));
        assertEquals(coins+45,((Map<?,?>)g.view().get("player")).get("coins"));
        assertThrows(IllegalArgumentException.class,()->g.command("side_turnin","wolves_fold"));
        GameSession restored=GameSession.restore(g.snapshot(),new Random(1));
        assertEquals(true,side(restored,"wolves_fold").get("complete"));
    }

    @Test void chapterRewardIsGrantedOnceWithAnEpilogue(){
        GameSession g=new GameSession(new Mage("Test"),new Random(5));
        g.command("story","brief");g.command("story","accept");
        Map<?,?> ch=(Map<?,?>)g.view().get("chapter");
        assertEquals(1,ch.get("number"));assertEquals(false,ch.get("complete"));
        GameSave s=g.snapshot();
        Set<String> flags=new HashSet<>(s.claimed());flags.add("side:done:lost_patrol");
        GameSession vet=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),Set.of("WHISPERING_WOODS"),flags,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        int coins=(int)((Map<?,?>)vet.view().get("player")).get("coins");
        vet.command("story","report");
        ch=(Map<?,?>)((List<?>)vet.view().get("chapters")).get(0);
        assertEquals(true,ch.get("complete"));
        assertTrue(ch.get("epilogue").toString().contains("Edda Vane"));
        assertEquals(coins+120,((Map<?,?>)vet.view().get("player")).get("coins"));
        vet.command("story","recap");vet.command("rest","");
        assertEquals(coins+120,((Map<?,?>)vet.view().get("player")).get("coins"));
        assertTrue(((List<?>)vet.view().get("storyArchive")).stream().anyMatch(a->((Map<?,?>)a).get("name").toString().startsWith("Chapter 1")));
    }

    @Test void waystationAndGuardianScenesAppearOnWoodsRoutes(){
        GameSession g=new GameSession(new Warrior("Test"),new Random(7));
        g.command("story","brief");g.command("story","accept");g.command("adventure","WHISPERING_WOODS:0");
        assertTrue(((Map<?,?>)g.view().get("route")).get("waystation").toString().contains("Tessa"));
        for(int i=0;i<200&&!g.view().get("mode").toString().equals("SHRINE");i++){
            String m=g.view().get("mode").toString();
            if(m.equals("TRAIL"))g.command("continue","");else if(m.equals("OBJECTIVE"))g.command("objective","");else g.command("combat","ATTACK");
        }
        assertTrue(((List<?>)g.view().get("log")).stream().anyMatch(l->l.toString().contains("Tessa hands out bread")));
    }

    @Test void chapterTwoNeedsTheMountainReportAndOpensCaveStories(){
        GameSession g=new GameSession(new Warrior("Test"),new Random(9));
        g.command("story","brief");g.command("story","accept");
        GameSave s=g.snapshot();
        Set<String> flags=new HashSet<>(s.claimed());
        GameSession vet=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),Set.of("WHISPERING_WOODS","STONEFANG_CAVES"),flags,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        assertThrows(IllegalArgumentException.class,()->vet.command("story","report_caves"));
        vet.command("story","report");
        assertEquals(2,((Map<?,?>)vet.view().get("chapter")).get("number"));
        assertEquals(6,((List<?>)vet.view().get("sideStories")).size());
        assertEquals("report_caves",((Map<?,?>)vet.view().get("story")).get("action"));
        vet.command("story_choice","protect");
        vet.command("story","report_caves");
        List<?> chapters=(List<?>)vet.view().get("chapters");
        assertEquals(true,((Map<?,?>)chapters.get(1)).get("complete"));
        assertTrue(((Map<?,?>)chapters.get(1)).get("epilogue").toString().contains("Cedric"));
    }

    @Test void ruinsAndSpireChaptersCloseTheCampaign(){
        GameSession g=new GameSession(new Rogue("Test"),new Random(11));
        g.command("story","brief");g.command("story","accept");
        GameSave s=g.snapshot();
        Set<String> flags=new HashSet<>(s.claimed());flags.addAll(Set.of(StoryPath.REPORT,StoryPath.CAVES_REPORT,"story:verdict:reveal","side:done:wishing_stones"));
        GameSession vet=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),Set.of("WHISPERING_WOODS","STONEFANG_CAVES","FORGOTTEN_RUINS","DRAGONS_SPIRE"),flags,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        assertThrows(IllegalArgumentException.class,()->vet.command("story","report_spire"));
        assertEquals("report_ruins",((Map<?,?>)vet.view().get("story")).get("action"));
        vet.command("story","report_ruins");
        assertEquals("report_spire",((Map<?,?>)vet.view().get("story")).get("action"));
        vet.command("story","report_spire");
        List<?> chapters=(List<?>)vet.view().get("chapters");
        assertEquals(4,chapters.size());
        chapters.forEach(c->assertEquals(true,((Map<?,?>)c).get("complete")));
        assertTrue(((Map<?,?>)chapters.get(3)).get("epilogue").toString().contains("Dragonbane"));
        assertEquals(12,((List<?>)vet.view().get("sideStories")).size());
    }
}
