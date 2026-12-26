import java.util.*;

/**
 * Two optional ways to grow your attack set, both sidegrades (the plain starter set always clears everything):
 * 1. Evolutions: a technique used 30 times (5 stars) evolves into a stronger form with its own mastery. In the default
 *    loadout the evolved form simply takes its parent's place; custom loadouts may pick either.
 * 2. Taught techniques: two per class per homeland, learned from a teacher in town for coins or found as a page
 *    (about one boss in four). They only appear in a custom loadout (Build screen), so nothing is forced on anyone.
 * Flags: taught:&lt;id&gt;, mast:&lt;id&gt;:N (shared with Moves).
 */
public final class MasteryArts {
    private MasteryArts(){}
    public static final int EVOLVE_STARS=5,TEACH_LEVEL=12;
    private record Evo(String parent,Ability art,String kind,String role){}
    private static final List<Evo> EVOS=new ArrayList<>();
    private static final Map<String,Ability> TAUGHT=new LinkedHashMap<>();
    private static final Map<String,PlayerClass> TAUGHT_CLASS=new HashMap<>();
    private static final Map<String,String> TAUGHT_HOME=new HashMap<>();
    private static Ability heal(String id,String name,int cost,int cd,int pct){
        return new Ability(id,name,cost,cd,1,(u,t,r,e)->{int b=u.getHealth();u.heal(u.getMaxHealth()*pct/100);e.add(name+" restored "+(u.getHealth()-b)+" health.");});
    }
    private static void evo(String parent,Ability a,String kind,String role){EVOS.add(new Evo(parent,a,kind,role));Moves.register(a.id(),kind,role);}
    private static void teach(PlayerClass c,String home,Ability a,String kind,String role){TAUGHT.put(a.id(),a);TAUGHT_CLASS.put(a.id(),c);TAUGHT_HOME.put(a.id(),home);Moves.register(a.id(),kind,role);}
    static{
        evo("ko_slash",Ability.strike("evo_rending","Searing Edge",13,2,2.2,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME),"slash","opener");
        evo("shield_bash",Ability.strike("evo_slam","Bastion Breaker",15,3,1.2,DamageType.PHYSICAL,StatusEffect.Kind.STUN),"bash","opener");
        evo("second_wind",heal("evo_rally","Unbroken Resolve",18,4,38),"heal","recovery");
        evo("execution",Ability.strike("evo_headsman","Final Verdict",26,4,3.6,DamageType.PHYSICAL,null),"slash","finisher");
        evo("fireball",Ability.strike("evo_cinderstorm","Cinder Storm",15,2,1.85,DamageType.FIRE,StatusEffect.Kind.DAMAGE_OVER_TIME),"fire","opener");
        evo("frostbolt",Ability.strike("evo_glacier","Pale Flame Lance",17,3,1.2,DamageType.ICE,StatusEffect.Kind.STUN),"ice","opener");
        evo("arcane_focus",new Ability("evo_stillmind","Banked Embers",0,4,1,(u,t,r,e)->{u.restoreResource(30);e.add("Recovered 30 resource.");}),"focus","recovery");
        evo("meteor",Ability.strike("evo_shower","Rain of Cinders",28,4,3.1,DamageType.FIRE,StatusEffect.Kind.DAMAGE_OVER_TIME),"sky","finisher");
        evo("prayer",heal("evo_benediction","Benediction",14,3,40),"heal","recovery");
        evo("smite",Ability.strike("evo_lance","Lance of Light",13,2,2.2,DamageType.HOLY,null),"pillar","opener");
        evo("renew",new Ability("evo_grace","Saint's Grace",18,4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("renew",StatusEffect.Kind.REGENERATION,u.getMaxHealth()/7,3));e.add("Saint's Grace restores health over three turns.");}),"heal","recovery");
        evo("judgement",Ability.strike("evo_sunfall","Sunfall",26,4,3.1,DamageType.HOLY,null),"pillar","finisher");
        evo("backstab",Ability.strike("evo_fangs","Twin Shadows",13,2,2.0,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME),"slash","opener");
        evo("pocket_sand",Ability.strike("evo_powder","Choking Ash",13,3,1.0,DamageType.PHYSICAL,StatusEffect.Kind.STUN),"poison","opener");
        evo("venom",Ability.strike("evo_blackvenom","Black Nightshade",17,3,2.2,DamageType.POISON,StatusEffect.Kind.DAMAGE_OVER_TIME),"poison","opener");
        evo("deathmark",Ability.strike("evo_reaper","Pyre's End",26,4,3.3,DamageType.PHYSICAL,null),"slash","finisher");
        // Cindergard teachings (holy orders and the crown's drill yards)
        teach(PlayerClass.WARRIOR,"cindergard",Ability.strike("taught_whirl","Banner of the Flame",20,3,1.7,DamageType.PHYSICAL,StatusEffect.Kind.STUN),"bash","opener");
        teach(PlayerClass.WARRIOR,"cindergard",Ability.strike("taught_charge","Crusader's Charge",24,4,2.8,DamageType.PHYSICAL,null),"bash","finisher");
        teach(PlayerClass.MAGE,"cindergard",Ability.strike("taught_chain","Leaping Flame",18,3,1.6,DamageType.FIRE,StatusEffect.Kind.STUN),"fire","opener");
        teach(PlayerClass.MAGE,"cindergard",Ability.strike("taught_rime","Pale Spear",24,4,2.6,DamageType.ICE,StatusEffect.Kind.STUN),"ice","finisher");
        teach(PlayerClass.CLERIC,"cindergard",heal("taught_mend","Greater Blessing",20,4,45),"heal","recovery");
        teach(PlayerClass.CLERIC,"cindergard",Ability.strike("taught_censure","Seal of Censure",22,4,2.6,DamageType.HOLY,StatusEffect.Kind.STUN),"pillar","finisher");
        teach(PlayerClass.ROGUE,"cindergard",Ability.strike("taught_gut","Gutting Cut",18,3,1.9,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME),"slash","opener");
        teach(PlayerClass.ROGUE,"cindergard",Ability.strike("taught_vein","Open Vein",24,4,2.7,DamageType.POISON,StatusEffect.Kind.DAMAGE_OVER_TIME),"poison","finisher");
        // Nine Peaks teachings (sect elders and wandering masters)
        teach(PlayerClass.WARRIOR,"ninepeaks",Ability.strike("taught_ironpalm","Iron Palm",20,3,1.7,DamageType.PHYSICAL,StatusEffect.Kind.STUN),"bash","opener");
        teach(PlayerClass.WARRIOR,"ninepeaks",Ability.strike("taught_tiger","Descending Tiger",24,4,2.8,DamageType.PHYSICAL,null),"slash","finisher");
        teach(PlayerClass.MAGE,"ninepeaks",Ability.strike("taught_flame","Crimson Flame Palm",18,3,1.6,DamageType.FIRE,StatusEffect.Kind.DAMAGE_OVER_TIME),"fire","opener");
        teach(PlayerClass.MAGE,"ninepeaks",Ability.strike("taught_frostqi","Frost Heart Strike",24,4,2.6,DamageType.ICE,StatusEffect.Kind.STUN),"ice","finisher");
        teach(PlayerClass.CLERIC,"ninepeaks",heal("taught_breath","Lotus Breath",20,4,45),"heal","recovery");
        teach(PlayerClass.CLERIC,"ninepeaks",Ability.strike("taught_diamond","Diamond Fist",22,4,2.6,DamageType.HOLY,StatusEffect.Kind.STUN),"bash","finisher");
        teach(PlayerClass.ROGUE,"ninepeaks",Ability.strike("taught_needle","Thousand Needles",18,3,1.9,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME),"blades","opener");
        teach(PlayerClass.ROGUE,"ninepeaks",Ability.strike("taught_shadow","Shadow Step Kill",24,4,2.7,DamageType.PHYSICAL,null),"slash","finisher");
        // Wilds teachings (old hunters and lodge elders)
        teach(PlayerClass.WARRIOR,"wilds",Ability.strike("taught_bough","Breaking Bough",20,3,1.7,DamageType.PHYSICAL,StatusEffect.Kind.STUN),"bash","opener");
        teach(PlayerClass.WARRIOR,"wilds",Ability.strike("taught_bearfall","Bear's Fall",24,4,2.8,DamageType.PHYSICAL,null),"bash","finisher");
        teach(PlayerClass.MAGE,"wilds",Ability.strike("taught_pack","Pack Call",18,3,1.6,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME),"slash","opener");
        teach(PlayerClass.MAGE,"wilds",Ability.strike("taught_talons","Hawk's Stoop",24,4,2.6,DamageType.PHYSICAL,null),"sky","finisher");
        teach(PlayerClass.CLERIC,"wilds",heal("taught_sap","Sap and Moss",20,4,45),"heal","recovery");
        teach(PlayerClass.CLERIC,"wilds",Ability.strike("taught_gale","Gale Drum",22,4,2.6,DamageType.ICE,StatusEffect.Kind.STUN),"pillar","finisher");
        teach(PlayerClass.ROGUE,"wilds",Ability.strike("taught_barbs","Barbed Shaft",18,3,1.9,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME),"blades","opener");
        teach(PlayerClass.ROGUE,"wilds",Ability.strike("taught_longshot","Long Shot",24,4,2.7,DamageType.PHYSICAL,null),"blades","finisher");
    }
    // ---- evolutions
    public static List<Ability> evolutions(PlayerClass c){List<Ability> out=new ArrayList<>();for(Evo e:EVOS)if(classOf(e.parent())==c)out.add(e.art());return out;}
    private static PlayerClass classOf(String id){
        for(PlayerClass c:PlayerClass.values()){for(Ability a:book(c))if(a.id().equals(id))return c;}
        return null;
    }
    private static List<Ability> book(PlayerClass c){return switch(c){case WARRIOR->AbilityBook.WARRIOR;case MAGE->AbilityBook.MAGE;case CLERIC->AbilityBook.CLERIC;case ROGUE->AbilityBook.ROGUE;};}
    public static String parentOf(String evoId){for(Evo e:EVOS)if(e.art().id().equals(evoId))return e.parent();return null;}
    public static boolean evolved(Set<String> flags,String evoId){String p=parentOf(evoId);return p!=null&&Moves.stars(flags,p)>=EVOLVE_STARS;}
    public static boolean isEvo(String id){return parentOf(id)!=null;}
    /** A line when this use just earned the evolution, else null. */
    public static String onUse(String id,Set<String> flags){
        for(Evo e:EVOS)if(e.parent().equals(id)&&Moves.uses(flags,id)==EVOLVE_STARS*6)return "Mastery! "+name(id)+" evolves into "+e.art().name()+".";
        return null;
    }
    private static String name(String id){for(PlayerClass c:PlayerClass.values()){for(Ability a:book(c))if(a.id().equals(id))return a.name();}return id;}
    // ---- taught techniques
    public static boolean isTaught(String id){return TAUGHT.containsKey(id);}
    public static boolean known(Set<String> flags,String id){return flags.contains("taught:"+id);}
    /** The two teachings a kingdom offers this class. */
    public static List<Ability> taughtFor(PlayerClass c,String home){List<Ability> out=new ArrayList<>();for(var en:TAUGHT.entrySet())if(TAUGHT_CLASS.get(en.getKey())==c&&TAUGHT_HOME.get(en.getKey()).equals(home))out.add(en.getValue());return out;}
    public static List<Ability> allTaught(PlayerClass c){List<Ability> out=new ArrayList<>();for(var en:TAUGHT.entrySet())if(TAUGHT_CLASS.get(en.getKey())==c)out.add(en.getValue());return out;}
    public static int price(int level){return 120+level*12;}
    /** Buy a teaching in town. */
    /** The kingdom that teaches this technique, or "" when nobody does. */
    public static String homeOf(String id){return TAUGHT_HOME.getOrDefault(id,"");}
    public static String learn(Player p,Set<String> flags,String id,String home){
        Ability a=TAUGHT.get(id);
        CoopDungeon.require(a!=null&&TAUGHT_CLASS.get(id)==p.getPlayerClass()&&TAUGHT_HOME.get(id).equals(home),"That teacher does not teach you that.");
        CoopDungeon.require(p.getLevel()>=TEACH_LEVEL,"Teachers take students from level "+TEACH_LEVEL+".");
        CoopDungeon.require(!known(flags,id),"You already know "+a.name()+".");
        int cost=price(p.getLevel());CoopDungeon.require(p.getCoins()>=cost,"The lesson costs "+cost+" coins.");
        p.spendCoins(cost);flags.add("taught:"+id);
        return "Learned "+a.name()+". Choose it in Build, Loadout.";
    }
    /** About one boss in four leaves a page of a technique you don't know yet, only the first time that boss falls
     *  (rematches never drop pages, so farming can't replace the teacher). Returns a line, or null. */
    public static String findPage(Player p,Set<String> flags,String home,String boss,Random r){
        if(p.getLevel()<TEACH_LEVEL||boss==null||!flags.add("pagecheck:"+boss)||r.nextInt(100)>=25)return null;
        List<Ability> pool=new ArrayList<>();for(Ability a:taughtFor(p.getPlayerClass(),home))if(!known(flags,a.id()))pool.add(a);
        if(pool.isEmpty())return null;Ability a=pool.get(r.nextInt(pool.size()));flags.add("taught:"+a.id());
        return "A page of "+KingdomData.kingdom(home).words().pageText()+" survives the fight: you learn "+a.name()+". Choose it in Build, Loadout.";
    }
    public static List<Ability> learned(PlayerClass c,Set<String> flags){List<Ability> out=new ArrayList<>();for(Ability a:allTaught(c))if(known(flags,a.id()))out.add(a);return out;}
}
