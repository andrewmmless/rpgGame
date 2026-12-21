import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Nine Peaks class mechanics: Sword Intent, Vanish and Iron Body (docs/NINE_PEAKS_CLASSES.md). Cindergard heroes are untouched. */
class ClassMechanicsTest {
    static Set<String> home(String id){Set<String> f=new HashSet<>();Kingdoms.chooseHomeland(id,f);return f;}

    @Test void swordIntentEveryThirdCleanStrikeAndAHitResetsIt(){
        Set<String> f=home("ninepeaks");PlayerClass w=PlayerClass.WARRIOR;
        for(int i=0;i<2;i++){assertEquals(1,RealTime.classStrike(f,w));RealTime.afterClassStrike(f,w,1);}
        assertEquals(RealTime.INTENT_SCALE,RealTime.classStrike(f,w),"the third clean strike sends a sword-qi arc");
        assertTrue(RealTime.afterClassStrike(f,w,RealTime.INTENT_SCALE).isPresent());assertEquals(1,RealTime.classStrike(f,w),"the count starts again");
        RealTime.afterClassStrike(f,w,1);RealTime.afterClassStrike(f,w,1);
        RealTime.afterEnemyBlow(f,w,false,false);assertEquals(1,RealTime.classStrike(f,w),"being hit breaks the intent");
        RealTime.afterClassStrike(f,w,1);RealTime.afterEnemyBlow(f,w,true,false);RealTime.afterClassStrike(f,w,1);
        assertEquals(RealTime.INTENT_SCALE,RealTime.classStrike(f,w),"a dodged blow keeps it");
    }
    @Test void vanishAfterAPerfectDodgeOnly(){
        Set<String> f=home("ninepeaks");PlayerClass r=PlayerClass.ROGUE;
        RealTime.afterEnemyBlow(f,r,true,false);assertEquals(1,RealTime.classStrike(f,r),"a plain dodge does not hide you");
        assertTrue(RealTime.afterEnemyBlow(f,r,true,true).isPresent());assertEquals(RealTime.VANISH_SCALE,RealTime.classStrike(f,r));
        RealTime.afterClassStrike(f,r,RealTime.VANISH_SCALE);assertEquals(1,RealTime.classStrike(f,r),"one strike from hiding");
    }
    @Test void ironBodyDodgesFeedFlow(){
        Set<String> f=home("ninepeaks");
        RealTime.afterEnemyBlow(f,PlayerClass.CLERIC,true,false);assertEquals(1,RealTime.flow(f));
        RealTime.afterEnemyBlow(f,PlayerClass.CLERIC,false,false);assertEquals(1,RealTime.flow(f),"a hit gives nothing");
    }
    @Test void cindergardHeroesAreUntouched(){
        Set<String> f=home("cindergard");
        for(PlayerClass t:PlayerClass.values()){
            for(int i=0;i<5;i++){assertEquals(1,RealTime.classStrike(f,t));assertTrue(RealTime.afterClassStrike(f,t,1).isEmpty());}
            assertTrue(RealTime.afterEnemyBlow(f,t,true,true).isEmpty());assertTrue(RealTime.afterEnemyBlow(f,t,true,false).isEmpty());
        }
        assertEquals(0,RealTime.flow(f));
    }
}
