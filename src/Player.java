import java.util.*;

public abstract class Player extends Character {
    private final PlayerClass playerClass;
    private int weaponBonus, armourBonus;
    private boolean crownArmour;
    public void equipCrownArmour(boolean equipped){crownArmour=equipped;}
    @Override public int receiveDamage(int amount,DamageType type){
        if(crownArmour&&type!=DamageType.TRUE&&amount>0){if(hasStatus(StatusEffect.Kind.GUARD)){amount=(amount*85+99)/100;restoreResource(2);}else amount=(amount*110+99)/100;}
        return super.receiveDamage(amount,type);
    }
    private Set<String> buildFlags=Set.of(),storyClears=Set.of();
    /** Highest level before the homeland's next breakthrough wall (see Ascension). */
    private int levelCap=Balance.MAX_LEVEL;
    private WeaponAttribute weaponAttribute=WeaponAttribute.NONE;
    public WeaponAttribute getWeaponAttribute(){return weaponAttribute;}
    public void equipAttribute(WeaponAttribute attribute){weaponAttribute=Objects.requireNonNull(attribute); }
    private int level=1, xp, coins, potions=3, swordDamage, resource=40;
    protected Player(String name, PlayerClass type) {
        super(name,type.health,type.attack,type.armour); playerClass=type;
    }
    public final PlayerClass getPlayerClass(){return playerClass;}
    public abstract List<Ability> getAbilities();
    public void configureBuild(Set<String> flags,Set<String> cleared){buildFlags=Set.copyOf(flags);storyClears=Set.copyOf(cleared);levelCap=Ascension.cap(buildFlags);recalculateStats();resource=Math.min(resource,getMaxResource());}
    public Set<String> getBuildFlags(){return buildFlags;}
    public List<Ability> getAllBuildAbilities(){List<Ability> all=new ArrayList<>(getAbilities());all.addAll(BuildAbilities.forClass(playerClass));all.addAll(MasteryArts.evolutions(playerClass));all.addAll(MasteryArts.learned(playerClass,buildFlags));all.replaceAll(a->MoveNames.rename(a,buildFlags));return all;}
    public boolean abilityUnlocked(Ability a){if(MasteryArts.isEvo(a.id()))return MasteryArts.evolved(buildFlags,a.id());if(MasteryArts.isTaught(a.id()))return MasteryArts.known(buildFlags,a.id());return a.id().startsWith("signature_")?CharacterBuild.specialisation(buildFlags)!=null:a.id().startsWith("trained_")?storyClears.contains(Area.STONEFANG_CAVES.name()):a.unlockLevel()<=level;}
    public List<Ability> getAvailableAbilities(){boolean custom=buildFlags.stream().anyMatch(f->f.startsWith("build:slot:"));List<Ability> all=getAllBuildAbilities().stream().filter(this::abilityUnlocked).filter(a->custom?buildFlags.contains("build:slot:"+a.id()):!a.id().startsWith("signature_")&&!a.id().startsWith("trained_")&&!MasteryArts.isTaught(a.id())).map(this::trainedAbility).collect(java.util.stream.Collectors.toCollection(ArrayList::new));if(!custom)all.removeIf(a->all.stream().anyMatch(b->a.id().equals(MasteryArts.parentOf(b.id()))));all.addAll(Cultivation.abilities(buildFlags));return List.copyOf(all);}
    public Ability trainedAbility(Ability base){int rank=CharacterBuild.value(buildFlags,"skill:"+base.id());return new Ability(base.id(),base.name(),base.cost()==0?0:Math.max(1,base.cost()-rank),base.cooldown(),base.unlockLevel(),(u,t,r,e)->{int targetHealth=t.getHealth(),hp=u.getHealth(),resourceBefore=u.getResource();base.effect().apply(u,t,r,e);CharacterBuild.Specialisation spec=CharacterBuild.specialisation(buildFlags);if(u.getResource()>resourceBefore&&rank>0){u.restoreResource(rank*2);e.add("Training improves resource recovery.");}int damage=Math.max(0,targetHealth-t.getHealth()),heal=Math.max(0,u.getHealth()-hp);int damageBonus=rank*8+(spec==null?0:spec.damage);int healBonus=rank*8+(spec==CharacterBuild.Specialisation.LIGHTWARDEN?20:0);if(damage>0&&damageBonus>0&&!t.isDead())e.add("Build bonus: "+t.receiveDamage(damage*damageBonus/100,DamageType.TRUE)+" extra damage.");if(heal>0&&healBonus>0){int before=u.getHealth();u.heal(heal*healBonus/100);e.add("Build bonus: "+(u.getHealth()-before)+" extra healing.");}});}

