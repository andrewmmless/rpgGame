import java.util.*;

/**
 * A homeland's power ladder: a tier every 10 levels (realms in the Nine Peaks). At the last stage of a
 * tier your experience stops at a wall. Gather Insight, then win your homeland's trial (the Heart Demon
 * duel) to break through. Homelands without an "ascension" block in their data file have no walls.
 *
 * State lives in flags: asc:broken:N (walls passed), asc:insight:N, asc:duel while the trial runs,
 * asc:meditated once per return to town.
 */
public final class Ascension {
    private Ascension(){}
    public static final int INSIGHT_PER_WIN=1,INSIGHT_PER_BOSS=3,INSIGHT_PER_MEDITATION=3;
    /** Tuned with docs/design-sims/HeartDemonSim.java: careful play wins with or without gear, attack-only play loses, for every class. */
    public static final double FIRST_HEALTH=1.8,FIRST_ATTACK=1.1,LATER_HEALTH=2.0,LATER_ATTACK=1.2;
    /** Each breakthrough adds this much maximum health and attack, in percent. */
    public static final int BONUS_PER_TIER=4;

    public static KingdomData.Ascension of(Set<String> flags){return Kingdoms.origin(flags).ascension();}
    public static String resource(Set<String> flags){KingdomData.Ascension a=of(flags);return a==null||a.resource()==null?"Insight":a.resource();}
    public static boolean active(Set<String> flags){return of(flags)!=null;}

    static int value(Set<String> flags,String key){String p="asc:"+key+":";return flags.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).max().orElse(0);}
    static void set(Set<String> flags,String key,int v){String p="asc:"+key+":";flags.removeIf(f->f.startsWith(p));flags.add(p+v);}

    public static int broken(Set<String> flags){return value(flags,"broken");}
    public static int insight(Set<String> flags){return value(flags,"insight");}
    public static int need(Set<String> flags){return 25+10*broken(flags);}
    /** Highest level reachable before the next wall; Balance.MAX_LEVEL when there is no wall. */
    public static int cap(Set<String> flags){
        if(!active(flags))return Balance.MAX_LEVEL;
        int b=broken(flags);return b>=5?Balance.MAX_LEVEL:10*(b+1);
    }
    public static boolean atWall(Player p,Set<String> flags){return active(flags)&&p.getLevel()>=cap(flags)&&cap(flags)<Balance.MAX_LEVEL;}
    /** Your tier is the number of walls you have broken; your stage is how far into it your level is (1-10). */
    public static int tier(Set<String> flags){return Math.min(5,broken(flags));}
    public static int stage(Set<String> flags,int level){return Math.max(1,Math.min(10,level-10*tier(flags)));}

    public static void addInsight(Set<String> flags,int amount){if(active(flags))set(flags,"insight",Math.min(999,insight(flags)+amount));}

    /** Called after any victory outside the trial. */
    public static void onVictory(Set<String> flags,boolean boss){addInsight(flags,boss?INSIGHT_PER_BOSS:INSIGHT_PER_WIN);}

    public static String meditate(Player p,Set<String> flags){
        CoopDungeon.require(active(flags),"Your homeland teaches no meditation.");
        CoopDungeon.require(!flags.contains("asc:meditated"),"You have already meditated since your last expedition. Head out, then come back.");
        flags.add("asc:meditated");addInsight(flags,INSIGHT_PER_MEDITATION);
        p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());
        return "You sit with your breath until the world goes quiet. +"+INSIGHT_PER_MEDITATION+" "+resource(flags)+". Health and resource restored.";
    }

    /** Starts the trial. The caller puts the session into combat with the returned enemy. */
    public static Enemy startTrial(Player p,Set<String> flags){
        KingdomData.Ascension a=of(flags);
        CoopDungeon.require(a!=null,"Your homeland has no breakthrough trial.");
        CoopDungeon.require(atWall(p,flags),"You have not reached a wall yet. Keep training until stage 10 of your "+a.word()+".");
        CoopDungeon.require(insight(flags)>=need(flags),"You need "+need(flags)+" "+resource(flags)+" to face your "+a.trial()+" (you have "+insight(flags)+").");
        CoopDungeon.require(!p.isDead(),"Rest first.");
        p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());
        flags.add("asc:duel");
        boolean first=broken(flags)==0;double hp=(first?FIRST_HEALTH:LATER_HEALTH)*SectLife.trialHealth(flags),atk=first?FIRST_ATTACK:LATER_ATTACK;
        int level=p.getLevel();
        return new Enemy(a.foeName(),level,(int)(p.getMaxHealth()*hp),(int)(p.getAttackPower()*atk),4+level,0,0,0,0).asBoss();
    }

    /** Ends the trial. Returns the lines to show. */
    public static List<String> endTrial(Player p,Set<String> flags,boolean won){
        KingdomData.Ascension a=of(flags);flags.remove("asc:duel");List<String> out=new ArrayList<>();
        if(won){
            set(flags,"insight",insight(flags)-need(flags));set(flags,"broken",broken(flags)+1);
            out.add(a.win());
            out.add("Breakthrough: you are now "+of(flags).tiers().get(tier(flags))+". Maximum health and attack +"+BONUS_PER_TIER+"%.");
        }else{
            int lost=(int)Math.ceil(insight(flags)*0.3);set(flags,"insight",insight(flags)-lost);
            p.setHealth(Math.max(1,p.getMaxHealth()/2));
            out.add(a.loss());out.add("Lost "+lost+" "+resource(flags)+". No other penalty.");
        }
        return out;
    }

    public static String tierName(Set<String> flags,int level){
        KingdomData.Ascension a=of(flags);if(a==null)return "";
        int st=stage(flags,level);return a.tiers().get(tier(flags))+" — "+a.stepName()+" "+Math.min(9,st)+(st>=10?" · Peak":"");
    }

    public static Map<String,Object> view(Player p,Set<String> flags){
        KingdomData.Ascension a=of(flags);if(a==null)return null;
        Map<String,Object> m=new LinkedHashMap<>();
        m.put("word",a.word());m.put("tier",a.tiers().get(tier(flags)));m.put("stage",stage(flags,p.getLevel()));
        m.put("title",tierName(flags,p.getLevel()));m.put("broken",broken(flags));
        m.put("insight",insight(flags));m.put("need",need(flags));m.put("atWall",atWall(p,flags));
        m.put("ready",atWall(p,flags)&&insight(flags)>=need(flags));m.put("trial",a.trial());m.put("wallText",a.wall());
        m.put("meditated",flags.contains("asc:meditated"));m.put("inTrial",flags.contains("asc:duel"));
        m.put("next",broken(flags)>=5?"":a.tiers().get(Math.min(5,broken(flags)+1)));
        m.put("resource",a.resource()==null?"Insight":a.resource());m.put("gather",a.gather()==null?"Win fights (+1), beat bosses (+3), meditate at the teahouse (+3 once per trip).":a.gather());m.put("layer",Math.min(9,stage(flags,p.getLevel())));m.put("power",p.getMaxHealth()+10*p.getAttackPower()+5*p.getDefence());m.put("tiers",a.tiers());m.put("tierIndex",tier(flags));m.put("levelCap",cap(flags));m.put("bonusPct",BONUS_PER_TIER*broken(flags));m.put("bonusPerTier",BONUS_PER_TIER);
        return m;
    }
}
