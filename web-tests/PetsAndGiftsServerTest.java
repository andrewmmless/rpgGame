import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Pets and townsfolk gifts as the server runs them, including what survives a save. */
class PetsAndGiftsServerTest {
    @Test void aPetIsBoughtInTownAndStaysAfterSaving(){
        Player p=PlayerClass.WARRIOR.create("K");p.addCoins(1000);GameSession g=new GameSession(p,new Random(1));
        int coins=g.snapshot().player().coins();
        g.command("pet","dog");g.command("pet","none");g.command("pet","dog");
        assertEquals(coins-Pets.PRICE,g.snapshot().player().coins(),"paid once");
        GameSession again=GameSession.restore(g.snapshot(),new Random(1));
        assertEquals("dog",((Map<?,?>)again.view().get("pet")).get("active"));
        again.command("adventure","WHISPERING_WOODS:0");
        assertThrows(IllegalArgumentException.class,()->again.command("pet","cat"),"only in town");
    }
    @Test void giftsOpenTheTaleAndPayTheKeepsakeOnce(){
        GameSave s=new GameSession(PlayerClass.MAGE.create("M"),new Random(1)).snapshot();
        Set<String> flags=new HashSet<>(s.claimed());flags.add("dish:"+Bonds.INN.favourite.name()+":9");
        GameSession g=GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,Set.of(),flags,List.of(),Map.of(),List.of(),null),new Random(1));
        int coins=g.snapshot().player().coins();
        for(int i=0;i<5;i++)g.command("gift","INN:"+Bonds.INN.favourite.name());
        assertEquals(coins+Bonds.KEEPSAKE_COINS,g.snapshot().player().coins());
        assertThrows(IllegalArgumentException.class,()->g.command("gift","INN:"+Bonds.INN.favourite.name()),"five hearts is the most");
        assertEquals(4,Cooking.dishes(new HashSet<>(g.snapshot().claimed()),Bonds.INN.favourite),"a refused gift keeps the dish");
        assertEquals(5,Bonds.told(new HashSet<>(g.snapshot().claimed()),Bonds.INN).size());
    }
}
