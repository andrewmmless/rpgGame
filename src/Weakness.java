import java.util.*;

/** Enemy families have damage weaknesses and resistances, so the right ability changes from fight to fight. */
public final class Weakness {
    private Weakness() {}
    private record Rule(Map<DamageType,Double> modifiers) {}
    private static final double WEAK=-0.35,SOFT=-0.2,RESIST=0.35,IMMUNE=0.6;
    private static Rule rule(Object... pairs){
        EnumMap<DamageType,Double> m=new EnumMap<>(DamageType.class);
        for(int i=0;i<pairs.length;i+=2)m.put((DamageType)pairs[i],(Double)pairs[i+1]);
        return new Rule(m);
    }
    private static final Map<String,Rule> RULES=Map.ofEntries(
        // beasts burn; poison barely bothers the thick-hided
        Map.entry("Rat",rule(DamageType.FIRE,WEAK)),
        Map.entry("Wild Boar",rule(DamageType.FIRE,SOFT,DamageType.POISON,RESIST)),
        Map.entry("Forest Wolf",rule(DamageType.FIRE,SOFT,DamageType.ICE,RESIST)),
        Map.entry("Alpha Wolf",rule(DamageType.FIRE,SOFT,DamageType.ICE,RESIST)),
        // people are cut down by plain steel and arcane tricks
        Map.entry("Goblin",rule(DamageType.ARCANE,SOFT)),
        Map.entry("Bandit Scout",rule(DamageType.ARCANE,SOFT)),
        Map.entry("Bandit",rule(DamageType.ARCANE,SOFT)),
        // brutes shrug off steel but hate the cold
        Map.entry("Orc Grunt",rule(DamageType.ICE,WEAK,DamageType.PHYSICAL,0.1)),
        Map.entry("Cave Troll",rule(DamageType.FIRE,WEAK,DamageType.PHYSICAL,0.15)),
        Map.entry("Orc Chieftain",rule(DamageType.ICE,SOFT,DamageType.PHYSICAL,0.1)),
        Map.entry("Cave Spider",rule(DamageType.FIRE,WEAK,DamageType.POISON,IMMUNE)),
        // the dead: holy and fire, immune to poison and the cold
        Map.entry("Skeleton",rule(DamageType.HOLY,WEAK,DamageType.FIRE,SOFT,DamageType.POISON,IMMUNE)),
        Map.entry("Skeleton Knight",rule(DamageType.HOLY,WEAK,DamageType.POISON,IMMUNE,DamageType.PHYSICAL,0.15)),
        Map.entry("Wraith",rule(DamageType.HOLY,WEAK,DamageType.POISON,IMMUNE,DamageType.PHYSICAL,RESIST)),
        Map.entry("Lich Acolyte",rule(DamageType.HOLY,WEAK,DamageType.ICE,IMMUNE,DamageType.POISON,IMMUNE)),
        Map.entry("Dark Cultist",rule(DamageType.HOLY,SOFT,DamageType.PHYSICAL,SOFT)),
        // armour and stone: use arcane or something that bypasses plating
        Map.entry("Stone Golem",rule(DamageType.ARCANE,WEAK,DamageType.PHYSICAL,RESIST,DamageType.POISON,IMMUNE)),
        Map.entry("Ancient Guardian",rule(DamageType.ARCANE,WEAK,DamageType.PHYSICAL,RESIST)),
        // Nine Peaks: the river, the sect peaks and the high ridge
        Map.entry("River Pirate",rule(DamageType.ARCANE,SOFT)),
        Map.entry("Pirate Harpooner",rule(DamageType.ARCANE,SOFT)),
        Map.entry("Jade Water Serpent",rule(DamageType.ICE,RESIST,DamageType.FIRE,SOFT)),
        Map.entry("Marsh Toad",rule(DamageType.FIRE,SOFT,DamageType.POISON,IMMUNE)),
        Map.entry("Venom Moth Swarm",rule(DamageType.FIRE,WEAK,DamageType.POISON,IMMUNE)),
        Map.entry("Cliff Ape",rule(DamageType.FIRE,SOFT)),
        Map.entry("Ashen Moon Cultist",rule(DamageType.HOLY,SOFT)),
        Map.entry("Moon Assassin",rule(DamageType.ARCANE,SOFT)),
        Map.entry("Sword Puppet",rule(DamageType.FIRE,WEAK,DamageType.PHYSICAL,RESIST,DamageType.POISON,IMMUNE)),
        Map.entry("Hungry Ghost",rule(DamageType.HOLY,WEAK,DamageType.POISON,IMMUNE,DamageType.PHYSICAL,RESIST)),
        Map.entry("Corrupted Monk",rule(DamageType.HOLY,SOFT)),
        Map.entry("Lotus Thrall",rule(DamageType.FIRE,SOFT,DamageType.POISON,IMMUNE)),
        Map.entry("Thunder Hawk",rule(DamageType.ICE,WEAK)),
        Map.entry("Cloud Spirit",rule(DamageType.ARCANE,WEAK,DamageType.PHYSICAL,RESIST)),
        Map.entry("Palace Sentinel",rule(DamageType.ARCANE,WEAK,DamageType.PHYSICAL,RESIST,DamageType.POISON,IMMUNE)),
        Map.entry("Demon Tiger",rule(DamageType.ICE,SOFT)),
        Map.entry("Ashen Moon Elite",rule(DamageType.HOLY,SOFT)),
        Map.entry("Elder Fox Spirit",rule(DamageType.HOLY,SOFT)),
        Map.entry("Gargoyle",rule(DamageType.ARCANE,SOFT,DamageType.PHYSICAL,RESIST)),
        Map.entry("Shadow Knight",rule(DamageType.HOLY,WEAK,DamageType.PHYSICAL,0.15)),
        // sky and fire
        Map.entry("Wyvern",rule(DamageType.ICE,WEAK,DamageType.FIRE,RESIST)),
        Map.entry("Storm Harpy",rule(DamageType.ICE,SOFT,DamageType.ARCANE,SOFT)),
        Map.entry("Frost Elemental",rule(DamageType.FIRE,WEAK,DamageType.ICE,IMMUNE)),
        Map.entry("Ashwing, the Red Wyrm",rule(DamageType.ICE,WEAK,DamageType.FIRE,IMMUNE))
    );
    public static void apply(Enemy enemy){
        Rule r=RULES.get(enemy.getName());if(r==null)return;
        r.modifiers().forEach((type,value)->enemy.setResistance(type,value));
    }
    private static String label(DamageType t){return t.name().charAt(0)+t.name().substring(1).toLowerCase(Locale.ROOT);}
    public static List<String> weakTo(Enemy e){return e.resistances().entrySet().stream().filter(x->x.getValue()<0).map(x->label(x.getKey())).sorted().toList();}
    public static List<String> resists(Enemy e){return e.resistances().entrySet().stream().filter(x->x.getValue()>=0.3).map(x->label(x.getKey())).sorted().toList();}
}
