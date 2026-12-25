import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** A disciple who never leaves the Peaks can still gather and craft, opening them road by road. */
class PeaksProfessionsTest {
    private static Set<String> disciple(int roads){
        Set<String> f=new HashSet<>(NinePeaksTest.disciple(PlayerClass.WARRIOR,1).snapshot().claimed());
        for(int i=0;i<roads;i++)f.add(SubArea.get(12+i).key());return f;
    }
    private static boolean crafts(Set<String> flags,String id){
        Player p=PlayerClass.WARRIOR.create("K");p.setLevel(60);
        return Crafting.view(p,flags,Set.of()).stream().anyMatch(m->id.equals(m.get("id"))&&Boolean.TRUE.equals(m.get("unlocked")));
    }
    @Test void sitesAndRecipesFollowThePeaksRoads(){
        assertEquals(true,Gathering.FORAGING.view(disciple(0),Set.of()).get("open"),"the first site opens at once, as it does in Cindergard");
        assertFalse(crafts(disciple(0),"ward_weapon"),"later recipes still have to be earned");
        assertTrue(crafts(disciple(11),"ward_weapon"));
        assertEquals(true,Gathering.FISHING.view(disciple(11),Set.of()).get("open"));
        assertFalse(crafts(disciple(11),"ashwing_armour"),"Cindergard boss trophies still need Cindergard bosses");
    }
    @Test void aCindergardHeroIsUnchanged(){
        Set<String> f=new HashSet<>();for(int i=0;i<11;i++)f.add(SubArea.get(12+i).key());
        assertEquals(false,Gathering.FISHING.view(f,Set.of()).get("open"),"Peaks roads do not open sites for a Cindergard hero");
    }
}
