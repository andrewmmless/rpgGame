import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

/** The Wilds: hidden from others, its own companion and words, and Mossfall Wood walked by every class. */
class WildsTest {
    static GameSession hunter(PlayerClass type,long seed){
        GameSession g=new GameSession(type.create("Ash"),new Random(seed));g.chooseHomeland("wilds");return g;
    }
    private static Set<String> flags(GameSession g){return NinePeaksTest.flags(g);}

    @Test void othersAreNotToldAboutIt(){
        GameSession knight=new GameSession(PlayerClass.WARRIOR.create("K"),new Random(1));
        assertFalse(Kingdoms.view(flags(knight),Set.of()).stream().anyMatch(k->k.get("id").equals("wilds")));
        assertThrows(IllegalArgumentException.class,()->knight.command("travel","wilds"));
        assertThrows(IllegalArgumentException.class,()->knight.command("beast","hawk"),"only the Wilds raise companions");
        assertNull(WildArts.view(flags(knight)));
        GameSession wild=hunter(PlayerClass.ROGUE,2);
        assertTrue(Kingdoms.view(flags(wild),Set.of()).stream().anyMatch(k->k.get("id").equals("wilds")&&Boolean.TRUE.equals(k.get("home"))));
    }

    @Test void itsRoadsAndRegionsAreInvisibleToOtherHomelands(){
        GameSession knight=new GameSession(PlayerClass.WARRIOR.create("K"),new Random(1));
        String seen=String.valueOf(knight.view().get("routes"))+knight.view().get("regions");
        assertFalse(seen.contains("MOSSFALL_WOOD"),seen);
        assertThrows(IllegalArgumentException.class,()->knight.command("adventure","MOSSFALL_WOOD:24"));
        GameSession wild=hunter(PlayerClass.ROGUE,2);
        assertTrue(String.valueOf(wild.view().get("routes")).contains("MOSSFALL_WOOD"));
    }

    @Test void theCompanionCanBeChosenAndGrowsWithTheSeasons(){
        GameSession g=hunter(PlayerClass.MAGE,3);
        assertEquals("wolf",WildArts.beast(flags(g)));
        g.command("beast","hawk");assertEquals("hawk",WildArts.beast(flags(g)));
        assertThrows(IllegalArgumentException.class,()->g.command("beast","hawk"));
        assertThrows(IllegalArgumentException.class,()->g.command("beast","fox"));
        Set<String> f=new HashSet<>(flags(g));assertEquals(0,WildArts.age(f));
        Ascension.set(f,"broken",2);assertEquals(2,WildArts.age(f));
        Ascension.set(f,"broken",5);assertEquals(3,WildArts.age(f));
    }

    @Test void everyThirdStrikeBringsTheCompanionIn(){
        Set<String> f=new HashSet<>(Set.of("origin:wilds"));Player p=PlayerClass.WARRIOR.create("W");
        assertTrue(WildArts.struck(f,p).isEmpty());assertTrue(WildArts.struck(f,p).isEmpty());
        assertEquals(1,WildArts.struck(f,p).size());
        assertEquals(0,WildArts.thorns(f,p,false));assertTrue(WildArts.thorns(f,p,true)>0);
    }

    @Test void theWordsAreItsOwn(){
        Set<String> f=Set.of("origin:wilds");
        assertEquals("tracker",Kingdoms.words(f).follower());
        assertEquals("Root stew",Cooking.HEARTY.name(f));
        assertEquals("Hearthkeeper Maud",Bonds.INN.name(f));
        assertEquals("Kinship",Ascension.resource(f));
        assertEquals("Spirit Bolt",MoveNames.of("fireball","Fireball",f));
    }

    @Test void skilledPlayersClearMossfallWood(){walk(.8,true);}
    @Test void standingStillAndSwingingDoesNotClearIt(){walk(0,false);}

