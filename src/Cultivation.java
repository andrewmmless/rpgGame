import java.util.*;

/**
 * Nine Peaks martial arts: one sect technique (chosen at stage 5) and manuals found on the Cloudfoot
 * routes. Manuals gain mastery stars with use: a star every 4 uses, up to 10. Five stars lowers the
 * cost, ten stars lowers the cooldown. Flags: np:sect:&lt;id&gt;, np:manual:&lt;id&gt;, np:uses:&lt;id&gt;:N.
 */
public final class Cultivation {
    private Cultivation(){}
    public static final String KINGDOM="ninepeaks";
    public static final int SECT_LEVEL=5,USES_PER_STAR=4;

    public record Sect(String id,String name,String style,String technique,String text){}
    public static final List<Sect> SECTS=List.of(
        new Sect("azure_crane","Azure Crane Sword Sect","Sword arts and speed","Crane Descends","A diving sword strike for heavy damage."),
        new Sect("iron_bell","Iron Bell Monastery","Body tempering and defence","Iron Bell Body","Guard for two enemy turns and heal 12% of your health."),
        new Sect("crimson_lotus","Crimson Lotus Cult","Forbidden arts that drain life","Blood Lotus Palm","A palm strike that heals you for 40% of the damage."),
        new Sect("hundred_venoms","Hundred Venoms Valley","Poisons and hidden weapons","Hundred Venom Needles","Needles that hit and poison for three rounds."));

    public record Manual(String id,String name,String text,int route){}
    public static final List<Manual> MANUALS=List.of(
        new Manual("cloud_steps","Seven Steps of the Drifting Cloud","Footwork: guard for two enemy turns and recover resource.",12),
        new Manual("azure_wave","Azure Wave Palm","A palm strike that grows stronger with mastery.",13),
        new Manual("iron_root","Iron Root Stance","A rooted strike that stuns the enemy. From the sect treasury.",-1),
        new Manual("falling_leaf","Falling Leaf Blade","Cuts that keep bleeding. From the sect treasury.",-1),
        new Manual("heaven_fist","Heaven-Splitting Fist","One enormous blow. The Training Yard champion's prize.",-1),
        new Manual("cloud_breath","Drifting Cloud Inner Breath","Restores resource over three turns. From the Cave of Drifting Cloud.",-1),
        new Manual("water_palm","Flowing Water Palm","A palm that strikes harder with mastery and shrugs off the next blow. From the Dragon Gate grotto.",-1),
        new Manual("golden_bell","Golden Bell Breath","A shield of qi that grows with mastery. From the Sealed Meditation Cave.",-1),
        new Manual("pillar_sword","Heaven's Pillar Sword","The last manual: a sword stroke from the sky. From the Moon Mirror Grotto.",-1));
    public static Manual manual(String id){return MANUALS.stream().filter(m->m.id().equals(id)).findFirst().orElse(null);}

