import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The Teachers' Court: locked until the home region is cleared, then one technique from the other homeland. */
class AcademyTest {
    private static GameSession hero(PlayerClass type,String home,int level,int coins,boolean cleared){
        Player p=type.create("K");p.setLevel(level);p.setHealth(p.getMaxHealth());p.addCoins(coins);
        GameSave s=new GameSession(p,new Random(1)).snapshot();
        Set<String> flags=new HashSet<>(s.claimed());
        if(home.equals("ninepeaks"))flags.addAll(NinePeaksTest.disciple(type,1).snapshot().claimed());
        String region=home.equals("ninepeaks")?Area.CLOUDFOOT_VALLEY.name():Area.WHISPERING_WOODS.name();
        return GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,cleared?Set.of(region):Set.of(),flags,List.of(),Map.of(),List.of(),null),new Random(1));
    }
    private static Map<?,?> view(GameSession g){return (Map<?,?>)g.view().get("academy");}
    private static List<String> offered(GameSession g){return ((List<?>)view(g).get("techniques")).stream().map(t->(String)((Map<?,?>)t).get("id")).toList();}
    @Test void eachHomelandLearnsOneFromTheOther(){
        for(String home:List.of("cindergard","ninepeaks"))for(PlayerClass type:PlayerClass.values()){
            GameSession g=hero(type,home,20,5000,true);List<String> ids=offered(g);assertEquals(2,ids.size(),home+" "+type);
            assertEquals(KingdomData.open().stream().filter(k->!k.id().equals(home)).flatMap(k->MasteryArts.taughtFor(type,k.id()).stream()).map(Ability::id).toList(),ids,"the other homeland's");
            int coins=g.snapshot().player().coins();
            g.command("academy_learn",ids.get(0));
            assertEquals(coins-MasteryArts.price(20),g.snapshot().player().coins());
            assertEquals(ids.get(0),view(g).get("chosen"));
            assertThrows(IllegalArgumentException.class,()->g.command("academy_learn",ids.get(1)),"one only");
            g.command("loadout",ids.get(0));
            Player again=type.create("x");again.setLevel(20);again.configureBuild(g.snapshot().claimed(),g.snapshot().cleared());
            assertTrue(again.getAvailableAbilities().stream().anyMatch(a->a.id().equals(ids.get(0))),"usable once it is in the loadout");
        }
    }
    @Test void lockedUntilTheHomeRegionAndTheOwnTeacherIsNotHere(){
        GameSession shut=hero(PlayerClass.WARRIOR,"cindergard",20,5000,false);
        assertEquals(false,view(shut).get("open"));
        assertThrows(IllegalArgumentException.class,()->shut.command("academy_learn",offered(shut).get(0)));
        GameSession g=hero(PlayerClass.WARRIOR,"cindergard",20,5000,true);
        String own=MasteryArts.taughtFor(PlayerClass.WARRIOR,"cindergard").get(0).id();
        assertThrows(IllegalArgumentException.class,()->g.command("academy_learn",own));
        GameSession poor=hero(PlayerClass.WARRIOR,"cindergard",20,0,true);
        assertThrows(IllegalArgumentException.class,()->poor.command("academy_learn",offered(poor).get(0)));
    }
}
