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
        assertFalse(ArtTiers.isArt(peaks(0),PlayerClass.MAGE,"fireball"),"not built for the other classes yet");
    }
    @Test void eachTierAddsSomething(){
        assertEquals(0,ArtTiers.followUps(ArtTiers.NOVICE,100).size());
        assertEquals(1,ArtTiers.followUps(ArtTiers.ADEPT,100).size());
        assertEquals(2,ArtTiers.followUps(ArtTiers.EXPERT,100).size());
        Set<String> f=peaks(0);ArtTiers.arm(f,ArtTiers.EXPERT,100);
        assertEquals(0,ArtTiers.swordStrikes(f));assertEquals(0,ArtTiers.blades(f));
        ArtTiers.arm(f,ArtTiers.MASTER,100);
        for(int i=0;i<ArtTiers.FLOAT_STRIKES;i++)assertEquals(10,ArtTiers.swordStrike(f));
        assertEquals(0,ArtTiers.swordStrike(f));assertEquals(-1,ArtTiers.block(f));
        ArtTiers.arm(f,ArtTiers.GRANDMASTER,100);
        for(int i=0;i<ArtTiers.BLADES;i++)assertEquals(0,ArtTiers.block(f));
        ArtTiers.arm(f,ArtTiers.GRANDMASTER,100);assertEquals(-1,ArtTiers.block(f),"one ring a fight");
        Set<String> s=peaks(0);ArtTiers.arm(s,ArtTiers.SUPREME,100);assertEquals(30,ArtTiers.block(s));
        RealTime.restartClock(s);assertEquals(2,ArtTiers.blades(s),"a paused fight keeps its ring");
        RealTime.clear(s);assertEquals(0,ArtTiers.blades(s));
    }
}
