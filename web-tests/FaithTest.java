import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FaithTest {
    @Test void victoriesEarnFaithAndARiteSpendsItToRestoreYou(){
        Player p=new Warrior("Faith");
        GameSession g=new GameSession(p,new Random(1));
        Set<String> flags=new HashSet<>(g.snapshot().claimed());
        for(int i=0;i<3;i++)Ranks.onVictory(flags,false);
        Ranks.onVictory(flags,true);
        assertEquals(6,Ranks.faith(flags));
        assertThrows(RuntimeException.class,()->Ranks.rite(p,flags));
        Ranks.onVictory(flags,true);
        p.setHealth(1);
        String msg=Ranks.rite(p,flags);
        assertTrue(msg.contains("Mending"));
        assertEquals(p.getMaxHealth(),p.getHealth());
        assertEquals(1,Ranks.faith(flags));
        for(int i=0;i<200;i++)Ranks.onVictory(flags,true);
        assertEquals(Ranks.FAITH_MAX,Ranks.faith(flags));
    }
    @Test void realmHomelandsHaveNoRites(){
        Player p=new Warrior("Peaks");
        GameSession g=new GameSession(p,new Random(1));g.chooseHomeland("ninepeaks");
        Set<String> flags=new HashSet<>(g.snapshot().claimed());
        Ranks.onVictory(flags,true);
        assertEquals(0,Ranks.faith(flags));
        assertThrows(RuntimeException.class,()->Ranks.rite(p,flags));
    }

    @Test void anOriginIsChosenOnceAndGivesItsGift(){
        Player p=new Warrior("Origin");
        GameSession g=new GameSession(p,new Random(1));
        int def=p.getDefence();
        g.command("origin","hardy");
        assertTrue(p.getDefence()>def);
        assertThrows(RuntimeException.class,()->g.command("origin","keen"));
        assertThrows(RuntimeException.class,()->new GameSession(new Mage("X"),new Random(1)).command("origin","nonsense"));
    }

    @Test void ordersAreOneOathAndSidegrades(){
        Player p=new Warrior("Order");p.setLevel(10);
        Set<String> flags=new HashSet<>(new GameSession(p,new Random(1)).snapshot().claimed());
        Ranks.chooseOrder(p,flags,"shield");
        assertEquals(6,Ranks.riteCost(flags));
        assertThrows(RuntimeException.class,()->Ranks.chooseOrder(p,flags,"dawn"));
        Player low=new Warrior("Low");
        assertThrows(RuntimeException.class,()->Ranks.chooseOrder(low,new HashSet<>(),"dawn"));
        Set<String> d=new HashSet<>();Ranks.chooseOrder(p,d,"dawn");Ranks.onVictory(d,false);assertEquals(2,Ranks.faith(d));
    }
    @Test void masteryGivesPerksFromUseAndCostsNothingToIgnore(){
        Set<String> f=new HashSet<>();
        assertEquals(1.0,Moves.cooldownScale(f,"fireball"));
        for(int i=0;i<18;i++)Moves.practise(f,"fireball");
        assertEquals(3,Moves.stars(f,"fireball"));assertEquals(.85,Moves.cooldownScale(f,"fireball"));
        for(int i=0;i<60;i++)Moves.practise(f,"fireball");
        assertEquals(10,Moves.stars(f,"fireball"));assertEquals(.7,Moves.cooldownScale(f,"fireball"));
    }
}
