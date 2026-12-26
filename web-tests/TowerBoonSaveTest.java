import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The Tower boon chosen before a climb shapes the foe through the server and survives a save mid-fight. */
class TowerBoonSaveTest {
    private static GameSession climb(String boon){
        Player p=PlayerClass.WARRIOR.create("K");p.setLevel(60);p.setHealth(p.getMaxHealth());
        GameSave s=new GameSession(p,new Random(2)).snapshot();
        Set<String> done=new HashSet<>();for(int i=0;i<12;i+=3)done.add(SubArea.get(i).area().name());
        GameSession g=GameSession.restore(new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,done,new HashSet<>(s.claimed()),List.of(),Map.of(),List.of(),null),new Random(2));
        g.command("tower",boon);g.command("continue","");return g;
    }
    @Test void theBoonShapesTheFoeAndSurvivesASave(){
        GameSave plain=climb("").snapshot(),keen=climb("keen").snapshot(),stout=climb("stout").snapshot();
        assertNotNull(plain.battle(),"the climb starts a fight");
        assertTrue(keen.battle().maxHealth()<plain.battle().maxHealth());assertEquals(plain.battle().attack(),keen.battle().attack());
        assertTrue(stout.battle().attack()<plain.battle().attack());assertEquals(plain.battle().maxHealth(),stout.battle().maxHealth());
        for(GameSave s:List.of(keen,stout)){
            GameSave again=GameSession.restore(s,new Random(9)).snapshot();
            assertEquals(s.battle().maxHealth(),again.battle().maxHealth());assertEquals(s.battle().attack(),again.battle().attack(),"a reload must not undo or double the boon");
        }
    }
}
