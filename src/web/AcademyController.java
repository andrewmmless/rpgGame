import org.springframework.web.bind.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.json.JsonMapper;
import java.security.Principal;
import java.util.*;

/** The Party Board's web face. It only reads saves and parties; joining still goes through /api/coop/join. */
@RestController
@RequestMapping("/api/academy/board")
@org.springframework.boot.sql.init.dependency.DependsOnDatabaseInitialization
public class AcademyController {
    private final JdbcTemplate jdbc;private final JsonMapper json=JsonMapper.builder().build();private final PartyBoard board=new PartyBoard();
    public AcademyController(JdbcTemplate jdbc){this.jdbc=jdbc;}
    private void academyOpen(String user){
        String text=jdbc.query("SELECT payload FROM hearthglen.rpg_saves WHERE username=?",(rs,n)->rs.getString(1),user).stream().findFirst().orElseThrow(()->new IllegalArgumentException("Create a normal character first."));
        GameSave save=json.readValue(text,GameSave.class);
        CoopDungeon.require(Academy.open(save.claimed(),save.cleared()),"The Academy opens once your home region is cleared.");
    }
    private CoopDungeon party(String code){return jdbc.query("SELECT payload FROM hearthglen.rpg_coop WHERE id=?",(rs,n)->json.readValue(rs.getString(1),CoopDungeon.class),code).stream().findFirst().orElse(null);}
    @GetMapping public Map<String,Object> list(Principal principal){
        academyOpen(principal.getName());
        return Map.of("parties",board.list(principal.getName(),System.currentTimeMillis(),this::party));
    }
    @PostMapping public Map<String,Object> pin(Principal principal){
        String user=principal.getName();academyOpen(user);
        String code=jdbc.query("SELECT party_id FROM hearthglen.rpg_coop_members WHERE username=?",(rs,n)->rs.getString(1),user).stream().findFirst().orElse(null);
        board.pin(user,code,code==null?null:party(code),System.currentTimeMillis());
        return Map.of("pinned",true);
    }
}
