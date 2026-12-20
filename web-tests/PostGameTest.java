import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Bounties and boss rematches open after Ashwing, pay once in full and are capped per day. */
class PostGameTest {
    static GameSession hero(boolean dragonbane,int seed){
        Player p0=PlayerClass.WARRIOR.create("T");p0.setLevel(70);p0.setHealth(p0.getMaxHealth());p0.setResource(p0.getMaxResource());p0.setPotions(60);
        GameSave sv=new GameSession(p0,new Random(1)).snapshot();
        Equipment w=new Equipment("w","W",Equipment.Slot.WEAPON,Equipment.Rarity.EPIC,70,60,0),a=new Equipment("a","A",Equipment.Slot.ARMOUR,Equipment.Rarity.EPIC,70,45,0);
        Set<String> cleared=dragonbane?Set.of("WHISPERING_WOODS","STONEFANG_CAVES","FORGOTTEN_RUINS","DRAGONS_SPIRE"):Set.of();
        return GameSession.restore(new GameSave(1,sv.player(),"TOWN",sv.area(),0,0,0,0,0,cleared,Set.of(),List.of(w,a),Map.of(Equipment.Slot.WEAPON,"w",Equipment.Slot.ARMOUR,"a"),List.of(),null),new Random(seed));
    }
    static void fight(GameSession g){
        for(int i=0;i<300&&g.snapshot().mode().equals("COMBAT");i++){Player p=g.player();
            List<String> log=g.snapshot().log();boolean windup=log.stream().skip(Math.max(0,log.size()-3)).anyMatch(x->x.contains("gathers strength")||x.contains("takes to the air"));
            g.command("combat",p.getHealth()<p.getMaxHealth()*.45?"POTION":windup?"DEFEND":"ATTACK");}
    }
    @Test void lockedUntilAshwingFalls(){
        GameSession g=hero(false,1);assertThrows(IllegalArgumentException.class,()->g.command("bounty","grey_widow"));
        assertEquals(false,((Map<?,?>)g.view().get("postGame")).get("unlocked"));
    }
    @Test void bountyPaysInFullOnceThenLess(){
        GameSession g=hero(true,2);int before=g.player().getCoins();g.command("bounty","old_tusk");assertEquals("COMBAT",g.snapshot().mode());
        assertEquals("Old Tusk",g.snapshot().battle().name());fight(g);
        assertEquals("TOWN",g.snapshot().mode(),String.valueOf(g.snapshot().log()));
        assertTrue(g.snapshot().claimed().contains("post:won:bounty:old_tusk"));assertTrue(g.player().getCoins()>=before+300);
        assertTrue(g.snapshot().log().stream().anyMatch(l->l.startsWith("First bounty victory")));
        g.command("rest","");g.command("bounty","old_tusk");fight(g);
        assertTrue(g.snapshot().log().stream().anyMatch(l->l.equals("Victory: +80 coins.")));
    }
    @Test void rematchUsesTheBossSignatureAndSurvivesASave() throws Exception{
        GameSession g=hero(true,3);g.command("rematch","3");g.command("combat","ATTACK");g.command("combat","ATTACK");
        var json=tools.jackson.databind.json.JsonMapper.builder().build();
        GameSession r=GameSession.restore(json.readValue(json.writeValueAsString(g.snapshot()),GameSave.class),new Random(3));
        assertEquals(Boolean.TRUE,((Map<?,?>)r.view().get("enemy")).get("airborne"));
    }
    @Test void dailyCapStopsTheSixthHunt(){
        GameSession g=hero(true,4);
        for(int i=0;i<PostGame.DAILY;i++){g.command("bounty","grey_widow");for(int k=0;k<50&&g.snapshot().mode().equals("COMBAT");k++)g.command("combat","FLEE");if(g.snapshot().mode().equals("DEFEAT"))g.command("recover","");}
        assertThrows(IllegalArgumentException.class,()->g.command("bounty","grey_widow"));
    }
}
