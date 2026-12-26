import java.util.*;

/** Fun, for-show counters kept in the save's flags as "stat:name:value". Nothing in the game depends on them. */
final class HeroStats {
    private HeroStats(){}
    private static final String PREFIX="stat:";
    /** The browser reports about every 30 seconds while someone is playing; a longer gap means they were away. */
    static final long BEAT_LIMIT=90_000;

    static long get(Set<String> flags,String name){
        String p=PREFIX+name+":";
        return flags.stream().filter(f->f.startsWith(p)).mapToLong(f->Long.parseLong(f.substring(p.length()))).findFirst().orElse(0);
    }
    static void set(Set<String> flags,String name,long value){String p=PREFIX+name+":";flags.removeIf(f->f.startsWith(p));flags.add(p+value);}
    static void add(Set<String> flags,String name,long amount){if(amount>0)set(flags,name,get(flags,name)+amount);}
    static void max(Set<String> flags,String name,long value){if(value>get(flags,name))set(flags,name,value);}
    /** The day counting began (days since 1970, UTC): the first day for a new hero. */
    static void started(Set<String> flags,long now){if(get(flags,"since")==0)set(flags,"since",now/86_400_000L);}
    /** One heartbeat from the browser. Time is measured on the server clock, so it cannot be inflated. */
    static void beat(Set<String> flags,long now){
        started(flags,now);
        long last=get(flags,"seen"),gap=now-last;
        if(last>0&&gap>0&&gap<=BEAT_LIMIT)add(flags,"millis",gap);
        set(flags,"seen",now);
    }
    static Map<String,Object> view(Set<String> flags){
        Map<String,Object> v=new LinkedHashMap<>();
        for(String n:List.of("since","millis","won","lost","fled","streak","beststreak","bosses","elites","calmed","damage","biggest","taken",
                "dodges","perfect","counters","staggers","charged","techniques","potions","earned","spent","loot","legendary",
                "expeditions","coop","gathered","cooked","crafted","treasure","works","races","heaven"))v.put(n,get(flags,n));
        String favourite="";long most=0;
        for(String f:flags)if(f.startsWith(PREFIX+"tech.")){int cut=f.lastIndexOf(':');long n=Long.parseLong(f.substring(cut+1));String id=f.substring(PREFIX.length()+5,cut);
            if(n>most||n==most&&id.compareTo(favourite)<0){most=n;favourite=id;}}
        v.put("favourite",favourite);v.put("favouriteUses",most);
        return v;
    }
}
