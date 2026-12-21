import java.util.*;
/** Hidden caves of the Nine Peaks: one guardian each, found once the route above has been cleared. The prize is a manual. */
public final class Caves {
 private Caves(){}
 public record Cave(int id,String name,int route,int level,String guardian,String opening,String victory,String manual){}
 public static final List<Cave> ALL=List.of(
  new Cave(0,"Cave of Drifting Cloud",12,10,"Cave Salamander","Behind the waterfall the rock is warm. Something old uncoils in the dark, its scales the colour of lamp-smoke.","The salamander slides back into the warm stone. On a ledge sits a scroll of breathing exercises, damp but legible.","cloud_breath"),
  new Cave(1,"The Grotto behind Dragon Gate Falls",17,28,"Old Jade Carp","The falls part like a curtain. In the pool beyond, a carp as long as a boat turns one pale eye on you.","The carp sinks with a slow flick of its tail. Where it lay, a palm-print is worn into the stone, and you try it.","water_palm"),
  new Cave(2,"The Sealed Meditation Cave",19,43,"Stone Arhat","A seal of paper and wax crumbles at your touch. Inside, a stone monk sits with its eyes open.","The arhat folds its hands and is still. Cut into its stone lap are the breathing rules of the Iron Bell.","golden_bell"),
  new Cave(3,"The Moon Mirror Grotto",23,58,"Mirror Self","The cave floor is a pool of still silver. Your own reflection climbs out of it, carrying a better sword than yours.","Your reflection bows and shatters into light. One shard stays sharp in your hand: the last manual, the Pillar Sword.","pillar_sword"));
 public static Cave get(int id){CoopDungeon.require(id>=0&&id<ALL.size(),"No such cave.");return ALL.get(id);}
 public static String key(int id){return "cave:won:"+id;}
 public static boolean open(Cave c,Set<String> flags,Set<String> cleared){return Kingdoms.from(flags,"ninepeaks")&&SubArea.get(c.route()).complete(flags,cleared);}
 public static Enemy enemy(Cave c){return new Enemy(c.guardian(),c.level(),90+c.level()*10,9+c.level()*2,5+c.level(),0,0,0,0).asBoss();}
 public static List<Map<String,Object>> view(Set<String> flags,Set<String> cleared){
  if(!Kingdoms.from(flags,"ninepeaks"))return List.of();
  return ALL.stream().map(c->{boolean won=flags.contains(key(c.id()));Cultivation.Manual m=Cultivation.manual(c.manual());
   Map<String,Object> o=new LinkedHashMap<>();o.put("id",c.id());o.put("name",c.name());o.put("level",c.level());o.put("guardian",c.guardian());o.put("unlocked",open(c,flags,cleared));o.put("complete",won);
   o.put("opening",won?c.victory():c.opening());o.put("prize",m==null?"":m.name()+": "+m.text());o.put("route",SubArea.get(c.route()).name());return o;}).toList();
 }
}
