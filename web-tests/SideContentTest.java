import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Every side story can be finished by playing its roads, and every hidden cave can be beaten by a hero of its own level. */
class SideContentTest {
    /** A rested hero of the given level in town, with every route and report behind them and the realm walls passed. */
    static GameSession hero(PlayerClass type,boolean peaks,int level,int seed){
        GameSession fresh=new GameSession(type.create("H"),new Random(seed));if(peaks)fresh.chooseHomeland("ninepeaks");
        GameSave base=fresh.snapshot();GameSave.PlayerData p=base.player();
        Set<String> flags=new HashSet<>(base.claimed()),cleared=new HashSet<>();
        for(SubArea r:SubArea.ALL)flags.add(r.key());
        for(Area a:Area.values())cleared.add(a.name());
        flags.add(StoryPath.ACCEPT);for(Chapters.Chapter c:Chapters.CHAPTERS)flags.add(c.reportFlag());
        if(peaks)flags.add("asc:broken:5");
        GameSave save=new GameSave(base.schemaVersion(),new GameSave.PlayerData(p.name(),p.type(),level,0,99999,9999,p.coins(),9,p.swordDamage()),"TOWN",base.area(),0,
            0,0,0,0,cleared,flags,base.inventory(),base.equipped(),base.log(),null);
        GameSession g=GameSession.restore(save,new Random(seed));g.command("rest","");return g;
    }

    @Test void everySideStoryCanBeFinishedOnItsRoads(){
        for(Chapters.SideStory s:Chapters.SIDE_STORIES){
            boolean peaks=s.area().getKingdom().equals("ninepeaks");
            GameSession g=hero(PlayerClass.WARRIOR,peaks,60,7);
            g.command("side_accept",s.id());
            RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);Random r=new Random(3);
            List<SubArea> roads=SubArea.ALL.stream().filter(x->s.kind()==Chapters.Kind.TOKEN?x.index()==s.route():x.area()==s.area()).toList();
            for(int run=0;run<40&&Chapters.count(s,g.snapshot().claimed())<s.amount();run++){
                if(g.snapshot().mode().equals("DEFEAT"))g.command("recover","");
                if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
                g.command("rest","");SubArea road=roads.get(run%roads.size());g.command("adventure",road.area().name()+":"+road.index());
                for(int step=0;step<300;step++){String m=g.snapshot().mode();
                    if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                    switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->bot.fight(g,.8,r);}
                }
            }
            assertEquals(s.amount(),Chapters.count(s,g.snapshot().claimed()),s.title()+" never filled");
            if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
            g.command("side_turnin",s.id());
            assertTrue(Chapters.perk(s.id(),g.snapshot().claimed()),s.title()+" not marked done");
        }
    }

    @Test void everyCaveCanBeWonAtItsOwnLevel(){
        List<String> lost=new ArrayList<>();
        for(Caves.Cave c:Caves.ALL)for(PlayerClass type:PlayerClass.values()){
            int wins=0;
            for(int seed=0;seed<5;seed++){
                GameSession g=hero(type,true,c.level(),seed);
                RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);
                g.command("cave",String.valueOf(c.id()));bot.fight(g,.8,new Random(seed));
                if(g.snapshot().claimed().contains(Caves.key(c.id())))wins++;
            }
            System.out.println("cave "+c.id()+" "+type+" level "+c.level()+": "+wins+"/5");
            if(wins<3)lost.add(c.name()+" "+type+" "+wins+"/5");
        }
        assertTrue(lost.isEmpty(),"too hard with no gear: "+lost);
    }
}
