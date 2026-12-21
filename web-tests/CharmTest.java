import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CharmTest {
    @Test void aCharmAddsAttackAndDefenceAndNamesFitTheKingdom(){
        GameSession s=new GameSession(new Warrior("Charm"),new Random(1));
        GameSave save=s.snapshot();
        Equipment charm=new Equipment("c1","Jade talisman",Equipment.Slot.CHARM,Equipment.Rarity.RARE,10,9,0);
        GameSave withCharm=new GameSave(1,save.player(),"TOWN",save.area(),0,0,0,0,0,save.cleared(),save.claimed(),List.of(charm),Map.of(),List.of(),null);
        GameSession g=GameSession.restore(withCharm,new Random(1));
        int atk=g.player().getAttackPower(),def=g.player().getDefence();
        g.command("equip","c1");
        assertEquals(atk+4,g.player().getAttackPower());
        assertEquals(def+5,g.player().getDefence());
        Random r=new Random(3);
        for(int i=0;i<30;i++){
            assertTrue(Arrays.asList(Equipment.PEAKS_CHARMS).contains(Equipment.charm(r,20,true).name()));
            assertTrue(Arrays.asList(Equipment.CIND_CHARMS).contains(Equipment.charm(r,20,false).name()));
        }
    }

    @Test void theNatalWeaponBondsAtLevelTenGrowsAndCannotBeSold(){
        Warrior w=new Warrior("Bond");w.setLevel(10);
        GameSession g=new GameSession(w,new Random(1));
        GameSave save=g.snapshot();
        Equipment natal=Equipment.natal(PlayerClass.WARRIOR,false,10);
        assertEquals("natal",natal.id());assertTrue(natal.natal());
        GameSave s2=new GameSave(1,save.player(),"TOWN",save.area(),0,0,0,0,0,save.cleared(),save.claimed(),List.of(natal),Map.of(),List.of(),null);
        GameSession h=GameSession.restore(s2,new Random(1));
        int before=h.player().getAttackPower();
        h.command("equip","natal");
        assertEquals(before+Equipment.natalPower(h.player().getLevel()),h.player().getAttackPower());
        assertThrows(RuntimeException.class,()->h.command("sell","natal"));
        assertThrows(RuntimeException.class,()->h.command("upgrade","natal"));
        assertTrue(Equipment.natalPower(40)>Equipment.natalPower(10));
    }
}
