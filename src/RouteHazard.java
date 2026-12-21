import java.util.*;

/** One signature mechanic per story route. Its state lives in mission:hz_* flags, cleared when an expedition starts. */
public enum RouteHazard {
    CONVOY("Wagon convoy","Raiders go for the wagons. Each round you do not Escort costs 6 wagon integrity; Escort restores 15. At 0 the convoy is lost.","Escort the wagons",true),
    SIGNAL_FIRES("Signal fires","Search twice in a fight to light the watch fires. Once they burn, the watch's archers hit the enemy every round.","Light a signal fire",true),
    BLIGHT("Blighted ground","The grove burns you for 2% of your maximum health each round. Cleansing the ward stops it for three rounds.","Cleanse the ward",true),
    LAMPS("Failing lamps","Each fight's lamp lasts 6 rounds. Win before it fails and a trapped miner follows you out. In the dark, enemies hit 25% harder. Relighting adds 3 rounds.","Relight the lamp",false),
    ROCKFALL("Collapsing shaft","Every fourth round the roof falls for 15% of your maximum health. The shaft groans the round before: dodge or Defend to halve it.","",true),
    WAR_DRUMS("War drums","The drums make the enemy 5% stronger every round, up to 30%. Silencing them resets the bonus. The Chieftain fights without them.","Silence the drums",false),
    HOLD_LINE("Hold the colonnade","The dead hit 20% harder, but you only have to hold: survive 6 rounds and the families are through. Guiding them counts as an extra round.","Guide the families",false),
    FLOOD("Rising water","The water rises every other round. You lose 1% of your maximum health per level, up to 4. Opening a sluice drains it. It also drains between fights.","Open a sluice",true),
    RITUAL("Ritual braziers","Braziers ward the enemy: it takes half damage until you douse one in that fight.","Douse a brazier",true),
    THIN_AIR("Thin air","You recover only half the usual resource between rounds up here. Defending recovers twice as much. Camp supplies restore 10 resource.","Share camp supplies",true),
    SIEGE("Siege","Each stop is a wave of three weaker attackers. Bracing the barricade guards you for two rounds.","Brace the barricade",false),
    COMPANY("The company fights with you","Elin and Tessa strike every round. Each Heavy strike you do not dodge or Defend wounds one of them; after three wounds they fall back. Rallying heals a wound.","Rally the company",true);

    public final String title,rule,action;
    /** False when the hazard leaves the guardian fight alone. */
    public final boolean onBoss;
    RouteHazard(String title,String rule,String action,boolean onBoss){this.title=title;this.rule=rule;this.action=action;this.onBoss=onBoss;}
    /** The hazard a route names in its kingdom data file. */
    public static RouteHazard of(int route){return valueOf(KingdomData.routes().get(route).hazard());}
    public boolean active(boolean boss){return !boss||onBoss;}
    public boolean hasAction(){return !action.isEmpty();}

    static int value(Set<String> flags,String key,int fallback){String prefix="mission:hz_"+key+":";return flags.stream().filter(f->f.startsWith(prefix)).mapToInt(f->Integer.parseInt(f.substring(prefix.length()))).findFirst().orElse(fallback);}
    static void set(Set<String> flags,String key,int value){String prefix="mission:hz_"+key+":";flags.removeIf(f->f.startsWith(prefix));flags.add(prefix+value);}

