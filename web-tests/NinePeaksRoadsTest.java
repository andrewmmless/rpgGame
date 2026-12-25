import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Bots walk the twelve Nine Peaks routes with every class: a skilled one finishes, one that only strikes does not. */
class NinePeaksRoadsTest {
    @Test void everyClassCanWalkAllTwelveRoutes(){walk(false);}
    @Test void onlyPressingStrikeGetsNoFurtherThanTheFirstBosses(){walk(true);}
    private void walk(boolean mash){
        List<String> stuck=new ArrayList<>();
        for(PlayerClass type:PlayerClass.values()){
            RealTimeFightTest bot=new RealTimeFightTest();
            GameSession g=NinePeaksTest.disciple(type,10+type.ordinal());Random r=new Random(type.ordinal());
            g.useClock(()->bot.now);
            g.command("tutorial","");bot.fight(g,.8,r);
            int total=0,totalDeaths=0;StringBuilder line=new StringBuilder("roads "+type+":");
            for(int route=12;route<=23;route++){
                SubArea at=SubArea.get(route);int runs=0,deaths=0;
                while(!at.complete(NinePeaksTest.flags(g),g.snapshot().cleared())&&runs<25){
                    runs++;
                    if(g.snapshot().mode().equals("DEFEAT")){deaths++;g.command("recover","");}
                    if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
                    g.command("rest","");
                    if(Cultivation.sect(NinePeaksTest.flags(g))==null&&g.player().getLevel()>=5)g.command("sect",Cultivation.SECTS.get(type.ordinal()).id());
                    if(Boolean.TRUE.equals(NinePeaksTest.asc(g).get("ready"))){g.command("breakthrough","");bot.fight(g,.8,r);if(!g.snapshot().mode().equals("TOWN"))g.command("town","");g.command("rest","");}
                    if(!Boolean.TRUE.equals(NinePeaksTest.asc(g).get("meditated")))g.command("meditate","");
                    g.command("adventure",at.area().name()+":"+route);
                    for(int s=0;s<300;s++){String m=g.snapshot().mode();
                        if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                        switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->{if(mash)mash(bot,g);else bot.fight(g,.8,r);}}
                    }
                }
                total+=runs;totalDeaths+=deaths;
                line.append(" [").append(route).append(' ').append(runs).append('/').append(deaths).append(" L").append(g.player().getLevel()).append(']');
                if(!at.complete(NinePeaksTest.flags(g),g.snapshot().cleared())){stuck.add(type+" stuck on "+at.name()+" at level "+g.player().getLevel()+" "+NinePeaksTest.asc(g).get("title"));break;}
            }
            System.out.println((mash?"mash ":"")+line+" total "+total+" runs, "+totalDeaths+" deaths, art tier "+ArtTiers.tier(NinePeaksTest.flags(g),type)+", "+NinePeaksTest.asc(g).get("title"));
        }
        if(mash)assertEquals(PlayerClass.values().length,stuck.size(),"every class should stall: "+stuck);
        else assertTrue(stuck.isEmpty(),stuck.toString());
    }
    /** Only ever presses strike: no dodge, technique or potion. */
    private void mash(RealTimeFightTest bot,GameSession g){
        for(int i=0;i<20000&&g.snapshot().mode().equals("COMBAT");i++){RealTimeFightTest.tryAct(g,"swing");bot.now+=RealTime.SWING;}
    }
}
