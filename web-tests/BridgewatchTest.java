import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BridgewatchTest {
    private CoopDungeon start(String contract, boolean waybond) {
        CoopDungeon dungeon=new CoopDungeon();
        dungeon.contractId=contract;
        GameSession first=new GameSession(new Warrior("Shield"),new Random(1));
        GameSave save=first.snapshot();
        if(waybond){
            var weapon=new Equipment("waybond","Bridgewatch Sword",Equipment.Slot.WEAPON,
                    Equipment.Rarity.RARE,1,5,0,WeaponAttribute.WAYBOND);
            save=new GameSave(1,save.player(),"TOWN",save.area(),0,0,0,0,0,
                    save.cleared(),save.claimed(),List.of(weapon),Map.of(Equipment.Slot.WEAPON,weapon.id()),List.of(),null);
        }
        dungeon.add("a",save);
        dungeon.add("b",new GameSession(new Mage("Light"),new Random(1)).snapshot());
        dungeon.start("a",0);
        return dungeon;
    }

    private void round(CoopDungeon dungeon,String a,String b){
        int round=dungeon.round;
        dungeon.choose("a",round,a,round+1,new Random(2));
        dungeon.choose("b",round,b,round+1,new Random(2));
    }

    @Test void targetSelectionSurvivesReloadAndAnOverkillRetargetsTheSecondAttack(){
        CoopDungeon dungeon=start(DungeonContract.BRIDGEWATCH,false);
        dungeon.supportHealth=1;
        dungeon.choose("a",0,"ATTACK@support",1,new Random(2));
        var mapper=tools.jackson.databind.json.JsonMapper.builder().build();
        dungeon=mapper.readValue(mapper.writeValueAsString(dungeon),CoopDungeon.class);
        assertTrue(dungeon.members.get(0).supportTarget);
        int health=dungeon.enemyHealth;
        dungeon.choose("b",0,"ATTACK@support",1,new Random(2));
        assertEquals(0,dungeon.supportHealth);
        assertTrue(dungeon.enemyHealth<health);
        assertEquals("BATTLE",dungeon.state);
    }

    @Test void bothEnemiesMustFallAndTheMistbinderHealsWhenItsAllyLives(){
        CoopDungeon dungeon=start(DungeonContract.BRIDGEWATCH,false);
        dungeon.enemyHealth=20;
        round(dungeon,"DEFEND","DEFEND");
        assertTrue(dungeon.enemyHealth>20);
        dungeon.enemyHealth=1;
        round(dungeon,"ATTACK","DEFEND");
        assertEquals(0,dungeon.enemyHealth);
        assertEquals("BATTLE",dungeon.state);
        dungeon.supportHealth=1;
        round(dungeon,"ATTACK","DEFEND");
        assertEquals("CHOICE",dungeon.state);
    }

    @Test void oldContractsRejectMissingSupportAndWaybondWorksInCoop(){
        CoopDungeon dungeon=start("ROOTBOUND",true);
        assertThrows(IllegalArgumentException.class,()->dungeon.choose("a",0,"ATTACK@support",1,new Random(2)));
        dungeon.members.get(1).resource=0;
        round(dungeon,"PROTECT","ATTACK");
        assertEquals(9,dungeon.members.get(1).resource);
        assertTrue(dungeon.lastRoundEvents.stream().anyMatch(line->line.startsWith("Waybond restores 5")));
    }
}
