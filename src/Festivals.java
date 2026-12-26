import java.util.*;

/**
 * Four festivals take turns, one every weekend (Friday to Sunday, UTC), in every kingdom. Each asks for three small things people
 * do anyway; doing them brings a keepsake for the home and some coins. Nothing is lost by missing one: it comes round again in
 * four weeks with the same keepsake. Flags: "fest:on:week:a-b-c" (counts when you joined), "fest:done:week".
 */
final class Festivals {
    private Festivals(){}
    /** stat: a HeroStats counter. */
    record Task(String stat,int need,String text){}
    record Festival(String id,String name,String peaks,String text,List<Task> tasks,String keepsake,int coins){
        String title(Set<String> f){return Kingdoms.current(f).id().equals("ninepeaks")?peaks:name;}
    }
    static final List<Festival> ALL=List.of(
        new Festival("harvest","Harvest Fair","Rice Moon Fair","Long tables, too much bread, and an argument about whose turnips are larger.",
            List.of(new Task("gathered",3,"Bring something in: gather three times"),new Task("cooked",1,"Cook one dish for the tables"),new Task("won",3,"Keep the road safe: win three fights")),"hay",60),
        new Festival("riders","Riders' Day","Day of Swift Feet","Every child has a stick for a horse, and every horse has a ribbon it did not ask for.",
            List.of(new Task("races",2,"Finish two road races"),new Task("dodges",10,"Show your footwork: dodge ten blows"),new Task("won",3,"Win three fights")),"trough",60),
        new Festival("lanterns","Lantern Night","Night of Paper Moons","A light in each window, for whoever is still on the road.",
            List.of(new Task("bosses",1,"Put one great danger to rest: beat a boss"),new Task("gathered",2,"Fetch wood and wick: gather twice"),new Task("won",4,"Win four fights")),"peaks-lantern",60),
        new Festival("makers","Makers' Fair","Hundred Crafts Fair","Everything on the tables was made by the hands behind them. They will tell you so.",
            List.of(new Task("crafted",1,"Make one thing at the forge"),new Task("cooked",1,"Cook one dish"),new Task("staggers",3,"Put three foes off their feet")),"rack",60));
    private static final long DAY=86_400_000L;
    /** Weeks are counted from Friday, 2 January 1970. */
    static long week(long now){return Math.floorDiv(now/DAY-1,7);}
    static boolean on(long now){return Math.floorMod(now/DAY-1,7)<3;}
    static Festival of(long week){return ALL.get((int)Math.floorMod(week,(long)ALL.size()));}
    private static Optional<long[]> joined(Set<String> flags,long week){
        String p="fest:on:"+week+":";return flags.stream().filter(f->f.startsWith(p)).findFirst().map(f->Arrays.stream(f.substring(p.length()).split("-")).mapToLong(Long::parseLong).toArray());
    }
    static String join(Set<String> flags,long now){
        CoopDungeon.require(on(now),"There is no festival today.");long w=week(now);Festival f=of(w);
        CoopDungeon.require(joined(flags,w).isEmpty()&&!flags.contains("fest:done:"+w),"You have already joined in.");
        flags.removeIf(x->x.startsWith("fest:"));
        flags.add("fest:on:"+w+":"+String.join("-",f.tasks().stream().map(t->""+HeroStats.get(flags,t.stat())).toList()));
        return f.title(flags)+": someone hands you a ribbon and a list.";
    }
    static String claim(Player p,Set<String> flags,long now){
        CoopDungeon.require(on(now),"The festival is over. It comes round again.");long w=week(now);Festival f=of(w);
        long[] from=joined(flags,w).orElseThrow(()->new IllegalArgumentException("Join in first."));
        for(int i=0;i<f.tasks().size();i++)CoopDungeon.require(HeroStats.get(flags,f.tasks().get(i).stat())-from[i]>=f.tasks().get(i).need(),"There is still something on your list.");
        flags.removeIf(x->x.startsWith("fest:"));flags.add("fest:done:"+w);
        p.addCoins(f.coins());return f.title(flags)+": they press "+f.coins()+" coins on you, and a "+Homes.gift(flags,f.keepsake())+" for your home.";
    }
    static Map<String,Object> view(Set<String> flags,long now){
        Map<String,Object> v=new LinkedHashMap<>();boolean on=on(now);long w=week(now);Festival f=of(on?w:w+1);
        v.put("on",on);v.put("id",f.id());v.put("name",f.title(flags));v.put("text",f.text());
        long edge=((on?w:w+1)*7+1+(on?3:0))*DAY;v.put("hours",Math.max(1,(edge-now+3_599_999)/3_600_000)); // until it ends, or begins
        if(!on)return v;
        Optional<long[]> from=joined(flags,w);v.put("joined",from.isPresent());v.put("done",flags.contains("fest:done:"+w));
        List<Map<String,Object>> tasks=new ArrayList<>();
        for(int i=0;i<f.tasks().size();i++){Task t=f.tasks().get(i);int k=i;tasks.add(Map.of("text",t.text(),"need",t.need(),"have",Math.min(t.need(),from.map(a->HeroStats.get(flags,t.stat())-a[k]).orElse(0L))));}
        v.put("tasks",tasks);return v;
    }
}