    public static boolean from(Set<String> flags){return Kingdoms.from(flags,KINGDOM);}
    public static Sect sect(Set<String> flags){return SECTS.stream().filter(s->flags.contains("np:sect:"+s.id())).findFirst().orElse(null);}
    public static int uses(Set<String> flags,String id){String p="np:uses:"+id+":";return flags.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).max().orElse(0);}
    public static int stars(Set<String> flags,String id){return Math.min(10,uses(flags,id)/USES_PER_STAR);}

    public static String joinSect(String id,Player p,Set<String> flags){
        CoopDungeon.require(from(flags),"Only disciples of the Nine Peaks can join a sect.");
        CoopDungeon.require(sect(flags)==null,"You already belong to a sect.");
        CoopDungeon.require(p.getLevel()>=SECT_LEVEL,"The sects take disciples from stage "+SECT_LEVEL+".");
        Sect s=SECTS.stream().filter(x->x.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Choose a sect."));
        flags.add("np:sect:"+s.id());
        return "You bow before the "+s.name()+". Technique learned: "+s.technique()+".";
    }

    /** Gives the route's manual the first time it is cleared. Returns a line, or null. */
    public static String onRouteClear(int route,Set<String> flags){
        if(!from(flags))return null;
        for(Manual m:MANUALS)if(m.route()==route&&flags.add("np:manual:"+m.id()))return "Manual found: "+m.name()+". "+m.text();
        return null;
    }

    /** Counts a use; returns a line when a star is earned. */
    public static String onUse(String abilityId,Set<String> flags){
        if(!abilityId.startsWith("art_"))return null;
        String id=abilityId.substring(4);int before=stars(flags,id),n=uses(flags,id)+1;
        String p="np:uses:"+id+":";flags.removeIf(f->f.startsWith(p));flags.add(p+n);
        int after=stars(flags,id);if(after==before)return null;
        String name=MANUALS.stream().filter(m->m.id().equals(id)).map(Manual::name).findFirst().orElse(id);
        return name+" mastery: "+after+" star"+(after==1?"":"s")+"."+(after==5?" It now costs less.":after==10?" Perfected: shorter cooldown.":"");
    }

    /** Abilities from your sect and manuals. Added to the class abilities, outside the four-slot loadout. */
    public static List<Ability> abilities(Set<String> flags){
        if(flags==null||!from(flags))return List.of();
        List<Ability> out=new ArrayList<>();Sect s=sect(flags);
        if(s!=null)out.add(switch(s.id()){
            case "azure_crane" -> Ability.strike("sect_azure_crane","Crane Descends",16,3,1.9,DamageType.PHYSICAL,null);
            case "iron_bell" -> new Ability("sect_iron_bell","Iron Bell Body",14,4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("iron_bell",StatusEffect.Kind.GUARD,0,3));u.heal(u.getMaxHealth()*12/100);e.add("Iron Bell Body: guard for two enemy turns and restore 12% health.");});
            case "crimson_lotus" -> new Ability("sect_crimson_lotus","Blood Lotus Palm",16,3,1,(u,t,r,e)->{int dealt=t.receiveDamage((int)Math.round(u.rollDamage(r,-2,2)*1.6),DamageType.PHYSICAL);int healed=dealt*40/100;u.heal(healed);e.add("Blood Lotus Palm dealt "+dealt+" damage and drained "+healed+" health.");});
            default -> Ability.strike("sect_hundred_venoms","Hundred Venom Needles",14,3,1.2,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME);
        });
        if(flags.contains("np:manual:cloud_steps")){int st=stars(flags,"cloud_steps");int restore=6+st;
            out.add(new Ability("art_cloud_steps","Drifting Cloud Steps",st>=5?6:10,st>=10?3:4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("cloud_steps",StatusEffect.Kind.GUARD,0,3));u.restoreResource(restore);e.add("Drifting Cloud Steps: guard for two enemy turns, recover "+restore+" resource.");}));}
        if(flags.contains("np:manual:azure_wave")){int st=stars(flags,"azure_wave");
            out.add(Ability.strike("art_azure_wave","Azure Wave Palm",st>=5?10:14,st>=10?1:2,1.5+0.06*st,DamageType.PHYSICAL,null));}
        if(flags.contains("np:manual:iron_root")){int st=stars(flags,"iron_root");
            out.add(Ability.strike("art_iron_root","Iron Root Stance",st>=5?10:14,st>=10?3:4,1.1+0.04*st,DamageType.PHYSICAL,StatusEffect.Kind.STUN));}
        if(flags.contains("np:manual:falling_leaf")){int st=stars(flags,"falling_leaf");
            out.add(Ability.strike("art_falling_leaf","Falling Leaf Blade",st>=5?9:12,st>=10?1:2,1.2+0.05*st,DamageType.PHYSICAL,StatusEffect.Kind.DAMAGE_OVER_TIME));}
        if(flags.contains("np:manual:heaven_fist")){int st=stars(flags,"heaven_fist");
            out.add(Ability.strike("art_heaven_fist","Heaven-Splitting Fist",st>=5?16:20,st>=10?3:4,2.2+0.05*st,DamageType.PHYSICAL,null));}
        if(flags.contains("np:manual:cloud_breath")){int st=stars(flags,"cloud_breath");int tick=4+st;
            out.add(new Ability("art_cloud_breath","Drifting Cloud Inner Breath",st>=5?4:6,st>=10?3:5,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("cloud_breath",StatusEffect.Kind.REGENERATION,tick,3));u.restoreResource(tick);e.add("Drifting Cloud Inner Breath: recover "+tick+" resource now and steady health for three turns.");}));}
        if(flags.contains("np:manual:water_palm")){int st=stars(flags,"water_palm");
            out.add(new Ability("art_water_palm","Flowing Water Palm",st>=5?10:13,st>=10?2:3,1,(u,t,r,e)->{int dealt=t.receiveDamage((int)Math.round(u.rollDamage(r,-1,3)*(1.5+0.06*st)),DamageType.PHYSICAL);u.applyStatus(new StatusEffect("water_palm",StatusEffect.Kind.GUARD,0,2));e.add("Flowing Water Palm dealt "+dealt+" damage; the water carries the next blow aside.");}));}
        if(flags.contains("np:manual:golden_bell")){int st=stars(flags,"golden_bell");
            out.add(new Ability("art_golden_bell","Golden Bell Breath",st>=5?10:14,st>=10?3:4,1,(u,t,r,e)->{u.applyStatus(new StatusEffect("golden_bell",StatusEffect.Kind.GUARD,0,3));u.heal(u.getMaxHealth()*(10+st)/100);e.add("Golden Bell Breath: guard for two enemy turns and restore "+(10+st)+"% health.");}));}
        if(flags.contains("np:manual:pillar_sword")){int st=stars(flags,"pillar_sword");
            out.add(Ability.strike("art_pillar_sword","Heaven's Pillar Sword",st>=5?18:22,st>=10?3:5,2.6+0.06*st,DamageType.TRUE,null));}
        return out;
    }

    public static Map<String,Object> view(Player p,Set<String> flags,Set<String> cleared){
        if(!from(flags))return null;
        Map<String,Object> m=new LinkedHashMap<>();Sect s=sect(flags);
        m.put("sect",s==null?null:Map.of("id",s.id(),"name",s.name(),"technique",s.technique()));
        m.put("canJoin",s==null&&p.getLevel()>=SECT_LEVEL);m.put("sectLevel",SECT_LEVEL);
        m.put("sects",SECTS.stream().map(x->Map.of("id",x.id(),"name",x.name(),"style",x.style(),"technique",x.technique(),"text",x.text())).toList());
        m.put("manuals",MANUALS.stream().filter(x->flags.contains("np:manual:"+x.id())).map(x->Map.of("id",x.id(),"name",x.name(),"text",x.text(),"stars",stars(flags,x.id()),"uses",uses(flags,x.id()))).toList());
        m.put("life",SectLife.view(p,flags,cleared));
        return m;
    }
}
