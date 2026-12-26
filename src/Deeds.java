import java.util.*;

/**
 * The Deeds book: a record of what the hero has done, read from counters the save already keeps. Each deed has three
 * marks (bronze, silver, gold). It hands out nothing and nothing depends on it, so there is nothing to grind for.
 */
final class Deeds {
    private Deeds(){}
    private record Deed(String id,String group,String name,String stat,String unit,int[] marks){}
    private static final List<Deed> ALL=List.of(
        new Deed("won","Battle","Road-hardened","won","fights won",new int[]{10,100,500}),
        new Deed("bosses","Battle","Giant's bane","bosses","bosses beaten",new int[]{1,10,40}),
        new Deed("elites","Battle","Captain-breaker","elites","elites beaten",new int[]{5,30,100}),
        new Deed("streak","Battle","Unbowed","beststreak","wins in a row",new int[]{5,20,50}),
        new Deed("perfect","Skill","Water-step","perfect","perfect dodges",new int[]{5,50,250}),
        new Deed("counters","Skill","Answering blade","counters","counters",new int[]{5,50,250}),
        new Deed("staggers","Skill","Off their feet","staggers","foes staggered",new int[]{10,75,300}),
        new Deed("gathered","Trade","Provisioner","gathered","gathering trips",new int[]{5,40,150}),
        new Deed("cooked","Trade","Hearth-keeper","cooked","meals cooked",new int[]{3,20,80}),
        new Deed("crafted","Trade","Maker's mark","crafted","things crafted",new int[]{1,10,40}),
        new Deed("expeditions","Road","Far walker","expeditions","expeditions",new int[]{10,75,300}),
        new Deed("treasure","Road","Treasure-seeker","treasure","treasures dug up",new int[]{1,5,20}),
        new Deed("works","Trade","Rebuilder","works","village works finished",new int[]{1,6,12}),
        new Deed("circuits","Road","Twice-walked","circuits","roads walked a second time",new int[]{1,8,24}),
        new Deed("races","Road","Wind-rider","races","road races finished",new int[]{1,10,40}),
        new Deed("coop","Road","Shoulder to shoulder","coop","dungeons with a partner",new int[]{1,8,25}),
        new Deed("earned","Road","Full purse","earned","coins earned",new int[]{500,5000,25000}),
        new Deed("legendary","Road","Relic-finder","legendary","legendary finds",new int[]{1,4,12}));

    static List<Map<String,Object>> view(Set<String> flags){
        List<Map<String,Object>> out=new ArrayList<>();
        for(Deed d:ALL){
            long have=HeroStats.get(flags,d.stat());int mark=0;while(mark<d.marks().length&&have>=d.marks()[mark])mark++;
            Map<String,Object> m=new LinkedHashMap<>();m.put("id",d.id());m.put("group",d.group());m.put("name",d.name());m.put("unit",d.unit());
            m.put("have",have);m.put("mark",mark);m.put("next",mark<d.marks().length?d.marks()[mark]:0);out.add(m);
        }
        return out;
    }
}
