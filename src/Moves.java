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
    public static Info of(String id){return BY_ID.getOrDefault(id,new Info("slash","opener"));}
    /** Flow pips a technique spends. Resource-restoring focus is free; ultimates take a full bar. */
    public static int flowCost(Ability a){
        Info i=of(a.id());
        if(i.role().equals("ultimate"))return RealTime.FLOW_MAX;
        if(a.cost()==0)return 0;
        return Math.max(1,Math.min(RealTime.FLOW_MAX-1,(a.cooldown()+1)/2));
    }
}
