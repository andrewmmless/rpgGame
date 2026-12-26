import java.util.*;

/**
 * Story chapters: one per region. Each chapter has side stories given by village residents,
 * authored scenes along its routes, a checklist and a completion reward when the player reports
 * to Captain Elin. Story text lives in resources/kingdoms/*.json (see KingdomData).
 */
public final class Chapters {
    private Chapters() {}

    /** TOKEN: items found after victories on one route. HUNT: defeat enemies whose names match. */
    public enum Kind { TOKEN, HUNT }

    public record SideStory(String id,Area area,String village,String giver,String title,String request,String ending,String epilogue,
                            Kind kind,int route,List<String> targets,String noun,int amount,int chance,int coins,int xp,int potions,String itemName,String perk,Equipment.Slot itemSlot) {
        public String accepted(){return "side:accepted:"+id;}
        public String done(){return "side:done:"+id;}
        public String count(){return "side:n:"+id+":";}
    }

    public record Beat(String waystation,String guardian) {}

    public record Chapter(int number,Area area,String title,int coins,int potions,String closing,String reportFlag) {
        public String flag(){return "chapter:done:"+area.name();}
    }

    public static final List<Chapter> CHAPTERS=KingdomData.chapters();

    public static final List<SideStory> SIDE_STORIES=KingdomData.sideStories();

