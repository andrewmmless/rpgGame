import org.springframework.web.bind.annotation.*;
import java.util.*;

/** Look inside the home of someone nearby. Only who is online, and only a home whose owner has opened the door to visitors. */
@RestController
public class VisitController {
    private final PresenceController presence;private final GameRepository games;
    public VisitController(PresenceController presence,GameRepository games){this.presence=presence;this.games=games;}
    @GetMapping("/api/visit/{id}")
    public Map<String,Object> visit(@PathVariable String id){
        return games.visitHome(presence.online(id));
    }
}
