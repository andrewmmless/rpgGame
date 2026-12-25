import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Heaven's Ladder: opens to a yard champion at level 40, rises one rank a win, and gets too hard eventually. */
class HeavensLadderTest {
    static GameSession champion(PlayerClass type,int level,int seed){
        GameSave base=SideContentTest.hero(type,true,level,seed).snapshot();Set<String> flags=new HashSet<>(base.claimed());
        flags.add("np:ladder:"+SectLife.LADDER_ROUNDS);flags.add("np:sect:"+Cultivation.SECTS.get(0).id());
        return GameSession.restore(new GameSave(base.schemaVersion(),base.player(),"TOWN",base.area(),0,0,0,0,0,base.cleared(),flags,base.inventory(),base.equipped(),base.log(),null),new Random(seed));
    }
    @Test void onlyAChampionOfLevelFortyClimbs(){
        GameSession low=champion(PlayerClass.WARRIOR,SectLife.HEAVEN_LEVEL-1,1);low.command("ladder","");
        RealTimeFightTest bot=new RealTimeFightTest();low.useClock(()->bot.now);bot.fight(low,.8,new Random(1));
        assertEquals(0,SectLife.heaven(low.snapshot().claimed()));
    }
    @Test void everyClassClimbsSomeRanksAndThenIsStopped(){
        for(PlayerClass type:PlayerClass.values()){
            GameSession g=champion(type,60,7);RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);Random r=new Random(5);
            int losses=0;
            for(int i=0;i<60&&losses<3;i++){
                int before=SectLife.heaven(g.snapshot().claimed());g.command("rest","");g.command("ladder","");bot.fight(g,.8,r);
                assertEquals("TOWN",g.snapshot().mode());
                if(SectLife.heaven(g.snapshot().claimed())==before)losses++;
            }
            int rank=SectLife.heaven(g.snapshot().claimed());
            System.out.println("heaven "+type+": rank "+rank);
            assertTrue(rank>=5,type+" only reached "+rank);assertEquals(3,losses,type+" was never stopped");
            assertEquals(rank,(long)(Long)g.stats().get("heaven"));
        }
    }
}
