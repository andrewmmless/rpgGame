import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** A Nine Peaks hero keeps their art's tier in a two-player dungeon. */
class CoopPeaksArtTest {
    private static int swing(boolean master){
        CoopDungeon p=new CoopDungeon();
        for(int i=0;i<2;i++){GameSession g=NinePeaksTest.disciple(PlayerClass.WARRIOR,i);GameSave s=g.snapshot();
            Set<String> flags=new HashSet<>(s.claimed());if(master)flags.add("mast:ko_slash:60");
            Player pl=PlayerClass.WARRIOR.create("P"+i);pl.setLevel(40);pl.setHealth(pl.getMaxHealth());pl.setResource(pl.getMaxResource());
            Set<String> all=new HashSet<>(new GameSession(pl,new Random(i)).snapshot().claimed());all.addAll(flags);
            GameSave b=new GameSession(pl,new Random(i)).snapshot();
            p.add("p"+i,new GameSave(b.schemaVersion(),b.player(),b.mode(),b.area(),0,0,0,0,0,b.cleared(),all,b.inventory(),b.equipped(),b.log(),null));}
        p.start("p0",0);p.act("p0","tick",1000,new Random(1));
        p.members.get(0).timers.put("flow",5L);p.act("p0","ability:ko_slash",1000,new Random(2));
        return p.enemyMaxHealth-p.enemyHealth;
    }
    @Test void masteryAddsItsFollowUpHits(){assertTrue(swing(true)>swing(false));}
}
