import java.util.*;

/**
 * Story chapters: one per region. Each chapter has side stories given by village residents,
 * authored scenes along its routes, a checklist and a completion reward when the player reports
 * to Captain Elin. Data lives here so later regions only add entries.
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

    public static final List<Chapter> CHAPTERS=List.of(
        new Chapter(1,Area.WHISPERING_WOODS,"The Eastern Road",120,3,
            "Elin pins the broken seal to the muster board. ‘This is why we keep the roads.’ The Stonefang road is open.",StoryPath.REPORT),
        new Chapter(2,Area.STONEFANG_CAVES,"Under the Mountain",220,4,
            "Rowan hangs a lamp for every miner you brought home. Elin reads the requisition. ‘An archive under the royal quarter. That is where we go.’",StoryPath.CAVES_REPORT),
        new Chapter(3,Area.FORGOTTEN_RUINS,"What the Kingdom Swore",320,5,
            "Rowan sends the pact to court under three seals. Elin turns the company toward the Spire. ‘A stolen ward does not excuse a burned village.’",StoryPath.RUINS_REPORT),
        new Chapter(4,Area.DRAGONS_SPIRE,"At the End of the Sky",500,5,
            "The court names you Dragonbane. On the palace steps Elin says, ‘The roads are open. Past the sea, someone else's are not.’",StoryPath.COURT_REPORT)
    );

    public static final List<SideStory> SIDE_STORIES=List.of(
        new SideStory("lost_patrol",Area.WHISPERING_WOODS,"Hearthglen","Old Dunmore","The lost patrol",
            "‘Three of my old watch went up to Hollow Reach and never came down. Bring me their badges, so I know which way they went.’",
            "Dunmore turns the badges over. ‘Edda's is scratched with an arrow. She left us a trail.’ Two days later, Edda Vane and the last watchmen walk into Hearthglen alive.",
            "Edda Vane and the lost watchmen came home. The Hollow Reach signal fires burn again, and the watch keeps the Woods waystations stocked.",
            Kind.TOKEN,1,List.of(),"Watch badge",3,50,60,120,2,"",
            "Woods waystation springs restore 60% health",Equipment.Slot.WEAPON),
        new SideStory("wolves_fold",Area.WHISPERING_WOODS,"Hearthglen","Wren the Shepherd","Wolves at the fold",
            "‘The pack takes a lamb every night. Thin out the wolves and boars on the Woods roads, and my flock can graze again.’",
            "Wren counts her flock twice and laughs. ‘All here.’ She presses a wool-wrapped bundle of potions into your hands.",
            "Wren's flock grazes the high meadow again, and Hearthglen has wool to trade for the first time this year.",
            Kind.HUNT,-1,List.of("Wolf","Boar","Packleader","Watchhound"),"beast",5,100,45,100,3,"","",Equipment.Slot.WEAPON),
        new SideStory("glowing_feather",Area.WHISPERING_WOODS,"Hearthglen","Little Pip","The glowing feather",
            "‘My feather glows near the old stones! There are more in the Blighted Grove, I know it. Bring me two? Please? Do not tell the elder.’",
            "Pip holds the feathers up to the ward stone. They hum together. ‘They are pieces of the ward!’ Iven sets one into a weapon for you, and Pip keeps the other for luck.",
            "Little Pip keeps a ward-light feather for luck. It hums whenever the road is safe, and the whole village listens for it.",
            Kind.TOKEN,2,List.of(),"Ember feather",2,40,40,160,0,"Wardlight","",Equipment.Slot.WEAPON),
        new SideStory("night_shift",Area.STONEFANG_CAVES,"Stonefang Camp","Mother Tolliver","The night shift",
            "‘My Jem went down with the night shift. They chalk a tally tag at every turning so the rescuers can follow. Find their tags in the Entrance Tunnels.’",
            "The tags lead to a sealed side gallery. Behind the rubble, Jem and four miners are alive, thin and blinking at the light. Mother Tolliver does not let go of him for a long time.",
            "Jem Tolliver and the lost night shift came home. The camp quartermaster now leaves extra potions in every cache below the mountain.",
            Kind.TOKEN,3,List.of(),"Tally tag",3,50,90,350,2,"",
            "Stonefang supply caches hold an extra potion",Equipment.Slot.WEAPON),
        new SideStory("seventeen_cracks",Area.STONEFANG_CAVES,"Stonefang Camp","Sapper Orla","Seventeen cracks",
            "‘The spiders and trolls are boring through my supports. Every one you drive off is a crack I do not have to count. Clear six of them.’",
            "Orla taps the ceiling and listens. ‘Holding.’ She hands you a coat stitched with sapper's plates. ‘It has kept me alive under worse.’",
            "Sapper Orla shored up the Stonefang galleries. Her count of new cracks fell to zero, and the miners went back to work.",
            Kind.HUNT,-1,List.of("Spider","Troll","Broodmother"),"tunnel-borer",6,100,80,300,1,"Sapper's","",Equipment.Slot.ARMOUR),
        new SideStory("drums_deep",Area.STONEFANG_CAVES,"Stonefang Camp","Miner Hale","Drums in the deep",
            "‘Those drums are signals, I tell you. The orcs carry carved tablets for their beats. Bring me two from The Fracture and I will read them.’",
            "Hale works out the beat by lamplight. ‘Payment received. Hold the pass.’ He looks up, pale. ‘Someone paid them, with crown ward-stone.’ He gives you a hammer-forged weapon from the camp's last good steel.",
            "Miner Hale's reading of the orc drums proved the blockade was paid for. His testimony waits for the court, beside the sealed order.",
            Kind.TOKEN,5,List.of(),"Drum tablet",2,40,100,400,0,"Drumbreaker","",Equipment.Slot.WEAPON),
        new SideStory("lantern_names",Area.FORGOTTEN_RUINS,"Lanternfall","Lady Orsolya","Names for the lanterns",
            "‘Each lamp here burns for someone the kingdom forgot. Their name plates were scattered along the Outer Colonnade. Bring back three, so the lamps know who they are for.’",
            "Orsolya fixes the plates beneath three lamps. The flames turn from green to gold. ‘There. Now they can rest, and so can I, a little.’",
            "Lady Orsolya named the forgotten lamps of Lanternfall. Their gold light now guides travellers through the ruined quarter, and the waystations there feel less cold.",
            Kind.TOKEN,6,List.of(),"Name plate",3,50,130,700,2,"",
            "Ruins waystation springs restore 40 resource",Equipment.Slot.WEAPON),
        new SideStory("quiet_dead",Area.FORGOTTEN_RUINS,"Lanternfall","Whispering Ned","Quiet for the dead",
            "‘Most of the dead here only want to be heard. The ones the Acolyte raised do not. Put six of them back to sleep, wraiths and skeletons and cultists, and the rest will thank you.’",
            "Ned listens to the quiet and smiles. ‘They are thanking you. You cannot hear it, but I can.’ He gives you a mail coat that was once a watch captain's, polished by no living hand.",
            "Whispering Ned says the ruins are quiet now, in the good way. The caretakers of Lanternfall no longer bar their doors at night.",
            Kind.HUNT,-1,List.of("Wraith","Skeleton","Cultist","Castellan","Sentinel"),"restless dead",6,100,120,650,1,"Lanternlit","",Equipment.Slot.ARMOUR),
        new SideStory("faded_oath",Area.FORGOTTEN_RUINS,"Lanternfall","Tamsin the Student","The faded oath",
            "‘The pact's original pages were torn out and drowned in the Sunken Hall. My copies are all wrong. Bring me three real pages and I can prove what was changed.’",
            "Tamsin lays the wet pages beside her copies. ‘Here. Someone scraped out “and to protect the boundary towns” and wrote “at the crown's discretion”.’ She has a weapon engraved with the true words, and insists you take it.",
            "Tamsin's restored oath shows exactly where the pact was altered. Her notebook will be read aloud in court.",
            Kind.TOKEN,7,List.of(),"Oath page",3,50,140,750,0,"Oathbound","",Equipment.Slot.WEAPON),
        new SideStory("wishing_stones",Area.DRAGONS_SPIRE,"Ashwatch","Refugee Tam","Names on the wishing stones",
            "‘Everyone who left Ashwatch scratched their name on a stone and piled it by the road. The wyverns scattered them across the Ashen Approach. Bring three back, so we know who is still out there.’",
            "Tam reads the names under his breath and stops at the third. ‘My sister. She made it to Hearthglen.’ He laughs, then cannot stop crying. The camp stocks every cache on the Spire road in thanks.",
            "Refugee Tam found his sister's name, and Ashwatch found its people. The refugee camp keeps every cache on the Spire road full.",
            Kind.TOKEN,9,List.of(),"Wishing stone",3,50,180,1100,2,"",
            "Spire supply caches hold an extra potion",Equipment.Slot.WEAPON),
        new SideStory("burns",Area.DRAGONS_SPIRE,"Ashwatch","Ash Nurse Dree","Burns that do not burn",
            "‘The wounds I treat come from storm-things, not fire. Wyverns, harpies, the cold elementals. Drive off six and give my patients a night without screaming.’",
            "Dree's tent is quiet for the first time in weeks. She presses a crate of potions on you. ‘I mixed these for the climb. Do not make me use them on you.’",
            "Ash Nurse Dree's tent has empty beds now. She trains the refugees to treat storm-burns themselves.",
            Kind.HUNT,-1,List.of("Wyvern","Harpy","Elemental"),"storm creature",6,100,200,1000,4,"","",Equipment.Slot.WEAPON),
        new SideStory("drawing_luck",Area.DRAGONS_SPIRE,"Ashwatch","Child with a drawing","A drawing for luck",
            "‘In my drawing the dragon is smiling. But I need red for its scales and I have no red left. Scales fall on the Scarred Path. Can you bring me two?’",
            "She grinds the scales into red chalk and finishes the drawing: you, a dragon, and the whole camp holding hands. Veteran Kol fits one spare scale onto a weapon for you. ‘For luck,’ she says, very seriously.",
            "The drawing hangs over the gate at Ashwatch: you, a smiling dragon and the whole camp. Nobody has taken it down.",
            Kind.TOKEN,10,List.of(),"Dragon scale",2,40,220,1300,0,"Emberheart","",Equipment.Slot.WEAPON)
    );

    private static final Map<Integer,Beat> BEATS=Map.ofEntries(Map.entry(-1,new Beat("","")),
        Map.entry(0,new Beat("Tessa hands out bread from the lead wagon. ‘Eat while it's warm.’ Cedric takes a heel of bread without a word, then gives half to the drover.",
                   "A scarred packleader blocks the road with the pack fanned out behind it. The drovers hold the oxen still.")),
        Map.entry(1,new Beat("The second watchpost is empty, its brazier cold. Tessa finds the patrol roster; three names are crossed out in a hurry. ‘They left alive,’ she says. ‘Someone made them leave.’",
                   "Something huge has made the last watchpost its den. Behind it, the ward socket has been pried open with a crowbar.")),
        Map.entry(2,new Beat("Cedric is waiting at the camp, the road behind him clear. ‘Elin said hold. I held.’ For once he does not sound proud, only tired.",
                   "The Alpha Wolf circles a stripped ward stone, eyes burning with the same blight as the trees. It does not flee. It has nowhere left to go.")),
        Map.entry(3,new Beat("At a lamp station halfway down, Tessa counts the miners you have found against Rowan's roster. ‘Twelve,’ she says. ‘He wrote nineteen.’ Rowan relights the lamp and keeps walking.",
                   "The tunnel opens into a nest of webbing. Something large shifts above the lamps, and the miners behind you go very quiet.")),
        Map.entry(4,new Beat("In the shaft office, Cedric finds an empty crate stamped with his house's crest. He turns it to the wall. ‘Not yet,’ he says. ‘Not until we have the order.’",
                   "The Shaft Overseer guards the lift cage with the order chest chained beside it. It was told to keep this door shut, and it has.")),
        Map.entry(5,new Beat("Elin herself comes down to the last camp. ‘Rowan's people have walked out of every tunnel but this one. We open it today.’ Cedric checks his blade twice.",
                   "The Orc Chieftain stands behind a wall of stolen ward-stone, drums pounding at his back. ‘Paid in full,’ he growls. ‘The pass stays shut.’")),
        Map.entry(6,new Beat("Families huddle by a broken fountain while Tessa counts heads. A grandmother presses a lantern into your hand. ‘Bring it back lit,’ she says. Tessa nods at you: that is an order.",
                   "A sentinel of the old guard still walks the colonnade, faithful to a command a hundred years cold. It does not see families. It sees trespassers.")),
        Map.entry(7,new Beat("Cedric sits on a flooded step with the testimony in his lap, dripping. ‘My father signed for every ward they pulled,’ he says. ‘I keep reading it hoping I'm wrong.’",
                   "The Drowned Castellan rises from the black water, still wearing the house colours it served. Behind it, a keeper cowers on a ledge.")),
        Map.entry(8,new Beat("Rowan reads by lantern light, lips moving. He stops. ‘The dragons kept their word for two hundred years. We broke ours in ten.’ Nobody answers him.",
                   "The Lich Acolyte stands in a ring of stolen ward-light, feeding on the archive's broken oaths. ‘Truth is only another thing to eat,’ it whispers.")),
        Map.entry(9,new Beat("Wagons ring a supply camp in the ash. Cedric has covered his crest with a strip of plain cloth. ‘Today I am a wagon guard,’ he says, and means it.",
                   "An ashen wyvern circles the roadblock, screaming at the smoke of your camp. The drovers duck. You do not.")),
        Map.entry(10,new Beat("A rider brings Cedric an order under his family's seal: withdraw and surrender the evidence. He reads it once, tears it in half, and hands you the pieces. ‘For the record.’",
                   "A guardian wreathed in storm stands where the path breaks. Lightning answers each step it takes toward the camp below.")),
        Map.entry(11,new Beat("At the last ledge, Elin shares her canteen with you, then with Cedric, then with Tessa. ‘Whatever happens up there, you have already done what the court would not.’",
                   "Ashwing waits above the broken sanctuary, vast and red and very tired. ‘Your kingdom stole the peace,’ it says. ‘Prove it was not you.’"))
    );

    public static Beat beat(int routeIndex){return BEATS.get(routeIndex);}
    public static Chapter chapter(Area area){return CHAPTERS.stream().filter(c->c.area()==area).findFirst().orElse(null);}
    public static SideStory story(String id){return SIDE_STORIES.stream().filter(s->s.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Unknown request."));}

    static int count(SideStory s,Set<String> flags){return flags.stream().filter(f->f.startsWith(s.count())).mapToInt(f->Integer.parseInt(f.substring(s.count().length()))).findFirst().orElse(0);}
    private static void setCount(SideStory s,Set<String> flags,int value){flags.removeIf(f->f.startsWith(s.count()));flags.add(s.count()+value);}
    static boolean open(SideStory s,Set<String> flags,Set<String> cleared){
        int first=s.area().ordinal()*3;int index=s.area().ordinal();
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
            if(inventory.size()<30){inventory.add(item);msg.append(", ").append(item.name()).append(weapon?" (rare weapon)":" (rare armour)");}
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
