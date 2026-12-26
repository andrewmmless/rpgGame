/** Encounter stats and reward ranges, independent of presentation. */
public class Enemy extends Character {
    private double damageScale=1.0,rewardScale=1.0,hazardScale=1.0;
    public void hazardScale(double scale){hazardScale=scale;}private boolean enragedAnnounced;

    private boolean boss,elite;
    public boolean isElite(){return elite;}
    /** Elites are tougher and pay more. withStats=false restores the flag only, for fights loaded from a save. */
    public Enemy elite(boolean withStats){elite=true;rewardScale*=2.2;if(withStats){maxHealth=(int)(maxHealth*1.6);health=maxHealth;attackPower=(int)Math.round(attackPower*1.2);}return this;}
    public Enemy asBoss() { boss = true; return this; }
    /** Second Circuit twists: tougher or fiercer, and better pay. A loaded fight keeps its saved stats and only needs the pay. */
    public Enemy circuit(double health,double attack,double pay){maxHealth=(int)(maxHealth*health);this.health=maxHealth;attackPower=(int)Math.round(attackPower*attack);rewardScale*=pay;return this;}
    public void circuitPay(double pay){rewardScale*=pay;}
    public boolean isBoss() { return boss; }
    public void restoreHealth(int value) { if(value < 0 || value > maxHealth) throw new IllegalArgumentException(); health=value; }
    public enum Move { ATTACK, CHARGE, HEAVY, GUARD, POISON, DRAIN, SAP, RECOVER, HOWL, FRENZY, TAKEOFF, DIVE }
    private boolean signature;
    /** Real time splits a frenzy into two blows: the first is resolved alone (frenzySwing), then the beat plays only the second. */
    private boolean halfFrenzy;
    /** Each frenzy blow: a boss swings hard; a plain foe's two blows add up to about one heavy-ish attack. */
    private double frenzyScale(){return boss?0.75:0.55;}
    public void frenzySwing(Player target,java.util.Random random,java.util.List<String> events){int a=target.receiveDamage((int)Math.round(rollDamage(random,-1,1)*damageScale*hazardScale*frenzyScale()),DamageType.PHYSICAL);events.add(name+" lunges for "+a+". A second swing follows!");halfFrenzy=true;}
    public void cancelHalfFrenzy(){halfFrenzy=true;}
    /** Solo story guardians fight with their own pattern; co-op keeps the shared boss cycle. */
    public Enemy signatureFight(){signature=true;return this;}
    public boolean signatureFightOn(){return signature;}
    public boolean desperate(){return boss&&health*2<=maxHealth;}
    public boolean airborne(){return hasStatus("airborne");}
    @Override public int receiveDamage(int amount,DamageType type){
        int shield=statusPotency("bone_shield");
        if(shield>0&&amount>0){removeStatus("bone_shield");if(shield>1)applyStatus(new StatusEffect("bone_shield",StatusEffect.Kind.MARK,shield-1,99));return 0;}
        if(airborne())amount=amount/2;
        if(signature&&desperate()&&BossPattern.signature(name).equals("chieftain"))amount=amount*5/4;
        return super.receiveDamage(amount,type);
    }
    public String phase(){return !boss?"":health*2<=maxHealth?"Desperate phase":"Opening phase";}
    public Move move(int round) {
        if(name.equals("Stray Wolf"))return switch(round%3){case 0->Move.ATTACK;case 1->Move.CHARGE;default->Move.HEAVY;};
        if(name.startsWith("Cedric Ashford"))return switch(round%4){case 0->Move.ATTACK;case 1->Move.GUARD;case 2->Move.CHARGE;default->Move.HEAVY;};
        if(boss && BossPattern.regional(name))return BossPattern.move(signature?name:BossPattern.shared(name),round,health*2<=maxHealth);
        if(boss) return round%3==0?Move.CHARGE:round%3==1?Move.HEAVY:Move.ATTACK;
        if(level<3) return Move.ATTACK;
        return switch(name) {
            case "Frost Elemental" -> round%3==0?Move.SAP:Move.ATTACK;
            case "Dark Cultist" -> round%3==0?Move.RECOVER:Move.ATTACK;
            case "Cave Spider", "Storm Harpy", "Rot Spider", "Grass Viper", "Spore Crawler" -> round%3==0?Move.POISON:Move.ATTACK;
            case "Stone Golem", "Skeleton Knight", "Ancient Guardian", "Rot Treant", "Root Horror", "Rime Bear" -> round%3==0?Move.GUARD:Move.ATTACK;
            case "Wraith", "Shadow Knight" -> round%3==1?Move.DRAIN:Move.ATTACK;
            case "Orc Grunt", "Cave Troll", "Wyvern", "Tower Shade", "Steppe Boar", "Bull Moose", "Blighted Boar" -> round%3==0?Move.CHARGE:round%3==1?Move.HEAVY:Move.ATTACK;
            case "Jade Water Serpent", "Marsh Toad", "Venom Moth Swarm", "Cliff Spider" -> level>=6&&round%3==0?Move.POISON:level>=8&&round%6==2?Move.FRENZY:Move.ATTACK;
            // everyone else fights like their family, so each region leans on the tells of the foes that live there
            default -> level<6?Move.ATTACK:switch(Families.of(name)){
                case "armoured" -> round%4==0?Move.CHARGE:round%4==1?Move.HEAVY:Move.ATTACK; // gathers, then one big blow
                case "caster" -> round%5==0?Move.CHARGE:round%5==1?Move.HEAVY:round%5==3?Move.DRAIN:Move.ATTACK; // interrupt it, or it feeds on you
                default -> level>=8&&round%4==2?Move.FRENZY:Move.ATTACK; // a two-hit combo (in real time each hit is dodged on its own)
            };
        };
    }
    public String intent(int round) {
        return switch(move(round)) {
            case SAP -> "Chilling siphon — defend to protect your resource";
            case RECOVER -> boss&&name.contains("Lich")?"Soul ritual — a damaging ability or stun interrupts healing":"Restoring vitality — stun to interrupt";
            case ATTACK -> "Attack";
            case CHARGE -> "Gathering strength";
            case HEAVY -> boss&&BossPattern.regional(name)?"Heavy strike — defend! Includes a guardable 25% maximum-health impact":"Heavy strike — defend!";
            case GUARD -> boss&&name.contains("Chieftain")?"Iron stance — attack now to crack the coming guard":"Guard — your next attack will be weakened";
            case POISON -> boss&&name.contains("Wolf")?"Venomous pounce — guard blocks poison; stun interrupts":"Poison strike — stun to interrupt";
            case DRAIN -> "Life drain — damage also heals the enemy";
            case HOWL -> "Howling for the pack";
            case FRENZY -> "Berserk — two swings";
            case TAKEOFF -> "Taking to the air";
            case DIVE -> "Diving from the sky — defend!";
        };
    }
    public String advice(int round){return switch(move(round)){
        case CHARGE -> "An opening: attack, heal or work on the mission before the heavy strike.";
        case HEAVY -> "Defend now to halve damage, or interrupt with a stun.";
        case GUARD -> boss&&name.contains("Chieftain")?"Deal damage this turn to break the iron stance before its guard forms.":"Save your strongest attack until the guard fades. Recover or work on the objective.";
        case POISON -> boss&&name.contains("Wolf")?"Guard prevents the poison; a stun stops the entire pounce.":"A stun stops the poison strike before it lands.";
        case DRAIN -> "Defending reduces damage and the health this enemy steals.";
        case SAP -> "Defend to block the resource drain. Ward disruption also provides guard.";
        case HOWL -> "Another packmate is coming. Damaging abilities scatter the pack.";
        case FRENZY -> "Two hits are coming. Defend halves both; it also takes extra damage now.";
        case TAKEOFF -> "Hit it hard now. Next round it is in the air, out of reach of plain attacks.";
        case DIVE -> "It is airborne: plain attacks miss and abilities do half. Defend against the dive.";
        case RECOVER -> boss&&name.contains("Lich")?"Use a damaging ability or stun to cancel the healing ritual. A basic attack alone will not interrupt it.":"Stun to prevent healing, or use the opening for your own recovery.";
        default -> "Balance damage with your health, resource and mission objective.";
    };}
    public double attackMultiplier(int round) { return move(round)==Move.HEAVY?2.6:move(round)==Move.CHARGE?0:1; }
    public void performTurn(int round, Player target, java.util.Random random, java.util.List<String> events) {
        performPlannedTurn(move(round),target,random,events);
    }
    public void performPlannedTurn(Move next, Player target, java.util.Random random, java.util.List<String> events) {
        int pack=statusPotency("pack");
        if(pack>0&&!target.isDead()){int bite=target.receiveDamage(Math.max(1,target.getMaxHealth()*5*pack/100),DamageType.PHYSICAL);events.add((pack==1?"A packmate bites":"Two packmates bite")+" for "+bite+".");}
        if(next==Move.HOWL){int n=Math.min(2,pack+1);applyStatus(new StatusEffect("pack",StatusEffect.Kind.MARK,n,99));events.add(name+" howls. "+(n==1?"A packmate":"A second packmate")+" joins the fight.");return;}
        if(next==Move.TAKEOFF){applyStatus(new StatusEffect("airborne",StatusEffect.Kind.MARK,0,2));events.add(name+" takes to the air. Plain attacks cannot reach it.");return;}
        if(next==Move.FRENZY&&halfFrenzy){halfFrenzy=false;int b=target.receiveDamage((int)Math.round(rollDamage(random,-1,1)*damageScale*hazardScale*frenzyScale()),DamageType.PHYSICAL);events.add(name+"'s second swing hits for "+b+".");return;}
        if(next==Move.FRENZY){int a=target.receiveDamage((int)Math.round(rollDamage(random,-1,1)*damageScale*hazardScale*frenzyScale()),DamageType.PHYSICAL),b=target.isDead()?0:target.receiveDamage((int)Math.round(rollDamage(random,-1,1)*damageScale*hazardScale*frenzyScale()),DamageType.PHYSICAL);events.add(name+" swings twice in a frenzy: "+a+" and "+b+" damage.");return;}
        if(next==Move.DIVE){removeStatus("airborne");boolean guarded=target.hasStatus(StatusEffect.Kind.GUARD);int dealt=target.receiveDamage((int)Math.round(rollDamage(random,-1,1)*damageScale*hazardScale*2.2),DamageType.PHYSICAL);events.add(name+" dives from the sky for "+dealt+" damage.");
            if(!guarded&&!target.isDead()){target.applyStatus(new StatusEffect("burn",StatusEffect.Kind.DAMAGE_OVER_TIME,Math.max(3,level/3),2));events.add("Dragonfire burns you for two turns.");}return;}
        if(next==Move.CHARGE) {events.add(name+" gathers strength.");return;}
        if(next==Move.GUARD) {
            applyStatus(new StatusEffect("guard",StatusEffect.Kind.GUARD,0,2));
            events.add(name+" guards. Use this opening to recover or prepare.");return;
        }
        if(next==Move.RECOVER){int before=health;heal(Math.max(4,maxHealth/(signature?16:8)));events.add(name+" recovered "+(health-before)+" health.");return;}
        if(next==Move.SAP){if(target.hasStatus(StatusEffect.Kind.GUARD))events.add("Your guard blocks the resource siphon.");else{int lost=Math.min(8,target.getResource());target.spendResource(lost);events.add(name+" drained "+lost+" resource.");}}
        boolean enraged=boss&&health*2<=maxHealth;
        if(enraged&&!enragedAnnounced){enragedAnnounced=true;events.add(name+" roars and fights harder!");}
        int dealt=target.receiveDamage((int)Math.round(rollDamage(random,-1,1)*damageScale*hazardScale*(enraged?1.2:1.0)*(next==Move.HEAVY?2.6:1)),DamageType.PHYSICAL);
        if(boss&&BossPattern.regional(name)&&next==Move.HEAVY&&!target.isDead())dealt+=target.receiveDamage(Math.max(1,target.getMaxHealth()/4),DamageType.TRUE);
        events.add(name+" dealt "+dealt+" damage.");
        if(next==Move.POISON && !target.isDead() && !(boss&&name.contains("Wolf")&&target.hasStatus(StatusEffect.Kind.GUARD))) {
            target.applyStatus(new StatusEffect("poison",StatusEffect.Kind.DAMAGE_OVER_TIME,Math.max(2,level/2),2));events.add("Poison will hurt for two turns.");
        }
        if(next==Move.HEAVY&&desperate()&&BossPattern.signature(name).equals("ashwing")&&!target.isDead()){target.applyStatus(new StatusEffect("burn",StatusEffect.Kind.DAMAGE_OVER_TIME,Math.max(3,level/3),2));events.add("The fire clings. It burns for two turns.");}
        if(next==Move.DRAIN) {heal(dealt/2);events.add(name+" drained "+dealt/2+" health.");}
    }
    private int level;
    private int coinRewardMin;
    private int coinRewardMax;
    private int xpRewardMin;
    private int xpRewardMax;

