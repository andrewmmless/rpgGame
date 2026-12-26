import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class MasteryArtsTest {
    static Player hero(PlayerClass c,int level,Set<String> flags){Player p=c.create("Mas");p.setLevel(level);p.configureBuild(flags,Set.of());return p;}
    @Test void aTechniqueEvolvesAfterFiveStarsAndTakesItsParentsPlaceInTheDefaultLoadout(){
        for(PlayerClass c:PlayerClass.values()){
            Set<String> f=new HashSet<>();Player p=hero(c,10,f);int before=p.getAvailableAbilities().size();
            for(Ability a:MasteryArts.evolutions(c)){
                String parent=MasteryArts.parentOf(a.id());
                assertTrue(p.getAvailableAbilities().stream().anyMatch(x->x.id().equals(parent)),parent+" starts in the loadout");
                f.add("mast:"+parent+":29");p.configureBuild(f,Set.of());
                assertFalse(p.getAvailableAbilities().stream().anyMatch(x->x.id().equals(a.id())),"29 uses is not enough");
                f.removeIf(x->x.startsWith("mast:"+parent+":"));f.add("mast:"+parent+":30");p.configureBuild(f,Set.of());
                var ids=p.getAvailableAbilities().stream().map(Ability::id).toList();
                assertTrue(ids.contains(a.id()),a.name()+" unlocks at 30 uses");assertFalse(ids.contains(parent),"parent steps aside");
                assertEquals(before,ids.size(),"the hotbar never grows");
                f.removeIf(x->x.startsWith("mast:"));
            }
            for(Ability a:MasteryArts.evolutions(c)){assertTrue(Moves.flowCost(a)<=2,a.id());assertNotNull(Moves.of(a.id()).kind());}
        }
    }
    @Test void anEvolutionAnnouncesItselfOnTheUseThatEarnsIt(){
        Set<String> f=new HashSet<>();f.add("mast:fireball:30");assertNotNull(MasteryArts.onUse("fireball",f));
        f.clear();f.add("mast:fireball:29");assertNull(MasteryArts.onUse("fireball",f));
    }
    @Test void taughtTechniquesAreOptionalPaidSidegradesKeptOutOfTheDefaultLoadout(){
        for(PlayerClass c:PlayerClass.values()){
            assertEquals(6,MasteryArts.allTaught(c).size());assertEquals(2,MasteryArts.taughtFor(c,"ninepeaks").size());assertEquals(2,MasteryArts.taughtFor(c,"cindergard").size());
            Player p=c.create("T");p.setLevel(12);p.setCoins(5000);Set<String> f=new HashSet<>();
            Ability a=MasteryArts.taughtFor(c,"ninepeaks").get(0);
            assertThrows(IllegalArgumentException.class,()->MasteryArts.learn(p,f,a.id(),"cindergard"),"the other kingdom's teacher won't teach it");
            int coins=p.getCoins();MasteryArts.learn(p,f,a.id(),"ninepeaks");assertEquals(coins-MasteryArts.price(12),p.getCoins());
            assertThrows(IllegalArgumentException.class,()->MasteryArts.learn(p,f,a.id(),"ninepeaks"),"only once");
            p.configureBuild(f,Set.of());
            assertFalse(p.getAvailableAbilities().stream().anyMatch(x->x.id().equals(a.id())),"not forced into the default loadout");
            f.add("build:slot:"+a.id());p.configureBuild(f,Set.of());
            assertTrue(p.getAvailableAbilities().stream().anyMatch(x->x.id().equals(a.id())),"a custom loadout can use it");
            assertTrue(Moves.flowCost(a)<=2);
        }
    }
    @Test void teachersNeedLevelAndCoins(){
        Player p=PlayerClass.MAGE.create("Poor");p.setLevel(5);Set<String> f=new HashSet<>();String id=MasteryArts.taughtFor(PlayerClass.MAGE,"cindergard").get(0).id();
        assertThrows(IllegalArgumentException.class,()->MasteryArts.learn(p,f,id,"cindergard"));
        p.setLevel(12);p.setCoins(0);assertThrows(IllegalArgumentException.class,()->MasteryArts.learn(p,f,id,"cindergard"));
    }
    @Test void bossesSometimesLeaveAPageUntilEverythingIsKnown(){
        Player p=PlayerClass.ROGUE.create("Pg");p.setLevel(20);Set<String> f=new HashSet<>();int found=0;Random r=new Random(3);
        for(int i=0;i<200;i++)if(MasteryArts.findPage(p,f,"ninepeaks","Boss "+i,r)!=null)found++;
        assertEquals(2,found,"two pages exist for a rogue of the Peaks");
        assertTrue(MasteryArts.known(f,"taught_needle")&&MasteryArts.known(f,"taught_shadow"));
        assertNull(MasteryArts.findPage(PlayerClass.ROGUE.create("Lo"),new HashSet<>(),"ninepeaks","Boss",new Random(1)),"no pages below the teaching level");
    }
    @Test void rematchesNeverDropPagesSoTheTeacherStillMatters(){
        Player p=PlayerClass.ROGUE.create("Re");p.setLevel(20);Set<String> f=new HashSet<>();Random r=new Random(5);int found=0;
        for(int i=0;i<200;i++)if(MasteryArts.findPage(p,f,"ninepeaks","Mist Wolf",r)!=null)found++;
        assertTrue(found<=1,"one boss can leave at most one page, on its first defeat");
        assertTrue(MasteryArts.taughtFor(PlayerClass.ROGUE,"ninepeaks").stream().anyMatch(a->!MasteryArts.known(f,a.id())),"the teacher still has something to teach");
    }
}
