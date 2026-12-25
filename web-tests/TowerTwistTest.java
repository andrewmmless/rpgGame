import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Endless Tower floors change: the first is plain, later floors carry one stated twist, and a careful hero can climb. */
class TowerTwistTest {
    @Test void floorsAreTwistedAfterTheFirstAndStillClimbable(){
        for(PlayerClass type:PlayerClass.values()){
            Player p=type.create("K");p.setLevel(70);p.setHealth(p.getMaxHealth());GameSave s=new GameSession(p,new Random(2)).snapshot();
            Set<String> done=new HashSet<>();for(int i=0;i<12;i+=3)done.add(SubArea.get(i).area().name());
            Set<String> flags=new HashSet<>(s.claimed());for(int i=0;i<12;i++)flags.add(SubArea.get(i).key());
            RealTimeFightTest bot=new RealTimeFightTest();
            GameSession g=GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,done,flags,List.of(),Map.of(),List.of(),null),new Random(2));g.useClock(()->bot.now);Random r=new Random(5);
            for(int floor=1;floor<=4;floor++){
                g.command("rest","");g.command("tower","");boolean twisted=false;
                for(int n=0;n<300;n++){String m=g.snapshot().mode();
                    if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                    switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");
                        default->{twisted|=g.snapshot().claimed().contains("elite:active")||g.snapshot().claimed().contains(Circuit.FOE);bot.fight(g,.85,r);}}
                }
                assertEquals("COMPLETE",g.snapshot().mode(),type+" floor "+floor);assertEquals(floor>1,twisted,type+" floor "+floor);g.command("town","");
            }
        }
    }
}
