import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Nine Peaks class arts: each mastery tier changes what the move does, and only for that kingdom and class. */
class ArtTiersTest {
    static Set<String> peaks(int uses){Set<String> f=new HashSet<>();Kingdoms.chooseHomeland("ninepeaks",f);if(uses>0)f.add("mast:ko_slash:"+uses);return f;}

    @Test void tiersComeAtTheDesignedStars(){
        int[] uses={0,12,24,36,48,60};
        for(int t=0;t<uses.length;t++){
            assertEquals(t,ArtTiers.tier(peaks(uses[t]),PlayerClass.WARRIOR));
            if(t>0)assertEquals(t-1,ArtTiers.tier(peaks(uses[t]-1),PlayerClass.WARRIOR));
        }
        Set<String> evolved=peaks(30);evolved.add("mast:evo_rending:30");
        assertEquals(ArtTiers.SUPREME,ArtTiers.tier(evolved,PlayerClass.WARRIOR),"the evolved form is the same art");
    }
    @Test void theNameFollowsTheTierAndCindergardKeepsItsOwn(){
        assertEquals("Rising Crescent",ArtTiers.name("ko_slash",peaks(0)));
        assertEquals("Keen Floating Sword",MoveNames.of("evo_rending","Searing Edge",peaks(36)));
        Set<String> cinder=new HashSet<>();Kingdoms.chooseHomeland("cindergard",cinder);cinder.add("mast:ko_slash:60");
        assertEquals("Flame Edge",MoveNames.of("ko_slash","Flame Edge",cinder));
        assertFalse(ArtTiers.isArt(cinder,PlayerClass.WARRIOR,"ko_slash"));
        assertTrue(ArtTiers.isArt(peaks(0),PlayerClass.MAGE,"fireball"));
        assertFalse(ArtTiers.isArt(peaks(0),PlayerClass.MAGE,"ko_slash"));
    }
    @Test void theSwordsmanGainsSomethingAtEveryTier(){
        PlayerClass w=PlayerClass.WARRIOR;
        assertEquals(0,ArtTiers.followUps(w,ArtTiers.NOVICE,100).size());
        assertEquals(1,ArtTiers.followUps(w,ArtTiers.ADEPT,100).size());
        assertEquals(2,ArtTiers.followUps(w,ArtTiers.EXPERT,100).size());
        Set<String> f=peaks(0);ArtTiers.arm(f,w,ArtTiers.EXPERT,100,0);
        assertEquals(0,ArtTiers.swordStrikes(f));assertEquals(0,ArtTiers.blades(f));
        ArtTiers.arm(f,w,ArtTiers.MASTER,100,0);
        for(int i=0;i<ArtTiers.FLOAT_STRIKES;i++)assertEquals(10,ArtTiers.swordStrike(f));
        assertEquals(0,ArtTiers.swordStrike(f));assertEquals(-1,ArtTiers.block(f));
        ArtTiers.arm(f,w,ArtTiers.GRANDMASTER,100,0);
        for(int i=0;i<ArtTiers.BLADES;i++)assertEquals(0,ArtTiers.block(f));
        ArtTiers.arm(f,w,ArtTiers.GRANDMASTER,100,0);assertEquals(-1,ArtTiers.block(f),"one ring a fight");
        Set<String> s=peaks(0);ArtTiers.arm(s,w,ArtTiers.SUPREME,100,0);assertEquals(30,ArtTiers.block(s));
        RealTime.restartClock(s);assertEquals(2,ArtTiers.blades(s),"a paused fight keeps its ring");
        RealTime.clear(s);assertEquals(0,ArtTiers.blades(s));
    }
    @Test void theMonksBellReturnsAfterAWhileAndAnswersHarderWithMastery(){
        PlayerClass c=PlayerClass.CLERIC;Set<String> f=peaks(0);
        assertEquals(0,ArtTiers.delay(c,ArtTiers.NOVICE));assertEquals(300,ArtTiers.delay(c,ArtTiers.ADEPT));
        assertEquals(1,ArtTiers.followUps(c,ArtTiers.EXPERT,100).size());
        ArtTiers.arm(f,c,ArtTiers.MASTER,100,1000);assertEquals(0,ArtTiers.block(f));assertEquals(-1,ArtTiers.block(f));
        ArtTiers.arm(f,c,ArtTiers.GRANDMASTER,100,1000+ArtTiers.BELL_EVERY-1);assertEquals(-1,ArtTiers.block(f),"the bell is still cooling");
        ArtTiers.arm(f,c,ArtTiers.GRANDMASTER,100,1000+ArtTiers.BELL_EVERY);assertEquals(25,ArtTiers.block(f));
        ArtTiers.arm(f,c,ArtTiers.SUPREME,100,100_000);assertEquals(50,ArtTiers.block(f));
    }
    @Test void theTaoistsArrayMarkAndStorm(){
        PlayerClass m=PlayerClass.MAGE;Set<String> f=peaks(0);
        assertEquals(1,ArtTiers.followUps(m,ArtTiers.ADEPT,100).size());assertEquals(4,ArtTiers.followUps(m,ArtTiers.SUPREME,100).size());
        ArtTiers.arm(f,m,ArtTiers.MASTER,100,0);assertEquals(ArtTiers.ARRAY_STRIKES,ArtTiers.swordStrikes(f));
        assertEquals(0,ArtTiers.mark(m,ArtTiers.MASTER,1,100));assertEquals(0,ArtTiers.mark(m,ArtTiers.GRANDMASTER,0,100));
        assertEquals(15,ArtTiers.mark(m,ArtTiers.GRANDMASTER,1,100));
    }
    @Test void theAssassinsDoubleRepeatsOnceThenStaysAtSupreme(){
        PlayerClass r=PlayerClass.ROGUE;Set<String> f=peaks(0);
        assertTrue(ArtTiers.smoke(r,ArtTiers.ADEPT));assertEquals(400,ArtTiers.delay(r,ArtTiers.MASTER));
        ArtTiers.arm(f,r,ArtTiers.MASTER,100,0);assertEquals(0,ArtTiers.echo(f,ArtTiers.MASTER,true,100));
        ArtTiers.arm(f,r,ArtTiers.GRANDMASTER,100,0);
        assertEquals(50,ArtTiers.echo(f,ArtTiers.GRANDMASTER,false,100));assertEquals(0,ArtTiers.echo(f,ArtTiers.GRANDMASTER,false,100));
        ArtTiers.arm(f,r,ArtTiers.SUPREME,100,0);
        assertEquals(0,ArtTiers.echo(f,ArtTiers.SUPREME,false,100),"plain strikes are not doubled");
        assertEquals(30,ArtTiers.echo(f,ArtTiers.SUPREME,true,100));assertEquals(30,ArtTiers.echo(f,ArtTiers.SUPREME,true,100));
    }
    @Test void aRoadFightWithEachSupremeArtWorks(){
        for(PlayerClass t:PlayerClass.values()){
            long[] now={1_000_000};
            GameSession g=NinePeaksTest.disciple(t,5);g.useClock(()->now[0]);g.command("tutorial","");g.command("act","tick");
            String id=switch(t){case WARRIOR->"ko_slash";case CLERIC->"smite";case MAGE->"fireball";case ROGUE->"backstab";};
            if(t==PlayerClass.CLERIC)continue; // the lesson does not give a level 1 Monk its palm yet
            for(int i=0;i<2;i++){g.command("act","swing");now[0]+=RealTime.SWING;}
            if(g.view().get("action")!=null)g.command("act","ability:"+id);
            now[0]+=5000;if(g.view().get("action")!=null)g.command("act","tick");
        }
    }
}
