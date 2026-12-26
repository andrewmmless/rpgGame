import java.util.*;

/**
 * Your own followers: squires in Cindergard, disciples in the Nine Peaks, one for each gathering craft. After every third
 * won fight each brings back one material, finer as they gain experience. Company and a trickle, never a farm.
 */
final class Crew {
    private Crew(){}
    static final int MIN_LEVEL=5,FIGHTS_PER_TRIP=3,SEASONED=10,VETERAN=30;
    private static final int[] COST={200,400,600};

    private static String key(Gathering g){return "crew:"+g.name()+":";}
    private static int number(Set<String> flags,String prefix){return flags.stream().filter(f->f.startsWith(prefix)).mapToInt(f->Integer.parseInt(f.substring(prefix.length()))).findFirst().orElse(0);}
    private static void put(Set<String> flags,String prefix,int value){flags.removeIf(f->f.startsWith(prefix));flags.add(prefix+value);}
    static boolean has(Set<String> flags,Gathering g){return flags.stream().anyMatch(f->f.startsWith(key(g)));}
    static int trips(Set<String> flags,Gathering g){return number(flags,key(g));}
    static int count(Set<String> flags){return (int)Arrays.stream(Gathering.values()).filter(g->has(flags,g)).count();}
    static int price(Set<String> flags){return COST[Math.min(2,count(flags))];}

    static String name(Set<String> flags,Gathering g){
        String[] names=Kingdoms.from(flags,"ninepeaks")?new String[]{"Junior Brother Han","Junior Sister Mei","Little Bo"}:new String[]{"Wil","Odo","Tamsin"};
        return names[g.ordinal()];
    }
    static String word(Set<String> flags){return Kingdoms.from(flags,"ninepeaks")?"disciple":"squire";}

    static String recruit(String craft,Player p,Set<String> flags){
        Gathering g;try{g=Gathering.valueOf(craft);}catch(Exception e){throw new IllegalArgumentException("Choose a craft.");}
        CoopDungeon.require(p.getLevel()>=MIN_LEVEL,"Reach level "+MIN_LEVEL+" before anyone will follow you.");
        CoopDungeon.require(!has(flags,g),name(flags,g)+" already follows you.");
        CoopDungeon.require(p.spendCoins(price(flags)),"Taking on a "+word(flags)+" costs "+price(flags)+" coins.");
        put(flags,key(g),0);
        return name(flags,g)+" joins you, and will look after your "+g.label.toLowerCase()+".";
    }

    /** Count a won fight; every third one, each follower comes back with something. */
    static Optional<String> afterVictory(Set<String> flags){
        if(count(flags)==0)return Optional.empty();
        int wins=number(flags,"crewwins:")+1;
        if(wins<FIGHTS_PER_TRIP){put(flags,"crewwins:",wins);return Optional.empty();}
        put(flags,"crewwins:",0);List<String> brought=new ArrayList<>();
        for(Gathering g:Gathering.values()){
            if(!has(flags,g))continue;
            int trips=trips(flags,g)+1,tier=trips>=VETERAN?2:trips>=SEASONED?1:0;put(flags,key(g),Math.min(VETERAN,trips));
            String item="gather:"+g.name()+":item"+tier+":";int owned=number(flags,item);
            if(owned>=999)continue;
            put(flags,item,owned+1);brought.add(name(flags,g)+" brings 1 "+g.materials[tier]+".");
        }
        return brought.isEmpty()?Optional.empty():Optional.of(String.join(" ",brought));
    }

    static Map<String,Object> view(Set<String> flags){
        List<Map<String,Object>> all=Arrays.stream(Gathering.values()).map(g->Map.<String,Object>of("id",g.name(),"name",name(flags,g),"craft",g.label,"joined",has(flags,g),"trips",trips(flags,g),
            "brings",g.materials[trips(flags,g)>=VETERAN?2:trips(flags,g)>=SEASONED?1:0])).toList();
        return Map.of("word",word(flags),"price",price(flags),"minLevel",MIN_LEVEL,"all",all);
    }
}
