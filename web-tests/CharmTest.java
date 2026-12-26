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
            assertTrue(KingdomData.kingdom("ninepeaks").words().charms().contains(Equipment.charm(r,20,"ninepeaks").name()));
            assertTrue(KingdomData.CINDERGARD.words().charms().contains(Equipment.charm(r,20,"cindergard").name()));
        }
    }

    @Test void theNatalWeaponBondsAtLevelTenGrowsAndCannotBeSold(){
        Warrior w=new Warrior("Bond");w.setLevel(10);
        GameSession g=new GameSession(w,new Random(1));
        GameSave save=g.snapshot();
        Equipment natal=Equipment.natal(PlayerClass.WARRIOR,"cindergard",10);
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

    @Test void charmEffectsAndTheNatalViewPower(){
        Warrior w=new Warrior("Fx");w.setLevel(30);
        GameSave save=new GameSession(w,new Random(1)).snapshot();
        Equipment sp=new Equipment("sp","Sword-spirit pendant",Equipment.Slot.CHARM,Equipment.Rarity.RARE,10,8,0);
        Equipment natal=Equipment.natal(PlayerClass.WARRIOR,"ninepeaks",10);
        GameSave s2=new GameSave(1,save.player(),"TOWN",save.area(),0,0,0,0,0,save.cleared(),save.claimed(),List.of(sp,natal),Map.of(),List.of(),null);
        GameSession g=GameSession.restore(s2,new Random(1));
        int atk=g.player().getAttackPower();g.command("equip","sp");
        assertEquals(atk+4+2,g.player().getAttackPower());
        for(var row:(List<?>)g.view().get("inventory")){var m=(Map<?,?>)row;var it=(Equipment)m.get("item");
            if(it.natal())assertEquals(Equipment.natalPower(30),it.power());}
        assertTrue(Equipment.charm(new Random(1),10,"ninepeaks").effectDescription().length()>10);
    }

    @Test void lateTechniquesUnlockAtTwentyFiveAndFortyFiveForEveryClass(){
        for(PlayerClass t:PlayerClass.values()){
            var all=BuildAbilities.forClass(t);
            assertEquals(1,all.stream().filter(a->a.unlockLevel()==25).count(),t.name());
            assertEquals(1,all.stream().filter(a->a.unlockLevel()==45).count(),t.name());
        }
    }
}
