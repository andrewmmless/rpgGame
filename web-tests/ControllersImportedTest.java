import org.junit.jupiter.api.Test;
import java.nio.file.*;
import static org.junit.jupiter.api.Assertions.*;
/** The app lists its controllers by hand, so one left off the list would answer "Not Found" on the live site. */
class ControllersImportedTest {
    @Test void everyRestControllerIsImported()throws Exception{
        String app=Files.readString(Path.of("src/web/RpgApplication.java"));
        try(var files=Files.list(Path.of("src/web"))){for(Path f:files.filter(f->f.toString().endsWith(".java")).toList()){
            if(Files.readString(f).contains("@RestController\n")){String name=f.getFileName().toString().replace(".java",".class");assertTrue(app.contains(name),name+" is not imported");}}}
    }
}
