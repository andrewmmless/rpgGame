import java.util.*;

/**
 * Foe families and weapon fittings (end of docs/COMBAT.md). A blade that is keen, heavy or needle-sharp bites one
 * family harder; the other fittings simply strike as usual, so there is never a penalty and no wrong choice.
 * A hero starts with their class's own fitting and may refit, free, in any town.
 */
final class Families {
    private Families(){}
    static final double BITE=1.12,BREAK=1.25,PAIR_BITE=1.05; // two blades together: a lighter bite keeps co-op honest
    /** fitting -> the family it bites. */
    static final Map<String,String> BITES=Map.of("keen","swift","heavy","armoured","needle","caster");
    private static final List<Map.Entry<String,List<String>>> WORDS=List.of(
        Map.entry("armoured",List.of("golem","knight","guard","sentinel","troll","boar","bear","tusk","lion","puppet","chieftain","castellan","overseer","sir ","ser ","gargoyle","skeleton","moose","treant","horror")),
        Map.entry("caster",List.of("cultist","acolyte","spirit","elemental","ghost","monk","shade","queen","crone","widow","abbot","disciple","envoy","sovereign","caster","thrall","wraith","sprite","wisp","shaman","elite")),
        Map.entry("swift",List.of("wolf","bat","spider","hound","ape","tiger","harpy","hawk","roc","serpent","bandit","scout","pirate","assassin","fox","moth","wyvern","thief","toad","packleader","grunt","harpooner","archer","rat","goblin","raider","stormhawk","viper","poacher","trapper","crawler")));
    /** The family a foe's name puts it in, or "" for none. Whole words, so "Roc" does not catch "Rock". */
    static String of(String name){
        String n=" "+name.toLowerCase(Locale.ROOT)+" ";
        for(var e:WORDS)for(String w:e.getValue())if(n.contains(" "+w.trim()+" ")||n.contains(" "+w.trim()+"s ")||w.equals("guard")&&n.contains("guardian")||w.equals("hound")&&n.contains("watchhound"))return e.getKey();
        return "";
    }
    static String fit(Set<String> flags,PlayerClass type){
        return flags.stream().filter(f->f.startsWith("fit:")).map(f->f.substring(4)).findFirst().orElse(switch(type){case WARRIOR->"keen";case CLERIC->"heavy";default->"needle";});
    }
    static boolean bites(Set<String> flags,PlayerClass type,String foe){return BITES.get(fit(flags,type)).equals(of(foe));}
    static double scale(Set<String> flags,PlayerClass type,String foe){return bites(flags,type,foe)?BITE:1;}
    static double pairScale(Set<String> flags,PlayerClass type,String foe){return bites(flags,type,foe)?PAIR_BITE:1;}
    static String refit(String value,Set<String> flags){
        CoopDungeon.require(BITES.containsKey(value),"Choose a fitting.");
        flags.removeIf(f->f.startsWith("fit:"));flags.add("fit:"+value);
        return "Your weapon is refitted: "+value+". It bites "+BITES.get(value)+" foes harder.";
    }
}
