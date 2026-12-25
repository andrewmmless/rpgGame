import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Weapon fittings count in co-op too: the right one bites the foe harder, and no fitting is ever a penalty. */
class CoopFittingTest {
    /** Damage of an opening swing with this fitting, added up over many dice: a 5% bite can round away on a single hit. */
    private static int swing(String fit){int total=0;for(int seed=0;seed<40;seed++)total+=one(fit,seed);return total;}
    private static int one(String fit,int seed){
        CoopDungeon p=new CoopDungeon();
        for(int i=0;i<2;i++){Player pl=PlayerClass.WARRIOR.create("P"+i);pl.setLevel(40);pl.setHealth(pl.getMaxHealth());
            GameSave s=new GameSession(pl,new Random(i)).snapshot();Set<String> flags=new HashSet<>(s.claimed());flags.add("fit:"+fit);
            p.add("p"+i,new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,s.cleared(),flags,s.inventory(),s.equipped(),List.of(),null));}
        p.start("p0",0);p.act("p0","tick",1000,new Random(1));int before=p.enemyHealth;
        p.act("p0","swing",1000,new Random(seed));return before-p.enemyHealth;
    }
    @Test void theRightFittingBitesHarderInCoop(){
        CoopDungeon probe=new CoopDungeon();Player pl=PlayerClass.WARRIOR.create("x");probe.add("x",new GameSession(pl,new Random(1)).snapshot());
        String family=Families.of(probe.enemyName());assertFalse(family.isEmpty(),probe.enemyName()+" should belong to a family");
        String right=Families.BITES.entrySet().stream().filter(e->e.getValue().equals(family)).findFirst().orElseThrow().getKey();
        String other=Families.BITES.keySet().stream().filter(k->!k.equals(right)).findFirst().orElseThrow();
        assertTrue(swing(right)>swing(other),"the "+right+" fitting bites "+probe.enemyName());
    }
}
