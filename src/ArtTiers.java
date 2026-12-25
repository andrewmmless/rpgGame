import java.util.*;

/**
 * Nine Peaks class arts (docs/NINE_PEAKS_CLASSES.md): the class's first strike technique grows with use, and each
 * mastery tier changes how the move behaves. Passive: the same button, no menu, and it only adds to plain play.
 * The evolved form of the technique counts as the same art, and so do its uses.
 * Built so far: the Swordsman's Cloud-Cutting Sword.
 * The state of a fight's floating sword and sword ring lives in rt:art* flags.
 */
final class ArtTiers {
    private ArtTiers(){}
    /** Stars needed for each tier: Novice, Adept, Expert, Master, Grandmaster, Supreme. */
    private static final int[] STARS={0,2,4,6,8,10};
    static final int NOVICE=0,ADEPT=1,EXPERT=2,MASTER=3,GRANDMASTER=4,SUPREME=5;
    private static final String[] TIER={"Novice","Adept","Expert","Master","Grandmaster","Supreme"};
    private static final String[] SWORD={"Rising Crescent","Crossing Crescents","Piercing Cloud","Floating Sword","Sword Ring","Homing Blades"};
    static final double CROSS=.25, PIERCE=.2, FLOAT=.1, HOMING=.3;
    static final int FLOAT_STRIKES=3, BLADES=3;

    private static List<String> ids(PlayerClass type){return type==PlayerClass.WARRIOR?List.of("ko_slash","evo_rending"):List.of();}
    static boolean isArt(Set<String> flags,PlayerClass type,String id){return RealTime.peaks(flags)&&ids(type).contains(id);}
    static int stars(Set<String> flags,PlayerClass type){int uses=0;for(String id:ids(type))uses+=Moves.uses(flags,id);return Math.min(10,uses/6);}
    private static int tierAt(int stars){int t=0;while(t<STARS.length-1&&stars>=STARS[t+1])t++;return t;}
    static int tier(Set<String> flags,PlayerClass type){return tierAt(stars(flags,type));}
    /** The art's name at the hero's tier, or null when the id is not their class art. */
    static String name(String id,Set<String> flags){
        for(PlayerClass t:PlayerClass.values())if(ids(t).contains(id))return (MasteryArts.isEvo(id)?"Keen ":"")+SWORD[tier(flags,t)];
        return null;
    }
    /** Said once, when a use lifts the art into a new tier. */
    static String grew(int before,int after){
        return after>before?"Mastery! Your sword art reaches "+TIER[after]+": "+SWORD[after]+".":null;
    }
    /** The extra hits that follow the art at once: {damage, 1 if it ignores armour}. */
    static List<int[]> followUps(int tier,int dealt){
        List<int[]> out=new ArrayList<>();if(dealt<=0)return out;
        if(tier>=ADEPT)out.add(new int[]{part(dealt,CROSS),0});
        if(tier>=EXPERT)out.add(new int[]{part(dealt,PIERCE),1});
        return out;
    }
    private static int part(int dealt,double share){return Math.max(1,(int)Math.round(dealt*share));}
    /** Master: a floating sword strikes with the foe's next blows. Grandmaster: once a fight, a ring of blades. */
    static void arm(Set<String> flags,int tier,int dealt){
        if(dealt<=0)return;
        if(tier>=MASTER){RealTime.set(flags,"artSword",FLOAT_STRIKES);RealTime.set(flags,"artSwordPow",part(dealt,FLOAT));}
        if(tier>=GRANDMASTER&&!flags.contains("rt:artRing:1")){
            flags.add("rt:artRing:1");RealTime.set(flags,"artBlades",BLADES);
            if(tier>=SUPREME)RealTime.set(flags,"artBladePow",part(dealt,HOMING));
        }
    }
    static int swordStrikes(Set<String> flags){return (int)RealTime.get(flags,"artSword");}
    static int blades(Set<String> flags){return (int)RealTime.get(flags,"artBlades");}
    /** The floating sword's strike as the foe attacks: its damage, or 0 when it is gone. */
    static int swordStrike(Set<String> flags){
        int left=swordStrikes(flags);if(left<=0)return 0;
        RealTime.set(flags,"artSword",left-1);return (int)RealTime.get(flags,"artSwordPow");
    }
    /** A blade takes the blow. Returns the damage it then flies back with (0 below Supreme), or -1 with no blade. */
    static int block(Set<String> flags){
        int left=blades(flags);if(left<=0)return -1;
        RealTime.set(flags,"artBlades",left-1);return (int)RealTime.get(flags,"artBladePow");
    }
}
