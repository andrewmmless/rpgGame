import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Commands the game screen gained from the old page, each with its locked state, run through the server. */
class TownCommandsTest {
    private static GameSave base(int level){Player p=PlayerClass.WARRIOR.create("K");p.setLevel(level);p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());return new GameSession(p,new Random(1)).snapshot();}
    private static GameSession with(GameSave s,String mode,int room,Set<String> cleared,Set<String> flags){
        return GameSession.restore(new GameSave(1,s.player(),mode,s.area(),room,0,0,0,0,cleared,flags,List.of(),Map.of(),List.of(),null),new Random(1));
    }
    @Test void fiveMaterialsSellForCoins(){
        GameSave s=base(5);Set<String> flags=new HashSet<>(s.claimed());flags.add("gather:FISHING:item0:7");
        GameSession g=with(s,"TOWN",0,Set.of(),flags);int coins=g.snapshot().player().coins();
        g.command("sell_material","FISHING:0");
        assertEquals(coins+10,g.snapshot().player().coins());assertTrue(g.snapshot().claimed().contains("gather:FISHING:item0:2"));
        assertThrows(IllegalArgumentException.class,()->g.command("sell_material","FISHING:0"),"two are not a bundle");
        assertThrows(IllegalArgumentException.class,()->g.command("sell_material","FISHING:9"));
        assertEquals(coins+10,g.snapshot().player().coins());
    }
    @Test void campaignTrainingIsClaimedOnce(){
        GameSave s=base(3);
        assertThrows(IllegalArgumentException.class,()->with(s,"TOWN",0,Set.of(),s.claimed()).command("story_catchup",""),"nothing finished yet");
        GameSession g=with(s,"TOWN",0,Set.of(Area.WHISPERING_WOODS.name()),s.claimed());
        g.command("story_catchup","");int level=g.snapshot().player().level();assertTrue(level>3,"level "+level);
        assertThrows(IllegalArgumentException.class,()->g.command("story_catchup",""));
        assertEquals(level,g.snapshot().player().level());
    }
    @Test void trainingATechniqueSpendsAPointUpToThree(){
        GameSave s=base(30);GameSession g=with(s,"TOWN",0,Set.of(),s.claimed());
        String id=s.player().type().create("x").getAllBuildAbilities().get(0).id();
        for(int i=0;i<3;i++)g.command("upgrade_ability",id);
        assertThrows(IllegalArgumentException.class,()->g.command("upgrade_ability",id),"rank three is the top");
        assertThrows(IllegalArgumentException.class,()->g.command("upgrade_ability","nothing"));
        GameSave low=base(1);assertThrows(IllegalArgumentException.class,()->with(low,"TOWN",0,Set.of(),low.claimed()).command("upgrade_ability",id),"no point at level one");
    }
    private static GameSession waystation(int resource){
        GameSave s=base(20);GameSession g=GameSession.restore(s,new Random(1));g.command("adventure","WHISPERING_WOODS:0");GameSave on=g.snapshot();
        var p=on.player();
        return GameSession.restore(new GameSave(1,new GameSave.PlayerData(p.name(),p.type(),p.level(),p.xp(),p.health(),resource,p.coins(),p.potions(),p.swordDamage()),
            "SHRINE",on.area(),2,0,0,0,0,on.cleared(),on.claimed(),List.of(),Map.of(),List.of(),null),new Random(1));
    }
    @Test void rescueCostsResourceAndScoutDoesNot(){
        GameSession poor=waystation(5);
        assertThrows(IllegalArgumentException.class,()->poor.command("road_choice","rescue"));
        assertEquals("SHRINE",poor.snapshot().mode());
        assertThrows(IllegalArgumentException.class,()->poor.command("road_choice","loot"));
        poor.command("road_choice","scout");assertEquals("TRAIL",poor.snapshot().mode());assertTrue(poor.snapshot().claimed().contains("mission:scout"));
        GameSession g=waystation(30);g.command("road_choice","rescue");
        assertEquals(18,g.snapshot().player().resource());assertEquals(3,g.snapshot().room());assertTrue(g.snapshot().claimed().contains("mission:rescue"));
        assertThrows(IllegalArgumentException.class,()->g.command("road_choice","rescue"),"only at a waystation");
    }
}
