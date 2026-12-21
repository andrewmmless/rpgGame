import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FlowTest {
    @Test void techniqueCostsAreSmallAndUltimatesTakeAFullBar(){
        for(PlayerClass t:PlayerClass.values()){
            for(Ability a:BuildAbilities.forClass(t)){
                int c=Moves.flowCost(a);
                assertTrue(c>=0&&c<=RealTime.FLOW_MAX,a.id());
                if(Moves.of(a.id()).role().equals("ultimate"))assertEquals(RealTime.FLOW_MAX,c,a.id());
                else assertTrue(c<RealTime.FLOW_MAX,a.id()+" must not need a full bar");
            }
            long ults=BuildAbilities.forClass(t).stream().filter(a->Moves.of(a.id()).role().equals("ultimate")).count();
            assertEquals(1,ults,t+" has one ultimate");
            for(Ability a:t.create("x").getAbilities())assertTrue(Moves.flowCost(a)<=2,a.id()+" starter techniques stay cheap");
        }
    }
    @Test void everyTechniqueHasAKindForTheClientToDraw(){
        Set<String> kinds=Set.of("slash","bash","pierce","fire","ice","sky","pillar","heal","guard","focus","stealth","poison","blades");
        for(PlayerClass t:PlayerClass.values())for(Ability a:BuildAbilities.forClass(t))assertTrue(kinds.contains(Moves.of(a.id()).kind()),a.id());
    }
}
