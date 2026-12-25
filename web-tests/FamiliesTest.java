import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class FamiliesTest {
    @Test void namesSortIntoFamilies(){
        assertEquals("swift",Families.of("Forest Wolf"));assertEquals("armoured",Families.of("Stone Golem"));
        assertEquals("armoured",Families.of("Stormbound Guardian"));assertEquals("caster",Families.of("Dark Cultist"));assertEquals("",Families.of("Heart Demon"));
    }
    @Test void aFittingOnlyEverHelps(){
        Set<String> f=new HashSet<>();assertEquals(Families.BITE,Families.scale(f,PlayerClass.WARRIOR,"Forest Wolf"));
        assertEquals(1,Families.scale(f,PlayerClass.WARRIOR,"Stone Golem"));
        Families.refit("heavy",f);assertEquals(Families.BITE,Families.scale(f,PlayerClass.WARRIOR,"Stone Golem"));assertEquals(1,Families.scale(f,PlayerClass.WARRIOR,"Forest Wolf"));
        assertThrows(IllegalArgumentException.class,()->Families.refit("sharpest",f));
    }
}
