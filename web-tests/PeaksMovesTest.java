import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Nine Peaks named moves: their own names, and the few things they do beyond the shared numbers. */
class PeaksMovesTest {
    static Set<String> home(String id){Set<String> f=new HashSet<>();Kingdoms.chooseHomeland(id,f);return f;}

    @Test void theDesignedNamesShowOnlyInTheNinePeaks(){
        Map<String,String> names=Map.of("execution","Flowing River Cut","shield_bash","Thousand Petal Step","realm_mountain","Heaven-Splitting Sword",
            "realm_ruin","Heavenly Tribulation","realm_dawn","Hundred Fist Storm","realm_unseen","Hundred Shadows");
        names.forEach((id,name)->{
            assertEquals(name,MoveNames.of(id,"x",home("ninepeaks")));assertEquals("x",MoveNames.of(id,"x",home("cindergard")));
        });
    }
    @Test void cindergardMovesDoNothingExtra(){
        Set<String> f=home("cindergard");
        PeaksMoves.ward(f,"trained_barrier");PeaksMoves.plant(f,"venom",100);
        assertEquals(-1,ArtTiers.block(f));assertEquals(0,PeaksMoves.bloom(f));
        assertFalse(PeaksMoves.bleeds(f,"signature_ambush"));assertFalse(PeaksMoves.setsOffSeals(f,"realm_ruin"));
    }
    @Test void theWardStopsOneBlow(){
        Set<String> f=home("ninepeaks");PeaksMoves.ward(f,"trained_barrier");
        assertEquals(0,ArtTiers.block(f));assertEquals(-1,ArtTiers.block(f));
    }
    @Test void theBlossomOpensAfterThreeBlows(){
        Set<String> f=home("ninepeaks");PeaksMoves.plant(f,"venom",100);
        assertEquals(0,PeaksMoves.bloom(f));assertEquals(0,PeaksMoves.bloom(f));assertEquals(40,PeaksMoves.bloom(f));assertEquals(0,PeaksMoves.bloom(f));
    }
}
