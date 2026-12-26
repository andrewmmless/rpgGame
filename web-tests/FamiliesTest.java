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
    /** Every ordinary foe belongs to a family, and each region past the first asks for more than one kind of answer. */
    @Test void everyRegionLeansOnItsOwnFoes(){
        for(Area a:Area.values()){
            Set<Enemy.Move> tells=EnumSet.noneOf(Enemy.Move.class);
            for(String name:Campaign.region(a).enemies()){
                assertNotEquals("",Families.of(name),name+" has no family");
                Enemy e=new Enemy(name,12,100,10,5,0,0,0,0);
                for(int r=1;r<=60;r++){tells.add(e.move(r));if(e.move(r)==Enemy.Move.HEAVY)assertEquals(Enemy.Move.CHARGE,e.move(r-1),name+" gives no warning");}
            }
            assertTrue(tells.size()>=3,a+" only shows "+tells);
        }
    }
}
