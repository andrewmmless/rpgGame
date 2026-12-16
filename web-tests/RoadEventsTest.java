import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
class RoadEventsTest {
    @Test void everyChoiceResolvesWithoutKillingAndInvalidOnesAreRejected(){
        for(String id:List.of("merchant","knight","pup","shrine","fork","trap"))
            for(String choice:List.of("help","haggle","ignore","aid","loot","leave","follow","pray","offer","safe","risky","disarm","spring")){
                if(!RoadEvents.valid(id,choice))continue;
                Player p=new Warrior("Test");p.setHealth(3);
                String text=RoadEvents.resolve(id,choice,p,new Random(7));
                assertFalse(text.isBlank());assertTrue(p.getHealth()>=1);
            }
        assertFalse(RoadEvents.valid("merchant","aid"));assertFalse(RoadEvents.valid("nope","help"));
    }
    @Test void dailyCapStopsFarming(){
        GameSession game=new GameSession(new Mage("Test"),new Random(1));
        for(int i=0;i<RoadEvents.DAILY_CAP;i++)game.command("event","pup:follow");
        assertThrows(IllegalArgumentException.class,()->game.command("event","pup:follow"));
        assertThrows(IllegalArgumentException.class,()->game.command("event","pup:bogus"));
    }
}
