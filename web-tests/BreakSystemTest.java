import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Read, Break, Finish: the bar, the parry and the finisher. */
class BreakSystemTest {
    static Enemy foe(){return new Enemy("Dummy",5,500,5,5,0,0,0,0);}

    @Test void ordinaryFoesBreakFromStrikesButBossesMustBeRead(){
        assertTrue(BreakSystem.fromSwing(foe())>0);assertEquals(0,BreakSystem.fromSwing(foe().asBoss()));
        assertEquals(0,BreakSystem.fromSwing(foe().elite(false)));
        Set<String> f=new HashSet<>();Enemy e=foe();
        for(int i=0;i<4;i++)assertFalse(BreakSystem.add(f,e,BreakSystem.fromSwing(e)));
        assertTrue(BreakSystem.add(f,e,BreakSystem.fromSwing(e)));assertTrue(BreakSystem.down(f));
        assertFalse(BreakSystem.add(f,e,99),"a downed foe's bar does not fill");
    }
    @Test void theNextStrikeOnADownedFoeFinishes(){
        Set<String> f=new HashSet<>();Enemy e=foe();assertEquals(0,BreakSystem.finish(f));
        BreakSystem.add(f,e,1000);assertEquals(BreakSystem.FINISHER,BreakSystem.finish(f));
        assertEquals(0,BreakSystem.meter(f));assertEquals(0,BreakSystem.finish(f));
    }
    @Test void onlyARestedWellTimedStrikeParriesAQuickBlow(){
        Set<String> f=new HashSet<>();
        BreakSystem.swung(f,10_000);
        assertTrue(BreakSystem.parries(f,Enemy.Move.ATTACK,10_300));
        assertFalse(BreakSystem.parries(f,Enemy.Move.HEAVY,10_300),"heavy blows cannot be parried");
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,11_000),"too early");
        f.clear();BreakSystem.swung(f,10_000);BreakSystem.swung(f,10_450);f.removeIf(x->x.startsWith("rt:brkParry:"));BreakSystem.swung(f,10_600);
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,10_600),"mashing never parries");
    }
    @Test void aTechniqueEndsTheRestAndBossesAreNotBrokenBySpam(){
        Set<String> f=new HashSet<>();BreakSystem.acted(f,10_000);BreakSystem.swung(f,10_700);
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,10_900));
        assertEquals(0,BreakSystem.fromTechnique(foe().asBoss()));assertTrue(BreakSystem.fromTechnique(foe())>0);
    }
    @Test void theSwitchBackIsKeptAndRefusedMidFight(){
        GameSession g=new GameSession(PlayerClass.WARRIOR.create("T"),new Random(1));
        g.command("fight_style","plain");assertTrue(g.snapshot().claimed().contains(BreakSystem.PLAIN));
        g.command("fight_style","full");assertFalse(g.snapshot().claimed().contains(BreakSystem.PLAIN));
        g.command("adventure","WHISPERING_WOODS:0");g.command("continue","");
        assertThrows(IllegalArgumentException.class,()->g.command("fight_style","plain"));
    }
    @Test void plainFightsStayAsTheyWere(){
        Set<String> f=new HashSet<>(Set.of(BreakSystem.PLAIN));
        assertFalse(BreakSystem.add(f,foe(),1000));BreakSystem.swung(f,1000);
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,1100));
    }
}
