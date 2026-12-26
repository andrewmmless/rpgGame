import java.util.*;
/**
 * Technique names belong to a kingdom. The shared class techniques carry Cindergard's names (its Sacred Flame);
 * a Nine Peaks hero sees the older names until the Nine Peaks has classes of its own. Display only: ids, saves and art keep their ids.
 */
public final class MoveNames {
    private MoveNames(){}
    /** The name this hero sees. */
    public static String of(String id,String name,Set<String> flags){
        Map<String,String> names=Kingdoms.words(flags).moveNames();if(names.isEmpty())return name;
        String art=Kingdoms.from(flags,"ninepeaks")?ArtTiers.name(id,flags):null;return art!=null?art:names.getOrDefault(id,name);
    }
    /** The same technique under the hero's own name, its fight messages included. */
    public static Ability rename(Ability a,Set<String> flags){String n=of(a.id(),a.name(),flags);if(n.equals(a.name()))return a;String old=a.name();
        return new Ability(a.id(),n,a.cost(),a.cooldown(),a.unlockLevel(),(u,t,r,e)->{int from=e.size();a.effect().apply(u,t,r,e);for(int i=from;i<e.size();i++)e.set(i,e.get(i).replace(old,n));});}
}
