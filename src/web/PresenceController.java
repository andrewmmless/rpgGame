import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** One shared world: everyone online sees each other walking. Positions are cosmetic, in memory, and expire quickly. */
@RestController
@RequestMapping("/api/presence")
public class PresenceController {
    public record Ping(String scene,double x,double y,String cls,Boolean flip,String name) {}
    record Seen(String name,String scene,double x,double y,String cls,boolean flip,long at) {}
    record Mates(Set<String> names,long until) {}
    static final long TTL=8000,MATE_CACHE=20000;
    static final int MAX_SHOWN=40;
    static final Set<String> SCENES=Set.of("map","town"),CLASSES=Set.of("WARRIOR","MAGE","CLERIC","ROGUE");
    private final SocialStore store;
    private final Map<String,Seen> seen=new ConcurrentHashMap<>();
    private final Map<String,Mates> mates=new ConcurrentHashMap<>();
    public PresenceController(SocialStore store){this.store=store;}

    private Set<String> guildmates(String user,long now){
        Mates m=mates.get(user);
        if(m!=null&&m.until()>now)return m.names();
        Set<String> names=new HashSet<>();
        try{String id=store.guildId(user);if(id!=null)for(String n:store.members(id))if(!n.equals(user))names.add(n);}catch(RuntimeException e){}
        mates.put(user,new Mates(names,now+MATE_CACHE));
        return names;
    }
    static String id(String user){return Integer.toHexString(user.hashCode());}
    static String clean(String name,String fallback){
        if(name==null)return fallback;String n=name.strip();
        if(n.isEmpty()||n.length()>24||!n.matches("[\\p{L}\\p{N} _'.-]+"))return fallback;
        return n;
    }

    @PostMapping
    public Map<String,Object> ping(Principal principal,@RequestBody Ping p){
        String user=principal.getName();long now=System.currentTimeMillis();
        String scene=p.scene();
        if(scene!=null&&SCENES.contains(scene)&&Double.isFinite(p.x())&&Double.isFinite(p.y()))
            seen.put(user,new Seen(clean(p.name(),user),scene,Math.max(0,Math.min(4000,p.x())),Math.max(0,Math.min(4000,p.y())),
                CLASSES.contains(p.cls())?p.cls():"WARRIOR",Boolean.TRUE.equals(p.flip()),now));
        else seen.remove(user);
        seen.values().removeIf(s->now-s.at()>30000);
        Seen me=seen.get(user);
        Set<String> friends=guildmates(user,now);
        List<Map.Entry<String,Seen>> near=new ArrayList<>();
        int online=0;
        for(Map.Entry<String,Seen> e:seen.entrySet()){
            if(now-e.getValue().at()>TTL)continue;
            online++;
            if(e.getKey().equals(user)||me==null||!e.getValue().scene().equals(me.scene()))continue;
            near.add(e);
        }
        if(me!=null)near.sort(Comparator.comparingDouble(e->Math.hypot(e.getValue().x()-me.x(),e.getValue().y()-me.y())));
        List<Map<String,Object>> others=new ArrayList<>();
        for(Map.Entry<String,Seen> e:near){
            if(others.size()>=MAX_SHOWN)break;
            Seen s=e.getValue();
            others.add(Map.of("id",id(e.getKey()),"name",s.name(),"scene",s.scene(),"x",s.x(),"y",s.y(),"cls",s.cls(),"flip",s.flip(),"friend",friends.contains(e.getKey())));
        }
        return Map.of("others",others,"online",online);
    }
}
