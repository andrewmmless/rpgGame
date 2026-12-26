import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Each townsperson's story opens in steps as hearts grow, in both homelands. */
class BondTalesTest {
    @Test void theStoryOpensAsHeartsGrow(){
        for(String home:List.of("cindergard","ninepeaks"))for(Bonds b:Bonds.values()){
            Set<String> flags=new HashSet<>();if(home.equals("ninepeaks")){GameSession g=NinePeaksTest.disciple(PlayerClass.MAGE,1);flags.addAll(g.snapshot().claimed());}
            for(int hearts=0;hearts<=5;hearts++){flags.removeIf(f->f.startsWith("bond:"));flags.add("bond:"+b.name()+":"+hearts*2);
                List<String> told=Bonds.told(flags,b);assertEquals(hearts,told.size(),home+" "+b+" "+hearts);
                for(String line:told)assertFalse(line.isBlank());}
        }
    }
}
