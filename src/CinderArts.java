import java.util.*;

/**
 * Cindergard class mechanics (docs/NEW_AREAS.md section 1). Passive on the usual buttons; they only add to plain play.
 *  Holy Knight, Oath: one of three oaths, kept by how you fight; a kept oath gives Faith and a heal on victory.
 *  Flamebinder, Kindling: fire leaves embers on the foe; a pale-flame hit shatters them.
 *  Priest, Sanctity: healing and perfect dodges fill a light; when full your next holy blow lands twice.
 *  Inquisitor, Mark of the Pyre: strikes stack marks; a heavy finisher burns them all.
 * State for one fight lives in rt:cin* flags; the chosen oath is the flag oath:NAME.
 */
final class CinderArts {
    private CinderArts(){}
    static final List<String> OATHS=List.of("first","stand","sober");
    static final int EMBERS_MAX=3,LIGHT_MAX=2,MARKS_MAX=5,OATH_FAITH=1,OATH_HEAL_PERCENT=10;
    static final double FIRST_BLOW=1.5,EMBER_SHARE=.2,MARK_SHARE=.1;

    static boolean on(Set<String> flags){return Kingdoms.from(flags,"cindergard");}
    private static boolean is(Set<String> flags,PlayerClass type,PlayerClass want){return type==want&&on(flags);}
    static int count(Set<String> flags,String key){return (int)RealTime.get(flags,"cin"+key);}
    private static void count(Set<String> flags,String key,int n){RealTime.set(flags,"cin"+key,n);}

    static String oath(Set<String> flags){return flags.stream().filter(f->f.startsWith("oath:")).map(f->f.substring(5)).findFirst().orElse("first");}
    static String swear(String value,PlayerClass type,Set<String> flags){
        CoopDungeon.require(is(flags,type,PlayerClass.WARRIOR),"Only a Holy Knight swears this oath.");
        CoopDungeon.require(OATHS.contains(value),"Choose an oath.");
        flags.removeIf(f->f.startsWith("oath:"));flags.add("oath:"+value);
        return switch(value){case "first"->"Oath of the First Blow: strike before you are struck.";case "stand"->"Oath to Stand: never fall below half health.";default->"Oath of the Plain Road: win without a potion.";};
    }
    /** The multiple for a plain or charged strike: a Knight sworn to the first blow opens hard. */
    static double strikeScale(Set<String> flags,PlayerClass type){
        return is(flags,type,PlayerClass.WARRIOR)&&oath(flags).equals("first")&&!flags.contains("rt:cinStruck")&&!flags.contains("rt:cinHurt")?FIRST_BLOW:1;
    }
    /** After any strike or technique that hurt the foe: the first of the fight is remembered. */
    static void struck(Set<String> flags){if(!flags.contains("rt:cinHurt"))flags.add("rt:cinStruck");else flags.add("rt:cinLate");}
    /** After the foe's blow has landed or missed. */
    static void foeBlow(Set<String> flags,Player p,boolean hurt){
        if(!on(flags))return;
        if(hurt)flags.add("rt:cinHurt");
        if(p.getHealth()*2<p.getMaxHealth())flags.add("rt:cinFell");
    }
    static void drank(Set<String> flags){if(on(flags))flags.add("rt:cinDrank");}

    /** A plain strike that landed: an Inquisitor leaves a mark. */
    static void mark(Set<String> flags,PlayerClass type){if(is(flags,type,PlayerClass.ROGUE))count(flags,"Marks",Math.min(MARKS_MAX,count(flags,"Marks")+1));}

    /** Extra damage a technique (or a finisher strike) sets off, with the line to say; empty when there is none. */
    record Burst(int damage,String line){}
    static Optional<Burst> technique(Set<String> flags,PlayerClass type,Moves.Info move,int dealt){
        if(!on(flags))return Optional.empty();
        if(type==PlayerClass.CLERIC&&move.role().equals("recovery")){light(flags,type);return Optional.empty();}
        if(dealt<=0)return Optional.empty();
        if(type==PlayerClass.MAGE){
            int embers=count(flags,"Embers");
            if(move.kind().equals("ice")&&embers>0){count(flags,"Embers",0);return Optional.of(new Burst(share(dealt,EMBER_SHARE*embers),"The embers shatter for "));}
            if(move.kind().equals("fire")||move.kind().equals("sky"))count(flags,"Embers",Math.min(EMBERS_MAX,embers+1));
        }
        if(type==PlayerClass.CLERIC&&move.kind().equals("pillar")&&count(flags,"Light")>=LIGHT_MAX){count(flags,"Light",0);return Optional.of(new Burst(dealt,"Your sanctity falls with it for "));}
        if(type==PlayerClass.ROGUE){
            if(move.role().equals("finisher")||move.role().equals("ultimate"))return burnMarks(flags,type,dealt);
            mark(flags,type);
        }
        return Optional.empty();
    }
    static Optional<Burst> burnMarks(Set<String> flags,PlayerClass type,int dealt){
        int marks=count(flags,"Marks");
        if(!is(flags,type,PlayerClass.ROGUE)||marks==0||dealt<=0)return Optional.empty();
        count(flags,"Marks",0);return Optional.of(new Burst(share(dealt,MARK_SHARE*marks),marks+" marks burn for "));
    }
    static void light(Set<String> flags,PlayerClass type){if(is(flags,type,PlayerClass.CLERIC))count(flags,"Light",Math.min(LIGHT_MAX,count(flags,"Light")+1));}
    private static int share(int dealt,double part){return Math.max(1,(int)Math.round(dealt*part));}

    static boolean kept(Set<String> flags){
        return switch(oath(flags)){case "first"->flags.contains("rt:cinStruck");case "stand"->!flags.contains("rt:cinFell");default->!flags.contains("rt:cinDrank");};
    }
    /** A won fight: a Knight's kept oath is rewarded. Returns the line, or null. */
    static String victory(Set<String> flags,Player p){
        if(!is(flags,p.getPlayerClass(),PlayerClass.WARRIOR)||!kept(flags))return null;
        Ranks.addFaith(flags,OATH_FAITH);p.heal(Math.max(1,p.getMaxHealth()*OATH_HEAL_PERCENT/100));
        return "Oath kept: +"+OATH_FAITH+" Faith.";
    }
}
