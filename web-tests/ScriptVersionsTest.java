import org.junit.jupiter.api.Test;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.regex.*;
import static org.junit.jupiter.api.Assertions.*;
/** Game scripts are cached for a year under ?v=<content hash>: a stale stamp would serve old code. Run scripts/version_scripts.py after editing a client script. */
class ScriptVersionsTest {
    @Test void everyScriptInTheGamePageCarriesItsCurrentHash() throws Exception{
        Path root=Path.of("resources/static");String html=Files.readString(root.resolve("play/index.html"));
        Matcher m=Pattern.compile("<script src=\"(/play/[^\"?]+\\.js)(\\?v=([0-9a-f]+))?\"").matcher(html);int n=0;
        while(m.find()){n++;
            String want=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-1").digest(Files.readAllBytes(root.resolve(m.group(1).substring(1))))).substring(0,10);
            assertEquals(want,m.group(3),m.group(1)+": stale version stamp, run python3 scripts/version_scripts.py");}
        assertTrue(n>20,"the game page loads its scripts");
    }
}
