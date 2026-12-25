import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Named treasures: earned by a counted source, one carried at a time, each changing one thing. */
class RelicsTest {
    @Test void earnedByCountingAndCarriedOneAtATime(){
        Set<String> flags=new HashSet<>();Player p=PlayerClass.WARRIOR.create("K");Enemy wolf=new Enemy("Dire Wolf",5,50,8,2,1,1,0,0);
        assertThrows(IllegalArgumentException.class,()->Relics.wear("knot",flags));
        List<String> said=new ArrayList<>();for(int i=0;i<40;i++)said.addAll(Relics.victory(flags,p,wolf));
        assertEquals(1,said.size(),"announced once");assertTrue(Relics.owned(flags,Relics.Relic.KNOT));
        Relics.wear("knot",flags);p.spendResource(p.getMaxResource());Relics.potion(flags,p);assertEquals(p.getMaxResource()*3/10,p.getResource());
        for(int i=0;i<6;i++)flags.add(Circuit.DONE+i);
        Relics.wear("purse",flags);assertFalse(Relics.wearing(flags,Relics.Relic.KNOT),"only one at a time");
        int coins=p.getCoins();Relics.victory(flags,p,wolf);assertTrue(p.getCoins()>coins);
        Relics.wear("none",flags);assertFalse(Relics.wearing(flags,Relics.Relic.PURSE));
    }
    @Test void theNailStartsAFightPartBroken(){
        Player p=PlayerClass.WARRIOR.create("K");p.setLevel(20);p.setHealth(p.getMaxHealth());
        GameSession g=new GameSession(p,new Random(1));GameSave s=g.snapshot();Set<String> flags=new HashSet<>(s.claimed());
        HeroStats.add(flags,"fam_armoured",40);flags.add("relic:nail");
        GameSession h=GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,Set.of(),flags,List.of(),Map.of(),List.of(),null),new Random(1));
        h.command("adventure","WHISPERING_WOODS:0");h.command("continue","");
        assertEquals("COMBAT",h.snapshot().mode());assertEquals(Relics.NAIL,BreakSystem.meter(h.snapshot().claimed()));
    }
}
