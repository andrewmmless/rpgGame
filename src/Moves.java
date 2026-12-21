import java.util.*;

/**
 * What a technique looks like and how it fits the fight. The server owns this so the client only draws it.
 * kind: the animation family (slash, bash, pierce, fire, ice, sky, pillar, heal, guard, focus, stealth, poison, blades).
 * role: opener (cheap, builds nothing extra), finisher (heavy), defence, recovery or ultimate.
 */
public final class Moves {
    private Moves(){}
    public record Info(String kind,String role){}
    private static final Map<String,Info> BY_ID=new HashMap<>();
    private static void m(String kind,String role,String... ids){for(String id:ids)BY_ID.put(id,new Info(kind,role));}
    static{
        m("slash","opener","ko_slash","backstab","signature_ambush");
        m("bash","opener","shield_bash");
        m("slash","finisher","execution","trained_sundering","deathmark","realm_sundering");
        m("heal","recovery","second_wind","prayer","renew","arcane_focus");
        m("fire","opener","fireball","signature_cinder");
        m("ice","opener","frostbolt");
        m("sky","finisher","meteor","realm_starfall");
        m("pillar","opener","smite");
        m("pillar","finisher","judgement","trained_radiance","realm_judgement");
        m("blades","finisher","realm_deathblossom");
        m("guard","defence","signature_bulwark","trained_barrier","signature_sanctuary","trained_smoke","art_cloud_steps");
        m("poison","opener","venom","pocket_sand");
        m("slash","opener","art_azure_wave");
        // ultimates: the level-45 realm techniques
        m("slash","ultimate","realm_mountain");
        m("ice","ultimate","realm_ruin");
        m("pillar","ultimate","realm_dawn");
        m("blades","ultimate","realm_unseen");
    }
    static void register(String id,String kind,String role){BY_ID.put(id,new Info(kind,role));}
    static{MasteryArts.evolutions(PlayerClass.WARRIOR);}
    public static Info of(String id){return BY_ID.getOrDefault(id,new Info("slash","opener"));}
    /** Mastery: every use of a technique counts; 6 uses make a star, up to 10. Perks: 3 stars -15% cooldown, 6 stars -30%, 10 stars one less Flow pip (never below 1). Same for everyone, no menu. */
    public static int uses(Set<String> flags,String id){String p="mast:"+id+":";for(String f:flags)if(f.startsWith(p))try{return Integer.parseInt(f.substring(p.length()));}catch(NumberFormatException e){return 0;}return 0;}
    public static int stars(Set<String> flags,String id){return Math.min(10,uses(flags,id)/6);}
    public static void practise(Set<String> flags,String id){int n=uses(flags,id);flags.removeIf(f->f.startsWith("mast:"+id+":"));flags.add("mast:"+id+":"+Math.min(60,n+1));}
    public static double cooldownScale(Set<String> flags,String id){int st=stars(flags,id);return st>=6?.7:st>=3?.85:1;}
    public static int flowCost(Ability a,Set<String> flags){int c=flowCost(a);return stars(flags,a.id())>=10&&c>1&&!of(a.id()).role().equals("ultimate")?c-1:c;}
    /** Flow pips a technique spends. Resource-restoring focus is free; ultimates take a full bar. */
    public static int flowCost(Ability a){
        Info i=of(a.id());
        if(i.role().equals("ultimate"))return RealTime.FLOW_MAX;
        if(a.cost()==0)return 0;
        return Math.max(1,Math.min(RealTime.FLOW_MAX-1,(a.cooldown()+1)/2));
    }
}