    public Enemy(String name, int level, int health, int attackPower, int defence,
                 int coinRewardMin, int coinRewardMax,
                 int xpRewardMin, int xpRewardMax) {
        super(name, health, attackPower, defence);
        if(level<1 || level>Balance.MAX_LEVEL || coinRewardMin<0 || coinRewardMax<coinRewardMin || xpRewardMin<0 || xpRewardMax<xpRewardMin)
            throw new IllegalArgumentException("Invalid enemy rewards or level");
        this.level = level;
        this.coinRewardMin = coinRewardMin;
        this.coinRewardMax = coinRewardMax;
        this.xpRewardMin = xpRewardMin;
        this.xpRewardMax = xpRewardMax;
    }

    /** Difficulty tuning: damageScale multiplies damage this enemy deals; rewardScale multiplies XP and coin rewards. */
    public Enemy tune(double damageScale,double rewardScale){this.damageScale=damageScale;this.rewardScale=rewardScale;return this;}
    public int rollCoinReward(java.util.Random gen) {
        return (int)Math.round((gen.nextInt(coinRewardMax - coinRewardMin + 1) + coinRewardMin)*rewardScale);
    }

    public int rollXpReward(java.util.Random gen) {
        return (int)Math.round((gen.nextInt(xpRewardMax - xpRewardMin + 1) + xpRewardMin)*rewardScale);
    }

    public int getLevel() { return level; }
}
