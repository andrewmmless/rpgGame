import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Cooking: one meal at a time, eaten in town, lasting the next outing. Gathered ingredients or a few coins. Both kingdoms. */
class CookingTest {
    static Set<String> flags(GameSession g){return g.snapshot().claimed();}
    @SuppressWarnings("unchecked") static Map<String,Object> cooking(GameSession g){return (Map<String,Object>)g.view().get("cooking");}

    @Test void cookingWithCoinsThenEatingStartsTheMealOnTheNextOuting(){
        Player p=new Warrior("C");p.addCoins(100);GameSession g=new GameSession(p,new Random(3));
        int coins=p.getCoins();
        g.command("cook","CALM");
        assertEquals(coins,p.getCoins(),"the first dish is on the house");
        g.command("cook","CALM");
        assertEquals(coins-Cooking.CALM.coins,p.getCoins(),"after that, no ingredients: the cook sells them");
        g.command("eat","CALM");
        assertEquals(1,Cooking.dishes(flags(g),Cooking.CALM));
        g.command("eat","CALM");
        assertEquals(0,Cooking.dishes(flags(g),Cooking.CALM));
        assertEquals("Wildleaf tea",cooking(g).get("meal"));assertEquals("",cooking(g).get("fed"),"not active until you set out");
        Set<String> f=new HashSet<>();f.add("meal:CALM");
        assertEquals(0,Cooking.dodgeBonus(f));
        Cooking.setOut(f);
        assertEquals(Cooking.CALM_MS,Cooking.dodgeBonus(f),"the meal works for this outing");
        Cooking.setOut(f);
        assertEquals(0,Cooking.dodgeBonus(f),"and wears off when you set out again");
    }
    @Test void ownIngredientsAreUsedFirstAndCostNothing(){
        Player p=new Mage("C");Set<String> f=new HashSet<>();f.add("cook:first");
        f.add("gather:FISHING:item0:5");f.add("gather:FORAGING:item0:5");
        int coins=p.getCoins();Cooking.cook("HEARTY",p,f);
        assertEquals(coins,p.getCoins());assertEquals(3,Gathering.FISHING.owned(f,0));assertEquals(3,Gathering.FORAGING.owned(f,0));
        assertEquals(1,Cooking.dishes(f,Cooking.HEARTY));
    }
    @Test void lockedStatesRefuseClearly(){
        Player p=new Rogue("C");GameSession g=new GameSession(p,new Random(3));
        while(p.getCoins()>0)p.spendCoins(1);
        g.command("cook","CALM");g.command("eat","CALM");
        assertThrows(RuntimeException.class,()->g.command("cook","KEEN"),"no coins, no ingredients");
        assertThrows(RuntimeException.class,()->g.command("eat","KEEN"),"nothing cooked");
        assertThrows(RuntimeException.class,()->g.command("cook","NOPE"));
        p.addCoins(1000);for(int i=0;i<Cooking.MAX_DISHES;i++)g.command("cook","KEEN");
        assertThrows(RuntimeException.class,()->g.command("cook","KEEN"),"the pack holds nine");
    }
    @Test void effectsAreSmallAndOnlyWhileFed(){
        Set<String> f=new HashSet<>();
        assertEquals(1,Cooking.strikeScale(f));f.add("fed:KEEN");assertEquals(Cooking.KEEN_SCALE,Cooking.strikeScale(f));
        Player p=new Warrior("H");f.add("fed:HEARTY");p.setHealth(p.getMaxHealth()/2);int before=p.getHealth();
        assertTrue(Cooking.afterVictory(p,f).isPresent());assertTrue(p.getHealth()>before&&p.getHealth()<p.getMaxHealth());
        p.setHealth(p.getMaxHealth());assertTrue(Cooking.afterVictory(p,f).isEmpty(),"nothing to heal");
    }
    @Test void ninePeaksHeroesCookTheirOwnDishes(){
        GameSession g=NinePeaksTest.disciple(PlayerClass.CLERIC,4);g.snapshot();
        @SuppressWarnings("unchecked") List<Map<String,Object>> rs=(List<Map<String,Object>>)cooking(g).get("recipes");
        assertEquals("Ginseng broth",rs.get(0).get("name"));
    }
    @Test void settingOutOnARouteStartsTheMeal(){
        Player p=new Warrior("R");p.addCoins(100);GameSession g=new GameSession(p,new Random(5));
        g.command("cook","KEEN");g.command("eat","KEEN");
        g.command("adventure","WHISPERING_WOODS:0");
        assertTrue(flags(g).contains("fed:KEEN"));assertFalse(flags(g).contains("meal:KEEN"));
    }
}
