import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** One shared world: everyone online sees each other walking. Positions are cosmetic, in memory, and expire quickly. */
@RestController
@RequestMapping("/api/presence")
public class PresenceController {
    /** The world map in pixels: WORLD_COLS and WORLD_ROWS of core.js at 48 a tile, and the Wilds' band north of row 0. */
    static final double MAP_X=1292*48,MAP_Y=399*48,MAP_NORTH=124*48;
    static double clamp(double v,double low,double high){return Math.max(low,Math.min(high,v));}
    public record Ping(String scene,double x,double y,String cls,Boolean flip,String name,String home) {}
    record Seen(String name,String scene,double x,double y,String cls,boolean flip,String home,long at) {}
    record Mates(Set<String> names,long until) {}
    public record InviteBody(String to,String code,String label) {}
    public record Decline(String code) {}
    record Invite(String from,String fromName,String code,String label,long at) {}
    static final long INVITE_TTL=120000;
    static final int MAX_INVITES=5;
    private final Map<String,List<Invite>> invites=new ConcurrentHashMap<>();
    static final long TTL=8000,MATE_CACHE=20000;
    static final int MAX_SHOWN=40;
    static final Set<String> SCENES=Set.of("map","town","hearthglen","stonefang","lanternfall","ashwatch","saltreach"),CLASSES=Set.of("WARRIOR","MAGE","CLERIC","ROGUE"),HOMES=KingdomData.ALL.stream().map(KingdomData.Kingdom::id).collect(java.util.stream.Collectors.toUnmodifiableSet());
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
            seen.put(user,new Seen(clean(p.name(),user),scene,clamp(p.x(),0,"map".equals(scene)?MAP_X:6720),clamp(p.y(),"map".equals(scene)?-MAP_NORTH:0,"map".equals(scene)?MAP_Y:4800),
                CLASSES.contains(p.cls())?p.cls():"WARRIOR",Boolean.TRUE.equals(p.flip()),p.home()!=null&&HOMES.contains(p.home())?p.home():"cindergard",now));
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
            others.add(Map.of("id",id(e.getKey()),"name",s.name(),"scene",s.scene(),"x",s.x(),"y",s.y(),"cls",s.cls(),"home",s.home(),"flip",s.flip(),"friend",friends.contains(e.getKey())));
        }
        List<Map<String,Object>> mine=new ArrayList<>();
        List<Invite> pending=invites.get(user);
        if(pending!=null)synchronized(pending){pending.removeIf(i->now-i.at()>INVITE_TTL);for(Invite i:pending)mine.add(Map.of("from",i.fromName(),"code",i.code(),"label",i.label()));}
        return Map.of("others",others,"online",online,"invites",mine);
    }
    /** The account behind an id from the "others" list, while they are still about. */
    String online(String id){long now=System.currentTimeMillis();return seen.entrySet().stream().filter(e->id(e.getKey()).equals(id)&&now-e.getValue().at()<=TTL*2).map(Map.Entry::getKey).findFirst().orElseThrow(()->new IllegalArgumentException("That adventurer is no longer nearby."));}
    @PostMapping("/invite")
    public Map<String,Object> invite(Principal principal,@RequestBody InviteBody body){
        String user=principal.getName();long now=System.currentTimeMillis();
        if(body.to()==null||body.code()==null||!body.code().matches("[a-z0-9]{4,16}"))throw new IllegalArgumentException("That invite is not valid.");
        String label=clean(body.label(),"a dungeon contract");
        String target=online(body.to());
        if(target.equals(user))throw new IllegalArgumentException("You cannot invite yourself.");
        Seen me=seen.get(user);
        List<Invite> list=invites.computeIfAbsent(target,k->Collections.synchronizedList(new ArrayList<>()));
        synchronized(list){list.removeIf(i->now-i.at()>INVITE_TTL||i.from().equals(user));
            if(list.size()>=MAX_INVITES)throw new IllegalArgumentException("That adventurer has too many invitations right now.");
            list.add(new Invite(user,me==null?user:me.name(),body.code().toLowerCase(Locale.ROOT),label,now));}
        return Map.of("sent",true);
    }
    @PostMapping("/decline")
    public Map<String,Object> decline(Principal principal,@RequestBody Decline body){
        List<Invite> list=invites.get(principal.getName());
        if(list!=null&&body.code()!=null)synchronized(list){list.removeIf(i->i.code().equalsIgnoreCase(body.code()));}
        return Map.of("ok",true);
    }
}
