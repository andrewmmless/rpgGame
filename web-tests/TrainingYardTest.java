import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The training yard: every move works, and nothing at all is gained or lost. */
class TrainingYardTest {
    private long now=1_000_000;
    private GameSession hero(PlayerClass c){GameSession g=new GameSession(c.create("Y"),new Random(4));g.useClock(()->now);return g;}
    /** Save and load between commands, as the server does. */
    private GameSession again(GameSession g){g=GameSession.restore(g.snapshot(),new Random(now));g.useClock(()->now);return g;}
    @Test void aLongTurnAtThePostChangesNothing(){
        for(PlayerClass c:PlayerClass.values()){
            GameSession g=hero(c);g.stats();g.command("yard","post");g.command("act","flee"); // the first command of a hero notes the day
            GameSave was=g.snapshot();g.command("yard","post");
            for(int i=0;i<120;i++){now+=500;g=again(g);GameSave kept=g.snapshot();
                try{g.command("act",i%6==2?"ability:"+c.create("x").getAvailableAbilities().get(0).id():i%5==4?"tick":"swing");}
                catch(IllegalArgumentException e){g=again(GameSession.restore(kept,new Random(1)));} // a refused command is never saved
                assertEquals(g.player().getMaxHealth(),g.player().getHealth());assertEquals(Boolean.TRUE,g.view().get("yard"));}
            g.command("act","flee");GameSave is=g.snapshot();
            assertEquals("TOWN",is.mode());assertEquals(new TreeSet<>(was.claimed()),new TreeSet<>(is.claimed()),c.name());assertEquals(was.player(),is.player());assertEquals(was.kills(),is.kills());assertEquals(was.deaths(),is.deaths());assertEquals(was.inventory(),is.inventory());
            assertTrue(is.log().get(is.log().size()-1).startsWith("You did "),is.log().toString());assertFalse(is.log().get(is.log().size()-1).startsWith("You did 0 "));
        }
    }
    @Test void thePartnerHitsBackButALossCostsNothing(){
        GameSession g=hero(PlayerClass.MAGE);g.command("yard","post");g.command("act","flee");GameSave was=g.snapshot();g.command("yard","spar");boolean hurt=false;
        for(int i=0;i<4000&&g.snapshot().mode().equals("COMBAT");i++){now+=700;g=again(g);g.command("act","tick");hurt|=g.player().getHealth()<g.player().getMaxHealth();}
        GameSave is=g.snapshot();assertTrue(hurt);assertEquals("TOWN",is.mode());assertEquals(was.player(),is.player());assertEquals(was.deaths(),is.deaths());assertEquals(new TreeSet<>(was.claimed()),new TreeSet<>(is.claimed()));
    }
    @Test void onlyFromTown(){GameSession g=hero(PlayerClass.ROGUE);g.command("yard","post");GameSession h=g;assertThrows(RuntimeException.class,()->h.command("yard","spar"));}
    @Test void thePartnerKeepsPaceWithYou(){
        int last=0;for(int level:new int[]{5,20,35,50}){Player p=PlayerClass.WARRIOR.create("Y");p.setLevel(level);p.setHealth(p.getMaxHealth());GameSession g=new GameSession(p,new Random(4));g.command("yard","spar");
            int attack=g.snapshot().battle().attack();assertTrue(attack>=9+2*(level-1),level+": "+attack);assertTrue(attack>last);last=attack;}
    }
}
