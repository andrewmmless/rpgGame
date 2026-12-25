import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

/** Cindergard heroes see the Sacred Flame names; Nine Peaks heroes keep the older names until their own classes arrive. */
class MoveNamesTest {
    private static Player hero(PlayerClass c,String home){Set<String> f=new HashSet<>();Kingdoms.chooseHomeland(home,f);Player p=c.create("Hero");p.setLevel(30);p.configureBuild(f,Set.of());return p;}
    private static String name(Player p,String id){return p.getAvailableAbilities().stream().filter(a->a.id().equals(id)).findFirst().orElseThrow().name();}

    @Test void cindergardHeroesSeeTheSacredFlameNames(){
        assertEquals("Flame Edge",name(hero(PlayerClass.WARRIOR,"cindergard"),"ko_slash"));
        assertEquals("Ember Bolt",name(hero(PlayerClass.MAGE,"cindergard"),"fireball"));
        assertEquals("Divine Judgement",name(hero(PlayerClass.CLERIC,"cindergard"),"judgement"));
        assertEquals("Ash Veil",name(hero(PlayerClass.ROGUE,"cindergard"),"pocket_sand"));
    }
    @Test void ninePeaksHeroesKeepTheirNames(){
        assertEquals("Rising Crescent",name(hero(PlayerClass.WARRIOR,"ninepeaks"),"ko_slash"));
        assertEquals("Thunder Talisman",name(hero(PlayerClass.MAGE,"ninepeaks"),"fireball"));
        assertEquals("Pocket Sand",name(hero(PlayerClass.ROGUE,"ninepeaks"),"pocket_sand"));
    }
    @Test void noTwoTechniquesShareAName(){
        for(PlayerClass c:PlayerClass.values())for(String home:List.of("cindergard","ninepeaks")){
            List<String> names=hero(c,home).getAllBuildAbilities().stream().map(Ability::name).toList();
            assertEquals(new HashSet<>(names).size(),names.size(),c+" "+home+" "+names);}
    }
    @Test void fightMessagesUseTheHerosOwnName(){
        Player p=hero(PlayerClass.WARRIOR,"ninepeaks");Ability a=p.getAvailableAbilities().stream().filter(x->x.id().equals("ko_slash")).findFirst().orElseThrow();
        Enemy foe=new Enemy("Dummy",5,500,5,5,0,0,0,0);List<String> ev=new ArrayList<>();a.effect().apply(p,foe,new Random(1),ev);
        assertTrue(ev.stream().anyMatch(e->e.startsWith("Rising Crescent dealt")),ev.toString());
        assertTrue(ev.stream().noneMatch(e->e.contains("Flame Edge")),ev.toString());
    }
}