    private static final Map<Integer,Beat> BEATS=beats();
    private static Map<Integer,Beat> beats(){
        Map<Integer,Beat> m=new HashMap<>();m.put(-1,new Beat("",""));
        for(KingdomData.BeatEntry b:KingdomData.beats())m.put(b.route(),new Beat(b.waystation(),b.guardian()));
        return Map.copyOf(m);
    }
    public static Beat beat(int routeIndex){return BEATS.get(routeIndex);}
    public static Chapter chapter(Area area){return CHAPTERS.stream().filter(c->c.area()==area).findFirst().orElse(null);}
    public static SideStory story(String id){return SIDE_STORIES.stream().filter(s->s.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Unknown request."));}

    static int count(SideStory s,Set<String> flags){return flags.stream().filter(f->f.startsWith(s.count())).mapToInt(f->Integer.parseInt(f.substring(s.count().length()))).findFirst().orElse(0);}
    private static void setCount(SideStory s,Set<String> flags,int value){flags.removeIf(f->f.startsWith(s.count()));flags.add(s.count()+value);}
    static boolean open(SideStory s,Set<String> flags,Set<String> cleared){
        int first=s.area().ordinal()*3;int index=s.area().ordinal();
        // Other kingdoms have no commission or report chapters yet: their side stories open with their region's first route.
        if(!s.area().getKingdom().equals("cindergard"))return SubArea.get(first).unlocked(flags,cleared);
        return SubArea.get(first).unlocked(flags,cleared)&&flags.contains(StoryPath.ACCEPT)&&(index==0||flags.contains(CHAPTERS.get(index-1).reportFlag()));
    }
    public static boolean perk(String id,Set<String> flags){return flags.contains("side:done:"+id);}

    /** Called after each won route fight. Returns log lines. */
    public static List<String> onVictory(String enemyName,SubArea route,Set<String> flags,Random random){
        List<String> out=new ArrayList<>();
        if(route==null)return out;
        for(SideStory s:SIDE_STORIES){
            if(!flags.contains(s.accepted())||flags.contains(s.done())||s.area()!=route.area())continue;
            int have=count(s,flags);if(have>=s.amount())continue;
            boolean hit=switch(s.kind()){
                case TOKEN->s.route()==route.index()&&random.nextInt(100)<s.chance();
                case HUNT->s.targets().stream().anyMatch(enemyName::contains);
            };
            if(!hit)continue;
            setCount(s,flags,have+1);
            out.add(s.kind()==Kind.TOKEN?"Found a "+s.noun()+" for "+s.giver()+" ("+(have+1)+"/"+s.amount()+")."
                :s.title()+": "+(have+1)+"/"+s.amount()+" "+s.noun()+"s driven off.");
            if(have+1==s.amount())out.add("Return to "+s.giver()+" in "+s.village()+".");
        }
        return out;
    }

    public static String accept(String id,Set<String> flags,Set<String> cleared){
        SideStory s=story(id);
        CoopDungeon.require(open(s,flags,cleared),"Accept Captain Elin's commission first.");
        CoopDungeon.require(!flags.contains(s.done()),"This request is already complete.");
        CoopDungeon.require(flags.add(s.accepted()),"You have already accepted this request.");
        if(count(s,flags)==0)setCount(s,flags,0);
        return s.giver()+": "+s.request();
    }

    /** Hands in a finished side story. Rewards are applied to the player and inventory. */
    public static String turnIn(String id,Player p,List<Equipment> inventory,Set<String> flags){
        SideStory s=story(id);
        CoopDungeon.require(flags.contains(s.accepted()),"Accept this request first.");
        CoopDungeon.require(!flags.contains(s.done()),"This request is already complete.");
        CoopDungeon.require(count(s,flags)>=s.amount(),"You have "+count(s,flags)+" of "+s.amount()+" so far.");
        flags.add(s.done());flags.removeIf(f->f.startsWith(s.count()));
        p.addCoins(s.coins());p.gainXp(s.xp());for(int i=0;i<s.potions();i++)p.addPotion();
        StringBuilder msg=new StringBuilder(s.ending()).append(" +").append(s.coins()).append(" coins, +").append(s.xp()).append(" XP");
        if(s.potions()>0)msg.append(", +").append(s.potions()).append(" potions");
        if(!s.itemName().isEmpty()){
            int level=Math.max(s.area().getMinLevel(),Math.min(s.area().getMaxLevel(),Math.max(s.area().getMinLevel()+9,p.getLevel())));
            boolean weapon=s.itemSlot()==Equipment.Slot.WEAPON;
            Equipment item=new Equipment(UUID.randomUUID().toString(),s.itemName()+" "+(weapon?Equipment.weaponName(p.getPlayerClass(),Equipment.Rarity.RARE):"Warden's Mail"),
                s.itemSlot(),Equipment.Rarity.RARE,level,2+level/2+3+2,0,weapon?(s.area()==Area.WHISPERING_WOODS?WeaponAttribute.FOCUS:WeaponAttribute.PIERCING):WeaponAttribute.NONE);
            if(inventory.size()<Bags.limit(flags)){inventory.add(item);msg.append(", ").append(item.name()).append(weapon?" (rare weapon)":" (rare armour)");}
            else {p.addCoins(item.value()*3);msg.append(", and ").append(item.value()*3).append(" coins because your pack is full");}
        }
        if(!s.perk().isEmpty())msg.append(". Lasting change: ").append(s.perk());
        return msg.append(".").toString();
    }

    public static List<Map<String,Object>> sideView(Set<String> flags,Set<String> cleared){
        return SIDE_STORIES.stream().filter(s->open(s,flags,cleared)).map(s->{
            Map<String,Object> m=new LinkedHashMap<>();
            boolean done=flags.contains(s.done());
            m.put("id",s.id());m.put("area",s.area());m.put("village",s.village());m.put("giver",s.giver());m.put("title",s.title());
            m.put("text",done?s.ending():s.request());m.put("accepted",flags.contains(s.accepted()));m.put("complete",done);
            m.put("progress",done?s.amount():count(s,flags));m.put("amount",s.amount());m.put("noun",s.noun());
            m.put("where",s.kind()==Kind.TOKEN?SubArea.get(s.route()).name():s.area().getDisplayName()+" routes");
            m.put("reward",s.coins()+" coins, "+s.xp()+" XP"+(s.potions()>0?", "+s.potions()+" potions":"")+(s.itemName().isEmpty()?"":s.itemSlot()==Equipment.Slot.WEAPON?", a rare weapon":", rare armour")+(s.perk().isEmpty()?"":", "+s.perk().toLowerCase(Locale.ROOT)));
            return m;}).toList();
    }

    /** Checklist for the chapter the player is currently in (or the last one finished). */
    public static Map<String,Object> view(Set<String> flags,Set<String> cleared){
        return view(CHAPTERS.stream().filter(x->!flags.contains(x.flag())).findFirst().orElse(CHAPTERS.get(CHAPTERS.size()-1)),flags,cleared);
    }
    /** Every finished chapter plus the current one, oldest first. */
    public static List<Map<String,Object>> all(Set<String> flags,Set<String> cleared){
        List<Map<String,Object>> out=new ArrayList<>();
        for(Chapter c:CHAPTERS){out.add(view(c,flags,cleared));if(!flags.contains(c.flag()))break;}
        return out;
    }
    public static Map<String,Object> view(Chapter c,Set<String> flags,Set<String> cleared){
        List<Map<String,Object>> steps=new ArrayList<>();
        int first=c.area().ordinal()*3;
        if(c.number()==1)steps.add(step("Accept Captain Elin's commission",flags.contains(StoryPath.ACCEPT),true));
        for(int i=first;i<first+3;i++)steps.add(step("Clear "+SubArea.get(i).name(),SubArea.get(i).complete(flags,cleared),true));
        RivalEncounters.ALL.stream().filter(d->d.route()>=first&&d.route()<first+3).forEach(d->steps.add(step("Practice bout: "+d.title(),flags.contains(RivalEncounters.key(d.id())),false)));
        SIDE_STORIES.stream().filter(s->s.area()==c.area()).forEach(s->steps.add(step(s.giver()+": "+s.title(),flags.contains(s.done()),false)));
        NpcQuests.ALL.stream().filter(q->q.route()>=first&&q.route()<first+3).forEach(q->steps.add(step(q.speaker()+": "+q.title(),flags.contains("npc:done:"+q.id()),false)));
        if(c.area()==Area.STONEFANG_CAVES)steps.add(step("Decide Cedric's sealed order",!StoryConsequences.choice(flags).isEmpty(),true));
        steps.add(step("Report to Captain Elin",flags.contains(c.flag()),true));
        long done=steps.stream().filter(s->(boolean)s.get("done")).count();
        Map<String,Object> m=new LinkedHashMap<>();
        m.put("number",c.number());m.put("title",c.title());m.put("area",c.area());m.put("region",c.area().getDisplayName());
        m.put("steps",steps);m.put("done",done);m.put("total",steps.size());m.put("complete",flags.contains(c.flag()));
        m.put("reward",c.coins()+" coins and "+c.potions()+" potions");
        if(flags.contains(c.flag())){m.put("epilogue",epilogue(c,flags));m.put("epilogueParts",epilogueParts(c,flags));}
        return m;
    }
    private static Map<String,Object> step(String label,boolean done,boolean required){return Map.of("label",label,"done",done,"required",required);}

    public static List<Map<String,String>> epilogueParts(Chapter c,Set<String> flags){
        List<Map<String,String>> parts=new ArrayList<>();
        parts.add(Map.of("title","Captain Elin","text",c.closing()));
        for(SideStory s:SIDE_STORIES)if(s.area()==c.area()&&flags.contains(s.done()))parts.add(Map.of("title",s.giver(),"text",s.epilogue()));
        if(c.area()==Area.WHISPERING_WOODS&&flags.contains("npc:done:warm_beds"))parts.add(Map.of("title","Mara","text","At the inn, the displaced families sleep in real beds."));
        if(c.area()==Area.FORGOTTEN_RUINS&&flags.contains("npc:done:relief_meals"))parts.add(Map.of("title","Nell","text","Nell's suppers fed the families from the ruined quarter. Several of them now help run her stall."));
        if(c.area()==Area.DRAGONS_SPIRE&&!StoryConsequences.choice(flags).isEmpty())parts.add(Map.of("title","The court","text",StoryConsequences.choice(flags).equals("reveal")?"A public tribunal stripped the guilty houses of command. Rowan's miners testified first.":"The witness you protected named every house that sold the wards. Cedric testified against his own father."));
        if(c.area()==Area.DRAGONS_SPIRE&&flags.contains(RivalEncounters.key(3)))parts.add(Map.of("title","Cedric","text","Cedric serves the frontier company without his family's name. He asks to be posted wherever you go next."));
        if(c.area()==Area.STONEFANG_CAVES&&flags.contains("npc:done:miners_lamps"))parts.add(Map.of("title","Iven","text","Iven's lamps mark the safe path out of Stonefang. The miners call it the Smith's Road."));
        if(c.area()==Area.STONEFANG_CAVES&&!StoryConsequences.choice(flags).isEmpty())parts.add(Map.of("title","Cedric",
            "text",StoryConsequences.choice(flags).equals("reveal")?"Cedric surrendered his family seal to a public inquiry. The miners stand ready to testify.":"The inquiry stays sealed while Cedric hunts his family's accomplices. He has time, not a pardon."));
        return parts;
    }
    public static String epilogue(Chapter c,Set<String> flags){
        return String.join(" ",epilogueParts(c,flags).stream().map(p->p.get("text")).toList());
    }

    /** Grants the chapter reward once, when the region's report is filed. */
    /** Grants every chapter whose report has been filed but whose reward is still owed. */
    public static List<String> completeReported(Player p,Set<String> flags){
        List<String> out=new ArrayList<>();
        for(Chapter c:CHAPTERS)if(flags.contains(c.reportFlag())){String done=complete(c.area(),p,flags);if(done!=null)out.add(done);}
        return out;
    }
    public static String complete(Area area,Player p,Set<String> flags){
        Chapter c=chapter(area);
        if(c==null||!flags.add(c.flag()))return null;
        p.addCoins(c.coins());for(int i=0;i<c.potions();i++)p.addPotion();
        return "Chapter "+c.number()+" complete: "+c.title()+". +"+c.coins()+" coins, +"+c.potions()+" potions. "+epilogue(c,flags);
    }

    public static List<Map<String,Object>> archive(Set<String> flags){
        return CHAPTERS.stream().filter(c->flags.contains(c.flag())).map(c->Map.<String,Object>of("name","Chapter "+c.number()+" · "+c.title(),"text",epilogue(c,flags))).toList();
    }
}
