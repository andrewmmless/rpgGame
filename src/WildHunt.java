import java.util.*;

/**
 * The Wilds, outside plain fighting (docs/NEW_AREAS.md section 3).
 *  Tracking: once per trip, from town, a hero reads three signs and finds a rare beast. Every sign can be reasoned out;
 *  a wrong turn never ends the hunt, it only means the beast is fresher when you meet it.
 *  Calming: a beast worn down to a third of its health can be calmed instead of killed. Put your weapon down and let two
 *  of its blows miss. It leaves in peace: extra Kinship, but nothing to skin.
 * Flags: trail:area:X, trail:sign:i, trail:done:i, trail:right:n, trail:spent (until you next take a road), trail:won:X,
 * trail:fight during the fight itself, and rt:wildCalm for the current fight's calming.
 */
final class WildHunt {
    private WildHunt(){}
    static final int SIGNS=3,TIRED_PERCENT=10,KINSHIP=2,FIRST_KINSHIP=3,CALM_PERCENT=35,CALM_NEEDED=2,CALM_KINSHIP=2;

    record Sign(String clue,List<String> choices,int right,String why){}
    static final List<Sign> SIGNS_ALL=List.of(
        new Sign("Two lines of prints. One holds rainwater. The other is sharp at the edges.",List.of("Follow the wet prints","Follow the sharp prints"),1,"It rained this morning. Sharp prints came after."),
        new Sign("Bark is rubbed off a trunk, higher than your head. A sapling nearby is scratched at the knee.",List.of("Take the way past the sapling","Take the way past the trunk"),1,"What you want is big. Big shoulders rub high."),
        new Sign("The grass lies flat, and all of it points toward the stream.",List.of("Go to the stream","Go away from the stream"),0,"Grass bends the way the walker went."),
        new Sign("Birds are singing on the left slope. The right slope is silent.",List.of("Climb the left slope","Climb the right slope"),1,"Birds go quiet around a hunter."),
        new Sign("Cold droppings lie by the rock. Warm ones lie by the fallen log.",List.of("Go on past the rock","Go on past the log"),1,"Warm means close."),
        new Sign("The wind is at your back on the ridge. In the hollow it is in your face.",List.of("Walk the ridge","Walk the hollow"),1,"With the wind in your face, it cannot smell you."),
        new Sign("The prints go deep at the toes, then the stride doubles in length.",List.of("Hurry, it is running","Wait, it is resting"),0,"Deep toes and long strides: it broke into a run."),
        new Sign("A spider's web hangs whole across one gap. The other gap has only torn threads.",List.of("Take the whole web","Take the torn threads"),1,"Something large has already been through there."),
        new Sign("Your companion will not look at the prints. It keeps staring into the ferns.",List.of("Trust the prints","Trust your companion"),1,"It smells what you can only read about."));

    /** One rare beast per region. */
    static final Map<Area,String> RARE=Map.of(Area.MOSSFALL_WOOD,"Old Bristle, the Grey Boar",Area.WINDSEA_PLAINS,"Stormcrest Hawk",
        Area.WHITEPINE_TAIGA,"Winterjaw Wolf",Area.HEARTWOOD,"The Last Heartwood Bear");

    private static String text(Set<String> flags,String key){return flags.stream().filter(f->f.startsWith("trail:"+key+":")).map(f->f.substring(7+key.length())).findFirst().orElse(null);}
    private static void text(Set<String> flags,String key,Object value){flags.removeIf(f->f.startsWith("trail:"+key+":"));flags.add("trail:"+key+":"+value);}
    static Area area(Set<String> flags){String a=text(flags,"area");return a==null?null:Area.valueOf(a);}
    private static int right(Set<String> flags){String n=text(flags,"right");return n==null?0:Integer.parseInt(n);}
    private static int read(Set<String> flags){return (int)flags.stream().filter(f->f.startsWith("trail:done:")).count();}
    private static void drop(Set<String> flags){flags.removeIf(f->f.startsWith("trail:")&&!f.startsWith("trail:won:")&&!f.equals("trail:spent"));}
    static boolean fighting(Set<String> flags){return flags.contains("trail:fight");}
    static void abandon(Set<String> flags){drop(flags);}
    /** A new road means new tracks. */
    static void depart(Set<String> flags){flags.remove("trail:spent");drop(flags);}
    private static boolean open(Area a,Set<String> flags,Set<String> cleared){return SubArea.get(a.ordinal()*3).unlocked(flags,cleared);}

