import java.util.*;

/**
 * Timing for real-time fights, used for every fight. The enemy strikes on a clock; the player swings,
 * dodges and uses techniques whenever their own timers allow. The state lives in rt:* flags, so it
 * survives the save that follows every command. The server's clock decides everything; the client only
 * draws what the timers say.
 */
final class RealTime {
    private RealTime(){}
    /** Time between enemy strikes (ms), and the delay before the first one. */
    static final long BEAT=1800, BOSS_BEAT=1600, FIRST=2400;
    /** A strike is resolved GRACE ms after it lands, so a dodge already on its way still counts. */
    static final long GRACE=250;
    /** A dodge avoids a strike that lands up to WINDOW ms later; within PERFECT ms it also opens a counter. */
    static final long WINDOW=450, PERFECT=180;
    static final long SWING=500, DODGE_COOLDOWN=650, POTION=1500, ABILITY_LOCK=1000, MIN_COOLDOWN=1500;
    /** A fight left alone this long restarts its clock instead of resolving a pile of missed strikes. */
    static final long STALE=12000;
    /** Swings are quick and light; a counter after a perfect dodge hits much harder. */
    static final double SWING_SCALE=.2, COUNTER=3;

    static long beat(Enemy e){return e.isBoss()?BOSS_BEAT:BEAT;}
    static long get(Set<String> flags,String key){
        String p="rt:"+key+":";
        for(String f:flags)if(f.startsWith(p))try{return Long.parseLong(f.substring(p.length()));}catch(NumberFormatException e){return 0;}
        return 0;
    }
    static void set(Set<String> flags,String key,long value){String p="rt:"+key+":";flags.removeIf(f->f.startsWith(p));flags.add(p+value);}
    static void clear(Set<String> flags){flags.removeIf(f->f.startsWith("rt:"));}
    private static long left(Set<String> flags,String key,long plus,long now){long t=get(flags,key);return t==0?0:Math.max(0,t+plus-now);}

    /** What the client needs to draw the fight: how long until each timer is ready. */
    static Map<String,Object> view(Set<String> flags,Enemy enemy,int round,List<Ability> abilities,long now){
        Map<String,Object> v=new LinkedHashMap<>();
        long strike=get(flags,"strike");
        v.put("started",strike>0);
        v.put("strikeIn",strike==0?FIRST:Math.max(0,strike-now));
        v.put("beat",beat(enemy));
        Enemy.Move next=enemy.move(round);
        v.put("next",next.name());v.put("dangerous",CombatEngine.damaging(next));
        v.put("swingIn",left(flags,"swing",0,now));
        v.put("dodgeIn",left(flags,"dodge",DODGE_COOLDOWN,now));
        v.put("potionIn",left(flags,"potion",0,now));
        Map<String,Long> cd=new LinkedHashMap<>();
        for(Ability a:abilities)cd.put(a.id(),left(flags,"cd:"+a.id(),0,now));
        v.put("cooldowns",cd);
        v.put("counter",flags.contains("rt:open"));
        v.put("window",WINDOW);
        v.put("working",flags.contains("rt:work"));
        v.put("wave",RouteHazard.value(flags,"wave",0));
        return v;
    }
}
