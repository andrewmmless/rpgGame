import java.util.*;

/**
 * Nine Peaks class arts (docs/NINE_PEAKS_CLASSES.md): the class's first strike technique grows with use, and each
 * mastery tier changes how the move behaves. Passive: the same button, no menu, and it only adds to plain play
 * (the bell and the channelled storm of the design are automatic, since stances and held buttons are left out).
 * The evolved form of the technique counts as the same art, and so do its uses.
 * The state of a fight's helpers (floating sword, ring, bell, array, shadow) lives in rt:art* flags.
 */
final class ArtTiers {
    private ArtTiers(){}
    /** Stars needed for each tier: Novice, Adept, Expert, Master, Grandmaster, Supreme. */
    private static final int[] STARS={0,2,4,6,8,10};
    static final int NOVICE=0,ADEPT=1,EXPERT=2,MASTER=3,GRANDMASTER=4,SUPREME=5;
    private static final String[] TIER={"Novice","Adept","Expert","Master","Grandmaster","Supreme"};

    private record Art(String art,List<String> ids,String[] names){}
    private static final Map<PlayerClass,Art> ARTS=new EnumMap<>(Map.of(
        PlayerClass.WARRIOR,new Art("sword art",List.of("ko_slash","evo_rending"),new String[]{"Rising Crescent","Crossing Crescents","Piercing Cloud","Floating Sword","Sword Ring","Homing Blades"}),
        PlayerClass.CLERIC,new Art("body art",List.of("smite","evo_lance"),new String[]{"Iron Palm","Driving Palm","Mountain Ring","Golden Bell","Echoing Bell","Bell of Ruin"}),
        PlayerClass.MAGE,new Art("thunder scripture",List.of("fireball","evo_cinderstorm"),new String[]{"Thunder Talisman","Chained Thunder","Binding Seal","Five Element Array","Heaven's Mark","Storm Channel"}),
        PlayerClass.ROGUE,new Art("shadow art",List.of("backstab","evo_fangs"),new String[]{"Shadow Step","Smoke Step","Thousand Needles","Mist Veil","Shadow Double","Undying Shadow"})));

    static boolean isArt(Set<String> flags,PlayerClass type,String id){return RealTime.peaks(flags)&&ARTS.get(type).ids().contains(id);}
    static int stars(Set<String> flags,PlayerClass type){int uses=0;for(String id:ARTS.get(type).ids())uses+=Moves.uses(flags,id);return Math.min(10,uses/6);}
    static int tier(Set<String> flags,PlayerClass type){int s=stars(flags,type),t=0;while(t<STARS.length-1&&s>=STARS[t+1])t++;return t;}
    /** The art's name at the hero's tier, or null when the id is not a class art. */
    static String name(String id,Set<String> flags){
        for(var e:ARTS.entrySet())if(e.getValue().ids().contains(id))return (MasteryArts.isEvo(id)?"Keen ":"")+e.getValue().names()[tier(flags,e.getKey())];
        return null;
    }
    /** Said once, when a use lifts the art into a new tier. */
    static String grew(PlayerClass type,int before,int after){
        return after>before?"Mastery! Your "+ARTS.get(type).art()+" reaches "+TIER[after]+": "+ARTS.get(type).names()[after]+".":null;
    }

    /** A hit that follows the art at once. */
    record Hit(int damage,DamageType type,String line){}
    static List<Hit> followUps(PlayerClass c,int tier,int dealt){
        List<Hit> out=new ArrayList<>();if(dealt<=0)return out;
        switch(c){
            case WARRIOR->{
                if(tier>=ADEPT)out.add(new Hit(part(dealt,.25),DamageType.PHYSICAL,"A second arc crosses for "));
                if(tier>=EXPERT)out.add(new Hit(part(dealt,.2),DamageType.TRUE,"The crescent flies on through for "));
            }
            case CLERIC->{if(tier>=EXPERT)out.add(new Hit(part(dealt,.3),DamageType.PHYSICAL,"The shockwave ring strikes for "));}
            case MAGE->{
                if(tier>=ADEPT)out.add(new Hit(part(dealt,.25),DamageType.TRUE,"Lightning chains back for "));
                if(tier>=SUPREME)for(int i=0;i<3;i++)out.add(new Hit(part(dealt,.1),DamageType.TRUE,"The storm strikes for "));
            }
            case ROGUE->{if(tier>=EXPERT)out.add(new Hit(part(dealt,.3),DamageType.POISON,"Poisoned needles fan out for "));}
        }
        return out;
    }
    private static int part(int dealt,double share){return Math.max(1,(int)Math.round(dealt*share));}

