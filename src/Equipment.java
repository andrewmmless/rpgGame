import java.util.*;

public record Equipment(String id, String name, Slot slot, Rarity rarity, int level, int power, int upgrades, WeaponAttribute attribute) {
    public enum Slot { WEAPON, ARMOUR, CHARM }
    public enum Rarity { COMMON, RARE, EPIC, LEGENDARY }
    public Equipment(String id,String name,Slot slot,Rarity rarity,int level,int power,int upgrades) {
        this(id,name,slot,rarity,level,power,upgrades,WeaponAttribute.NONE);
    }
    public Equipment {
        Objects.requireNonNull(id); Objects.requireNonNull(name); Objects.requireNonNull(slot); Objects.requireNonNull(rarity);
        if(rarity==Rarity.LEGENDARY&&slot==Slot.WEAPON&&name.startsWith("Cindergard"))attribute=WeaponAttribute.CROWNWARD;
        if(attribute==null)attribute=WeaponAttribute.NONE; // Existing saves predate weapon attributes.
        if(slot==Slot.ARMOUR && attribute!=WeaponAttribute.NONE)throw new IllegalArgumentException("Weapon attributes require a weapon");
        if (level < 1 || power < 1 || upgrades < 0 || upgrades > 5) throw new IllegalArgumentException("Invalid item");
    }
    /** The natal weapon: bonded at level 10, its power is worked out from your level, so it never falls behind. */
    public boolean natal(){return slot==Slot.WEAPON&&id.equals("natal");}
    public static int natalPower(int playerLevel){return 6+playerLevel/2;}
    public static Equipment natal(PlayerClass type,String kingdom,int level){
        String base=weaponName(type,Rarity.COMMON);
        String word=base.contains("Staff")?"Staff":base.contains("Mace")?"Sceptre":base.contains("Daggers")?"Daggers":"Blade";
        return new Equipment("natal",KingdomData.kingdom(kingdom).words().natal()+" "+word,Slot.WEAPON,Rarity.EPIC,level,natalPower(level),0,WeaponAttribute.NONE);
    }
    public boolean crownArmour(){return slot==Slot.ARMOUR&&rarity==Rarity.LEGENDARY&&name.equals("Crownfire plate");}
    public String effectDescription(){
        if(natal())return "Bonded: its power grows with your level. Heals 2% of your health after each victory.";
        if(slot==Slot.CHARM)return switch(name){
            case "Jade talisman" -> "Jade focus: +1 Insight on every boss victory.";
            case "Sword-spirit pendant" -> "Sword spirit: +2 attack.";
            case "Cloudglass bead" -> "Cloud luck: a 20% chance of a potion after a victory.";
            case "Holy symbol" -> "Blessing: heal 5% of your health after each victory.";
            case "Elk-bone charm" -> "Old strength: heal 5% of your health after each victory.";
            case "Amber fang" -> "Trader's luck: bonus coins after each victory.";
            case "Owl-feather knot" -> "Keen eye: a 20% chance of a potion after a victory.";
            case "Prayer beads" -> "Offering: bonus coins after each victory.";
            case "Saint's relic" -> "Relic light: heal 3% after a victory, 10% after a boss.";
            default -> "A charm.";};
        return crownArmour()?"Ember bulwark: while guarded, take 15% less incoming non-true damage and recover 2 resource per hit. Unguarded, take 10% more non-true damage.":attribute.description();}
    /** A charm adds half its power to attack and half to defence. Found on bosses; one slot, a few named pieces per kingdom. */
    public static Equipment charm(Random random,int level,String kingdom){
        List<String> names=KingdomData.kingdom(kingdom).words().charms();
        return new Equipment(UUID.randomUUID().toString(),names.get(random.nextInt(names.size())),Slot.CHARM,level>=31?Rarity.EPIC:Rarity.RARE,level,4+level/2,0,WeaponAttribute.NONE);
    }
    public int value() { return 2 + level + rarity.ordinal() * 4 + upgrades * 2; }
    public int upgradeCost() { return 15 + level * 3 + upgrades * 15; }
    public Equipment upgrade() {
        if(upgrades == 5) throw new IllegalArgumentException("This item is fully upgraded.");
        return new Equipment(id,name,slot,rarity,level,power+2,upgrades+1,attribute);
    }
    public static String weaponName(PlayerClass type,Rarity rarity) {
        String[] names=switch(type){
            case WARRIOR -> new String[]{"Iron Longsword","Runebound Edge","Dawnbringer","Crownfire Longsword"};
            case MAGE -> new String[]{"Ashwood Staff","Runebound Staff","Starfire Staff","Crownfire Staff"};
            case CLERIC -> new String[]{"Iron Mace","Sanctified Mace","Dawnkeeper's Sceptre","Crownfire Sceptre"};
            case ROGUE -> new String[]{"Iron Daggers","Nightsteel Daggers","Whisperfangs","Crownfire Daggers"};
        };return names[rarity.ordinal()];
    }
    public static Equipment regionalDrop(Random random,int playerLevel,boolean boss,PlayerClass type,Area area){
        int level=Math.max(area.getMinLevel(),Math.min(area.getMaxLevel(),playerLevel));Equipment base=drop(random,level,boss,type);
        String prefix=Campaign.region(area).gearPrefix();
        return new Equipment(base.id(),prefix+" "+base.name(),base.slot(),base.rarity(),level,base.power(),base.upgrades(),base.attribute());
    }
    public static Equipment drop(Random random, int level, boolean boss) {
        return drop(random,level,boss,PlayerClass.WARRIOR);
    }
    public static Equipment drop(Random random,int level,boolean boss,PlayerClass type) {
        Slot slot = random.nextBoolean() ? Slot.WEAPON : Slot.ARMOUR;
        int roll = random.nextInt(100);
        Rarity rarity = boss ? (level>=31 && roll<8 ? Rarity.EPIC : Rarity.RARE) : level>=31&&roll<2 ? Rarity.EPIC : level>=5&&roll<22 ? Rarity.RARE : Rarity.COMMON;
        String[] armour = {"Traveler's Coat", "Warden's Mail", "Dragonscale Mantle"};
        String name = slot == Slot.WEAPON ? weaponName(type,rarity) : armour[rarity.ordinal()];
        WeaponAttribute attribute=slot==Slot.WEAPON&&rarity!=Rarity.COMMON?WeaponAttribute.values()[1+random.nextInt(level>=31?5:3)]:WeaponAttribute.NONE;
        return new Equipment(UUID.randomUUID().toString(),name,slot,rarity,level,2+level/2+rarity.ordinal()*3,0,attribute);
    }
}
