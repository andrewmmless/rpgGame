import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Promotions grant powers in order: health, potions, defend resource, attack. */
class PromotionTest {
    static Player at(int regions){Player p=new Warrior("T");p.setLevel(30);List<String> all=Arrays.stream(Area.values()).map(Enum::name).toList();p.configureBuild(Set.of(),new HashSet<>(all.subList(0,regions)));p.setHealth(p.getMaxHealth());return p;}
    @Test void eachPromotionAddsItsPower(){
        assertEquals(at(0).getMaxHealth()*108/100,at(1).getMaxHealth(),2);
        Player p=at(2);p.setHealth(1);p.setPotions(1);p.usePotion();assertEquals(1+p.getMaxHealth()/2,p.getHealth(),1);
        assertEquals(6,at(2).defendResource());assertEquals(10,at(3).defendResource());
        assertTrue(at(4).getAttackPower()>at(3).getAttackPower());
        assertEquals(4,WorldNames.promotionView(PlayerClass.MAGE,Set.of("WHISPERING_WOODS")).size());
    }
}
class TutorialTest {
    @org.junit.jupiter.api.Test void guidedWolfTeachesTheWindUpAndCannotPunish(){
        GameSession g=new GameSession(new Rogue("T"),new java.util.Random(2));g.command("tutorial","");
        assertEquals("COMBAT",g.snapshot().mode());assertEquals(Boolean.TRUE,g.view().get("tutorial"));
        g.command("combat","ATTACK");g.command("combat","ATTACK");
        assertTrue(g.snapshot().log().stream().anyMatch(l->l.contains("gathers strength")));
        for(int i=0;i<40&&g.snapshot().mode().equals("COMBAT");i++)g.command("combat","ATTACK");
        assertEquals("TOWN",g.snapshot().mode());assertTrue(g.snapshot().claimed().contains("tutorial:done"));assertEquals(0,g.snapshot().deaths());
        assertThrows(IllegalArgumentException.class,()->g.command("tutorial",""));
    }
}
