import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

/** The Wilds' tracking and calming (WildHunt). */
class WildHuntTest {
    private static GameSession hunter(PlayerClass type,int level,long seed){
        GameSession g=WildsTest.hunter(type,seed);g.player().setLevel(level);g.command("rest","");return g;
    }
    private static Set<String> flags(GameSession g){return g.snapshot().claimed();}
    private static int kinship(GameSession g){return Ascension.insight(flags(g));}
    @SuppressWarnings("unchecked") private static Map<String,Object> trail(GameSession g){return (Map<String,Object>)g.view().get("tracking");}
    /** Follows a whole trail, reading every sign rightly or every one wrongly. */
    private static void follow(GameSession g,boolean well){
        g.command("track","MOSSFALL_WOOD");
        for(int i=0;i<WildHunt.SIGNS;i++){
            String clue=(String)trail(g).get("clue");WildHunt.Sign s=WildHunt.SIGNS_ALL.stream().filter(x->x.clue().equals(clue)).findFirst().orElseThrow();
            g.command("sign",String.valueOf(well?s.right():1-s.right()));
        }
    }
    private static int health(GameSession g){return ((Number)((Map<?,?>)g.view().get("enemy")).get("health")).intValue();}

    @Test void onlyTheWildsTrackAndOnlyCountryTheyKnow(){
        assertNull(new GameSession(PlayerClass.WARRIOR.create("Knight"),new Random(1)).view().get("tracking"));
        assertThrows(IllegalArgumentException.class,()->new GameSession(PlayerClass.WARRIOR.create("Knight"),new Random(1)).command("track","MOSSFALL_WOOD"));
        GameSession g=hunter(PlayerClass.ROGUE,5,2);
        assertThrows(IllegalArgumentException.class,()->g.command("track","HEARTWOOD"));
        assertThrows(IllegalArgumentException.class,()->g.command("track","WHISPERING_WOODS"));
        assertThrows(IllegalArgumentException.class,()->g.command("sign","0"));
    }
    @Test void goodTrackingTiresTheBeastAndATripGivesOneTrail(){
        GameSession good=hunter(PlayerClass.ROGUE,8,3),bad=hunter(PlayerClass.ROGUE,8,3);follow(good,true);follow(bad,false);
        assertEquals("COMBAT",good.snapshot().mode());assertEquals("COMBAT",bad.snapshot().mode());
        assertTrue(health(good)<health(bad),"right signs leave the beast tired");
        assertTrue(health(good)*100>=health(bad)*65,"but not beaten already");
        GameSession g=hunter(PlayerClass.ROGUE,8,4);follow(g,true);RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);bot.fight(g,.9,new Random(4));
        if(!g.snapshot().mode().equals("TOWN"))g.command("recover","");
        assertThrows(IllegalArgumentException.class,()->g.command("track","MOSSFALL_WOOD"),"the tracks are cold");
        g.command("rest","");g.command("adventure","MOSSFALL_WOOD:24");g.command("town","");
        g.command("track","MOSSFALL_WOOD");
    }
    @Test void everyClassCanWinTheHunt(){
        for(PlayerClass type:PlayerClass.values()){
            int won=0;
            for(int seed=0;seed<10;seed++){
                GameSession g=hunter(type,8,50+seed);follow(g,true);RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);bot.fight(g,.8,new Random(seed));
                if(flags(g).contains("trail:won:MOSSFALL_WOOD")){won++;assertEquals("TOWN",g.snapshot().mode());assertTrue(kinship(g)>=WildHunt.KINSHIP+WildHunt.FIRST_KINSHIP);}
                assertFalse(WildHunt.fighting(flags(g)),"the hunt is over either way");
            }
            System.out.println("rare hunt "+type+": "+won+"/10");assertTrue(won>=8,type+" won only "+won);
        }
    }
    /** Wears the beast down, then puts the weapon away and dodges until it leaves. */
    private static boolean calm(GameSession g,RealTimeFightTest bot,boolean dodge){
        for(int i=0;i<4000&&g.snapshot().mode().equals("COMBAT");i++){
            Map<String,Object> a=RealTimeFightTest.act(g);if(a==null)break;
            if(Boolean.TRUE.equals(a.get("canCalm")))g.command("act","calm");
            else if(!Boolean.TRUE.equals(a.get("calming"))&&RealTimeFightTest.ms(a,"swingIn")==0)RealTimeFightTest.tryAct(g,"swing");
            long in=RealTimeFightTest.ms(a,"strikeIn");
            if(dodge&&Boolean.TRUE.equals(a.get("dangerous"))&&in<=150&&in>100&&RealTimeFightTest.ms(a,"dodgeIn")==0)RealTimeFightTest.tryAct(g,"dodge");
            bot.now+=50;RealTimeFightTest.tryAct(g,"tick");
        }
        return g.snapshot().log().stream().anyMatch(l->l.contains("walks away"));
    }
    @Test void aWornBeastCanBeCalmedForKinshipInsteadOfLoot(){
        int calmed=0;
        for(int seed=0;seed<10;seed++){
            GameSession g=hunter(PlayerClass.CLERIC,8,80+seed);follow(g,true);RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);
            int bag=g.snapshot().inventory().size();
            if(calm(g,bot,true)){calmed++;assertEquals("TOWN",g.snapshot().mode());assertEquals(bag,g.snapshot().inventory().size(),"nothing to skin");
                assertEquals(Ascension.INSIGHT_PER_WIN+WildHunt.CALM_KINSHIP+WildHunt.KINSHIP+WildHunt.FIRST_KINSHIP,kinship(g));}
        }
        assertTrue(calmed>=8,"calmed "+calmed);
    }
    @Test void youCannotCalmAFreshBeastOrWhatIsNotABeast(){
        GameSession g=hunter(PlayerClass.CLERIC,10,90);follow(g,false);RealTimeFightTest bot=new RealTimeFightTest();g.useClock(()->bot.now);
        assertThrows(IllegalArgumentException.class,()->g.command("act","calm"));
        assertTrue(WildHunt.beast("Bramble Wolf"));assertTrue(WildHunt.beast("Bull Moose"));
        for(String no:List.of("Rot Spider","Rot Hound","Iron Snare Poacher","Thorn Sprite","Fox Spirit"))assertFalse(WildHunt.beast(no),no);
    }
    @Test void aHitBreaksTheCalm(){
        Set<String> f=new HashSet<>(Set.of("rt:wildCalm"));assertFalse(WildHunt.missed(f));assertTrue(WildHunt.stop(f));assertFalse(WildHunt.calming(f));
        f.add("rt:wildCalm");assertFalse(WildHunt.missed(f),"the count starts again");assertTrue(WildHunt.missed(f));
    }
}
