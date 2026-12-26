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
    /** Network slack: a press that arrives this much before its timer is ready still counts, so lag never eats a swing. */
    static final long SLACK=150;
    static final long SWING=450, DODGE_COOLDOWN=650, POTION=1500, ABILITY_LOCK=700, MIN_COOLDOWN=1500;
    /** A fight left alone this long restarts its clock instead of resolving a pile of missed strikes. */
    static final long STALE=12000;
    /** Swings are quick and light; a counter after a perfect dodge hits much harder. */
    static final double SWING_SCALE=.15, COUNTER=4;
    /** Swings within COMBO_WINDOW of each other chain; every third is a finisher that hits FINISHER times as hard.
     *  Base damage is set so a steady chain deals what the old even swings did: (1+1+1.6)/3 x .15 per 450 ms. */
    static final long COMBO_WINDOW=1100;static final double FINISHER=1.6;
    /** Each class strikes to its own beat, the last blow of the chain the big one. Every chain averages the same per swing,
     *  so none is stronger while it holds: a Mage lands the big one often, a Rogue saves a bigger one for five in a row. */
    static double[] rhythm(PlayerClass type){
        return switch(type){case WARRIOR->new double[]{.9,.9,1.8};case MAGE->new double[]{.95,1.45};case CLERIC->new double[]{1,1,FINISHER};case ROGUE->new double[]{1,1,1,1,2};};
    }
    /** Count this swing into the chain; returns its place (1 to length). */
    static int chain(Set<String> flags,long now,int length){
        long last=get(flags,"lastSwing");int c=last>0&&now-last<=COMBO_WINDOW?(int)get(flags,"combo")%length+1:1;
        set(flags,"combo",c);set(flags,"lastSwing",now);return c;
    }
    static int chain(Set<String> flags,long now){return chain(flags,now,3);}

    /** One signature rule per region: how forgiving the dodge window is, and how hard a counter hits. */
    record Rule(long window,double counter,String text){}
    static Rule rule(Area a){
        if(a==null)return new Rule(WINDOW,COUNTER,"");
        return switch(a){
            case WHISPERING_WOODS -> new Rule(520,COUNTER,"The woods forgive: a wide dodge window.");
            case STONEFANG_CAVES -> new Rule(420,COUNTER+.6,"Tight tunnels: a narrow dodge, a sharper counter.");
            case FORGOTTEN_RUINS -> new Rule(450,COUNTER+1.2,"Old wards: counters hit much harder.");
            case DRAGONS_SPIRE -> new Rule(400,COUNTER+.8,"Dragon heat: very little time to dodge, big counters.");
            case CLOUDFOOT_VALLEY -> new Rule(520,COUNTER,"The valley is gentle: a wide dodge window.");
            case JADE_RIVER_GORGES -> new Rule(440,COUNTER+.6,"The river pulls at you: a small window, a good counter.");
            case SECT_PEAKS -> new Rule(420,COUNTER+1.2,"Sect duels: precise dodges, devastating counters.");
            case HEAVENS_RIDGE -> new Rule(380,COUNTER+.8,"Thin air: almost no slack, large counters.");
            case MOSSFALL_WOOD -> new Rule(520,COUNTER,"Soft moss underfoot: a wide dodge window.");
            case WINDSEA_PLAINS -> new Rule(440,COUNTER+.6,"Open ground: less room to dodge, a sharper counter.");
            case WHITEPINE_TAIGA -> new Rule(420,COUNTER+1.2,"Deep snow: precise dodges, hard counters.");
            case HEARTWOOD -> new Rule(380,COUNTER+.8,"The roots move under you: almost no slack, large counters.");
        };
    }
    /** Flow: strikes build up to FLOW_MAX pips; techniques spend them. A perfect dodge and a counter give extra. An ultimate takes a full bar and can be used once per fight. */
    static final int FLOW_MAX=3;
    /** A charged strike: costs 1 Flow, hits three times as hard as a swing, and locks you a little longer. */
    static final double CHARGE_SCALE=.2*3;static final long CHARGE_LOCK=900;
    /** Boss spiritual shield: this share of max health must be broken first; finishers and ultimates break it twice as fast; it never regenerates. */
    static final int SHIELD_PERCENT=20;
    static int shield(Set<String> flags){return (int)get(flags,"shield");}
    static int flow(Set<String> flags){return (int)get(flags,"flow");}
    static void addFlow(Set<String> flags,int n){set(flags,"flow",Math.max(0,Math.min(FLOW_MAX,flow(flags)+n)));}
    static long beat(Enemy e){return e.isBoss()?BOSS_BEAT:BEAT;}
    /** Enemy attacks have their own rhythm: a quick jab comes sooner with a short wind-up, a heavy blow or a charge
     *  takes longer to come and is telegraphed for longer. Moves that deal no damage keep the plain beat. */
    static final long QUICK_SOONER=250, HEAVY_LATER=500, MIN_GAP=1200;
    static boolean heavy(Enemy.Move m){return m==Enemy.Move.HEAVY||m==Enemy.Move.CHARGE||m==Enemy.Move.DIVE;}
    static long gapBefore(Enemy e,Enemy.Move next){
        long b=beat(e);
        if(heavy(next))return b+HEAVY_LATER;
        if(next==Enemy.Move.ATTACK)return Math.max(MIN_GAP,b-QUICK_SOONER);
        return b;
    }
    /** How long the wind-up shows before the blow lands (ms). */
    static long tell(Enemy.Move m){return heavy(m)?900:m==Enemy.Move.ATTACK?500:650;}
    /** Stagger: STAGGER_HITS strikes landed between two enemy blows knock a regular foe off balance once, pushing its next blow back. Bosses stagger only when their spirit shield breaks. */
    /** The second blow of a two-hit combo lands this long after the first (room for the reply to arrive and a second dodge). */
    static final long FOLLOW=700;
    static final int STAGGER_HITS=3;static final long STAGGER_MS=600;
    /** Count a landed strike; returns true when it staggers the foe. */
    static boolean landHit(Set<String> flags,Enemy e){
        set(flags,"hits",get(flags,"hits")+1);
        if(e.isBoss()||flags.contains("rt:stag")||get(flags,"hits")<STAGGER_HITS)return false;
        flags.add("rt:stag");set(flags,"strike",get(flags,"strike")+STAGGER_MS);return true;
    }
    /** A new exchange starts after each enemy blow. */
    static void newExchange(Set<String> flags){set(flags,"hits",0);flags.remove("rt:stag");}
    static long get(Set<String> flags,String key){
        String p="rt:"+key+":";
        for(String f:flags)if(f.startsWith(p))try{return Long.parseLong(f.substring(p.length()));}catch(NumberFormatException e){return 0;}
        return 0;
    }
    static void set(Set<String> flags,String key,long value){String p="rt:"+key+":";flags.removeIf(f->f.startsWith(p));flags.add(p+value);}
    static void clear(Set<String> flags){flags.removeIf(f->f.startsWith("rt:"));}
    /** A fight left alone restarts its timers, but keeps what the player earned or spent: Flow, the boss shield and the used ultimate. */
    private static final List<String> KEEP=List.of("rt:flow:","rt:shield:","rt:shieldInit:","rt:ult:","rt:art","rt:brk","rt:cin","rt:wild");
    static void restartClock(Set<String> flags){flags.removeIf(f->f.startsWith("rt:")&&KEEP.stream().noneMatch(f::startsWith));}
    private static long left(Set<String> flags,String key,long plus,long now){long t=get(flags,key);return t==0?0:Math.max(0,t+plus-now);}

    /** Nine Peaks class mechanics (docs/NINE_PEAKS_CLASSES.md). Passive and simple: they only add to plain strike-and-dodge play.
     *  Swordsman, Sword Intent: every third clean strike in a row adds a sword-qi arc (double damage); being hit resets the count.
     *  Assassin, Vanish: a perfect dodge hides you; the next strike from hiding hits half again as hard.
     *  Monk, Iron Body: any dodged blow builds 1 Flow. */
    static final int INTENT_EVERY=3;static final double INTENT_SCALE=2, VANISH_SCALE=1.5;
    static boolean peaks(Set<String> flags){return Kingdoms.from(flags,"ninepeaks");}
    /** The damage multiplier the class adds to this strike. */
    static double classStrike(Set<String> flags,PlayerClass type){
        if(!peaks(flags))return 1;
        if(type==PlayerClass.WARRIOR&&get(flags,"intent")+1>=INTENT_EVERY)return INTENT_SCALE;
        if(type==PlayerClass.ROGUE&&flags.contains("rt:hidden"))return VANISH_SCALE;
        return 1;
    }
    /** After a strike lands: count Sword Intent, leave hiding. Returns the line to show, if any. */
    static Optional<String> afterClassStrike(Set<String> flags,PlayerClass type,double scale){
        if(!peaks(flags))return Optional.empty();
        if(type==PlayerClass.WARRIOR){if(scale>=INTENT_SCALE){set(flags,"intent",0);return Optional.of("Sword Intent! A sword-qi arc cuts through.");}set(flags,"intent",get(flags,"intent")+1);}
        if(type==PlayerClass.ROGUE&&flags.remove("rt:hidden"))return Optional.of("From the shadows!");
        return Optional.empty();
    }
    /** After the foe swings a real blow: a hit breaks Sword Intent; a perfect dodge hides an Assassin; any dodge feeds a Monk's Flow. */
    static Optional<String> afterEnemyBlow(Set<String> flags,PlayerClass type,boolean evaded,boolean perfect){
        if(!peaks(flags))return Optional.empty();
        if(type==PlayerClass.WARRIOR&&!evaded)set(flags,"intent",0);
        if(type==PlayerClass.ROGUE&&perfect){flags.add("rt:hidden");return Optional.of("You vanish into the shadows.");}
        if(type==PlayerClass.CLERIC&&evaded&&!perfect){addFlow(flags,1);return Optional.of("Iron Body: the blow feeds your Flow.");}
        return Optional.empty();
    }

    /** Taoist, Seals: a technique that hurts the foe leaves a talisman on it. Talismans go off when the foe attacks, after
     *  SEAL_MS, or early with your next strike. Up to SEAL_MAX wait at once, and several going off together hit harder. */
    static final int SEAL_MAX=3;static final long SEAL_MS=3000;static final double SEAL_SHARE=.25, SEAL_TOGETHER=.2;
    static int seals(Set<String> flags){return (int)get(flags,"seals");}
    static void placeSeal(Set<String> flags,PlayerClass type,int dealt,long now){
        if(!peaks(flags)||type!=PlayerClass.MAGE||dealt<=0||seals(flags)>=SEAL_MAX)return;
        set(flags,"seals",seals(flags)+1);set(flags,"sealPow",get(flags,"sealPow")+Math.max(1,Math.round(dealt*SEAL_SHARE)));set(flags,"sealAt",now+SEAL_MS);
    }
    static boolean sealsDue(Set<String> flags,long now){return seals(flags)>0&&now>=get(flags,"sealAt");}
    /** Set off every waiting talisman and return the damage (0 when there are none). */
    static int burstSeals(Set<String> flags){
        int n=seals(flags);if(n==0)return 0;
        int damage=(int)Math.round(get(flags,"sealPow")*(1+SEAL_TOGETHER*(n-1)));
        for(String k:List.of("seals","sealPow","sealAt"))flags.removeIf(f->f.startsWith("rt:"+k+":"));
        return damage;
    }

    /** What the client needs to draw the fight: how long until each timer is ready. */
    static Map<String,Object> view(Set<String> flags,Enemy enemy,int round,List<Ability> abilities,long now,Area area){
        Map<String,Object> v=new LinkedHashMap<>();
        long strike=get(flags,"strike");
        v.put("started",strike>0);
        v.put("strikeIn",strike==0?FIRST:Math.max(0,strike-now));
        v.put("beat",beat(enemy));
        Enemy.Move next=enemy.move(round);
        v.put("flow",flow(flags));v.put("shield",shield(flags));v.put("shieldMax",enemy.isBoss()?Math.max(1,enemy.getMaxHealth()*SHIELD_PERCENT/100):0);v.put("flowMax",FLOW_MAX);v.put("ultUsed",get(flags,"ult")>0);
        v.put("next",next.name());v.put("dangerous",CombatEngine.damaging(next));boolean marked=BreakSystem.marked(flags,round)&&CombatEngine.damaging(next);v.put("marked",marked);v.put("tell",flags.contains("rt:follow")?FOLLOW-50:marked?BreakSystem.MARK_TELL:tell(next));v.put("twoHit",next==Enemy.Move.FRENZY);v.put("heavy",heavy(next));v.put("staggered",flags.contains("rt:stag"));v.put("hits",get(flags,"hits"));
        v.put("swingIn",left(flags,"swing",0,now));
        v.put("dodgeIn",left(flags,"dodge",DODGE_COOLDOWN,now));
        v.put("potionIn",left(flags,"potion",0,now));
        Map<String,Long> cd=new LinkedHashMap<>();
        for(Ability a:abilities)cd.put(a.id(),left(flags,"cd:"+a.id(),0,now));
        v.put("cooldowns",cd);
        v.put("counter",flags.contains("rt:open"));
        v.put("window",rule(area).window());v.put("rule",rule(area).text());
        v.put("working",flags.contains("rt:work"));
        v.put("wave",RouteHazard.value(flags,"wave",0));
        v.put("combo",get(flags,"combo"));v.put("embers",CinderArts.count(flags,"Embers"));v.put("light",CinderArts.count(flags,"Light"));v.put("marks",CinderArts.count(flags,"Marks"));if(BreakSystem.on(flags)){v.put("brk",BreakSystem.meter(flags));v.put("brkMax",BreakSystem.max(enemy));v.put("down",BreakSystem.down(flags));}v.put("intent",get(flags,"intent"));v.put("seals",seals(flags));v.put("blades",ArtTiers.blades(flags));v.put("sword",ArtTiers.swordStrikes(flags));v.put("hidden",flags.contains("rt:hidden"));
        return v;
    }
}
