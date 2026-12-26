import org.junit.jupiter.api.Test;
import java.nio.file.*;
import static org.junit.jupiter.api.Assertions.*;
/** A tap on an HTML button over the canvas must not also press what Phaser has drawn under it. */
class TapThroughTest {
    @Test void phaserIgnoresTapsOutsideItsCanvas() throws Exception{
        String boot=Files.readString(Path.of("resources/static/play/boot.js"));
        assertTrue(boot.contains("input:{windowEvents:false}"),"Phaser must not listen on the window");
        String core=Files.readString(Path.of("resources/static/play/core.js"));
        assertTrue(boot.contains("canvasWidth(g,n)")&&core.contains("setGameSize(")&&!boot.contains("g.scale.resize(")&&!core.contains("g.scale.resize("),"a reshaped screen must not stretch the picture");
    }
}
