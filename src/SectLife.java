import java.util.*;

/**
 * Life in a Nine Peaks sect after you join: sect missions on the valley roads earn merit, the sect
 * treasury trades merit for spirit pills and manuals, and the Training Yard runs a five-round
 * tournament ladder. Flags: np:merit:N, np:task:&lt;id&gt;:N (one mission at a time), np:qi (a Qi pill
 * taken since the last expedition), np:pill:foundation, np:ladder:N (rounds won), np:bout
 * plus np:ladder:hp/resource/potions while a ladder bout runs.
 */
public final class SectLife {
    private SectLife(){}
    public static final int LADDER_ROUNDS=5,QI_INSIGHT=4,FOUNDATION_PERCENT=15,HEAVEN_LEVEL=40,CONCLAVE_EVERY=5;

    public record Task(String id,String name,String text,int route,int wins,int merit,int coins){}
    public static final List<Task> TASKS=List.of(
        new Task("wolf_dens","Clear the wolf dens","Wolves are taking the porters' mules on the Misty Stair. Win four fights there.",12,4,15,20),
        new Task("herb_carts","Guard the herb carts","Herb carts cross the Bamboo Sea at dawn. Win five fights there.",13,5,25,35),
        new Task("black_wind","Thin the Black Wind","What is left of the Black Wind still raids the pass. Win six fights there.",14,6,40,55));

    public record Ware(String id,String name,String text,int merit){}
    public static final List<Ware> WARES=List.of(
        new Ware("spirit_pill","Spirit Recovery Pill","Two potions' worth of healing in a bitter pill.",10),
        new Ware("qi_pill","Qi Gathering Pill","+"+QI_INSIGHT+" Insight. One per trip, like meditation.",15),
        new Ware("foundation_pill","Foundation Pill","Your next Heart Demon starts "+FOUNDATION_PERCENT+"% weaker. Hold one at a time.",30),
        new Ware("iron_root","Manual: Iron Root Stance","A rooted strike that stuns the enemy.",60),
        new Ware("falling_leaf","Manual: Falling Leaf Blade","Cuts that keep bleeding.",80));

    public record Rival(String name,String line,String win){}
    public static final List<Rival> LADDER=List.of(
        new Rival("Outer Disciple Gwon","‘The elders are watching. Try not to cry.’","Gwon sits down hard and laughs. ‘Fine. Fine!’"),
        new Rival("Iron Bell Novice Pyo","Pyo bows, then sets his feet like a temple bell.","Pyo rings, wobbles, and taps out."),
        new Rival("Crimson Lotus Seo-ah","‘My sect drinks from people like you.’ She smiles. It is not a joke.","Seo-ah wipes her mouth. ‘Next time.’"),
        new Rival("Hundred Venoms Doyun","Doyun's sleeves rattle. Something inside them is alive.","Doyun's needles scatter across the sand. The crowd cheers."),
        new Rival("Azure Crane Prodigy Baek","The yard goes quiet. Baek has not lost a bout in three years.","Baek lowers his sword. ‘Champion of the yard. Do not get comfortable.’"));

