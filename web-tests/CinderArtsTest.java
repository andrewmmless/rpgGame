import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Cindergard class mechanics: oath, kindling, sanctity and marks. */
class CinderArtsTest {
    @Test void embersShatterOnPaleFlame(){
        Set<String> f=new HashSet<>();var fire=new Moves.Info("fire","opener");var ice=new Moves.Info("ice","opener");
        assertTrue(CinderArts.technique(f,PlayerClass.MAGE,ice,100).isEmpty(),"nothing to shatter");
        for(int i=0;i<5;i++)CinderArts.technique(f,PlayerClass.MAGE,fire,100);
        assertEquals(CinderArts.EMBERS_MAX,CinderArts.count(f,"Embers"));
        assertEquals(60,CinderArts.technique(f,PlayerClass.MAGE,ice,100).orElseThrow().damage());
        assertEquals(0,CinderArts.count(f,"Embers"));
    }
    @Test void sanctityDoublesTheNextHolyBlowAndMarksBurnOnAFinisher(){
        Set<String> f=new HashSet<>();var heal=new Moves.Info("heal","recovery");var smite=new Moves.Info("pillar","opener");
        CinderArts.technique(f,PlayerClass.CLERIC,heal,0);assertTrue(CinderArts.technique(f,PlayerClass.CLERIC,smite,40).isEmpty());
        CinderArts.technique(f,PlayerClass.CLERIC,heal,0);assertEquals(40,CinderArts.technique(f,PlayerClass.CLERIC,smite,40).orElseThrow().damage());
        for(int i=0;i<9;i++)CinderArts.mark(f,PlayerClass.ROGUE);
        assertEquals(50,CinderArts.technique(f,PlayerClass.ROGUE,new Moves.Info("slash","finisher"),100).orElseThrow().damage());
        assertEquals(0,CinderArts.count(f,"Marks"));
    }
    @Test void theNinePeaksKeepTheirOwn(){
        Set<String> f=new HashSet<>(Set.of("origin:ninepeaks"));CinderArts.mark(f,PlayerClass.ROGUE);
        assertFalse(CinderArts.on(f));assertEquals(0,CinderArts.count(f,"Marks"));
    }
    @Test void aKeptOathGivesFaith(){
        GameSession g=new GameSession(PlayerClass.WARRIOR.create("K"),new Random(3));long[] now={1_800_000_000_000L};g.useClock(()->now[0]);
        assertThrows(IllegalArgumentException.class,()->new GameSession(PlayerClass.MAGE.create("M"),new Random(1)).command("oath","stand"));
        g.command("oath","sober");assertTrue(g.snapshot().claimed().contains("oath:sober"));
        g.command("adventure","WHISPERING_WOODS:0");g.command("continue","");
        for(int i=0;i<400&&g.snapshot().mode().equals("COMBAT");i++){now[0]+=1000;g.command("act","swing");}
        assertTrue(g.snapshot().log().stream().anyMatch(l->l.startsWith("Oath kept")),g.snapshot().log().toString());
    }
}
