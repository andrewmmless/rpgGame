import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Each class has its own strike chain; a steady chain is worth the same per swing for all of them. */
class ClassRhythmTest {
    @Test void differentBeatsSameWorth(){
        Set<Integer> lengths=new HashSet<>();
        for(PlayerClass c:PlayerClass.values()){
            double[] b=RealTime.rhythm(c);lengths.add(b.length);
            assertEquals(1.2,Arrays.stream(b).average().orElse(0),1e-9,c.name());
            assertTrue(b[b.length-1]>b[0],c+" ends on the big one");
        }
        assertEquals(3,lengths.size());
    }
    @Test void theChainWrapsAtTheClassLength(){
        Set<String> f=new HashSet<>();
        for(int i=1;i<=7;i++)assertEquals((i-1)%5+1,RealTime.chain(f,1000+i*450,5));
        assertEquals(1,RealTime.chain(f,1000+8*450+RealTime.COMBO_WINDOW,5),"a pause starts over");
    }
}
