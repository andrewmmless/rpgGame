import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Crafting with timing: a well-struck piece is finer, a miss still makes it, and makers rank up. */
class MakerTest {
    private static Player smith(){Player p=PlayerClass.WARRIOR.create("Tess");p.addCoins(500);return p;}
    private static Set<String> flags(){Set<String> f=new HashSet<>();f.add("gather:FORAGING:item0:999");return f;}
    @Test void timingMakesAFinerPieceAndMakersRankUp(){
        Player p=smith();while(p.getLevel()<5)p.gainXp(100);Set<String> f=flags(),cleared=new HashSet<>();
        Equipment plain=Crafting.craft("trail_coat",p,f,cleared,0,false);
        Equipment fine=Crafting.craft("trail_coat",p,f,cleared,1,true);
        assertEquals(plain.power()+1,fine.power());assertTrue(fine.name().startsWith("Fine "),fine.name());
        for(int i=0;i<6;i++)Crafting.craft("trail_coat",p,f,cleared,2,false);
        assertEquals("Artisan",Crafting.makerView(f).get("rank"));
        Equipment master=Crafting.craft("trail_coat",p,f,cleared,2,true);
        assertEquals(plain.power()+2,master.power());assertTrue(master.name().contains("Masterwork"),master.name());
    }
    @Test void theStrikeMustLandInTheWindow(){
        Set<String> f=new HashSet<>(Set.of("wk:trail_coat:10000"));assertFalse(Crafting.struck("trail_coat",f,8000));assertTrue(f.isEmpty());
        f.add("wk:trail_coat:10000");assertTrue(Crafting.struck("trail_coat",f,10300));
        assertFalse(Crafting.struck("trail_coat",f,10300),"one strike per piece");
    }
}