    static int value(Set<String> flags,String key){String p="np:"+key+":";return flags.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).max().orElse(0);}
    static void set(Set<String> flags,String key,int v){String p="np:"+key+":";flags.removeIf(f->f.startsWith(p));flags.add(p+v);}
    public static int merit(Set<String> flags){return value(flags,"merit");}
    public static int ladder(Set<String> flags){return value(flags,"ladder");}
    public static Task task(Set<String> flags){return TASKS.stream().filter(t->flags.stream().anyMatch(f->f.startsWith("np:task:"+t.id()+":"))).findFirst().orElse(null);}
    static int progress(Set<String> flags,Task t){return t==null?0:value(flags,"task:"+t.id());}

    private static void member(Set<String> flags){
        CoopDungeon.require(Cultivation.from(flags),"Only disciples of the Nine Peaks serve a sect.");
        CoopDungeon.require(Cultivation.sect(flags)!=null,"Join a sect at the Sect Hall first.");
    }

    public static String accept(String id,Set<String> flags,Set<String> cleared){
        member(flags);
        CoopDungeon.require(task(flags)==null,"Finish or hand in your current sect mission first.");
        Task t=TASKS.stream().filter(x->x.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Choose a sect mission."));
        CoopDungeon.require(SubArea.get(t.route()).unlocked(flags,cleared),"That road is not open to you yet.");
        set(flags,"task:"+t.id(),0);
        return "Sect mission: "+t.name()+". "+t.text();
    }

    public static String turnIn(Player p,Set<String> flags){
        member(flags);Task t=task(flags);
        CoopDungeon.require(t!=null,"You have no sect mission.");
        CoopDungeon.require(progress(flags,t)>=t.wins(),t.name()+": "+progress(flags,t)+"/"+t.wins()+" fights won.");
        flags.removeIf(f->f.startsWith("np:task:"));set(flags,"merit",merit(flags)+t.merit());p.addCoins(t.coins());
        return t.name()+" done. +"+t.merit()+" merit, +"+t.coins()+" coins.";
    }

    /** Counts a road victory toward the sect mission. Returns a line when it is complete. */
    public static String onVictory(int route,Set<String> flags){
        Task t=task(flags);if(t==null||t.route()!=route)return null;
        int n=progress(flags,t);if(n>=t.wins())return null;
        set(flags,"task:"+t.id(),n+1);
        return n+1==t.wins()?"Sect mission complete: "+t.name()+". Report to the Sect Hall.":t.name()+": "+(n+1)+"/"+t.wins()+".";
    }

    public static String buy(String id,Player p,Set<String> flags){
        member(flags);
        Ware w=WARES.stream().filter(x->x.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Choose something from the treasury."));
        boolean manual=Cultivation.MANUALS.stream().anyMatch(m->m.id().equals(w.id()));
        if(manual)CoopDungeon.require(!flags.contains("np:manual:"+w.id()),"You already know that manual.");
        if(w.id().equals("qi_pill"))CoopDungeon.require(!flags.contains("np:qi"),"Your meridians are still full. Head out, then take another.");
        if(w.id().equals("foundation_pill"))CoopDungeon.require(!flags.contains("np:pill:foundation"),"You already hold a Foundation Pill.");
        if(w.id().equals("spirit_pill"))CoopDungeon.require(p.getPotions()<=97,"Your pouch is full.");
        CoopDungeon.require(merit(flags)>=w.merit(),"You need "+w.merit()+" merit (you have "+merit(flags)+").");
        set(flags,"merit",merit(flags)-w.merit());
        return switch(w.id()){
            case "spirit_pill" -> {p.setPotions(p.getPotions()+2);yield "Spirit Recovery Pill: +2 potions.";}
            case "qi_pill" -> {flags.add("np:qi");Ascension.addInsight(flags,QI_INSIGHT);yield "Qi Gathering Pill: warmth spreads from your belly. +"+QI_INSIGHT+" Insight.";}
            case "foundation_pill" -> {flags.add("np:pill:foundation");yield "Foundation Pill: you will take it before your next Heart Demon.";}
            default -> {flags.add("np:manual:"+w.id());yield "Manual learned: "+w.name().replace("Manual: ","")+". "+w.text();}
        };
    }

    /** Called when a trip starts: pills refill like meditation. */
    public static void onDepart(Set<String> flags){flags.remove("np:qi");}

    /** Heart Demon health multiplier; uses up a held Foundation Pill. */
    public static double trialHealth(Set<String> flags){return flags.remove("np:pill:foundation")?1-FOUNDATION_PERCENT/100.0:1;}

    /** Heaven's Ladder: what a yard champion of level 40 climbs, one rank per win, without end. */
    public static int heaven(Set<String> flags){return value(flags,"heaven");}
    static boolean heavenOpen(Player p,Set<String> flags){return ladder(flags)>=LADDER_ROUNDS&&p.getLevel()>=HEAVEN_LEVEL;}
    private static boolean conclave(int rank){return rank%CONCLAVE_EVERY==0;}
    private static String heavenName(int rank){return conclave(rank)?"Conclave Elder":LADDER.get((rank-1)%LADDER.size()).name();}
    /** Strength comes from the rank alone, never from the challenger, so growing stronger really does carry you higher. */
    static Enemy heavenFoe(int rank){
        int level=Math.min(Balance.MAX_LEVEL,HEAVEN_LEVEL+(rank-1)*2);
        int health=(int)(Balance.enemyHealth(level)*(conclave(rank)?2.2:1.7)*(1+.12*(rank-1)));
        int attack=(int)((9+2*(level-1))*(1+.1*(rank-1))*(conclave(rank)?1.15:1));
        return new Enemy(heavenName(rank),level,health,attack,3+level/2,0,0,0,0).asBoss();
    }

    public static boolean ladderActive(Set<String> flags){return flags.contains("np:bout");}

    /** Starts the next ladder bout (or an exhibition bout against the champion once you hold the yard). */
    public static Enemy startLadder(Player p,Set<String> flags){
        CoopDungeon.require(Cultivation.from(flags),"The yard is for disciples of the Nine Peaks.");
        CoopDungeon.require(p.getLevel()>=Cultivation.SECT_LEVEL,"The yard takes fighters from stage "+Cultivation.SECT_LEVEL+".");
        CoopDungeon.require(!p.isDead(),"Rest first.");
        int r=Math.min(LADDER_ROUNDS-1,ladder(flags));
        flags.add("np:bout");set(flags,"ladder_hp",p.getHealth());set(flags,"ladder_res",p.getResource());set(flags,"ladder_pot",p.getPotions());
        if(heavenOpen(p,flags)){flags.add("np:ladder_heaven:1");return heavenFoe(heaven(flags)+1);}
        Rival rv=LADDER.get(r);int level=Math.max(1,Math.min(Balance.MAX_LEVEL,p.getLevel()));
        return new Enemy(rv.name(),level,(int)(p.getMaxHealth()*(0.9+0.15*r)),(int)(p.getAttackPower()*(0.7+0.08*r)),3+level/2,0,0,0,0).asBoss();
    }
    public static String ladderLine(Set<String> flags){if(value(flags,"ladder_heaven")>0){int n=heaven(flags)+1;return "Heaven's Ladder, rank "+n+(conclave(n)?". The sect elders gather to watch: a conclave match.":". The bell rings once.");}return LADDER.get(Math.min(LADDER_ROUNDS-1,ladder(flags))).line();}

    /** Ends a bout: restores health, resource and potions; first wins pay merit and coins. */
    public static List<String> endLadder(Player p,Set<String> flags,boolean won){
        int hp=value(flags,"ladder_hp"),res=value(flags,"ladder_res"),pot=value(flags,"ladder_pot"),r=ladder(flags);boolean sky=value(flags,"ladder_heaven")>0;
        flags.removeIf(f->f.equals("np:bout")||f.startsWith("np:ladder_"));
        p.clearStatuses();p.setHealth(Math.max(1,hp));p.setResource(res);p.setPotions(pot);
        List<String> out=new ArrayList<>();
        if(!won){out.add("You are carried off the sand. Bruised pride only: health, resource and potions are restored.");return out;}
        if(sky){
            int n=heaven(flags)+1,merit=conclave(n)?20:8,coins=40+n*5;
            set(flags,"heaven",n);set(flags,"merit",merit(flags)+merit);p.addCoins(coins);HeroStats.max(flags,"heaven",n);
            out.add("Rank "+n+" of Heaven's Ladder is yours: +"+merit+" merit, +"+coins+" coins.");return out;
        }
        Rival rv=LADDER.get(Math.min(LADDER_ROUNDS-1,r));out.add(rv.win());
        if(r>=LADDER_ROUNDS){set(flags,"merit",merit(flags)+5);out.add("Exhibition bout: +5 merit.");return out;}
        int merit=10+5*r,coins=15+10*r;set(flags,"ladder",r+1);set(flags,"merit",merit(flags)+merit);p.addCoins(coins);
        out.add("Round "+(r+1)+" of "+LADDER_ROUNDS+" won: +"+merit+" merit, +"+coins+" coins.");
        if(r+1==LADDER_ROUNDS&&flags.add("np:manual:heaven_fist"))out.add("Champion of the Training Yard. Old Master Lim presses a manual into your hands: Heaven-Splitting Fist.");
        return out;
    }

    public static Map<String,Object> view(Player p,Set<String> flags,Set<String> cleared){
        Map<String,Object> m=new LinkedHashMap<>();Task t=task(flags);
        m.put("merit",merit(flags));
        m.put("task",t==null?null:Map.of("id",t.id(),"name",t.name(),"progress",progress(flags,t),"wins",t.wins()));
        m.put("tasks",TASKS.stream().map(x->Map.of("id",x.id(),"name",x.name(),"text",x.text(),"merit",x.merit(),"coins",x.coins(),"open",SubArea.get(x.route()).unlocked(flags,cleared))).toList());
        m.put("wares",WARES.stream().map(x->Map.of("id",x.id(),"name",x.name(),"text",x.text(),"merit",x.merit(),"owned",flags.contains("np:manual:"+x.id())||x.id().equals("foundation_pill")&&flags.contains("np:pill:foundation")||x.id().equals("qi_pill")&&flags.contains("np:qi"))).toList());
        int r=ladder(flags);
        m.put("ladder",Map.of("won",r,"rounds",LADDER_ROUNDS,"next",LADDER.get(Math.min(LADDER_ROUNDS-1,r)).name(),"champion",r>=LADDER_ROUNDS,"open",p.getLevel()>=Cultivation.SECT_LEVEL,"heaven",heaven(flags),"heavenOpen",heavenOpen(p,flags)));
        return m;
    }
}
