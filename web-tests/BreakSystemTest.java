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
        for(int i=0;i<3;i++)assertFalse(BreakSystem.add(f,e,BreakSystem.fromSwing(e)));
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
        BreakSystem.swung(f,0,10_000);
        assertTrue(BreakSystem.parries(f,Enemy.Move.ATTACK,10_300));
        assertFalse(BreakSystem.parries(f,Enemy.Move.HEAVY,10_300),"heavy blows cannot be parried");
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,11_000),"too early");
        BreakSystem.swung(f,10_000,10_450);
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,10_600),"mashing never parries");
    }
    @Test void plainFightsStayAsTheyWere(){
        Set<String> f=new HashSet<>(Set.of(BreakSystem.PLAIN));
        assertFalse(BreakSystem.add(f,foe(),1000));BreakSystem.swung(f,0,1000);
        assertFalse(BreakSystem.parries(f,Enemy.Move.ATTACK,1100));
    }
}
