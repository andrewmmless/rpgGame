import java.util.*;

/**
 * Rebuilding the villages with what you gather: three works each, in any order between villages. Each gives some XP and
 * a word from the village; every fully rebuilt village (up to two) adds one material to each gathering trip.
 * No quest, timer or upkeep. Progress is the flag work:village:stages.
 */
final class VillageWorks {
    private VillageWorks(){}
    static final int STAGES=3,MAX_BONUS=2;
    private record Village(String id,String name,String[] works){}
    private static final List<Village> CINDER=List.of(
        new Village("hearthglen","Emberwick",new String[]{"Mend the well","Raise the storehouse","Rebuild the watch roof"}),
        new Village("stonefang","Stonefang Camp",new String[]{"Shore up the shaft house","Build the miners' hall","Hang the warning bell"}),
        new Village("lanternfall","Lanternfall",new String[]{"Relight the street lamps","Repair the bridge","Restore the chapel"}),
        new Village("ashwatch","Ashwatch",new String[]{"Clear the cistern","Rebuild the palisade","Raise the signal tower"}),
        new Village("saltreach","Saltreach",new String[]{"Patch the jetty","Roof the drying sheds","Build the harbour light"}));
    private static final List<Village> PEAKS=List.of(
        new Village("reedwater","Reedwater",new String[]{"Dredge the channel","Rebuild the ferry stairs","Raise the river pavilion"}),
        new Village("bellrest","Bellrest",new String[]{"Sweep the stair shrines","Rehang the lesser bells","Restore the bell tower"}),
        new Village("skyrest","Skyrest",new String[]{"Mend the rope bridge","Terrace the herb garden","Raise the cloud pavilion"}),
        new Village("gullharbour","Gull Harbour",new String[]{"Patch the piers","Rebuild the net lofts","Light the harbour lantern"}));
    /** {timber, stone, fish} of that stage's tier, then coins. */
    private static final int[][] COST={{6,4,0,30},{6,6,4,100},{8,8,4,250}};
    private static final int[] XP={40,120,300};
    private static final Gathering[] KINDS={Gathering.FORAGING,Gathering.MINING,Gathering.FISHING};
    private static List<Village> villages(Set<String> flags){return Kingdoms.from(flags,"ninepeaks")?PEAKS:CINDER;}
    static int stage(Set<String> flags,String id){String p="work:"+id+":";return flags.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).findFirst().orElse(0);}
    static int bonus(Set<String> flags){return (int)Math.min(MAX_BONUS,flags.stream().filter(f->f.startsWith("work:")&&f.endsWith(":"+STAGES)).count());}

    /** Fund the next work. Returns what to say; the hero is paid XP by the caller through {@code xp}. */
    static String build(String id,Player p,Set<String> flags){
        Village v=villages(flags).stream().filter(x->x.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Unknown village."));
        int s=stage(flags,id);CoopDungeon.require(s<STAGES,v.name()+" is rebuilt.");
        int[] c=COST[s];
        for(int k=0;k<3;k++)CoopDungeon.require(KINDS[k].owned(flags,s)>=c[k],"Not enough "+KINDS[k].materials[s]+".");
        CoopDungeon.require(p.getCoins()>=c[3],"Not enough coins.");
        for(int k=0;k<3;k++)if(c[k]>0)KINDS[k].consume(flags,s,c[k]);
        p.spendCoins(c[3]);flags.removeIf(f->f.startsWith("work:"+id+":"));flags.add("work:"+id+":"+(s+1));
        HeroStats.add(flags,"works",1);
        return v.works()[s]+": done. "+(s+1==STAGES?v.name()+" stands whole again. Its people will see you never gather alone.":"The people of "+v.name()+" will not forget it.");
    }
    static int xp(Set<String> flags,String id){return XP[stage(flags,id)-1];}
    static List<Map<String,Object>> view(Player p,Set<String> flags){
        List<Map<String,Object>> out=new ArrayList<>();
        for(Village v:villages(flags)){
            int s=stage(flags,v.id());Map<String,Object> m=new LinkedHashMap<>();m.put("id",v.id());m.put("name",v.name());m.put("stage",s);
            if(s<STAGES){int[] c=COST[s];List<String> need=new ArrayList<>();boolean ready=p.getCoins()>=c[3];
                for(int k=0;k<3;k++)if(c[k]>0){int have=KINDS[k].owned(flags,s);ready&=have>=c[k];need.add(KINDS[k].materials[s]+" "+have+"/"+c[k]);}
                need.add(c[3]+" coins");m.put("next",v.works()[s]);m.put("need",String.join(", ",need));m.put("ready",ready);}
            out.add(m);
        }
        return out;
    }
}
