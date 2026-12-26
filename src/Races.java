import java.util.*;

/**
 * Road races: ride (or run) from a post outside one town past the others, against the clock. No entry fee and nothing to lose.
 * The server times the ride. Each medal pays once, so a race is for the time, not a farm. Flags: "race:run:id:start" while one
 * is on, "race:best:id:ms" for the best time.
 */
final class Races {
    private Races(){}
    /** stops: map towns, start first. length: the shortest way round in map pixels, measured on the real map (2026-12-26). */
    record Race(String id,String name,List<String> stops,int length,String text){
        long perfect(){return length*1000L/GALLOP;}
        /** Bronze, silver, gold in ms. A runner on foot can take silver only by a near perfect line; gold wants a horse. */
        long mark(int medal){return perfect()*new int[]{250,170,130}[medal-1]/100;}
    }
    /** The horse's pace in `world.js`. */
    static final int GALLOP=690;
    static final String[] MEDALS={"","bronze","silver","gold"};
    private static final int[] PURSE={0,20,40,80};
    static final List<Race> ALL=List.of(
        new Race("crown","The Crown Round",List.of("CAPITAL","V_hearthglen","V_saltreach","CAPITAL"),19800,"Carters settled a quarrel this way once. The quarrel is forgotten."),
        new Race("ember","The Hill Post",List.of("V_ashwatch","V_lanternfall","V_stonefang"),13200,"The old post riders' stretch. They swore by dry boots and a light bag."),
        new Race("march","The March Mile",List.of("V_ashwatch","V_cloudgate"),16400,"Out of one kingdom and into the other. Both sides claim to have won it first."),
        new Race("river","The River Round",List.of("V_cloudgate","V_gullharbour","V_reedwater"),15100,"Fish runners ride it before dawn. The fish do not care who wins."),
        new Race("peaks","The Bell and Sky",List.of("V_reedwater","V_bellrest","V_skyrest"),14900,"Uphill, then further uphill. Novices are told it builds character."),
        new Race("long","The Long Road",List.of("CAPITAL","V_cloudgate","V_skyrest"),46200,"From the crown's gate to the highest roofs in the Peaks, without stopping for tea."));

    static Race race(String id){return ALL.stream().filter(r->r.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("There is no such race."));}
    static long best(Set<String> flags,String id){String p="race:best:"+id+":";return flags.stream().filter(f->f.startsWith(p)).mapToLong(f->Long.parseLong(f.substring(p.length()))).findFirst().orElse(0);}
    static int medal(Race r,long ms){int m=0;if(ms>0)for(int i=1;i<4;i++)if(ms<=r.mark(i))m=i;return m;}
    static void start(String id,Set<String> flags,long now){Race r=race(id);flags.removeIf(f->f.startsWith("race:run:"));flags.add("race:run:"+r.id()+":"+now);}
    static String finish(String id,Player p,Set<String> flags,long now){
        Race r=race(id);String pre="race:run:"+r.id()+":";
        long began=flags.stream().filter(f->f.startsWith(pre)).mapToLong(f->Long.parseLong(f.substring(pre.length()))).findFirst().orElseThrow(()->new IllegalArgumentException("You are not in that race."));
        flags.removeIf(f->f.startsWith("race:run:"));
        long ms=now-began,old=best(flags,id);CoopDungeon.require(ms>=r.perfect()*7/10,"Nobody rides that fast. The race does not count.");
        int had=medal(r,old),got=medal(r,ms),coins=0;for(int m=had+1;m<=got;m++)coins+=PURSE[m]*(r.length()>30000?2:1);
        boolean record=old==0||ms<old;if(record){flags.removeIf(f->f.startsWith("race:best:"+id+":"));flags.add("race:best:"+id+":"+ms);}
        HeroStats.add(flags,"races",1);if(coins>0)p.addCoins(coins);
        return r.name()+": "+clock(ms)+(got>0?", "+MEDALS[got]:"")+"."+(coins>0?" You win "+coins+" coins.":record&&old>0?" Your best yet.":!record?" Your best is "+clock(old)+".":"");
    }
    static String clock(long ms){return String.format(Locale.ROOT,"%d:%04.1f",ms/60000,ms%60000/100/10.0);}
    static List<Map<String,Object>> view(Set<String> flags){
        return ALL.stream().map(r->{Map<String,Object> m=new LinkedHashMap<>();long b=best(flags,r.id());m.put("id",r.id());m.put("name",r.name());m.put("text",r.text());m.put("stops",r.stops());
            m.put("marks",List.of(r.mark(1),r.mark(2),r.mark(3)));m.put("best",b);m.put("medal",medal(r,b));return m;}).toList();
    }
}