    public double getFleeChance(){return 0.65;}
    public int getResource(){return resource;} public int getMaxResource(){return 40+2*(level-1)+2*CharacterBuild.value(buildFlags,"FOCUS")+(CharacterBuild.specialisation(buildFlags)==null?0:CharacterBuild.specialisation(buildFlags).resource);}
    public void setResource(int amount){resource=Math.max(0,Math.min(getMaxResource(),amount));}
    public void restoreResource(int amount){if(amount<0)throw new IllegalArgumentException(); setResource(resource+amount);}
    public void spendResource(int amount){if(amount<0 || amount>resource)throw new IllegalArgumentException(); resource-=amount;}
    public void gainXp(int amount) {
        if(amount<0)throw new IllegalArgumentException("Negative XP");
        long total=(long)xp+amount;
        int top=Math.min(Balance.MAX_LEVEL,levelCap);
        while(level<top && total>=Balance.xpNeeded(level)) {
            int oldMaxHealth=maxHealth,oldMaxResource=getMaxResource();
            total-=Balance.xpNeeded(level); level++; recalculateStats();
            if(health>0)heal(maxHealth-oldMaxHealth);
            restoreResource(getMaxResource()-oldMaxResource);
        }
        xp=level==Balance.MAX_LEVEL?0:(int)Math.min(total,level>=top?Balance.xpNeeded(level)-1:total); // at a wall, extra experience is lost
    }
    private void recalculateStats(){CharacterBuild.Specialisation spec=CharacterBuild.specialisation(buildFlags);int ranks=WorldNames.promotions(storyClears);maxHealth=(playerClass.health+10*(level-1)+4*CharacterBuild.value(buildFlags,"VITALITY"))*(100+(spec==null?0:spec.health))/100*(ranks>=1?108:100)/100; attackPower=playerClass.attack+3*(level-1)+CharacterBuild.value(buildFlags,"POWER");if(ranks>=4)attackPower+=attackPower/10; int asc=Ascension.broken(buildFlags)*Ascension.BONUS_PER_TIER; maxHealth=maxHealth*(100+asc)/100; attackPower=attackPower*(100+asc)/100; defence=(playerClass.armour+2*(level-1)+CharacterBuild.value(buildFlags,"ARMOUR"))*(100+(spec==null?0:spec.armour))/100; health=Math.min(health,maxHealth);}
    public int getLevel(){return level;} public int getXp(){return xp;}
    public int getXpToNextLevel(){return level==Balance.MAX_LEVEL?0:Balance.xpNeeded(level);}
    public void setLevel(int value){if(value<1||value>Balance.MAX_LEVEL)throw new IllegalArgumentException(); level=value; recalculateStats(); resource=Math.min(resource,getMaxResource());}
    public void setXp(int value){if(value<0 || (level<Balance.MAX_LEVEL && value>=getXpToNextLevel()))throw new IllegalArgumentException(); xp=level==Balance.MAX_LEVEL?0:value;}
    public int getCoins(){return coins;} public void setCoins(int value){if(value<0)throw new IllegalArgumentException(); coins=value;}
    public void addCoins(int amount){if(amount<0)throw new IllegalArgumentException(); coins=Math.addExact(coins,amount);}
    public boolean spendCoins(int amount){if(amount<0)throw new IllegalArgumentException(); if(amount>coins)return false; coins-=amount;return true;}
    public int getPotions(){return potions;} public void setPotions(int value){if(value<0)throw new IllegalArgumentException();potions=value;}
    public void addPotion(){potions++;}
    public boolean usePotion(){if(potions==0 || health==maxHealth || isDead())return false;potions--;heal(Math.max(1,maxHealth*(WorldNames.promotions(storyClears)>=2?50:40)/100));return true;}
    /** Resource restored by Defend; the third promotion raises it. */
    public int defendResource(){return WorldNames.promotions(storyClears)>=3?10:6;}
    public int getSwordDamage(){return swordDamage;} public void setSwordDamage(int value){if(value<0)throw new IllegalArgumentException(); swordDamage=value;}
    public void upgradeSword(int amount){if(amount<0)throw new IllegalArgumentException();swordDamage=Math.addExact(swordDamage,amount);}
    public void setHealth(int value){health=Math.max(0,Math.min(maxHealth,value));}
    public void equipBonuses(int weapon, int armour) {
        if (weapon < 0 || armour < 0) throw new IllegalArgumentException("Invalid equipment");
        weaponBonus = weapon; armourBonus = armour;
    }
    @Override public int getAttackPower() { return super.getAttackPower() + weaponBonus + swordDamage; }
    @Override public int getDefence() { return super.getDefence() + armourBonus; }
    @Override public int rollDamage(Random random,int min,int max){return super.rollDamage(random,min,max)+swordDamage+weaponBonus;}
}
