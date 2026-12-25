import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class DeedsTest {
    private static Map<String,Object> deed(Set<String> f,String id){return Deeds.view(f).stream().filter(d->d.get("id").equals(id)).findFirst().orElseThrow();}
    @Test void marksFollowTheCounters(){
        Set<String> f=new HashSet<>();assertEquals(0,deed(f,"won").get("mark"));assertEquals(10,deed(f,"won").get("next"));
        HeroStats.add(f,"won",100);assertEquals(2,deed(f,"won").get("mark"));assertEquals(500,deed(f,"won").get("next"));
        HeroStats.add(f,"won",900);assertEquals(3,deed(f,"won").get("mark"));assertEquals(0,deed(f,"won").get("next"));
    }
}
