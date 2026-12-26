import java.util.*;

/**
 * The Wilds (docs/NEW_AREAS.md section 3): the companion every Wilds hero walks with, and the four class mechanics.
 * All of it is passive on the usual buttons; plain strike-and-dodge play uses it without opening a menu.
 *  Companion (wolf, hawk or bear): every third strike that lands, it joins in. Wolf bites hardest, a hawk builds Flow,
 *  a bear's presence heals a little. It grows with your Season: pup, young, grown, elder.
 *  Commands, set in town: attack (the default), guard (it takes a blow meant for you, then needs eight more to recover)
 *  or fetch (it brings back coins after a win). Guarding and fetching halve its own strikes.
 *  Hunter (ROGUE), Tracking: three clean strikes find a weak spot; the next technique hits it for half again.
 *  Warden (WARRIOR), Thornskin: a blow that reaches you is answered by thorns.
 *  Shaman (CLERIC), Gathering storm: every third technique calls lightning and mends a little.
 *  Beastmaster (MAGE), Pack: the companion hits half again as hard, and lunges after your techniques.
 */
final class WildArts {
    private WildArts(){}
    static final List<String> BEASTS=List.of("wolf","hawk","bear");
    static final List<String> AGES=List.of("pup","young","grown","elder");
    static final int EVERY=3,TRACK_NEEDED=3,STORM_NEEDED=3;
    static final double WOLF=.45,OTHER=.3,PACK=1.3,AGE_STEP=.15,LUNGE=.2,SPOT=.5,THORNS=.12,STORM=1.0;
    static final List<String> ORDERS=List.of("attack","guard","fetch");
    static final int GUARD_REST=8;static final double BUSY=.5;
    static final int BEAR_HEAL_PERCENT=2,STORM_HEAL_PERCENT=4;

    static boolean on(Set<String> flags){return Kingdoms.from(flags,"wilds");}
    static String beast(Set<String> flags){return BEASTS.stream().filter(b->flags.contains("beast:"+b)).findFirst().orElse("wolf");}
    /** 0 pup, 1 young, 2 grown, 3 elder: two Seasons grown, four elder. */
    static int age(Set<String> flags){int season=Ascension.tier(flags);return season>=4?3:season>=2?2:season;}

    static String choose(String kind,Set<String> flags){
        CoopDungeon.require(on(flags),"Only the Wilds raise companions.");
        CoopDungeon.require(BEASTS.contains(kind),"Choose the wolf, the hawk or the bear.");
        CoopDungeon.require(!kind.equals(beast(flags)),"Your "+kind+" is already at your side.");
        flags.removeIf(f->f.startsWith("beast:"));flags.add("beast:"+kind);
        return "Your "+kind+" comes to your side.";
    }

    static String order(Set<String> flags){return ORDERS.stream().filter(o->flags.contains("beastdo:"+o)).findFirst().orElse("attack");}
    static String command(String order,Set<String> flags){
        CoopDungeon.require(on(flags),"Only the Wilds raise companions.");
        CoopDungeon.require(ORDERS.contains(order),"Tell it to attack, guard or fetch.");
        flags.removeIf(f->f.startsWith("beastdo:"));flags.add("beastdo:"+order);
        return "Your "+beast(flags)+switch(order){case "guard"->" will stand in front of you.";case "fetch"->" will search the ground after each win.";default->" will go for the throat.";};
    }
    /** A real blow is about to land. True when the companion takes it. */
    static boolean guards(Set<String> flags){
        if(!on(flags)||!order(flags).equals("guard"))return false;
        int rest=count(flags,"Rest");if(rest>0){count(flags,"Rest",rest-1);return false;}
        count(flags,"Rest",GUARD_REST);return true;
    }
    /** Coins it brings back after a win (0 unless it was told to fetch). */
    static int fetched(Set<String> flags,Player p){return on(flags)&&order(flags).equals("fetch")?3+p.getLevel()/2:0;}

    /** Damage something sets off, with the line to say. */
    record Burst(int damage,String line){}
    private static int count(Set<String> flags,String key){return (int)RealTime.get(flags,"wild"+key);}
    private static void count(Set<String> flags,String key,int n){RealTime.set(flags,"wild"+key,n);}
    private static int share(double amount){return Math.max(1,(int)Math.round(amount));}

    /** After a strike that hurt the foe: the class counts it, and every third the companion joins in. */
    static List<Burst> struck(Set<String> flags,Player p){
        List<Burst> out=new ArrayList<>();if(!on(flags))return out;
        if(p.getPlayerClass()==PlayerClass.ROGUE)count(flags,"Track",Math.min(TRACK_NEEDED,count(flags,"Track")+1));
        int n=count(flags,"Beast")+1;
        if(n<EVERY){count(flags,"Beast",n);return out;}
        count(flags,"Beast",0);
        String beast=beast(flags);double part=(beast.equals("wolf")?WOLF:OTHER)*(1+AGE_STEP*age(flags))*(p.getPlayerClass()==PlayerClass.MAGE?PACK:1)*(order(flags).equals("attack")?1:BUSY);
        if(beast.equals("hawk"))RealTime.addFlow(flags,1);
        if(beast.equals("bear"))p.heal(Math.max(1,p.getMaxHealth()*BEAR_HEAL_PERCENT/100));
        out.add(new Burst(share(p.getAttackPower()*part),"Your "+beast+" strikes for "));
        return out;
    }
    /** After a technique that hurt the foe for {@code dealt}. */
    static Optional<Burst> technique(Set<String> flags,Player p,int dealt){
        if(!on(flags)||dealt<=0)return Optional.empty();
        switch(p.getPlayerClass()){
            case ROGUE -> {if(count(flags,"Track")>=TRACK_NEEDED){count(flags,"Track",0);return Optional.of(new Burst(share(dealt*SPOT),"The weak spot gives: "));}}
            case CLERIC -> {int n=count(flags,"Storm")+1;
                if(n<STORM_NEEDED){count(flags,"Storm",n);break;}
                count(flags,"Storm",0);p.heal(Math.max(1,p.getMaxHealth()*STORM_HEAL_PERCENT/100));return Optional.of(new Burst(share(p.getAttackPower()*STORM),"The storm breaks: lightning strikes for "));}
            case MAGE -> {return Optional.of(new Burst(share(dealt*LUNGE),"Your "+beast(flags)+" lunges for "));}
            default -> {}
        }
        return Optional.empty();
    }
    /** What a blow that reached you costs the foe (0 unless you are a Warden). */
    static int thorns(Set<String> flags,Player p,boolean hurt){return on(flags)&&hurt&&p.getPlayerClass()==PlayerClass.WARRIOR&&!p.isDead()?share(p.getAttackPower()*THORNS):0;}

    static Map<String,Object> view(Set<String> flags){
        if(!on(flags))return null;
        return Map.of("beast",beast(flags),"age",AGES.get(age(flags)),"all",BEASTS,"order",order(flags));
    }
}
