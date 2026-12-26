import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class RacesTest {
    private static int ride(Player p,Set<String> f,Races.Race r,long ms){int had=p.getCoins();Races.start(r.id(),f,5000);Races.finish(r.id(),p,f,5000+ms);return p.getCoins()-had;}
    @Test void eachMedalPaysOnceAndTheBestTimeStays(){
        for(Races.Race r:Races.ALL){
            Player p=PlayerClass.ROGUE.create("R");Set<String> f=new HashSet<>();int k=r.length()>30000?2:1;
            assertEquals(0,ride(p,f,r,r.mark(1)+1));assertEquals(20*k,ride(p,f,r,r.mark(1)));assertEquals(120*k,ride(p,f,r,r.mark(3)));
            assertEquals(0,ride(p,f,r,r.mark(3)));assertEquals(0,ride(p,f,r,r.mark(1)));assertEquals(r.mark(3),Races.best(f,r.id()));assertEquals(5,HeroStats.get(f,"races"));
        }
    }
    @Test void aRaceMustBeStartedAndRidden(){
        Player p=PlayerClass.MAGE.create("R");Set<String> f=new HashSet<>();Races.Race r=Races.ALL.get(0);
        assertThrows(IllegalArgumentException.class,()->Races.finish("crown",p,f,1000));assertThrows(IllegalArgumentException.class,()->Races.start("moon",f,0));
        assertThrows(RuntimeException.class,()->ride(p,f,r,r.perfect()/2));assertEquals(0,Races.best(f,"crown"));
        Races.start("crown",f,0);Races.start("river",f,0);assertThrows(IllegalArgumentException.class,()->Races.finish("crown",p,f,90_000)); // one race at a time
    }
    /** Gold is out of reach on foot at a run (410 a second), bronze is not. */
    @Test void aRunnerCanFinishButNotWinGold(){for(Races.Race r:Races.ALL){long run=r.length()*1000L/410;assertTrue(run>r.mark(3)&&run<r.mark(1),r.id());}}
}
