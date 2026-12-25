import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The Second Circuit: locked until a road is cleared, one twist per road, winnable, and the first finish pays once. */
class CircuitTest {
    private static int coins(GameSession g){return g.player().getCoins();}
    private static GameSession veteran(PlayerClass type,int route){return veteran(type,route,60);}
    private static GameSession veteran(PlayerClass type,int route,int level){
        Player p=type.create("K");p.setLevel(level);p.setHealth(p.getMaxHealth());
        GameSession g=new GameSession(p,new Random(7));GameSave s=g.snapshot();Set<String> flags=new HashSet<>(s.claimed());flags.add(SubArea.get(route).key());
        return GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,Set.of(),flags,List.of(),Map.of(),List.of(),null),new Random(7));
    }
    @Test void lockedUntilTheRoadIsCleared(){
        GameSession g=new GameSession(PlayerClass.WARRIOR.create("K"),new Random(1));
        assertThrows(IllegalArgumentException.class,()->g.command("circuit","0"));
    }
    @Test void eachTwistCanBeWalkedAndPaysOnce(){
        for(int route=0;route<3;route++){
            RealTimeFightTest bot=new RealTimeFightTest();GameSession g=veteran(PlayerClass.WARRIOR,route);g.useClock(()->bot.now);Random r=new Random(3);
            for(int walk=0;walk<2;walk++){
                g.command("rest","");g.command("circuit",String.valueOf(route));boolean twisted=false;
                for(int s=0;s<300;s++){String m=g.snapshot().mode();
                    if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                    switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");
                        default->{twisted|=g.snapshot().claimed().contains("elite:active")||g.snapshot().claimed().contains(Circuit.FOE);bot.fight(g,.9,r);}}
                }
                assertEquals("COMPLETE",g.snapshot().mode(),"route "+route+" walk "+walk);assertTrue(twisted,"the twist shows up on route "+route);
                assertTrue(g.snapshot().claimed().contains(Circuit.DONE+route));
                assertEquals(walk==0,g.snapshot().log().stream().anyMatch(l->l.startsWith("Second Circuit complete")),"the coins are paid once");
                assertEquals(walk==1,g.snapshot().log().stream().anyMatch(l->l.startsWith("Second Circuit walked again")));g.command("town","");
            }
        }
    }
    @Test void aCarefulHeroAtTheRoadsOwnLevelCanWalkIt(){
        int won=0,all=0;StringBuilder lost=new StringBuilder();
        for(PlayerClass type:PlayerClass.values())for(int route=0;route<12;route++){
            RealTimeFightTest bot=new RealTimeFightTest();GameSession g=veteran(type,route,SubArea.get(route).maxLevel());g.useClock(()->bot.now);Random r=new Random(route);
            g.command("circuit",String.valueOf(route));
            for(int s=0;s<300;s++){String m=g.snapshot().mode();
                if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->bot.fight(g,.8,r);}
            }
            all++;if(g.snapshot().mode().equals("COMPLETE"))won++;else lost.append(" ").append(type).append(":").append(route);
        }
        System.out.println("Second Circuit wins "+won+"/"+all+" lost"+lost);
        assertTrue(won>=all*3/4,"a careful hero should usually finish: "+won+"/"+all+lost);
    }
    @Test void theNinePeaksRoadsCanBeWalkedAgainToo(){
        int won=0,all=0;StringBuilder lost=new StringBuilder();
        for(PlayerClass type:PlayerClass.values())for(int route=12;route<SubArea.ALL.size();route++){
            RealTimeFightTest bot=new RealTimeFightTest();GameSession start=NinePeaksTest.disciple(type,route);start.player().setLevel(SubArea.get(route).maxLevel());start.player().setHealth(start.player().getMaxHealth());
            GameSave s=start.snapshot();Set<String> flags=new HashSet<>(s.claimed());for(int i=12;i<=route;i++)flags.add(SubArea.get(i).key());
            GameSession g=GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,s.cleared(),flags,s.inventory(),s.equipped(),List.of(),null),new Random(route));g.useClock(()->bot.now);Random r=new Random(route);
            g.command("circuit",String.valueOf(route));
            for(int n=0;n<300;n++){String m=g.snapshot().mode();
                if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->bot.fight(g,.8,r);}
            }
            all++;if(g.snapshot().mode().equals("COMPLETE"))won++;else lost.append(" ").append(type).append(":").append(route).append(":").append(g.snapshot().mode());
        }
        System.out.println("Second Circuit Nine Peaks wins "+won+"/"+all+" lost"+lost);
        assertTrue(won>=all*3/4,"a careful disciple should usually finish: "+won+"/"+all+lost);
    }
}
