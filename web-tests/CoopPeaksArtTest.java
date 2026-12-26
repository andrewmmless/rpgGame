import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** A Nine Peaks hero keeps their art's tier in a two-player dungeon. */
class CoopPeaksArtTest {
    private static CoopDungeon party(PlayerClass c,String id,boolean master){
        CoopDungeon p=new CoopDungeon();
        for(int i=0;i<2;i++){GameSession g=NinePeaksTest.disciple(c,i);GameSave s=g.snapshot();
            Set<String> flags=new HashSet<>(s.claimed());if(master)flags.add("mast:"+id+":60");
            Player pl=c.create("P"+i);pl.setLevel(40);pl.setHealth(pl.getMaxHealth());pl.setResource(pl.getMaxResource());
            Set<String> all=new HashSet<>(new GameSession(pl,new Random(i)).snapshot().claimed());all.addAll(flags);
            GameSave b=new GameSession(pl,new Random(i)).snapshot();
            p.add("p"+i,new GameSave(b.schemaVersion(),b.player(),b.mode(),b.area(),0,0,0,0,0,b.cleared(),all,b.inventory(),b.equipped(),b.log(),null));}
        p.start("p0",0);p.act("p0","tick",1000,new Random(1));
        p.members.get(0).timers.put("flow",5L);p.act("p0","ability:"+id,1000,new Random(2));return p;
    }
    private static int swing(boolean master){CoopDungeon p=party(PlayerClass.WARRIOR,"ko_slash",master);return p.enemyMaxHealth-p.enemyHealth;}
    @Test void masteryAddsItsFollowUpHits(){assertTrue(swing(true)>swing(false));}
    /** At the top tier the ring of blades takes the next blows and the floating sword strikes back, and both run out. */
    @Test void theSwordRingGuardsAndTheSwordStrikes(){
        CoopDungeon p=party(PlayerClass.WARRIOR,"ko_slash",true);CoopDungeon.Member m=p.members.get(0);assertEquals("sword 3, blades 3",p.artCount(m));Random r=new Random(5);
        for(int i=0;i<8&&p.state.equals("BATTLE")&&p.enemyHealth>0;i++){int hp=m.health,foe=p.enemyHealth;int blades=ArtTiers.blades(m.art),swords=ArtTiers.swordStrikes(m.art);boolean aimed=p.targets().contains(0);
            p.act("p0","tick",p.strikeAt+CoopDungeon.GRACE,r);
            if(aimed&&blades>0){assertTrue(m.health>=hp,"a blade took it");assertEquals(blades-1,ArtTiers.blades(m.art));}
            if(swords>0)assertTrue(p.enemyHealth<foe,"the sword struck");}
        assertEquals(0,ArtTiers.swordStrikes(m.art));
    }
    @Test void aNoviceLeavesNoHelpersBehind(){CoopDungeon p=party(PlayerClass.WARRIOR,"ko_slash",false);assertEquals("",p.artCount(p.members.get(0)));}
}
