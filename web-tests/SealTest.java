import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Taoist Seals (docs/NINE_PEAKS_CLASSES.md): talismans from techniques, set off by the foe's blow, time or a plain strike. */
class SealTest {
    static Set<String> home(String id){Set<String> f=new HashSet<>();Kingdoms.chooseHomeland(id,f);return f;}

    @Test void onlyANinePeaksTaoistPlacesSeals(){
        for(PlayerClass t:PlayerClass.values()){
            Set<String> peaks=home("ninepeaks"),cinder=home("cindergard");
            RealTime.placeSeal(peaks,t,40,0);RealTime.placeSeal(cinder,t,40,0);
            assertEquals(t==PlayerClass.MAGE?1:0,RealTime.seals(peaks),t.name());assertEquals(0,RealTime.seals(cinder));
        }
    }
    @Test void threeAtMostAndTogetherTheyHitHarder(){
        Set<String> f=home("ninepeaks");
        for(int i=0;i<5;i++)RealTime.placeSeal(f,PlayerClass.MAGE,40,1000);
        assertEquals(RealTime.SEAL_MAX,RealTime.seals(f));
        assertEquals((int)Math.round(30*(1+2*RealTime.SEAL_TOGETHER)),RealTime.burstSeals(f));
        assertEquals(0,RealTime.seals(f));assertEquals(0,RealTime.burstSeals(f));
    }
    @Test void aSealWaitsThenComesDue(){
        Set<String> f=home("ninepeaks");RealTime.placeSeal(f,PlayerClass.MAGE,40,1000);
        assertFalse(RealTime.sealsDue(f,1000+RealTime.SEAL_MS-1));assertTrue(RealTime.sealsDue(f,1000+RealTime.SEAL_MS));
    }
    @Test void aPlainStrikeSetsTheSealOffEarly(){
        long[] now={1_000_000};
        GameSession g=NinePeaksTest.disciple(PlayerClass.MAGE,3);g.useClock(()->now[0]);g.command("tutorial","");g.command("act","tick");
        for(int i=0;i<2;i++){g.command("act","swing");now[0]+=RealTime.SWING;}
        g.command("act","ability:fireball");
        assertEquals(1,((Map<?,?>)g.view().get("action")).get("seals"),"the technique leaves a talisman");
        now[0]+=RealTime.ABILITY_LOCK;g.command("act","swing");
        if(g.view().get("action")!=null)assertEquals(0,((Map<?,?>)g.view().get("action")).get("seals"),"the strike set it off");
    }
}
