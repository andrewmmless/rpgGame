import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;

class FuryBountyFeatTest {
    @AfterEach void resetClock(){Bounties.clock=()->java.time.LocalDate.now(java.time.ZoneOffset.UTC).toEpochDay();}

    private static GameSession withFlags(GameSession g,String... flags){
        GameSave s=g.snapshot();Set<String> claimed=new HashSet<>(s.claimed());claimed.addAll(List.of(flags));
        GameSave copy=new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),s.cleared(),claimed,s.inventory(),s.equipped(),s.log(),s.battle());
        return GameSession.restore(copy,new Random(3));
    }
    private static GameSession inFight(PlayerClass type){
        Player p=type.create("Fury");p.setLevel(5);
        GameSession g=new GameSession(p,new Random(2));
        g.command("adventure","WHISPERING_WOODS");g.command("continue","");
        assertEquals("COMBAT",g.view().get("mode").toString());
        return g;
    }
    @SuppressWarnings("unchecked") private static Map<String,Object> fury(GameSession g){return (Map<String,Object>)g.view().get("fury");}
    @SuppressWarnings("unchecked") private static int enemyHp(GameSession g){return (Integer)((Map<String,Object>)g.view().get("enemy")).get("health");}

    @Test void furyMustBeFullAndResetsAfterUse(){
        for(PlayerClass type:PlayerClass.values()){
            GameSession g=inFight(type);
            assertThrows(IllegalArgumentException.class,()->g.command("combat","LIMIT"));
            GameSession full=withFlags(g,"fury:100");
            assertEquals(true,fury(full).get("ready"));
            int before=enemyHp(full);
            full.command("combat","LIMIT");
            assertEquals(0,fury(full).get("value"),type+" fury resets");
            Object mode=full.view().get("mode").toString();
            if("COMBAT".equals(mode))assertTrue(enemyHp(full)<before,type+" Fury move deals damage");
            assertTrue(full.snapshot().claimed().contains("stat:furies:1"));
        }
    }
    @Test void furyBuildsFromTradingBlowsAndClearsInTown(){
        GameSession g=inFight(PlayerClass.WARRIOR);
        for(int i=0;i<3&&"COMBAT".equals(g.view().get("mode").toString());i++)g.command("combat","DEFEND");
        assertTrue((Integer)fury(g).get("value")>0,"taking hits builds fury");
        assertTrue(FuryGauge.gain(30,100,0,false)>FuryGauge.gain(0,100,10,false));
        GameSession t=withFlags(new GameSession(new Warrior("Calm"),new Random(1)),"fury:60");
        t.command("adventure","WHISPERING_WOODS");t.command("town","");
        assertEquals(0,fury(t).get("value"));
    }
    @Test void bountiesTrackKillsPayOnceAndExpireNextDay(){
        Bounties.clock=()->20_000L;
        Player p=new Warrior("Hunter");p.setLevel(4);GameSession g=new GameSession(p,new Random(5));
        List<Bounties.Bounty> board=Bounties.board(20_000L,"Hunter",Set.of(),Set.of());
        assertEquals(3,board.size());assertEquals(board,Bounties.board(20_000L,"Hunter",Set.of(),Set.of()),"board is stable for the day");
        Bounties.Bounty hunt=board.get(0);
        assertThrows(IllegalArgumentException.class,()->g.command("bounty_claim","0"));
        String[] flags={"bounty:20000:0:p:"+hunt.count()};
        GameSession ready=withFlags(g,flags);
        int coins=p.getCoins();
        ready.command("bounty_claim","0");
        assertTrue(ready.view().toString().contains("coins"));
        assertTrue(ready.snapshot().player().coins()>coins);
        assertThrows(IllegalArgumentException.class,()->ready.command("bounty_claim","0"));
        assertTrue(ready.snapshot().claimed().contains("stat:bounties:1"));
        Bounties.clock=()->20_001L;
        ready.command("rest","");
        assertTrue(ready.snapshot().claimed().stream().noneMatch(f->f.startsWith("bounty:20000")),"yesterday's board is cleared");
        Set<String> live=new HashSet<>();
        List<String> msgs=new ArrayList<>();
        for(int i=0;i<hunt.count();i++)msgs.addAll(Bounties.record(live,Set.of(),20_000L,"Hunter",Bounties.Kind.HUNT,hunt.target()));
        assertEquals(1,msgs.size());assertEquals(hunt.count(),Bounties.progress(live,20_000L,0));
        Bounties.record(live,Set.of(),20_000L,"Hunter",Bounties.Kind.HUNT,"Nobody");
        assertEquals(hunt.count(),Bounties.progress(live,20_000L,0));
    }
    @Test void featsClaimOnceAndUnlockTitles(){
        Player p=new Mage("Feat");p.setLevel(12);GameSession g=new GameSession(p,new Random(1));
        assertThrows(IllegalArgumentException.class,()->g.command("feat_claim","road_warden"));
        assertThrows(IllegalArgumentException.class,()->g.command("title","veteran"));
        int coins=p.getCoins();g.command("feat_claim","seasoned");assertEquals(coins+30,p.getCoins());
        assertThrows(IllegalArgumentException.class,()->g.command("feat_claim","seasoned"));
        p.setLevel(30);g.command("feat_claim","veteran");g.command("title","veteran");
        @SuppressWarnings("unchecked") Map<String,Object> pl=(Map<String,Object>)g.view().get("player");
        assertEquals("the Veteran",pl.get("title"));
        g.command("title","");
        @SuppressWarnings("unchecked") Map<String,Object> pl2=(Map<String,Object>)g.view().get("player");
        assertEquals("",pl2.get("title"));
        assertThrows(IllegalArgumentException.class,()->g.command("title","seasoned"),"feats without titles cannot be worn");
    }
}
