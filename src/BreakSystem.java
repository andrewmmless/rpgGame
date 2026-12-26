import java.util.*;

/**
 * Read, Break, Finish (docs/COMBAT.md). Good answers fill a foe's break bar; a full bar drops the foe and the next
 * strike is a finisher. Ordinary foes also break from plain strikes, so grinding stays quick; elites and bosses break
 * only from reading them: a parry, a counter, an interrupt, a charged strike or a technique.
 * A hero with the flag fight:plain keeps the old fights. State lives in rt:brk* flags.
 */
final class BreakSystem {
    private BreakSystem(){}
    static final String PLAIN="fight:plain";
    /** A strike parries a quick blow when it is pressed this close before it lands, after resting from striking. */
    static final long PARRY=450, PARRY_REST=1200, DOWN=1200;
    static final int SWING=12, CHARGED=30, TECHNIQUE=25, COUNTER=30, PARRIED=45, INTERRUPT=50;
    static final double FINISHER=.6;

    /** Marked ground: an elite's heavy blow, or a desperate boss's, falls on a patch of ground instead of on you. It hurts as
     *  much as before and a dodge still avoids it, but you can also just walk out. It then takes the foe STUCK to recover. */
    static final long MARK_TELL=1100, STUCK=900;static final int MARK_LEVEL=8, MARKED=30;
    /** Decided once, as the blow is planned, so a foe turning desperate cannot change ground already marked. */
    static void plan(Set<String> flags,Enemy e,int round){
        flags.removeIf(f->f.startsWith("rt:mark:")||f.startsWith("rt:out:"));
        if(!on(flags)||e.move(round)!=Enemy.Move.HEAVY||e.getLevel()<MARK_LEVEL)return;
        if(e.isElite()&&!e.isBoss()||e.desperate()&&e.move(round-1)!=Enemy.Move.HEAVY)RealTime.set(flags,"mark",round);
    }
    static boolean marked(Set<String> flags,int round){return round>0&&RealTime.get(flags,"mark")==round;}
    /** The hero stood outside the mark as the blow came down. */
    static boolean out(Set<String> flags,int round,long strike){return marked(flags,round)&&RealTime.get(flags,"out")>=strike-MARK_TELL/2;}

    static boolean on(Set<String> flags){return !flags.contains(PLAIN);}
    static int max(Enemy e){return e.isBoss()?160:e.isElite()?100:60;}
    static int meter(Set<String> flags){return (int)RealTime.get(flags,"brk");}
    static boolean down(Set<String> flags){return flags.contains("rt:brkDown");}
    static boolean quick(Enemy.Move m){return m==Enemy.Move.ATTACK||m==Enemy.Move.FRENZY;}

    /** Fill the bar; true when this is the blow that drops the foe. A downed foe's bar does not fill. */
    static boolean add(Set<String> flags,Enemy e,int amount){
        if(!on(flags)||amount<=0||down(flags)||e.getHealth()<=0)return false;
        int now=meter(flags)+amount;
        if(now<max(e)){RealTime.set(flags,"brk",now);return false;}
        RealTime.set(flags,"brk",max(e));flags.add("rt:brkDown");return true;
    }
    /** A plain strike fills only an ordinary foe's bar. */
    static int fromSwing(Enemy e){return e.isBoss()||e.isElite()?0:SWING;}
    /** Techniques do the same: an elite or a boss is not broken by spending every technique as it comes up. */
    static int fromTechnique(Enemy e){return e.isBoss()||e.isElite()?0:TECHNIQUE;}

    /** Note a swing: it can parry only if the hero had not just attacked, so mashing never parries. */
    static void swung(Set<String> flags,long now){
        long last=RealTime.get(flags,"brkAct");
        if(last==0||now-last>=PARRY_REST)RealTime.set(flags,"brkParry",now);
        acted(flags,now);
    }
    /** Any attack (charged strike, technique) also ends the rest a parry needs. */
    static void acted(Set<String> flags,long now){RealTime.set(flags,"brkAct",now);}
    static boolean parries(Set<String> flags,Enemy.Move m,long strike){
        long at=RealTime.get(flags,"brkParry");
        return on(flags)&&quick(m)&&at>0&&at>=strike-PARRY&&at<=strike+RealTime.GRACE;
    }
    /** The finisher: the damage multiple for this strike on a downed foe, or 0. Using it stands the foe back up. */
    static double finish(Set<String> flags){
        if(!flags.remove("rt:brkDown"))return 0;
        flags.removeIf(f->f.startsWith("rt:brk:"));return FINISHER;
    }
}
