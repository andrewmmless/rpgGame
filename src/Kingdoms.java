import java.util.*;

/**
 * Homeland and travel. Your homeland (origin:&lt;id&gt;) is chosen at character creation and sets your
 * power system; kingdom:current:&lt;id&gt; is where you are now. Clearing your home region opens the
 * road to every other kingdom. Characters made before homelands existed are from Cindergard.
 */
public final class Kingdoms {
    private Kingdoms(){}
    static final String PREFIX="kingdom:current:",ORIGIN="origin:";

    private static KingdomData.Kingdom fromFlag(Set<String> flags,String prefix){
        return flags.stream().filter(f->f.startsWith(prefix)).map(f->f.substring(prefix.length()))
            .filter(id->KingdomData.ALL.stream().anyMatch(k->k.id().equals(id))).findFirst()
            .map(KingdomData::kingdom).orElse(null);
    }
    /** A hidden kingdom does not exist for anyone who was not born in it: no roads, regions or map entry. */
    static boolean hiddenFrom(String id,Set<String> flags){return KingdomData.kingdom(id).hidden()&&!id.equals(origin(flags).id());}
    public static KingdomData.Kingdom origin(Set<String> flags){
        KingdomData.Kingdom k=fromFlag(flags,ORIGIN);return k==null?KingdomData.ALL.get(0):k;
    }
    public static KingdomData.Kingdom current(Set<String> flags){
        KingdomData.Kingdom k=fromFlag(flags,PREFIX);return k==null?origin(flags):k;
    }
    /** Your homeland's own words for followers, charms, townsfolk and the like. */
    public static KingdomData.Words words(Set<String> flags){return origin(flags).words();}
    public static boolean from(Set<String> flags,String id){return origin(flags).id().equals(id);}

    /** Sets the homeland of a new character and places them there. */
    public static void chooseHomeland(String id,Set<String> flags){
        KingdomData.Kingdom k=KingdomData.kingdom(id==null||id.isBlank()?KingdomData.ALL.get(0).id():id);
        flags.removeIf(f->f.startsWith(ORIGIN)||f.startsWith(PREFIX));
        flags.add(ORIGIN+k.id());flags.add(PREFIX+k.id());
    }

    /** Your homeland is always open; the others open when your home region is cleared. */
    public static boolean unlocked(KingdomData.Kingdom k,Set<String> flags,Set<String> cleared){
        return k.id().equals(origin(flags).id())||cleared.contains(origin(flags).home().name());
    }

    /** Travels to another open kingdom. Town only; the caller checks that. */
    public static String travel(String id,Set<String> flags,Set<String> cleared){
        KingdomData.Kingdom target=KingdomData.kingdom(id);
        CoopDungeon.require(!target.id().equals(current(flags).id()),"You are already in "+target.name()+".");
        CoopDungeon.require(!target.hidden()||target.id().equals(origin(flags).id()),"That road is not open yet.");
        CoopDungeon.require(unlocked(target,flags,cleared),lockedText(flags));
        flags.removeIf(f->f.startsWith(PREFIX));flags.add(PREFIX+target.id());
        return "You set out for "+target.name()+".";
    }

    static String lockedText(Set<String> flags){
        return "Clear "+origin(flags).home().getDisplayName()+", your home region, to travel.";
    }

    public static List<Map<String,Object>> view(Set<String> flags,Set<String> cleared){
        String here=current(flags).id();List<Map<String,Object>> out=new ArrayList<>();
        for(KingdomData.Kingdom k:KingdomData.ALL){
            if(hiddenFrom(k.id(),flags))continue;
            boolean open=unlocked(k,flags,cleared);
            Map<String,Object> m=new LinkedHashMap<>();
            m.put("id",k.id());m.put("name",k.name());m.put("current",k.id().equals(here));m.put("home",k.id().equals(origin(flags).id()));
            m.put("unlocked",open);m.put("locked",open?"":lockedText(flags));
            m.put("harbour",k.harbour()==null?"":k.harbour());
            m.put("regions",Area.of(k.id()).stream().map(Area::name).toList());
            out.add(m);
        }
        return out;
    }
}