    /** Called when an encounter begins. */
    public void startFight(Set<String> flags){
        set(flags,"worked",0);
        switch(this){
            case LAMPS -> set(flags,"lamp",6);
            case FLOOD -> set(flags,"water",0);
            case WAR_DRUMS -> set(flags,"drums",0);
            case BLIGHT -> set(flags,"clean",0);
            case HOLD_LINE -> set(flags,"held",0);
            default -> {}
        }
    }
    /** Multiplier on damage the enemy deals this round. */
    public double enemyScale(Set<String> flags,boolean boss){
        if(!active(boss))return 1;
        return switch(this){
            case LAMPS -> value(flags,"lamp",6)==0?1.25:1;
            case WAR_DRUMS -> 1+0.05*value(flags,"drums",0);
            case HOLD_LINE -> 1.2;
            default -> 1;
        };
    }
    /** Before the player acts. */
    public void beforeRound(Set<String> flags,Enemy enemy,boolean working){
        if(this==RITUAL&&active(enemy.isBoss())){
            if(value(flags,"worked",0)==0&&!working)enemy.applyStatus(new StatusEffect("brazier_ward",StatusEffect.Kind.GUARD,0,1));
            else enemy.removeStatus("brazier_ward");
        }
    }
    private static int pct(int max,int percent){return Math.max(1,max*percent/100);}
    /** After the round resolves; both combatants still alive. planned is the move the enemy just made. */
    public void afterRound(Set<String> flags,Player p,Enemy e,CombatAction action,boolean worked,Enemy.Move planned,int roundsDone,List<String> events){
        if(!active(e.isBoss()))return;
        if(worked)set(flags,"worked",value(flags,"worked",0)+1);
        switch(this){
            case CONVOY -> {int integrity=value(flags,"integrity",100);integrity=worked?Math.min(100,integrity+15):Math.max(0,integrity-6);set(flags,"integrity",integrity);
                if(worked)events.add("You drive the raiders off the wagons. Integrity "+integrity+"/100.");
                else if(integrity<=30)events.add("Raiders are tearing at the wagons! Integrity "+integrity+"/100. Escort soon.");}
            case SIGNAL_FIRES -> {int lit=value(flags,"worked",0);
                if(worked&&lit<=2)events.add(lit>=2?"Both signal fires blaze. The watch's archers take aim.":"One signal fire is lit. Light another.");
                if(lit>=2)events.add("Watch archers hit "+e.getName()+" for "+e.receiveDamage(pct(e.getMaxHealth(),8),DamageType.TRUE)+".");}
            case BLIGHT -> {int clean=value(flags,"clean",0);
                if(worked){set(flags,"clean",3);events.add("The ward is cleansed. The ground stops burning for three rounds.");}
                else if(clean>0)set(flags,"clean",clean-1);
                else events.add("Blight burns you for "+p.receiveDamage(pct(p.getMaxHealth(),2),DamageType.TRUE)+".");}
            case LAMPS -> {int lamp=value(flags,"lamp",6);lamp=worked?Math.min(6,lamp+3):Math.max(0,lamp-1);set(flags,"lamp",lamp);
                if(worked)events.add("You relight the lamp. "+lamp+" rounds of light.");
                else if(lamp==0&&!flags.contains("mission:hz_dark_told")){flags.add("mission:hz_dark_told");events.add("Your lamp gutters out. In the dark the enemy hits harder.");}
                else if(lamp==2)events.add("The lamp is burning low.");}
            case ROCKFALL -> {
                if(roundsDone%4==0){boolean braced=p.hasStatus(StatusEffect.Kind.GUARD)||action==CombatAction.DEFEND;int hurt=pct(p.getMaxHealth(),braced?7:15);events.add((braced?"You brace as the roof falls: ":"The roof comes down on you: ")+p.receiveDamage(hurt,DamageType.TRUE)+" damage.");}
                else if(roundsDone%4==3)events.add("The shaft groans. Rocks will fall next: dodge.");
                if(worked)events.add("You search the shaft office while the dust settles.");}
            case WAR_DRUMS -> {if(worked){set(flags,"drums",0);events.add("You silence the drums. The enemy's fury drains away.");}
                else{int drums=Math.min(6,value(flags,"drums",0)+1);set(flags,"drums",drums);if(drums%2==0)events.add("The drums beat faster. The enemy is "+(drums*5)+"% stronger.");}}
            case HOLD_LINE -> {int held=value(flags,"held",0)+(worked?2:1);set(flags,"held",held);
                if(worked)events.add("You wave a family through the colonnade.");
                if(!e.isBoss()&&held<6)events.add("Hold the line: "+held+"/6.");}
            case FLOOD -> {int water=value(flags,"water",0);water=worked?0:Math.min(4,water+(roundsDone%2==0?1:0));set(flags,"water",water);
                if(worked)events.add("You open a sluice. The water drops to level "+water+".");
                if(water>0)events.add("The cold water saps you: "+p.receiveDamage(pct(p.getMaxHealth(),water),DamageType.TRUE)+" damage (water level "+water+").");}
            case RITUAL -> {if(worked&&value(flags,"worked",0)==1){e.removeStatus("brazier_ward");events.add("You douse a brazier. The enemy's ward fails.");}}
            case THIN_AIR -> {if(action==CombatAction.DEFEND)p.restoreResource(4);else p.spendResource(Math.min(2,p.getResource()));
                if(worked){p.restoreResource(10);events.add("Camp supplies restore 10 resource.");}}
            case SIEGE -> {if(worked){p.applyStatus(new StatusEffect("barricade",StatusEffect.Kind.GUARD,0,2));events.add("You brace the barricade.");}}
            case COMPANY -> {int wounds=value(flags,"wounds",0);
                if(worked&&wounds>0){set(flags,"wounds",--wounds);events.add("You rally the company. Wounds "+wounds+"/3.");}
                if(planned==Enemy.Move.HEAVY&&action!=CombatAction.DEFEND&&wounds<3){set(flags,"wounds",++wounds);events.add(wounds<3?"Tessa takes a blow meant for the line. Wounds "+wounds+"/3.":"Elin orders the wounded back. You fight on alone.");}
                if(wounds<3)events.add("Elin and Tessa strike for "+e.receiveDamage(pct(e.getMaxHealth(),4),DamageType.TRUE)+".");}
        }
    }
    /** True when this hazard ends the fight early in the player's favour. */
    public boolean heldOut(Set<String> flags,Enemy e){return this==HOLD_LINE&&!e.isBoss()&&value(flags,"held",0)>=6;}
    public boolean convoyLost(Set<String> flags){return this==CONVOY&&value(flags,"integrity",100)==0;}
    /** Short live status line for the HUD. */
    public String status(Set<String> flags,boolean boss,int roundsDone){
        if(!active(boss))return "";
        return switch(this){
            case CONVOY -> "Wagon integrity "+value(flags,"integrity",100)+"/100";
            case SIGNAL_FIRES -> Math.min(2,value(flags,"worked",0))+"/2 signal fires lit";
            case BLIGHT -> value(flags,"clean",0)>0?"Ground cleansed for "+value(flags,"clean",0)+" rounds":"Ground burning: 2% health a round";
            case LAMPS -> value(flags,"lamp",6)==0?"Dark: enemy hits 25% harder":"Lamp: "+value(flags,"lamp",6)+" rounds left";
            case ROCKFALL -> roundsDone%4==3?"Rocks fall next: dodge":"Rocks fall in "+(4-roundsDone%4)+" rounds";
            case WAR_DRUMS -> "Drums: enemy +"+(value(flags,"drums",0)*5)+"%";
            case HOLD_LINE -> boss?"":"Held "+Math.min(6,value(flags,"held",0))+"/6 rounds";
            case FLOOD -> "Water level "+value(flags,"water",0)+"/4";
            case RITUAL -> value(flags,"worked",0)>0?"Ward broken":"Enemy warded: half damage";
            case THIN_AIR -> "Half resource between rounds";
            case SIEGE -> "Wave "+value(flags,"wave",1)+"/3";
            case COMPANY -> value(flags,"wounds",0)>=3?"The company has fallen back":"Company wounds "+value(flags,"wounds",0)+"/3";
        };
    }
    public Map<String,Object> view(Set<String> flags,boolean boss,int roundsDone){
        return Map.of("title",title,"rule",rule,"action",hasAction()?action:"","status",status(flags,boss,roundsDone),"active",active(boss));
    }
}
