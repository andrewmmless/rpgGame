import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FlowTest {
    @Test void techniqueCostsAreSmallAndUltimatesTakeAFullBar(){
        for(PlayerClass t:PlayerClass.values()){
            for(Ability a:BuildAbilities.forClass(t)){
                int c=Moves.flowCost(a);
                assertTrue(c>=0&&c<=RealTime.FLOW_MAX,a.id());
                if(Moves.of(a.id()).role().equals("ultimate"))assertEquals(RealTime.FLOW_MAX,c,a.id());
                else assertTrue(c<RealTime.FLOW_MAX,a.id()+" must not need a full bar");
            }
            long ults=BuildAbilities.forClass(t).stream().filter(a->Moves.of(a.id()).role().equals("ultimate")).count();
            assertEquals(1,ults,t+" has one ultimate");
            for(Ability a:t.create("x").getAbilities())assertTrue(Moves.flowCost(a)<=2,a.id()+" starter techniques stay cheap");
        }
    }
    @Test void everyTechniqueHasAKindForTheClientToDraw(){
        Set<String> kinds=Set.of("slash","bash","pierce","fire","ice","sky","pillar","heal","guard","focus","stealth","poison","blades");
        for(PlayerClass t:PlayerClass.values())for(Ability a:BuildAbilities.forClass(t))assertTrue(kinds.contains(Moves.of(a.id()).kind()),a.id());
    }

    long now=5_000_000;
    @SuppressWarnings("unchecked") static Map<String,Object> act(GameSession g){return (Map<String,Object>)g.view().get("action");}
    @Test void aChargedStrikeCostsOnePipAndHitsHarderThanASwing(){
        GameSession g=NinePeaksTest.disciple(PlayerClass.WARRIOR,3);g.useClock(()->now);g.command("tutorial","");g.command("act","tick");
        assertThrows(IllegalArgumentException.class,()->g.command("act","charge"),"no Flow, no charge");
        int hp=g.snapshot().battle().health();g.command("act","swing");int swing=hp-g.snapshot().battle().health();
        now+=RealTime.SWING;assertEquals(1,((Number)act(g).get("flow")).intValue());
        hp=g.snapshot().battle().health();g.command("act","charge");int charged=hp-g.snapshot().battle().health();
        assertTrue(charged>swing,"charged "+charged+" beats a swing "+swing);
        assertEquals(0,((Number)act(g).get("flow")).intValue());
    }
    @Test void theVigilIsAMildBossFightWithASpiritShieldThatBreaks(){
        Player p=new Warrior("Vigil");p.setLevel(40);p.setHealth(p.getMaxHealth());
        GameSession g=new GameSession(p,new Random(1));g.useClock(()->now);
        g.command("vigil","");
        Map<String,Object> a=act(g);assertNotNull(a,"the vigil is a real-time fight");
        g.command("act","tick");a=act(g);
        int max=((Number)a.get("shieldMax")).intValue();assertTrue(max>0);assertEquals(max,((Number)a.get("shield")).intValue());
        int before=g.snapshot().battle().health();g.command("act","swing");
        assertTrue(((Number)act(g).get("shield")).intValue()<max,"damage goes into the shield first");
        assertEquals(before,g.snapshot().battle().health(),"the boss keeps its health while the shield holds");
        assertThrows(IllegalArgumentException.class,()->g.command("vigil",""),"cannot start a second fight");
    }
    @Test void anIdleBossFightKeepsItsBrokenShieldAndUsedUltimate(){
        Player p=new Warrior("Idle");p.setLevel(40);p.setHealth(p.getMaxHealth());
        GameSession g=new GameSession(p,new Random(1));g.useClock(()->now);
        g.command("vigil","");g.command("act","tick");
        int max=((Number)act(g).get("shieldMax")).intValue();
        g.command("act","swing");int left=((Number)act(g).get("shield")).intValue();assertTrue(left<max);
        int flow=((Number)act(g).get("flow")).intValue();
        now+=RealTime.STALE+5000;g.command("act","tick");
        assertEquals(left,((Number)act(g).get("shield")).intValue(),"the shield never regenerates, even after a pause");
        assertEquals(flow,((Number)act(g).get("flow")).intValue(),"Flow is kept after a pause");
    }
    @Test void aNewFightStartsWithNoLeftoverShieldOrFlow(){
        Set<String> f=new HashSet<>(Set.of("rt:flow:3","rt:shield:5","rt:shieldInit:1","rt:ult:9","rt:strike:1","rt:cd:x:4"));
        RealTime.restartClock(f);
        assertEquals(Set.of("rt:flow:3","rt:shield:5","rt:shieldInit:1","rt:ult:9"),f);
        RealTime.clear(f);assertTrue(f.isEmpty());
    }
    @Test void theFirstLessonTakesPlaceInTheHomelandsFirstRegion(){
        GameSession peaks=NinePeaksTest.disciple(PlayerClass.MAGE,2);peaks.command("tutorial","");
        assertEquals(Area.CLOUDFOOT_VALLEY,peaks.view().get("area"),"Nine Peaks disciples train at Cloud Gate, with the valley's dodge rule");
        GameSession cind=new GameSession(new Warrior("C"),new Random(2));cind.command("tutorial","");
        assertEquals(Area.WHISPERING_WOODS,cind.view().get("area"));
    }
}
