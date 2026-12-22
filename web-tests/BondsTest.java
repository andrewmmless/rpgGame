import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Townsfolk bonds: gifts of cooked dishes, favourites count double, three hearts a kindness, five a keepsake. */
class BondsTest {
    static Set<String> withDishes(Cooking c,int n){Set<String> f=new HashSet<>();f.add("dish:"+c.name()+":"+n);return f;}

    @Test void favouritesCountDoubleAndHeartsCapAtFive(){
        Player p=new Warrior("B");Set<String> f=withDishes(Cooking.CALM,9);
        Bonds.gift("SHOP:CALM",p,f);assertEquals(1,Bonds.points(f,Bonds.SHOP),"any dish is one point");
        Bonds.gift("FRIEND:CALM",p,f);assertEquals(2,Bonds.points(f,Bonds.FRIEND),"their favourite is two");
        assertEquals(1,Bonds.hearts(f,Bonds.FRIEND));
        for(int i=0;i<4;i++)Bonds.gift("FRIEND:CALM",p,f);
        assertEquals(5,Bonds.hearts(f,Bonds.FRIEND));
        assertThrows(IllegalArgumentException.class,()->Bonds.gift("FRIEND:CALM",p,f),"five hearts is the most");
    }
    @Test void kindnessAtThreeHeartsAndAKeepsakeOnceAtFive(){
        Player p=new Mage("B");Set<String> f=withDishes(Cooking.CALM,9);
        assertEquals(8,Bonds.potionPrice(f));
        for(int i=0;i<3;i++)Bonds.gift("FRIEND:CALM",p,f);
        assertEquals(6,Bonds.potionPrice(f),"three hearts: Nell sells at cost");
        int coins=p.getCoins();Bonds.gift("FRIEND:CALM",p,f);String last=Bonds.gift("FRIEND:CALM",p,f);
        assertEquals(coins+Bonds.KEEPSAKE_COINS,p.getCoins());assertTrue(last.contains("pressed flower"),last);
        f.add("dish:HEARTY:9");
        for(int i=0;i<5;i++)Bonds.gift("INN:HEARTY",p,f);
        assertEquals(9,Bonds.ingredientPrice(f,18),"Mara halves market ingredients");
        assertEquals(20,Bonds.gearPrice(f,20),"the shop is untouched until Iven is fond of you");
    }
    @Test void lockedStatesRefuse(){
        Player p=new Rogue("B");Set<String> f=new HashSet<>();
        assertThrows(IllegalArgumentException.class,()->Bonds.gift("INN:HEARTY",p,f),"no dish to give");
        assertThrows(IllegalArgumentException.class,()->Bonds.gift("NOBODY:HEARTY",p,f));
        assertThrows(IllegalArgumentException.class,()->Bonds.gift("INN",p,f));
    }
    @Test void fullRunThroughTheSessionInBothKingdoms(){
        Player p=new Warrior("S");p.addCoins(500);GameSession g=new GameSession(p,new Random(2));
        for(int i=0;i<3;i++)g.command("cook","KEEN");
        for(int i=0;i<3;i++)g.command("gift","SHOP:KEEN");
        assertTrue(Bonds.kind(g.snapshot().claimed(),Bonds.SHOP));
        int price=((Number)g.view().get("shopPrice")).intValue();int coins=p.getCoins();g.command("buy_gear","WEAPON");
        assertEquals(coins-price,p.getCoins());
        int base=((Number)new GameSession(new Warrior("T"),new Random(2)).view().get("shopPrice")).intValue();
        assertEquals(Math.round(base*.9),price,"Iven’s 10% off");
        GameSession np=NinePeaksTest.disciple(PlayerClass.MAGE,3);
        @SuppressWarnings("unchecked") List<Map<String,Object>> b=(List<Map<String,Object>>)np.view().get("bonds");
        assertEquals("Granny Sook",b.get(0).get("name"));assertEquals("Ginseng broth",b.get(0).get("favouriteName"));
    }
}
