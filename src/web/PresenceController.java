import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** Shared overworld: guild mates see each other walking. Positions are cosmetic, in memory, and expire quickly. */
@RestController
@RequestMapping("/api/presence")
public class PresenceController {
    public record Ping(String scene,double x,double y,String cls,Boolean flip) {}
    record Seen(String scene,double x,double y,String cls,boolean flip,long at) {}
    record Mates(String guild,List<String> names,long until) {}
    static final long TTL=8000,MATE_CACHE=20000;
    static final Set<String> SCENES=Set.of("map","town"),CLASSES=Set.of("WARRIOR","MAGE","CLERIC","ROGUE");
    private final SocialStore store;
    private final Map<String,Seen> seen=new ConcurrentHashMap<>();
    private final Map<String,Mates> mates=new ConcurrentHashMap<>();
    public PresenceController(SocialStore store){this.store=store;}

    private List<String> friends(String user,long now){
        Mates m=mates.get(user);
        if(m!=null&&m.until>now)return m.names;
        List<String> names=new ArrayList<>();
        String id=store.guildId(user);
        if(id!=null)for(String n:store.members(id))if(!n.equals(user))names.add(n);
        mates.put(user,new Mates(id,names,now+MATE_CACHE));
        return names;
    }

    @PostMapping
    public Map<String,Object> ping(Principal principal,@RequestBody Ping p){
        String user=principal.getName();long now=System.currentTimeMillis();
        if(p.scene()!=null&&SCENES.contains(p.scene())&&Double.isFinite(p.x())&&Double.isFinite(p.y()))
            seen.put(user,new Seen(p.scene(),Math.max(0,Math.min(4000,p.x())),Math.max(0,Math.min(4000,p.y())),
                CLASSES.contains(p.cls())?p.cls():"WARRIOR",Boolean.TRUE.equals(p.flip()),now));
        else seen.remove(user);
        seen.values().removeIf(s->now-s.at()>30000);
        List<Map<String,Object>> others=new ArrayList<>();
        List<String> friends=friends(user,now);
        for(String f:friends){Seen s=seen.get(f);
            if(s!=null&&now-s.at()<=TTL)others.add(Map.of("name",f,"scene",s.scene(),"x",s.x(),"y",s.y(),"cls",s.cls(),"flip",s.flip()));}
        return Map.of("others",others,"friends",friends.size());
    }
}
