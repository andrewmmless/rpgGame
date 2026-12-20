import java.util.*;

/** Which kingdom the hero is in, which ones are open, and sailing between them. State is one kingdom:current:&lt;id&gt; flag. */
public final class Kingdoms {
    private Kingdoms(){}
    static final String PREFIX="kingdom:current:";

    public static KingdomData.Kingdom current(Set<String> flags){
        return flags.stream().filter(f->f.startsWith(PREFIX)).map(f->f.substring(PREFIX.length()))
            .filter(id->KingdomData.ALL.stream().anyMatch(k->k.id().equals(id))).findFirst()
            .map(KingdomData::kingdom).orElse(KingdomData.ALL.get(0));
    }

    /** Sails to another open kingdom. Town only; the caller checks that. */
    public static String travel(String id,Set<String> flags,Set<String> cleared){
        KingdomData.Kingdom target=KingdomData.kingdom(id);
        CoopDungeon.require(!target.id().equals(current(flags).id()),"You are already in "+target.name()+".");
        CoopDungeon.require(target.unlocked(cleared),lockedText(target));
        flags.removeIf(f->f.startsWith(PREFIX));flags.add(PREFIX+target.id());
        return "You sail for "+target.name()+".";
    }

    static String lockedText(KingdomData.Kingdom k){
        return k.unlocked(Set.of())?"":"Clear "+Area.valueOf(k.unlockedBy()).getDisplayName()+" to sail for "+k.name()+".";
    }

    public static List<Map<String,Object>> view(Set<String> flags,Set<String> cleared){
        String here=current(flags).id();List<Map<String,Object>> out=new ArrayList<>();
        for(KingdomData.Kingdom k:KingdomData.ALL){
            Map<String,Object> m=new LinkedHashMap<>();
            m.put("id",k.id());m.put("name",k.name());m.put("current",k.id().equals(here));
            m.put("unlocked",k.unlocked(cleared));m.put("locked",k.unlocked(cleared)?"":lockedText(k));
            m.put("harbour",k.harbour()==null?"":k.harbour());
            m.put("regions",Area.of(k.id()).stream().map(Area::name).toList());
            out.add(m);
        }
        return out;
    }
}
