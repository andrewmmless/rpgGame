import java.util.*;
/** Promotion skills are selected into the same four-slot loadout as starter abilities. */
public final class BuildAbilities {
    /** One late technique per class, open from level 25 (Nine Peaks: Qi Condensation's far end; Cindergard: Paladin). One shared rule, no new resource. */
    private static Ability late(String id,String name,int cost,double mult,DamageType type,StatusEffect.Kind status){
        Ability a=Ability.strike(id,name,cost,5,mult,type,status);return new Ability(a.id(),a.name(),a.cost(),a.cooldown(),25,a.effect());
    }
    public static List<Ability> forClass(PlayerClass type){List<Ability> all=new ArrayList<>(base(type));
        all.add(switch(type){
            case WARRIOR -> late("realm_sundering","Sacred Flame Sword",28,3.4,DamageType.PHYSICAL,null);
            case MAGE -> late("realm_starfall","Heaven's Pyre",30,3.0,DamageType.FIRE,StatusEffect.Kind.DAMAGE_OVER_TIME);
            case CLERIC -> late("realm_judgement","Day of Reckoning",28,3.2,DamageType.HOLY,null);
            case ROGUE -> late("realm_deathblossom","Ashfall Dance",28,3.4,DamageType.PHYSICAL,null);
        });
        all.add(switch(type){
            case WARRIOR -> latest("realm_mountain","Mountain Falls",34,4.0,DamageType.PHYSICAL,StatusEffect.Kind.STUN);
            case MAGE -> latest("realm_ruin","Heaven's Ruin",36,3.8,DamageType.ICE,StatusEffect.Kind.STUN);
            case CLERIC -> latest("realm_dawn","Dawn Verdict",34,3.8,DamageType.HOLY,null);
            case ROGUE -> latest("realm_unseen","Unseen Hundred",34,4.0,DamageType.PHYSICAL,null);
        });return List.copyOf(all);}
    /** The far-end technique, open from level 45 (Nine Peaks: Radiant; Cindergard: Champion). */
    private static Ability latest(String id,String name,int cost,double mult,DamageType type,StatusEffect.Kind status){
        Ability a=Ability.strike(id,name,cost,6,mult,type,status);return new Ability(a.id(),a.name(),a.cost(),a.cooldown(),45,a.effect());
    }
    private static List<Ability> base(PlayerClass type){return switch(type){
        case WARRIOR -> List.of(new Ability("signature_bulwark","Bulwark of Faith",16,4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("bulwark",StatusEffect.Kind.GUARD,0,3));u.heal(u.getMaxHealth()/10);e.add("Bulwark of Faith: guard for two enemy turns and restore 10% health.");}),Ability.strike("trained_sundering","Sundering Blow",22,3,1.8,DamageType.TRUE,null));
        case MAGE -> List.of(Ability.strike("signature_cinder","Cinder Lance",18,3,1.9,DamageType.FIRE,null),new Ability("trained_barrier","Wall of Embers",14,4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("barrier",StatusEffect.Kind.GUARD,0,3));u.restoreResource(6);e.add("Wall of Embers: guard for two enemy turns, recover 6 resource.");}));
        case CLERIC -> List.of(new Ability("signature_sanctuary","Sanctuary",20,4,1,(u,t,r,e)->{u.heal(u.getMaxHealth()/4);u.applyStatus(new StatusEffect("sanctuary",StatusEffect.Kind.GUARD,0,2));e.add("Sanctuary: restore 25% health and guard the next attack.");}),Ability.strike("trained_radiance","Chains of Light",20,4,1.5,DamageType.HOLY,StatusEffect.Kind.STUN));
        case ROGUE -> List.of(Ability.strike("signature_ambush","Ambush",18,3,2.0,DamageType.PHYSICAL,null),new Ability("trained_smoke","Ash Step",12,4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("smoke",StatusEffect.Kind.GUARD,0,3));u.restoreResource(8);e.add("Ash Step: guard for two enemy turns and recover 8 resource.");}));
    };}
}