    /** How much later the foe's next blow comes (ms): the Monk's palm drives it back, a field or mist slows it. */
    static long delay(PlayerClass c,int tier){
        return switch(c){case WARRIOR->0;case CLERIC->tier>=ADEPT?300:0;case MAGE->tier>=EXPERT?300:0;case ROGUE->tier>=MASTER?400:0;};
    }
    /** An Assassin's smoke from Adept: the next blow is weaker. */
    static boolean smoke(PlayerClass c,int tier){return c==PlayerClass.ROGUE&&tier>=ADEPT;}

    static final int FLOAT_STRIKES=3, ARRAY_STRIKES=5, BLADES=3;
    static final long BELL_EVERY=8000;
    /** The helpers each tier leaves behind after the art is used. */
    static void arm(Set<String> flags,PlayerClass c,int tier,int dealt,long now){
        if(dealt<=0)return;
        switch(c){
            case WARRIOR->{
                if(tier>=MASTER)helper(flags,FLOAT_STRIKES,part(dealt,.1));
                if(tier>=GRANDMASTER&&!flags.contains("rt:artRing")){flags.add("rt:artRing");guard(flags,BLADES,tier>=SUPREME?part(dealt,.3):0);}
            }
            case CLERIC->{
                if(tier>=MASTER&&now>=RealTime.get(flags,"artBellAt")){
                    RealTime.set(flags,"artBellAt",now+BELL_EVERY);
                    guard(flags,1,tier>=SUPREME?part(dealt,.5):tier>=GRANDMASTER?part(dealt,.25):0);
                }
            }
            case MAGE->{if(tier>=MASTER)helper(flags,ARRAY_STRIKES,part(dealt,.06));}
            case ROGUE->{if(tier>=GRANDMASTER)flags.add("rt:artDouble");}
        }
    }
    private static void helper(Set<String> flags,int strikes,int power){RealTime.set(flags,"artSword",strikes);RealTime.set(flags,"artSwordPow",power);}
    private static void guard(Set<String> flags,int blocks,int back){RealTime.set(flags,"artBlades",blocks);RealTime.set(flags,"artBladePow",back);}

    static int swordStrikes(Set<String> flags){return (int)RealTime.get(flags,"artSword");}
    static int blades(Set<String> flags){return (int)RealTime.get(flags,"artBlades");}
    /** The floating sword or the array striking as the foe attacks: its damage, or 0 when it is gone. */
    static int swordStrike(Set<String> flags){
        int left=swordStrikes(flags);if(left<=0)return 0;
        RealTime.set(flags,"artSword",left-1);return (int)RealTime.get(flags,"artSwordPow");
    }
    /** A blade or the bell takes the blow. Returns the damage it then sends back (maybe 0), or -1 with nothing to block. */
    static int block(Set<String> flags){
        int left=blades(flags);if(left<=0)return -1;
        RealTime.set(flags,"artBlades",left-1);return (int)RealTime.get(flags,"artBladePow");
    }
    /** Heaven's Mark: while a talisman waits on the foe, a Grandmaster's other techniques hit this much harder. */
    static int mark(PlayerClass c,int tier,int seals,int dealt){return c==PlayerClass.MAGE&&tier>=GRANDMASTER&&seals>0&&dealt>0?part(dealt,.15):0;}
    /** The Assassin's double repeating a move: once after the art, or at Supreme every technique for the whole fight. */
    static int echo(Set<String> flags,int tier,boolean technique,int dealt){
        if(dealt<=0||!flags.contains("rt:artDouble"))return 0;
        if(tier>=SUPREME)return technique?part(dealt,.3):0;
        flags.remove("rt:artDouble");return part(dealt,.5);
    }
}
