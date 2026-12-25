import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Cindergard's class mechanics work in a two-player dungeon too. */
class CoopClassArtTest {
    private static CoopDungeon party(PlayerClass type){
        CoopDungeon p=new CoopDungeon();
        for(int i=0;i<2;i++){Player pl=type.create("P"+i);pl.setLevel(40);pl.setHealth(pl.getMaxHealth());
            p.add("p"+i,new GameSession(pl,new Random(i)).snapshot());}
        p.start("p0",0);p.act("p0","tick",1000,new Random(1));return p;
    }
    @Test void anInquisitorsStrikesLeaveMarks(){
        CoopDungeon p=party(PlayerClass.ROGUE);p.act("p0","swing",1000,new Random(2));
        assertEquals(1,CinderArts.count(p.members.get(0).art,"Marks"));assertEquals(0,CinderArts.count(p.members.get(1).art,"Marks"),"each player keeps their own");
        assertEquals("marks 1/"+CinderArts.MARKS_MAX,p.artCount(p.members.get(0)));assertEquals("",p.artCount(p.members.get(1)));
    }
    @Test void aKnightSwornToTheFirstBlowOpensHarder(){
        CoopDungeon p=party(PlayerClass.WARRIOR);Set<String> before=new HashSet<>(p.members.get(0).original.claimed());
        assertEquals(CinderArts.FIRST_BLOW,CinderArts.strikeScale(before,PlayerClass.WARRIOR));
        p.act("p0","swing",1000,new Random(2));
        assertTrue(p.members.get(0).art.contains("rt:cinStruck"),"the oath remembers who struck first");
    }
}
