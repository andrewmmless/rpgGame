import java.util.*;

/**
 * Named treasures (docs/NEW_AREAS.md 53). Each changes one thing about how you play, has a known source and shows how far
 * off it is. One is worn at a time, so they are choices rather than a pile of power.
 */
final class Relics {
    private Relics(){}
    private static final String WORN="relic:";
    static final double PURSE=.15,BELL=.08;
    static final int NAIL=25;
    enum Relic {
        KNOT("Hunter's Knot","A potion also restores 30% of your resource.","fam_swift","Beat swift foes",40),
        NAIL("Wallbreaker Nail","Every fight starts with the break bar partly filled.","fam_armoured","Beat armoured foes",40),
        BELL("Quiet Bell","Winning a fight restores a little health.","fam_caster","Beat caster foes",40),
        PURSE("Wayfarer's Purse","Fights pay more coins.","","Finish Second Circuit roads",6);
        final String title,effect,stat,source;final int need;String hint;
        Relic(String title,String effect,String stat,String source,int need){this.title=title;this.effect=effect;this.stat=stat;this.source=source;this.need=need;}
        static{KNOT.hint="swift foes. Potions restore resource.";NAIL.hint="armoured foes. Head start on break.";BELL.hint="caster foes. Wins heal.";PURSE.hint="Circuit roads. More coins.";}
        String id(){return name().toLowerCase(Locale.ROOT);}
    }
    static long progress(Set<String> flags,Relic r){
        return r.stat.isEmpty()?flags.stream().filter(f->f.startsWith(Circuit.DONE)).count():HeroStats.get(flags,r.stat);
    }
    static boolean owned(Set<String> flags,Relic r){return progress(flags,r)>=r.need;}
    static boolean wearing(Set<String> flags,Relic r){return flags.contains(WORN+r.id());}
    static String wear(String value,Set<String> flags){
        Relic next=Arrays.stream(Relic.values()).filter(r->r.id().equals(value)).findFirst().orElse(null);
        if(next==null){CoopDungeon.require("none".equals(value),"Choose a treasure.");flags.removeIf(f->f.startsWith(WORN));return "You put your treasure away.";}
        CoopDungeon.require(owned(flags,next),"You have not earned that yet.");
        flags.removeIf(f->f.startsWith(WORN));flags.add(WORN+next.id());return "You carry the "+next.title+". "+next.effect;
    }
    /** After a won fight: count the foe's family, say when a treasure is earned, and apply the worn one. */
    static List<String> victory(Set<String> flags,Player player,Enemy foe){
        List<String> said=new ArrayList<>();
        Set<Relic> before=EnumSet.noneOf(Relic.class);for(Relic r:Relic.values())if(owned(flags,r))before.add(r);
        String family=Families.of(foe.getName());if(!family.isEmpty())HeroStats.add(flags,"fam_"+family,1);
        for(Relic r:Relic.values())if(!before.contains(r)&&owned(flags,r))said.add("You have earned a named treasure: "+r.title+". "+r.effect);
        if(wearing(flags,Relic.BELL))player.heal(Math.max(1,(int)Math.round(player.getMaxHealth()*BELL)));
        if(wearing(flags,Relic.PURSE))player.addCoins((int)Math.round((6+1.5*foe.getLevel())*PURSE));
        return said;
    }
    static void potion(Set<String> flags,Player player){
        if(wearing(flags,Relic.KNOT))player.restoreResource(Math.max(1,player.getMaxResource()*3/10));
    }
    static List<Map<String,Object>> view(Set<String> flags){
        return Arrays.stream(Relic.values()).map(r->{Map<String,Object> m=new LinkedHashMap<>();m.put("id",r.id());m.put("name",r.title);m.put("effect",r.effect);m.put("short",r.hint);
            m.put("source",r.source);m.put("need",r.need);m.put("have",Math.min(r.need,progress(flags,r)));m.put("owned",owned(flags,r));m.put("worn",wearing(flags,r));return m;}).toList();
    }
}
