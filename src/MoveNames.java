import java.util.*;
/**
 * Technique names belong to a kingdom. The shared class techniques carry Cindergard's names (its Sacred Flame);
 * a Nine Peaks hero sees the older names until the Nine Peaks has classes of its own. Display only: ids, saves and art keep their ids.
 */
public final class MoveNames {
    private MoveNames(){}
    private static final Map<String,String> PEAKS=Map.ofEntries(
        Map.entry("ko_slash","KO Slash"),Map.entry("shield_bash","Thousand Petal Step"),Map.entry("second_wind","Second Wind"),Map.entry("execution","Flowing River Cut"),
        Map.entry("evo_rending","Rending Slash"),Map.entry("evo_slam","Falling Petal Step"),Map.entry("evo_rally","Rallying Breath"),Map.entry("evo_headsman","Endless River Cut"),
        Map.entry("signature_bulwark","Bulwark"),Map.entry("realm_sundering","Sundering Palm"),
        Map.entry("fireball","Fireball"),Map.entry("frostbolt","Frost Heart Seal"),Map.entry("arcane_focus","Arcane Focus"),Map.entry("meteor","Meteor"),
        Map.entry("evo_glacier","Frozen Heart Seal"),Map.entry("evo_stillmind","Still Mind"),Map.entry("evo_shower","Meteor Shower"),
        Map.entry("trained_barrier","Spirit Ward"),Map.entry("realm_starfall","Starfall"),
        Map.entry("prayer","Prayer"),Map.entry("renew","Renew"),Map.entry("judgement","Judgement"),
        Map.entry("evo_lance","Holy Lance"),Map.entry("evo_grace","Grace"),Map.entry("trained_radiance","Mountain Stomp"),Map.entry("realm_judgement","Heaven's Judgement"),
        Map.entry("backstab","Backstab"),Map.entry("pocket_sand","Pocket Sand"),Map.entry("venom","Venom Blossom"),Map.entry("deathmark","Deathmark"),
        Map.entry("evo_fangs","Twin Fangs"),Map.entry("evo_powder","Blinding Powder"),Map.entry("evo_blackvenom","Black Lotus Blossom"),Map.entry("evo_reaper","Reaper's Mark"),
        Map.entry("trained_smoke","Smoke Step"),Map.entry("signature_ambush","Severing Cut"),
        Map.entry("realm_mountain","Heaven-Splitting Sword"),Map.entry("realm_ruin","Heavenly Tribulation"),Map.entry("realm_dawn","Hundred Fist Storm"),Map.entry("realm_unseen","Hundred Shadows"),Map.entry("realm_deathblossom","Deathblossom"));
    /** The name this hero sees. */
    public static String of(String id,String name,Set<String> flags){if(!Kingdoms.from(flags,"ninepeaks"))return name;String art=ArtTiers.name(id,flags);return art!=null?art:PEAKS.getOrDefault(id,name);}
    /** The same technique under the hero's own name, its fight messages included. */
    public static Ability rename(Ability a,Set<String> flags){String n=of(a.id(),a.name(),flags);if(n.equals(a.name()))return a;String old=a.name();
        return new Ability(a.id(),n,a.cost(),a.cooldown(),a.unlockLevel(),(u,t,r,e)->{int from=e.size();a.effect().apply(u,t,r,e);for(int i=from;i<e.size();i++)e.set(i,e.get(i).replace(old,n));});}
}
