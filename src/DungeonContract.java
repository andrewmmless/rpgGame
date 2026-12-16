import java.util.*;
/** Optional dungeon contracts; unlocks follow story, not account level. */
public record DungeonContract(String id,String name,String boss,Area area,int minLevel,int maxLevel,int requiredRoute,String description,String guard,String hazard,String task,String taskHelp){
 public static final List<DungeonContract> ALL=List.of(
  new DungeonContract("ROOTBOUND","The Rootbound Gate","Rootbound Warden",Area.WHISPERING_WOODS,1,4,-1,"A living ward bars the woodland court. Alternate protection and attacks through its sweeping roots.","Thornback Sentinel","Grasping Briars","Sever the roots","Cut the roots that feed the Warden. Each cut weakens its sweeps; three cuts stun it and strike a heavy blow."),
  new DungeonContract("FORGE","The Sealed Forge","Ironbound Chieftain",Area.STONEFANG_CAVES,16,25,2,"A stolen royal forge arms the mountain blockade. Break the chieftain's guard with damage and defend against heavy sweeps.","Forgebound Sentry","Molten Vents","Douse the furnace","Open the cooling sluices. Each turn at the sluice weakens the chieftain's blows; three stun it and crack its armour."),
  new DungeonContract("ARCHIVE","The Lantern Crypt","Lantern Lich",Area.FORGOTTEN_RUINS,31,40,5,"A keeper of stolen memories feeds on the buried ward. Use a damaging ability to interrupt its recovery; protect your partner from its spells.","Crypt Sentinel","Whispering Wards","Snuff the lanterns","Snuff the memory lanterns. Each one weakens the lich's spells; three stun it and shatter its focus.")
 );
 public static DungeonContract get(String id){return ALL.stream().filter(c->c.id.equals(id==null?"ROOTBOUND":id)).findFirst().orElseThrow(()->new IllegalArgumentException("Choose a dungeon contract."));}
 public boolean unlocked(GameSave save){return requiredRoute<0||SubArea.get(requiredRoute).complete(save.claimed(),save.cleared());}
 public static List<Map<String,Object>> view(GameSave save){return ALL.stream().map(c->Map.<String,Object>of("id",c.id,"name",c.name,"description",c.description,"minLevel",c.minLevel,"maxLevel",c.maxLevel,"rooms",List.of("Opening fight: "+c.guard,"Crossroads: vault or rest shrine","Hazard: "+c.hazard,"Boss: "+c.boss+" ("+c.task+")"),"unlocked",c.unlocked(save),"requirement",c.requiredRoute<0?"Open to all adventurers":"Complete "+SubArea.get(c.requiredRoute).name())).toList();}
}