    static String start(String value,Set<String> flags,Set<String> cleared,Random random){
        CoopDungeon.require(WildArts.on(flags),"Only hunters of the Wilds read these tracks.");
        CoopDungeon.require(RARE.keySet().stream().anyMatch(a->a.name().equals(value)),"Choose a region to track in.");
        Area a=Area.valueOf(value);
        CoopDungeon.require(open(a,flags,cleared),"You do not know that country yet.");
        CoopDungeon.require(area(flags)==null,"You are already on a trail.");
        CoopDungeon.require(!flags.contains("trail:spent"),"The tracks are cold. Walk a road, then look again.");
        flags.add("trail:spent");text(flags,"area",value);next(flags,random);
        return "You find fresh tracks in "+a.getDisplayName()+".";
    }
    private static void next(Set<String> flags,Random random){
        List<Integer> left=new ArrayList<>();for(int i=0;i<SIGNS_ALL.size();i++)if(!flags.contains("trail:done:"+i))left.add(i);
        text(flags,"sign",left.get(random.nextInt(left.size())));
    }
    /** Reads the sign in front of you. Returns the beast to fight after the last one, else null; the line to say goes in {@code out}. */
    static Enemy choose(String value,Player p,Set<String> flags,Random random,List<String> out){
        CoopDungeon.require(area(flags)!=null&&text(flags,"sign")!=null,"You are not on a trail.");
        CoopDungeon.require(!p.isDead(),"Rest before the hunt.");
        CoopDungeon.require(value!=null&&value.matches("[01]"),"Choose a way.");
        int at=Integer.parseInt(text(flags,"sign"));Sign s=SIGNS_ALL.get(at);boolean ok=Integer.parseInt(value)==s.right();
        if(ok)text(flags,"right",right(flags)+1);
        flags.add("trail:done:"+at);out.add((ok?"Good eye. ":"A longer way round. ")+s.why());
        if(read(flags)<SIGNS){next(flags,random);return null;}
        flags.removeIf(f->f.startsWith("trail:sign:"));flags.add("trail:fight");
        return beast(area(flags),p);
    }
    private static Enemy beast(Area a,Player p){
        int level=Math.max(a.getMinLevel(),Math.min(a.getMaxLevel(),p.getLevel())),xp=Balance.enemyXp(level);
        Enemy e=new Enemy(RARE.get(a),level,Balance.enemyHealth(level),9+2*(level-1),4+level,4+level,8+level*2,xp,xp);
        Weakness.apply(e);return e.elite(true);
    }
    /** What good tracking is worth: each right sign leaves the beast a tenth more tired. Called after difficulty is applied. */
    static void tire(Enemy e,Set<String> flags){int cut=e.getMaxHealth()*TIRED_PERCENT*right(flags)/100;if(cut>0)e.receiveDamage(cut,DamageType.TRUE);}

    /** The hunt is won, by the blade or by calming. */
    static List<String> win(Set<String> flags){
        Area a=area(flags);drop(flags);boolean first=a!=null&&flags.add("trail:won:"+a.name());
        int kin=KINSHIP+(first?FIRST_KINSHIP:0);Ascension.addInsight(flags,kin);
        return List.of((first?"First time: the lodge will tell this one. ":"")+"+"+kin+" "+Ascension.resource(flags)+" for the hunt.");
    }

    // --- calming ---
    private static final List<String> BEASTS=List.of("boar","wolf","spider","hawk","viper","moose","bear","hound","tiger","fox","ape","serpent","bat");
    static boolean beast(String name){
        String n=name.toLowerCase(Locale.ROOT);if(n.startsWith("rot ")||n.contains("spirit"))return false;
        List<String> words=List.of(n.split("[^a-z]+"));return BEASTS.stream().anyMatch(words::contains);
    }
    static boolean canCalm(Set<String> flags,Enemy e){return WildArts.on(flags)&&!e.isBoss()&&!e.isDead()&&beast(e.getName())&&e.getHealth()*100<=e.getMaxHealth()*CALM_PERCENT;}
    static boolean calming(Set<String> flags){return flags.contains("rt:wildCalm")||RealTime.get(flags,"wildCalmed")>0;}
    static void begin(Set<String> flags,Enemy e){
        CoopDungeon.require(WildArts.on(flags),"Only the Wilds know how.");
        CoopDungeon.require(!e.isBoss()&&beast(e.getName()),"This one cannot be calmed.");
        CoopDungeon.require(canCalm(flags,e),"It is still too strong to listen. Wear it down first.");
        CoopDungeon.require(!calming(flags),"You are already calming it. Let its blows miss.");
        flags.add("rt:wildCalm");
    }
    static boolean stop(Set<String> flags){boolean was=calming(flags);flags.remove("rt:wildCalm");RealTime.set(flags,"wildCalmed",0);return was;}
    /** The beast swung. True when it has calmed down. */
    static boolean missed(Set<String> flags){
        if(!calming(flags))return false;
        int n=(int)RealTime.get(flags,"wildCalmed")+1;RealTime.set(flags,"wildCalmed",n);return n>=CALM_NEEDED;
    }

    static Map<String,Object> view(Set<String> flags,Set<String> cleared){
        if(!WildArts.on(flags))return null;
        Map<String,Object> m=new LinkedHashMap<>();Area at=area(flags);String sign=text(flags,"sign");
        m.put("spent",flags.contains("trail:spent"));m.put("at",at==null?"":at.getDisplayName());m.put("read",read(flags));m.put("of",SIGNS);m.put("right",right(flags));
        if(at!=null&&sign!=null){Sign s=SIGNS_ALL.get(Integer.parseInt(sign));m.put("clue",s.clue());m.put("choices",s.choices());}
        m.put("regions",Area.of("wilds").stream().map(a->Map.of("id",a.name(),"name",a.getDisplayName(),"beast",flags.contains("trail:won:"+a.name())?RARE.get(a):"","open",open(a,flags,cleared))).toList());
        return m;
    }
}