    @Test void theGreatHuntOpensTheNextSeason(){
        for(PlayerClass type:PlayerClass.values()){
            int careful=0,mashed=0;
            for(int seed=0;seed<10;seed++){
                if(hunt(type,seed,true))careful++;if(hunt(type,seed,false))mashed++;
            }
            System.out.println("great hunt "+type+": careful "+careful+"/10, mashing "+mashed+"/10");
            assertTrue(careful>=8,type+" careful "+careful);assertTrue(mashed<=2,type+" mashing "+mashed);
        }
    }
    /** A level 10 hero with just enough Kinship faces the Pale Stag. */
    private boolean hunt(PlayerClass type,int seed,boolean careful){return hunt(type,seed,careful,"attack");}
    private boolean hunt(PlayerClass type,int seed,boolean careful,String order){
        RealTimeFightTest bot=new RealTimeFightTest();GameSession start=hunter(type,100+seed);start.player().setLevel(10);
        GameSession g=SectLifeTest.with(start,"asc:insight:25","beastdo:"+order);g.useClock(()->bot.now);
        g.command("breakthrough","");assertEquals("The Pale Stag",((Map<?,?>)g.view().get("enemy")).get("name"));
        if(careful)bot.fight(g,.8,new Random(seed));else mash(bot,g);
        return Ascension.broken(flags(g))==1;
    }
    private static void mash(RealTimeFightTest bot,GameSession g){
        for(int i=0;i<20000&&g.snapshot().mode().equals("COMBAT");i++){RealTimeFightTest.tryAct(g,"swing");bot.now+=RealTime.SWING;}
    }
    private void run(RealTimeFightTest bot,GameSession g,SubArea at,double skill,Random r){
        g.command("adventure",at.area().name()+":"+at.index());
        for(int s=0;s<300;s++){String m=g.snapshot().mode();
            if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
            switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->{if(skill>0)bot.fight(g,skill,r);else mash(bot,g);}}
        }
    }
    /** A bot walks the roads; with skill 0 it only presses strike and should not get past the region. */
    private void walk(double skill,boolean clears){
        List<String> stuck=new ArrayList<>();
        for(PlayerClass type:PlayerClass.values()){
            RealTimeFightTest bot=new RealTimeFightTest();
            GameSession g=hunter(type,20+type.ordinal());Random r=new Random(type.ordinal());g.useClock(()->bot.now);
            g.command("tutorial","");bot.fight(g,.8,r);
            StringBuilder line=new StringBuilder("wilds "+type+" skill "+skill+":");
            for(int route=24;route<=(clears?35:26);route++){
                SubArea at=SubArea.get(route);int runs=0,deaths=0;
                while(!at.complete(flags(g),g.snapshot().cleared())&&runs<25){
                    runs++;
                    if(g.snapshot().mode().equals("DEFEAT")){deaths++;g.command("recover","");}
                    if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
                    g.command("rest","");
                    if(clears&&Boolean.TRUE.equals(NinePeaksTest.asc(g).get("ready"))){g.command("breakthrough","");bot.fight(g,.8,r);if(!g.snapshot().mode().equals("TOWN"))g.command("town","");g.command("rest","");}
                    if(clears&&!Boolean.TRUE.equals(NinePeaksTest.asc(g).get("meditated")))g.command("meditate","");
                    // the great beasts of the later regions: swinging alone must not beat them, even with the skilled hero's gear
                    if(clears&&runs==1&&(route==29||route==32||route==35)){
                        int won=0;for(int i=0;i<8;i++){GameSession copy=GameSession.restore(g.snapshot(),new Random(31L*i+route));copy.useClock(()->bot.now);run(bot,copy,at,0,r);if(at.complete(flags(copy),copy.snapshot().cleared()))won++;}
                        System.out.println("mashing "+type+" "+at.name()+" "+won+"/8");
                        assertTrue(won<=2,type+" mashed through "+at.name()+" "+won+" times in 8");
                    }
                    run(bot,g,at,skill,r);
                }
                line.append(" [").append(route).append(' ').append(runs).append('/').append(deaths).append(" L").append(g.player().getLevel()).append(']');
                if(!at.complete(flags(g),g.snapshot().cleared())){stuck.add(type+" stuck on "+at.name()+" at level "+g.player().getLevel());break;}
            }
            System.out.println(line);
        }
        if(clears)assertTrue(stuck.isEmpty(),stuck.toString());
        else assertEquals(PlayerClass.values().length,stuck.size(),"every class should stall: "+stuck);
    }

    @Test void theCompanionTakesOneOrderAtATime(){
        GameSession g=hunter(PlayerClass.ROGUE,3);
        assertThrows(IllegalArgumentException.class,()->g.command("beast_order","sleep"));
        assertFalse(WildArts.guards(flags(g)),"attack is the default");assertEquals(0,WildArts.fetched(flags(g),g.player()));
        g.command("beast_order","guard");Set<String> f=new HashSet<>(flags(g));
        assertTrue(WildArts.guards(f));for(int i=0;i<WildArts.GUARD_REST;i++)assertFalse(WildArts.guards(f),"resting");assertTrue(WildArts.guards(f));
        g.command("beast_order","fetch");assertTrue(WildArts.fetched(flags(g),g.player())>0);assertFalse(WildArts.guards(new HashSet<>(flags(g))));
        assertEquals(1,flags(g).stream().filter(x->x.startsWith("beastdo:")).count());
    }
    /** No order may be the only sensible one, and none may carry a masher past a great beast. */
    @Test void everyOrderIsFairInTheGreatHunt(){
        for(String order:WildArts.ORDERS){
            int careful=0,mashed=0;
            for(PlayerClass type:PlayerClass.values())for(int seed=0;seed<4;seed++){if(hunt(type,seed,true,order))careful++;if(hunt(type,seed,false,order))mashed++;}
            System.out.println("great hunt, "+order+": careful "+careful+"/16, mashing "+mashed+"/16");
            assertTrue(careful>=13,order+" careful "+careful);assertTrue(mashed<=3,order+" mashing "+mashed);
        }
    }
    /** A hurt boss marks the ground: standing still is hit, walking out is not, and the foe is slow to recover. */
    @Test void walkingOffMarkedGroundIsAnAnswerToo(){
        int walked=0,opened=0,stood=0;
        for(boolean walk:new boolean[]{true,false})for(int seed=0;seed<6;seed++){
            RealTimeFightTest bot=new RealTimeFightTest();GameSession start=hunter(PlayerClass.WARRIOR,300+seed);start.player().setLevel(10);
            GameSession g=SectLifeTest.with(start,"asc:insight:25");g.useClock(()->bot.now);g.command("breakthrough","");
            for(int i=0;i<4000&&g.snapshot().mode().equals("COMBAT");i++){
                Map<?,?> a=g.fightView();long in=((Number)a.get("strikeIn")).longValue();boolean danger=(Boolean)a.get("dangerous"),marked=(Boolean)a.get("marked");
                if(danger&&in>0&&in<=100){
                    int hp=g.player().getHealth(),logged=g.snapshot().log().size();
                    if(marked){if(walk)g.command("act","out");}else RealTimeFightTest.tryAct(g,"dodge");
                    bot.now+=in+RealTime.GRACE+10;RealTimeFightTest.tryAct(g,"tick");
                    if(marked&&walk){walked++;assertEquals(hp,g.player().getHealth());if(String.join("|",g.snapshot().log()).contains("It hits empty ground"))opened++;}
                    if(marked&&!walk&&(!g.snapshot().mode().equals("COMBAT")||g.player().getHealth()<hp))stood++;
                }else{if(!marked&&(!danger||in>300))RealTimeFightTest.tryAct(g,"swing");bot.now+=50;}
            }
        }
        assertTrue(walked>0&&opened==walked,"walked out "+walked+", opened "+opened);assertTrue(stood>0,"standing in it hurts");
    }
}
