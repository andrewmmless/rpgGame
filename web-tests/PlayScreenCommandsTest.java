import org.junit.jupiter.api.Test;
import java.nio.file.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Features players rely on must be reachable from the game screen, not only the old classic page. */
class PlayScreenCommandsTest {
    @Test void thePlayScreenCanSendThem()throws Exception{
        StringBuilder all=new StringBuilder();
        try(var files=Files.walk(Path.of("resources/static/play"))){for(Path f:files.filter(f->f.toString().endsWith(".js")&&!f.toString().contains("phaser")).toList())all.append(Files.readString(f));}
        for(String c:List.of("tower","circuit","upgrade_ability","story_catchup","road_choice","sell_material","watchfire","bag_upgrade","sell_many","pet","place","recruit","academy_learn"))assertTrue(all.indexOf("'"+c+"'")>=0,c+" has no button");
    }
    @Test void theViewSaysWhenTrainingCanBeCaughtUp(){
        assertTrue(new GameSession(PlayerClass.WARRIOR.create("K"),new Random(1)).view().containsKey("storyCatchupXp"));
    }
}
