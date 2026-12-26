import java.util.*;
import java.util.function.Function;

/**
 * The Academy's Party Board: a host pins their waiting party so heroes of any homeland can join it. Kept in memory only:
 * a pin lasts half an hour, or until the party starts, fills or is left, and a server restart clears the board.
 */
final class PartyBoard {
    static final long LASTS=30*60*1000L;
    private record Pin(String code,long at){}
    private final Map<String,Pin> pins=new LinkedHashMap<>();
    private static boolean waiting(CoopDungeon p,String host){return p!=null&&p.state.equals("LOBBY")&&host.equals(p.leader)&&p.members.size()==1;}
    synchronized void pin(String host,String code,CoopDungeon party,long now){
        CoopDungeon.require(waiting(party,host),"Host a party that is still waiting for a partner first.");
        pins.put(host,new Pin(code,now));
    }
    /** Every party still waiting, newest first, leaving out the viewer's own. Stale pins are dropped on the way. */
    synchronized List<Map<String,Object>> list(String viewer,long now,Function<String,CoopDungeon> lookup){
        List<Map<String,Object>> out=new ArrayList<>();
        for(var it=pins.entrySet().iterator();it.hasNext();){
            var e=it.next();CoopDungeon p=now-e.getValue().at()>LASTS?null:lookup.apply(e.getValue().code());
            if(!waiting(p,e.getKey())){it.remove();continue;}
            if(e.getKey().equals(viewer))continue;
            CoopDungeon.Member m=p.members.get(0);Player host=m.player();
            out.add(0,Map.of("code",e.getValue().code(),"name",host.getName(),"level",m.original.player().level(),"type",host.getPlayerClass(),
                "home",Kingdoms.origin(m.original.claimed()).id(),"mission",p.missionName()));
        }
        return out.size()>20?out.subList(0,20):out;
    }
}
