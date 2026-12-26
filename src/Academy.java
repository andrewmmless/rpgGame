import java.util.*;

/**
 * The Academy (docs/NEW_AREAS.md section 4), the neutral city between the kingdoms. It opens once a hero's home region is
 * cleared. In the Teachers' Court a visiting master teaches one taught technique from another homeland, for coins: one
 * per hero, so it widens a build without stacking power.
 */
final class Academy {
    private Academy(){}
    static boolean open(Set<String> flags,Set<String> cleared){return cleared.contains(Kingdoms.origin(flags).regions().get(0).area().name());}
    /** The teachings of every other homeland for this class. */
    static List<Ability> offered(PlayerClass type,Set<String> flags){return others(flags).stream().flatMap(k->MasteryArts.taughtFor(type,k.id()).stream()).toList();}
    private static List<KingdomData.Kingdom> others(Set<String> flags){
        String home=Kingdoms.origin(flags).id();return KingdomData.open().stream().filter(k->!k.id().equals(home)).toList();
    }
    static String chosen(PlayerClass type,Set<String> flags){
        return offered(type,flags).stream().map(Ability::id).filter(id->MasteryArts.known(flags,id)).findFirst().orElse("");
    }
    static String learn(String id,Player p,Set<String> flags,Set<String> cleared){
        CoopDungeon.require(open(flags,cleared),"The Academy opens once your home region is cleared.");
        CoopDungeon.require(chosen(p.getPlayerClass(),flags).isEmpty(),"A visiting master takes you for one technique only.");
        String teacher=MasteryArts.homeOf(id);
        CoopDungeon.require(others(flags).stream().anyMatch(k->k.id().equals(teacher)),"That teacher does not teach you that.");
        return MasteryArts.learn(p,flags,id,teacher);
    }
    static Map<String,Object> view(Player p,Set<String> flags,Set<String> cleared){
        Map<String,Object> m=new LinkedHashMap<>();m.put("open",open(flags,cleared));
        m.put("master",String.join(" · ",others(flags).stream().map(k->k.words().master()).toList()));
        m.put("price",MasteryArts.price(p.getLevel()));m.put("level",MasteryArts.TEACH_LEVEL);m.put("chosen",chosen(p.getPlayerClass(),flags));
        m.put("techniques",offered(p.getPlayerClass(),flags).stream().map(a->Map.of("id",a.id(),"name",a.name(),"cost",a.cost())).toList());
        return m;
    }
}
