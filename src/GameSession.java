import java.util.*;

/** UI-independent campaign state machine, shared by the browser and future adapters. */
public final class GameSession {
    static final int RIDING_HORSE_PRICE = 650;
    public enum Mode { TOWN, TRAIL, COMBAT, SHRINE, OBJECTIVE, COMPLETE, DEFEAT }
    private final Player player;
    private final Random random;
    private Mode mode=Mode.TOWN;
    private Area area=Area.WHISPERING_WOODS;
    private int room, kills, deaths, towerBest, towerFloor;
    private final Set<String> cleared=new HashSet<>(), claimed=new HashSet<>();
    private final List<Equipment> inventory=new ArrayList<>();
    private final EnumMap<Equipment.Slot,String> equipped=new EnumMap<>(Equipment.Slot.class);
    private final List<String> log=new ArrayList<>();
    private Enemy enemy;
    private CombatEngine combat;

    /** Package-private for the balance harness. */
    Player player(){return player;}
    public GameSession(Player player, Random random) {
        this.player=Objects.requireNonNull(player); this.random=Objects.requireNonNull(random);
        say("Welcome to Cindergard, "+player.getName()+". Choose the King’s Forest to begin your first expedition.");
    }
    private void say(String text) { log.add(text); while(log.size()>40)log.remove(0); }
    private void require(boolean condition,String message) { if(!condition)throw new IllegalArgumentException(message); }
    private void inTown() { require(mode==Mode.TOWN,"Return to town first."); }
    /** Story takes less damage for slower play; Heroic hits harder but pays more XP and coins. */
    public String difficulty(){return claimed.contains("difficulty:story")?"story":claimed.contains("difficulty:heroic")?"heroic":"standard";}
    private void applyDifficulty(Enemy e){switch(difficulty()){case "story"->e.tune(.8,.9);case "heroic"->e.tune(1.9,1.4);default->e.tune(1.0+(e.isBoss()?0.4:0.55)*Math.max(0,Math.min(1,(e.getLevel()-8)/14.0)),1.0);}}
    private int activeRoute() {return claimed.stream().filter(f->f.startsWith("route:active:")).mapToInt(f->Integer.parseInt(f.substring(13))).findFirst().orElse(-1);}
    private SubArea route() {int index=activeRoute();return index<0||towerFloor>0?null:SubArea.get(index);}
    public boolean unlocked(Area target) {return SubArea.get(target.ordinal()*3).unlocked(claimed,cleared);}
    /** Death penalties grow over Cindergard's four regions and then hold at the highest tier. */
    private int penaltyTier(){return Math.min(3,(highestRoute().minLevel()-1)/15);}
    private SubArea highestRoute() {return SubArea.ALL.stream().filter(r->r.unlocked(claimed,cleared)).max(Comparator.comparingInt(SubArea::minLevel).thenComparingInt(SubArea::index)).orElse(SubArea.get(0));}
    private int shopLevel() {return Math.min(player.getLevel(),highestRoute().maxLevel());}
    private Equipment routeDrop(boolean boss,SubArea route) {
        int level=Math.max(route.minLevel(),Math.min(route.maxLevel(),player.getLevel()));
        return Equipment.regionalDrop(random,level,boss,player.getPlayerClass(),route.area());
    }
    /** Wall clock for real-time fights; tests swap in a fake one. */
    private java.util.function.LongSupplier clock=System::currentTimeMillis;
    void useClock(java.util.function.LongSupplier c){clock=c;}
    private boolean rivalActive(){return claimed.stream().anyMatch(f->f.startsWith("rival:active:"));}
    /** Practice fights from here on are the training yard: the wooden post, then the sparring partner. */
    private static final int YARD=300;
    private boolean yard(){return rivalActive()&&rivalValue("active")>=YARD;}
    private int rivalValue(String key){String prefix="rival:"+key+":";return claimed.stream().filter(f->f.startsWith(prefix)).mapToInt(f->Integer.parseInt(f.substring(prefix.length()))).findFirst().orElseThrow();}
    private boolean missionActive(){return !rivalActive()&&route()!=null&&claimed.contains("mission:enabled");}
    /** Hazard wording; a route may reword its hazard for its kingdom (hazardText in the data file). */
    private String hzText(String key,String fallback){Map<String,String> t=KingdomData.routes().get(route().index()).hazardText();return t!=null&&t.containsKey(key)?t.get(key):fallback;}
    /** New characters choose a homeland; it sets their power system and where they start. */
    public void chooseHomeland(String id){
        Kingdoms.chooseHomeland(id,claimed);player.configureBuild(claimed,cleared);
        KingdomData.Kingdom home=Kingdoms.origin(claimed);
        if(!home.id().equals(KingdomData.ALL.get(0).id())){log.clear();say("Welcome to "+home.name()+", "+player.getName()+". Your first road leaves from "+home.hub()+".");}
    }
    /** The hazard panel in the route's own words. */
    private Map<String,Object> hazardView(RouteHazard hz){
        Map<String,Object> m=new LinkedHashMap<>(hz.view(claimed,enemy.isBoss(),combat.getRound()));
        m.put("title",hzText("title",hz.title));m.put("rule",hzText("rule",hz.rule));if(hz.hasAction())m.put("action",hzText("action",hz.action));
        String status=(String)m.get("status"),swap=hzText("words",""); // "from=to" pairs, separated by semicolons
        for(String pair:swap.split(";")){String[] p=pair.split("=",2);if(p.length==2)status=status.replace(p[0],p[1]);}
        m.put("status",status);
        return m;
    }
    private RouteHazard hazard(){return missionActive()?RouteHazard.of(route().index()):null;}
    private Enemy siegeFoe(Enemy base){int xp=Math.max(1,Balance.enemyXp(base.getLevel())/2);Enemy foe=new Enemy(base.getName(),base.getLevel(),Math.max(1,base.getMaxHealth()*45/100),base.getAttackPower(),base.getDefence(),2+base.getLevel()/2,4+base.getLevel(),xp,xp);Weakness.apply(foe);applyDifficulty(foe);return foe;}
    private int missionValue(String key,int fallback){String prefix="mission:"+key+":";return claimed.stream().filter(f->f.startsWith(prefix)).mapToInt(f->Integer.parseInt(f.substring(prefix.length()))).findFirst().orElse(fallback);}
    private void setMissionValue(String key,int value){String prefix="mission:"+key+":";claimed.removeIf(f->f.startsWith(prefix));claimed.add(prefix+value);}
    private void workObjective(){
        require(missionActive()&&(mode==Mode.COMBAT||mode==Mode.OBJECTIVE),"No mission objective here.");
        if(mode==Mode.COMBAT){fight("OBJECTIVE");return;}
        setMissionValue("work",2);say("The company secures the site.");
        if(missionValue("work",0)==2)finishRoom();
    }
    private int totalXp(){int total=player.getXp();for(int level=1;level<player.getLevel();level++)total+=Balance.xpNeeded(level);return total;}
    private void rewardAdd(String key,int value){if(claimed.contains("mission:ledger")&&value>0)setMissionValue("reward_"+key,missionValue("reward_"+key,0)+value);}
    public void command(String action,String value) {
        Mode before=mode;CombatEngine fight=combat;Enemy foe=enemy;int coins=player.getCoins(),fallen=deaths;
        Set<String> lessons=yard()?new HashSet<>(claimed):null;
        apply(action,value);
        if(lessons!=null){ // nothing done in the training yard counts for anything: not mastery, not deeds, not meals
            Set<String> fightOnly=new HashSet<>(claimed);fightOnly.removeIf(f->!f.startsWith("rt:")&&!f.startsWith("rival:"));lessons.removeIf(f->f.startsWith("rt:")||f.startsWith("rival:active:")||f.startsWith("rival:hp:")||f.startsWith("rival:resource:")||f.startsWith("rival:potions:")||f.startsWith("rival:began:"));
            claimed.clear();claimed.addAll(lessons);claimed.addAll(fightOnly);player.configureBuild(claimed,cleared);
            if(yard()&&rivalValue("active")==YARD)player.setHealth(player.getMaxHealth());
            return;
        }
        record(action,value==null?"":value,before,fight,foe,coins,deaths>fallen);
    }
    /** Counts a command that was accepted, for the hero's stats. */
    private void record(String action,String value,Mode before,CombatEngine fight,Enemy foe,int coins,boolean died){
        HeroStats.started(claimed,clock.getAsLong());
        int change=player.getCoins()-coins;
        if(change>0)HeroStats.add(claimed,"earned",change);else if(!died)HeroStats.add(claimed,"spent",-change);
        if(before==Mode.COMBAT&&fight!=null){
            CombatResult.Outcome o=fight.getOutcome();
            if(o==CombatResult.Outcome.VICTORY){
                HeroStats.add(claimed,"won",1);HeroStats.add(claimed,"streak",1);HeroStats.max(claimed,"beststreak",HeroStats.get(claimed,"streak"));
                if(foe.isBoss())HeroStats.add(claimed,"bosses",1);
                if(foe.isElite())HeroStats.add(claimed,"elites",1);
            }else if(o==CombatResult.Outcome.DEFEAT||mode==Mode.DEFEAT){HeroStats.add(claimed,"lost",1);HeroStats.set(claimed,"streak",0);}
            else if(o==CombatResult.Outcome.FLED)HeroStats.add(claimed,"fled",1);
        }
        switch(action){
            case "adventure","tower" -> HeroStats.add(claimed,"expeditions",1);
            case "gather","survey","reel" -> HeroStats.add(claimed,"gathered",1);
            case "cook" -> HeroStats.add(claimed,"cooked",1);
            case "craft" -> HeroStats.add(claimed,"crafted",1);
            case "drink" -> HeroStats.add(claimed,"potions",1);
            case "act","combat" -> {
                if(value.equalsIgnoreCase("potion"))HeroStats.add(claimed,"potions",1);
                if(value.startsWith("ability:")){HeroStats.add(claimed,"techniques",1);HeroStats.add(claimed,"tech."+value.substring(8),1);}
                if(value.equals("charge"))HeroStats.add(claimed,"charged",1);
            }
            default -> { }
        }
    }
    /** A heartbeat from the browser, for time played. */
    public void beat(){HeroStats.beat(claimed,clock.getAsLong());}
    public Map<String,Object> stats(){return HeroStats.view(claimed);}
    private void hurt(int healthBefore){HeroStats.add(claimed,"taken",healthBefore-player.getHealth());}
    private void struck(int dealt){HeroStats.add(claimed,"damage",dealt);HeroStats.max(claimed,"biggest",dealt);}
    private void apply(String action,String value) {
        int xpBefore=totalXp(),coinsBefore=player.getCoins();boolean rivalWasActive=rivalActive();
        require(action!=null,"Choose an action.");
        if (value == null) value = "";
        switch(action) {
            case "npc_accept","npc_deliver" -> {inTown();say(NpcQuests.command(action,value,player,claimed,cleared));}
            case "side_accept" -> {inTown();say(Chapters.accept(value,claimed,cleared));}
            case "travel" -> {inTown();say(Kingdoms.travel(value,claimed,cleared));}
            case "origin" -> {inTown();say(Ranks.chooseOrigin(claimed,value));applyEquipment();}
            case "order" -> {inTown();say(Ranks.chooseOrder(player,claimed,value));}
            case "learn" -> {inTown();say(MasteryArts.learn(player,claimed,value,Kingdoms.origin(claimed).id()));applyEquipment();}
            case "rite" -> {inTown();say(value.equals("blessing")?Ranks.bless(player,claimed,false):value.equals("valour")?Ranks.bless(player,claimed,true):Ranks.rite(player,claimed));applyEquipment();}
            case "meditate" -> {inTown();say(Ascension.meditate(player,claimed));}
            case "sect" -> {inTown();say(Cultivation.joinSect(value,player,claimed));}
            case "sect_task" -> {inTown();say(SectLife.accept(value,claimed,cleared));}
            case "sect_turnin" -> {inTown();say(SectLife.turnIn(player,claimed));}
            case "treasury" -> {inTown();say(SectLife.buy(value,player,claimed));player.configureBuild(claimed,cleared);}
            case "ladder" -> {
                inTown();claimed.removeIf(f->f.startsWith("route:active:")||f.startsWith("mission:"));
                enemy=SectLife.startLadder(player,claimed);towerFloor=0;room=0;area=homeArea();combat=newFight();mode=Mode.COMBAT;
                say(SectLife.ladderLine(claimed));say("Tournament bout: health, resource and potions are restored afterward. Dodge when the red ring closes.");
            }
            case "breakthrough" -> {
                inTown();claimed.removeIf(f->f.startsWith("route:active:")||f.startsWith("mission:"));
                enemy=Ascension.startTrial(player,claimed);towerFloor=0;room=0;area=homeArea();combat=newFight();mode=Mode.COMBAT;
                say("You close your eyes. When you open them, you are facing yourself, wearing a cruel smile. No potions here: only your own strength. Dodge when the red ring closes.");
            }
            case "side_turnin" -> {inTown();say(Chapters.turnIn(value,player,inventory,claimed));}
            case "ferry" -> {
                inTown();require(value!=null&&(value.equals("gullharbour")||value.equals("saltreach")),"The ferry goes to Gull Harbour or Saltreach.");
                require(player.spendCoins(30),"The ferryman wants 30 coins.");
                say("The ferry crosses the grey water to "+(value.equals("gullharbour")?"Gull Harbour":"Saltreach")+". Fare: 30 coins.");
            }
            case "cave" -> {
                inTown();Caves.Cave cave=Caves.get(Integer.parseInt(value));require(Kingdoms.from(claimed,"ninepeaks"),"Only Nine Peaks disciples know the way.");require(Caves.open(cave,claimed,cleared),"The way is hidden. Clear "+SubArea.get(cave.route()).name()+" first.");require(!claimed.contains(Caves.key(cave.id())),"You have already taken this cave's prize.");require(player.getLevel()>=Math.max(1,cave.level()-4),"The guardian is far beyond you. Come back near level "+cave.level()+".");require(!player.isDead(),"Rest before you go in.");
                practiceFight(100+cave.id());
                enemy=Caves.enemy(cave);area=SubArea.get(cave.route()).area();combat=newFight();mode=Mode.COMBAT;say(cave.opening());say("Hidden cave: health, resource and potions are restored afterward. No death penalty.");
            }
            case "rival" -> {
                inTown();RivalEncounters.Duel duel=RivalEncounters.get(Integer.parseInt(value));require(SubArea.get(duel.route()).complete(claimed,cleared)&&(duel.id()==0||claimed.contains(RivalEncounters.key(duel.id()-1))),"Complete the required story route and previous duel first.");require(!claimed.contains(RivalEncounters.key(duel.id())),"This rival encounter is already complete.");require(!player.isDead(),"Rest before the duel.");
                practiceFight(duel.id());
                enemy=RivalEncounters.enemy(duel);area=SubArea.get(duel.route()).area();combat=newFight();mode=Mode.COMBAT;say(duel.opening());say("Practice duel: health, resource and potions are restored afterward. No death penalty; no story gate.");
            }
            case "yard" -> {
                inTown();require(!player.isDead(),"Rest first.");boolean spar=value.equals("spar");require(spar||value.equals("post"),"Choose the post or the partner.");
                Area band=Arrays.stream(Area.values()).filter(x->x.getKingdom().equals(homeArea().getKingdom())&&x.getMinLevel()<=player.getLevel()).max(Comparator.comparingInt(Area::getMinLevel)).orElse(homeArea()); // the region of your own level
                Enemy like=Campaign.encounter(band,player.getLevel(),false,random,0);
                practiceFight(YARD+(spar?1:0));claimed.add("rival:began:"+clock.getAsLong()/1000);
                enemy=new Enemy(spar?"Sparring Partner":"Wooden Post",player.getLevel(),like.getMaxHealth()*(spar?2:60),spar?like.getAttackPower():0,like.getDefence(),0,0,0,0);towerFloor=0;room=0;area=homeArea();combat=newFight();mode=Mode.COMBAT;
                say(spar?"The partner bows. Real blows, but nothing you lose here stays lost.":"The post creaks round on its pivot. Its arms swing back when you hit it, and do no harm.");
            }
            case "vigil" -> {
                inTown();require(Ranks.active(claimed),"Your homeland keeps no vigil.");require(player.getLevel()>=Ranks.AT[3],"The Vigil is held for Champions (level "+Ranks.AT[3]+").");require(!claimed.contains("vigil:done"),"You have kept your Vigil.");
                practiceFight(200);
                int lv=player.getLevel();enemy=new Enemy("Your Doubt · Vigil",lv,65+lv*8,8+lv*2,5+lv,0,0,0,0).asBoss();combat=newFight();mode=Mode.COMBAT;
                say("You kneel in the empty chapel until the candles gutter. Something that wears your face stands up.");say("The Vigil: health, resource and potions are restored afterward. No penalty for losing.");
            }
            case "upgrade_tool" -> {inTown();say(Gathering.valueOf(value).upgrade(player,claimed,cleared));}
            case "survey" -> {inTown();String[] parts=value.split(":");require(parts.length==2,"Choose a site.");say(Gathering.valueOf(parts[0]).gather(Integer.parseInt(parts[1]),player,claimed,cleared,random,true));}
            case "cast" -> {inTown();String[] parts=value.split(":");require(parts.length==2,"Choose a gathering site.");Gathering g=Gathering.valueOf(parts[0]);
                g.cast(Integer.parseInt(parts[1]),player,claimed,cleared,random,clock.getAsLong());}
            case "reel" -> {inTown();String[] parts=value.split(":");require(parts.length==2,"Choose a gathering site.");Gathering g=Gathering.valueOf(parts[0]);int tier=Integer.parseInt(parts[1]);
                boolean clean=g.reel(tier,claimed,clock.getAsLong());say(g.gather(tier,player,claimed,cleared,random)+(clean?g.bonus(tier,claimed):" Your timing was off, but you still bring something home."));tradeXp(4+tier*6);{String d=Cooking.discover(claimed);if(d!=null)say(d);}}
            case "gather","sell_material" -> {inTown();String[] parts=value.split(":");require(parts.length==2,"Choose a gathering site.");Gathering profession=Gathering.valueOf(parts[0]);int tier=Integer.parseInt(parts[1]);say(action.equals("gather")?profession.gather(tier,player,claimed,cleared,random):profession.sell(tier,player,claimed));if(action.equals("gather"))tradeXp(4+tier*6);{String d=Cooking.discover(claimed);if(d!=null)say(d);}}
            case "attribute","specialise","upgrade_ability","loadout","manual_art","default_loadout","reset_build" -> {inTown();CharacterBuild.command(action,value,player,claimed,cleared);say("Character build updated. Rest to fill any increased health or resource capacity.");}
            case "home_buy" -> {inTown();say(Homes.buy(value,player,claimed));Homes.remember(claimed,cleared);}
            case "home_grow" -> {inTown();say(Homes.grow(player,claimed));}
            case "home_furnish" -> {inTown();say(Homes.furnish(value,player,claimed));}
            case "home_place" -> {inTown();Homes.place(value,claimed);}
            case "home_away" -> {inTown();Homes.putAway(value,claimed);}
            case "home_store" -> {inTown();Equipment item=item(value);say(Homes.store(item,equipped.containsValue(item.id()),claimed));}
            case "home_fetch" -> {inTown();say(Homes.fetch(item(value),inventory.size()-Homes.storedCount(claimed),claimed));}
            case "race_start" -> {inTown();Races.start(value,claimed,clock.getAsLong());}
            case "race_finish" -> {inTown();say(Races.finish(value,player,claimed,clock.getAsLong()));}
            case "festival_join" -> say(Festivals.join(claimed,clock.getAsLong()));
            case "festival_claim" -> {inTown();say(Festivals.claim(player,claimed,clock.getAsLong()));}
            case "letter" -> {inTown();say(Letters.open(value,player,claimed));}
            case "home_door" -> {inTown();say(Homes.door(claimed));}
            case "home_plant" -> {inTown();say(Homes.plant(value,player,claimed));}
            case "home_harvest" -> {inTown();say(Homes.harvest(value,player,claimed));tradeXp(8);}
            case "bag_upgrade" -> {inTown();say(Bags.upgrade(claimed,player));}
            case "place" -> {inTown();say(HiddenPlaces.solve(value,player,claimed));}
            case "recruit" -> {inTown();say(Crew.recruit(value,player,claimed));}
            case "pet" -> {inTown();say(Pets.choose(value,player,claimed));}
            case "academy_learn" -> {inTown();say(Academy.learn(value,player,claimed,cleared));}
            case "watchfire" -> {inTown();say(Watchfires.command(value,claimed,player,random));}
            case "cook" -> {inTown();say(Cooking.cook(value,player,claimed));if(claimed.add("cooked:"+value))tradeXp(20);}
            case "eat" -> {inTown();say(Cooking.eat(value,claimed));}
            case "gift" -> {inTown();say(Bonds.gift(value,player,claimed));}
            case "temper" -> {inTown();Crafting.temper(value,player,claimed,cleared,inventory.size(),random,clock.getAsLong());}
            case "craft" -> {inTown();boolean clean=Crafting.struck(value,claimed,clock.getAsLong());Equipment item=Crafting.craft(value,player,claimed,cleared,inventory.size(),clean);if(item!=null){inventory.add(item);if(item.rarity()==Equipment.Rarity.LEGENDARY)claimed.add("keep:"+item.id());}say("Crafted "+(item==null?Crafting.recipe(value).name():item.name()+(clean?", struck true":""))+".");if(item!=null)tradeXp(8+Crafting.recipe(value).level()/2);}
            case "objective" -> workObjective();
            case "story_catchup" -> {inTown();int xp=StoryConsequences.catchupXp(player,claimed,cleared);require(xp>0,"Your campaign training is already current.");player.gainXp(xp);say("Campaign training catches up your completed story: +"+xp+" XP.");}
            case "story_choice" -> {inTown();StoryConsequences.choose(value,claimed,cleared);say("The company records your decision: "+value+" the sealed order.");}
            case "story" -> {inTown();say(StoryPath.speak(value,claimed,cleared));}
            case "adventure" -> {
                inTown();String[] choice=value.split(":",-1);Area target=Area.valueOf(choice[0]);
                int index=choice.length==1?SubArea.ALL.stream().filter(r->r.area()==target&&r.unlocked(claimed,cleared)).filter(r->!r.complete(claimed,cleared)).mapToInt(SubArea::index).findFirst().orElse(target.ordinal()*3):Integer.parseInt(choice[1]);
                require(index>=0&&index<SubArea.ALL.size(),"Choose a route.");SubArea path=SubArea.get(index);
                require(path.area()==target&&path.unlocked(claimed,cleared),"Complete the preceding story route first.");
                require(!player.isDead(),"Rest before departing.");
                claimed.removeIf(f->f.startsWith("route:active:"));claimed.add("route:active:"+index);claimed.remove(Circuit.ON);Cooking.setOut(claimed);
                claimed.removeIf(f->f.startsWith("mission:"));claimed.remove("asc:meditated");SectLife.onDepart(claimed);WildHunt.depart(claimed);claimed.removeIf(f->f.startsWith("foe:seed:"));claimed.add("foe:seed:"+random.nextInt(1_000_000));claimed.add("mission:enabled");claimed.add("mission:ledger");setMissionValue("integrity",100);
                area=target;room=0;towerFloor=0;mode=Mode.TRAIL;
                say(path.complete(claimed,cleared)?"Patrol: "+path.name()+". Keep the route safe and gather equipment.":path.captain()+": "+path.opening());
            }
            case "wear" -> {require(mode!=Mode.COMBAT,"Not in the middle of a fight.");say(Relics.wear(value,claimed));}
            case "circuit" -> {
                inTown();int index=Integer.parseInt(value);require(index>=0&&index<SubArea.ALL.size(),"Choose a road.");SubArea path=SubArea.get(index);
                require(path.complete(claimed,cleared),"Clear the road once before its Second Circuit.");
                command("adventure",path.area().name()+":"+index);claimed.add(Circuit.ON);
                say("Second Circuit: "+path.name()+". "+Circuit.twist(index).title+". "+Circuit.twist(index).text);
            }
            case "bounty","rematch" -> {
                inTown();Enemy foe=PostGame.start(action,value,player,claimed,cleared);
                claimed.removeIf(f->f.startsWith("route:active:")||f.startsWith("mission:"));claimed.remove("elite:active");
                enemy=foe;applyDifficulty(enemy);towerFloor=0;room=0;
                area=action.equals("bounty")?PostGame.bounty(value).area():PostGame.rematchArea(Integer.parseInt(value));
                combat=newFight();mode=Mode.COMBAT;
                say(action.equals("bounty")?"Bounty: "+PostGame.bounty(value).text():"Rematch: "+BossPattern.lesson(enemy.getName()));
                say("Encountered "+enemy.getName()+" (level "+enemy.getLevel()+").");
            }
            case "tower" -> {
                inTown(); require(towerOpen(),"Defeat Ashwing to unlock the Endless Tower.");
                towerFloor=towerBest+1;area=Area.DRAGONS_SPIRE;room=0;mode=Mode.TRAIL;
                say("You enter floor "+towerFloor+" of the Endless Tower."+(towerFloor>1?" "+Circuit.twist(towerFloor).title+": "+Circuit.twist(towerFloor).floor:"")+Circuit.choose(value,claimed));
            }
            case "continue" -> {
                require(mode==Mode.TRAIL,"You cannot advance right now.");
                if(room==2) { mode=Mode.SHRINE; Chapters.Beat beat=route()==null?null:Chapters.beat(route().index()); if(beat!=null)say(beat.waystation()); say("A spring bubbles beside an abandoned supply cache. Choose one before moving on."); }
                else {
                    enemy=route()==null?Campaign.encounter(area,player.getLevel(),room==4,random,towerFloor):route().encounter(room,player.getLevel(),foeRandom());
                    if(room==4&&towerFloor==0&&route()!=null&&Chapters.beat(route().index())!=null)say(Chapters.beat(route().index()).guardian());if(room==4&&!BossPattern.lesson(enemy.getName()).isEmpty())say(BossPattern.lesson(enemy.getName()));
                    applyDifficulty(enemy);claimed.remove("elite:active");claimed.remove(Circuit.FOE);
                    if(route()!=null&&room!=4&&towerFloor==0&&!enemy.isBoss()&&random.nextInt(100)<14){enemy.elite(true);claimed.add("elite:active");}
                    if(route()!=null&&towerFloor==0&&claimed.contains(Circuit.ON)&&!claimed.contains("elite:active"))Circuit.shape(enemy,route().index(),room,claimed);
                    if(towerFloor>1)Circuit.shape(enemy,towerFloor,room,claimed);
                    if(towerFloor>0)Circuit.boon(enemy,claimed);
                    RouteHazard hz=hazard();if(hz!=null){hz.startFight(claimed);if(hz==RouteHazard.SIEGE&&!enemy.isBoss()){enemy=siegeFoe(enemy);RouteHazard.set(claimed,"wave",1);}if(hz.active(enemy.isBoss()))say(hzText("title",hz.title)+": "+hzText("rule",hz.rule));}
                    combat=newFight();if(claimed.contains("mission:scout"))player.applyStatus(new StatusEffect("scouted",StatusEffect.Kind.GUARD,0,2));mode=Mode.COMBAT;if(missionActive())setMissionValue("work",0);
                    say("Encountered "+(enemy.isElite()?"an ELITE ":"")+enemy.getName()+" (level "+enemy.getLevel()+").");
                }
            }
            case "combat" -> fight(value);
            case "act" -> act(value);
            case "dig" -> {require(mode!=Mode.COMBAT,"Not in the middle of a fight.");say(Treasure.dig(value,player,claimed));}
            case "fit" -> {inTown();say(Families.refit(value,claimed));}
            case "works" -> {inTown();say(VillageWorks.build(value,player,claimed));tradeXp(VillageWorks.xp(claimed,value));}
            case "beast" -> {require(mode!=Mode.COMBAT,"Not in the middle of a fight.");say(WildArts.choose(value,claimed));}
            case "beast_order" -> {require(mode!=Mode.COMBAT,"Not in the middle of a fight.");say(WildArts.command(value,claimed));}
            case "track" -> {inTown();say(WildHunt.start(value,claimed,cleared,random));}
            case "sign" -> {
                inTown();List<String> lines=new ArrayList<>();Enemy found=WildHunt.choose(value,player,claimed,random,lines);lines.forEach(this::say);
                if(found!=null){
                    claimed.removeIf(f->f.startsWith("route:active:")||f.startsWith("mission:"));claimed.remove("elite:active");
                    enemy=found;applyDifficulty(enemy);WildHunt.tire(enemy,claimed);towerFloor=0;room=0;area=WildHunt.area(claimed);
                    combat=newFight();mode=Mode.COMBAT;say("The trail ends. "+enemy.getName()+" (level "+enemy.getLevel()+") turns to face you.");
                }
            }
            case "oath" -> {require(mode!=Mode.COMBAT,"Not in the middle of a fight.");say(CinderArts.swear(value,player.getPlayerClass(),claimed));}
            case "fight_style" -> {
                require("plain".equals(value)||"full".equals(value),"Choose plain or full fights.");require(mode!=Mode.COMBAT,"Not in the middle of a fight.");
                if("plain".equals(value)){claimed.add(BreakSystem.PLAIN);say("Plain fights: no parries, breaks or finishers.");}
                else{claimed.remove(BreakSystem.PLAIN);say("Full fights: parry, break and finish.");}
            }
            case "road_choice" -> {
                require(mode==Mode.SHRINE&&route()!=null,"Choose at a story waystation.");
                require(Set.of("rescue","scout").contains(value),"Choose a mission approach.");
                if(value.equals("rescue")){require(player.getResource()>=12,"Rescuing survivors needs 12 resource.");player.spendResource(12);claimed.add("mission:rescue");say("You escort stranded workers to safety. Complete this route for a relief payment; you forgo the spring's recovery.");}
                else {claimed.add("mission:scout");say("You study the enemy approach. Start each remaining encounter guarded, but forgo the supply cache.");}
                room++;mode=Mode.TRAIL;
            }
            case "spring" -> {
                require(mode==Mode.SHRINE,"There is no spring here.");
                int springPercent=area==Area.WHISPERING_WOODS&&Chapters.perk("lost_patrol",claimed)?60:45;
                int springResource=area==Area.FORGOTTEN_RUINS&&Chapters.perk("lantern_names",claimed)?40:20;player.heal(player.getMaxHealth()*springPercent/100);player.restoreResource(springResource);room++;mode=Mode.TRAIL;
                say("The spring restores "+springPercent+"% of your maximum health and "+springResource+" resource."+(springPercent>45?" The returned watch keeps it well stocked.":""));
            }
            case "cache" -> {
                require(mode==Mode.SHRINE,"There is no cache here.");
                boolean extra=area==Area.STONEFANG_CAVES&&Chapters.perk("night_shift",claimed)||area==Area.DRAGONS_SPIRE&&Chapters.perk("wishing_stones",claimed);
                player.addCoins(12+player.getLevel()*2);player.addPotion();if(extra)player.addPotion();room++;mode=Mode.TRAIL;
                say(extra?"You take two potions and a pouch of coins from the well-stocked cache.":"You take a potion and a pouch of coins from the cache.");
            }
            case "town" -> {
                require(mode!=Mode.COMBAT,"Use Run to escape combat first.");
                require(mode!=Mode.DEFEAT,"Recover before returning.");
                mode=Mode.TOWN;enemy=null;combat=null;towerFloor=0;say("Returned to "+Kingdoms.current(claimed).hub()+". Rest at the inn before your next expedition.");
            }
            case "drink" -> {
                require(mode==Mode.TOWN||mode==Mode.TRAIL||mode==Mode.SHRINE,"You can only drink between fights here; in a fight use the Potion button.");
                require(player.getPotions()>0,"You have no potions.");
                require(player.getHealth()<player.getMaxHealth(),"You are already at full health.");
                player.usePotion();Relics.potion(claimed,player);say("You drink a potion and feel steadier.");
            }
            case "buy_mount" -> {
                inTown();
                require(value.equals("horse"),"Choose a riding horse.");
                require(!claimed.contains("mount:horse"),"You already own a riding horse.");
                require(player.spendCoins(RIDING_HORSE_PRICE),"A riding horse costs "+RIDING_HORSE_PRICE+" coins.");
                claimed.add("mount:horse");
                say("The Royal Stable saddles your riding horse.");
            }
            case "rest" -> {
                inTown();player.setHealth(player.getMaxHealth());player.setResource(player.getMaxResource());
                say("A warm meal and a good night's rest. Health and resource fully restored, free of charge.");
            }
            case "recover" -> {
                require(mode==Mode.DEFEAT,"You do not need rescuing.");
                player.setHealth(player.getMaxHealth());player.setResource(player.getMaxResource());mode=Mode.TOWN;towerFloor=0;
                say("The wardens bring you home. Your equipment and progress are safe.");
            }
            case "potion" -> { inTown();require(player.usePotion(),"No potion needed or available.");Relics.potion(claimed,player);say("Used a potion."); }
            case "buy_gear" -> {
                inTown();Equipment.Slot slot=Equipment.Slot.valueOf(value);
                require(inventory.size()<Bags.limit(claimed),"Make room in your bag first.");
                int gearLevel=shopLevel();int price=Bonds.gearPrice(claimed,20+gearLevel*6);require(player.spendCoins(price),"Not enough coins for this equipment.");
                Equipment bought=new Equipment(UUID.randomUUID().toString(),slot==Equipment.Slot.WEAPON?Equipment.weaponName(player.getPlayerClass(),Equipment.Rarity.COMMON):"Traveler's Coat",slot,Equipment.Rarity.COMMON,gearLevel,2+gearLevel/2,0);
                inventory.add(bought);say("Bought "+bought.name()+" for "+price+" coins. Equip it in your backpack.");
            }
            case "buy_potion" -> {
                inTown();require(player.getPotions()<99,"Your potion pouch is full.");
                int pp=Bonds.potionPrice(claimed);require(player.spendCoins(pp),"You need "+pp+" coins.");player.addPotion();say("Bought a health potion for "+pp+" coins.");
            }
            case "event" -> {
                inTown();String[] parts=value.split(":");require(parts.length==2&&RoadEvents.valid(parts[0],parts[1]),"That event is not available.");
                String day=java.time.LocalDate.now().toString();claimed.removeIf(c->c.startsWith("evt:")&&!c.startsWith("evt:"+day+":"));
                int used=(int)claimed.stream().filter(c->c.startsWith("evt:"+day+":")).count();
                require(used<RoadEvents.DAILY_CAP,"The roads are quiet for today. Come back tomorrow.");
                claimed.add("evt:"+day+":"+used);say(RoadEvents.resolve(parts[0],parts[1],player,random));
            }
            case "difficulty" -> {
                inTown();require(java.util.Set.of("story","standard","heroic").contains(value),"Choose Story, Standard or Heroic.");
                claimed.removeIf(c->c.startsWith("difficulty:"));if(!value.equals("standard"))claimed.add("difficulty:"+value);
                say("Difficulty set to "+value+". It applies to your next fights.");
            }
            case "tutorial" -> {
                inTown();require(!claimed.contains("tutorial:done"),"You have already proven yourself at the gate.");require(!player.isDead(),"Rest first.");
                claimed.removeIf(f->f.startsWith("route:active:")||f.startsWith("mission:"));claimed.add("tutorial:active");
                enemy=new Enemy("Stray Wolf",1,Math.max(40,player.getAttackPower()*6),4,1,3,6,12,12);towerFloor=0;room=0;area=homeArea();
                combat=newFight();mode=Mode.COMBAT;
                say(Cultivation.from(claimed)?"Elder Haneul: ‘A stray from the mountain. Show me how you fight. I will step in if it goes badly.’":"Elin: ‘A stray from the woods. Show me how you fight. I will step in if it goes badly.’");
            }
            case "train" -> {
                inTown();require(!claimed.contains("training"),"You have completed the introductory training.");
                claimed.add("training");player.gainXp(15);say("Training complete: +15 XP. Defend halves damage; bosses warn you before heavy attacks.");
            }
            case "open_chest" -> {
                inTown();require(availableChests()>0,"Earn a chest by winning three fights, clearing a new region, or clearing a new tower floor.");
                require(inventory.size()<Bags.limit(claimed),"Make room in your bag before opening a chest.");
                Equipment reward=routeDrop(true,highestRoute());
                inventory.add(reward);claimed.add("chest:"+openedChests());
                say("Opened a milestone chest: "+reward.name()+" ("+reward.rarity().name().toLowerCase(Locale.ROOT)+").");
            }
            case "equip" -> {
                inTown();Equipment item=item(value);if(Homes.stored(claimed,item.id()))Homes.fetch(item,inventory.size()-Homes.storedCount(claimed),claimed);equipped.put(item.slot(),item.id());applyEquipment();say("Equipped "+item.name()+".");
            }
            case "protect_item" -> {inTown();Equipment item=item(value);String key="keep:"+item.id();if(!claimed.remove(key))claimed.add(key);say("Updated item sale protection.");}
            case "sell_many" -> {
                inTown();String[] ids=value.split(",",-1);require(ids.length>=1&&ids.length<=50,"Choose 1–50 items.");
                Set<String> unique=new HashSet<>(Arrays.asList(ids));require(unique.size()==ids.length,"An item was selected more than once.");
                List<Equipment> items=unique.stream().map(this::item).toList();
                require(items.stream().noneMatch(Equipment::natal),"Your natal weapon cannot be sold.");require(items.stream().noneMatch(i->Homes.stored(claimed,i.id())),"Take it out of the chest first.");
                require(items.stream().noneMatch(i->equipped.containsValue(i.id())||claimed.contains("keep:"+i.id())),"Equipped or protected items cannot be sold.");
                int total=items.stream().mapToInt(Equipment::value).sum();player.addCoins(total);inventory.removeAll(items);
                say("Sold "+items.size()+" items for "+total+" coins.");
            }
            case "sell","home_stall" -> {
                inTown();Equipment item=item(value);require(!item.natal(),"Your natal weapon cannot be sold.");require(!Homes.stored(claimed,item.id()),"Take it out of the chest first.");require(!claimed.contains("keep:"+item.id()),"Unprotect this item before selling it.");require(!equipped.containsValue(item.id()),"Unequip this item by equipping another before selling it.");
                if(action.equals("home_stall")){say(Homes.stall(item,claimed));inventory.remove(item);}
                else{inventory.remove(item);player.addCoins(item.value());say("Sold "+item.name()+" for "+item.value()+" coins.");}
            }
            case "home_takings" -> {inTown();say(Homes.takings(player,claimed));}
            case "upgrade" -> {
                inTown();Equipment item=item(value);require(!item.natal(),"Your natal weapon grows with you. It needs no upgrade.");require(item.upgrades()<5,"This item is fully upgraded.");
                require(player.spendCoins(item.upgradeCost()),"Not enough coins for this upgrade.");
                inventory.set(inventory.indexOf(item),item.upgrade());applyEquipment();say("Upgraded "+item.name()+". Power increased by 2.");
            }
            case "claim" -> claim(value);
            default -> throw new IllegalArgumentException("Unknown action.");
        }
        if(Set.of("combat","objective","cache","spring","road_choice").contains(action)&&!(action.equals("combat")&&value!=null&&rivalWasActive)){rewardAdd("xp",Math.max(0,totalXp()-xpBefore));rewardAdd("coins",Math.max(0,player.getCoins()-coinsBefore));}
        if(mode==Mode.TOWN)Chapters.completeReported(player,claimed).forEach(this::say);
        player.configureBuild(claimed,cleared);
    }
    /** What opens after a first route clear, in words. */
    private String nextRouteLine(SubArea path){
        SubArea next=SubArea.ALL.stream().filter(r->r.index()!=path.index()&&!r.complete(claimed,cleared)&&r.unlocked(claimed,cleared)&&r.area().getKingdom().equals(path.area().getKingdom())).findFirst().orElse(null);
        if(next!=null)return " Next: "+next.name()+".";
        KingdomData.Kingdom k=KingdomData.of(path.area());
        if(path.area()==k.home()&&path.index()%3==2&&k.joinsRoute()!=null)return " The road to "+SubArea.get(k.joinsRoute()).area().getDisplayName()+" and the other kingdoms is open.";
        return path.index()==11?" Your campaign is complete.":"";
    }
    /** Victory over anything but a trial, tutorial or rival counts toward Insight. */
    private void afterVictory(boolean boss){Ascension.onVictory(claimed,boss);boolean hadBless=Ranks.blessWins(claimed)==1;Ranks.onVictory(claimed,boss);if(hadBless)applyEquipment();{String rk=Ranks.onLevel(player,claimed);if(rk!=null)say(rk);}bondNatal();itemEffects(boss);if(boss){String pg=MasteryArts.findPage(player,claimed,Kingdoms.origin(claimed).id(),enemy==null?null:enemy.getName(),random);if(pg!=null)say(pg);}if(enemy!=null&&player.getLevel()>=enemy.getLevel()+12&&random.nextInt(100)<25)say("It broke before your strength. Your presence alone had it shaking.");if(route()!=null&&towerFloor==0){String m=SectLife.onVictory(route().index(),claimed);if(m!=null)say(m);}}
    private void fight(String value) {
        require(mode==Mode.COMBAT,"There is no active battle.");
        CombatAction action;
        String id=null;
        if(value!=null && value.startsWith("ability:")) {action=CombatAction.ABILITY;id=value.substring(8);}
        else action=CombatAction.valueOf(Objects.requireNonNull(value));
        require(!(claimed.contains("asc:duel")&&action==CombatAction.POTION),"No potions against your "+(Ascension.of(claimed)==null?"trial":Ascension.of(claimed).trial())+". This is your own strength.");
        boolean work=action==CombatAction.OBJECTIVE;
        require(!work||missionActive(),"No mission objective here.");
        boolean able=!player.hasStatus(StatusEffect.Kind.STUN);
        RouteHazard hz=rivalActive()?null:hazard();
        require(!work||hz!=null&&hz.hasAction(),"No mission objective here.");
        Enemy.Move planned=enemy.move(combat.getRound());
        if(hz!=null){hz.beforeRound(claimed,enemy,work&&able);enemy.hazardScale(hz.enemyScale(claimed,enemy.isBoss()));}
        if(work&&able&&StoryConsequences.objective(route().index(),claimed)==MissionObjective.SEAL)player.applyStatus(new StatusEffect("ward_cover",StatusEffect.Kind.GUARD,0,2));
        int healthBefore=player.getHealth(),foeBefore=enemy.getHealth();
        CombatResult result=combat.performAction(action,id);
        require(result.accepted(),String.join(" ",result.events()));
        struck(foeBefore-enemy.getHealth());if(action!=CombatAction.POTION)hurt(healthBefore);
        result.events().forEach(this::say);
        if(action==CombatAction.ABILITY&&id!=null){String star=Cultivation.onUse(id,claimed);if(star!=null)say(star);}
        afterResult(result,action,hz,work,able,planned);
    }
    /** Everything that follows a player action: trial and tutorial endings, duels, hazards, victory and defeat. */
    private void afterResult(CombatResult result,CombatAction action,RouteHazard hz,boolean work,boolean able,Enemy.Move planned){
        String oath=result.outcome()==CombatResult.Outcome.VICTORY&&!claimed.contains("asc:duel")?CinderArts.victory(claimed,player):null; // read before the fight's memory is cleared
        if(oath!=null)say(oath);
        if(action==CombatAction.POTION)Relics.potion(claimed,player);
        if(result.outcome()!=CombatResult.Outcome.ACTIVE)RealTime.clear(claimed);
        if(claimed.contains("asc:duel")&&result.outcome()!=CombatResult.Outcome.ACTIVE){
            mode=Mode.TOWN;enemy=null;combat=null;player.clearStatuses();
            Ascension.endTrial(player,claimed,result.outcome()==CombatResult.Outcome.VICTORY).forEach(this::say);
            player.configureBuild(claimed,cleared);if(result.outcome()==CombatResult.Outcome.VICTORY){player.setHealth(player.getMaxHealth());player.setResource(player.getMaxResource());}
            return;
        }
        if(claimed.contains("tutorial:active")&&result.outcome()!=CombatResult.Outcome.ACTIVE){
            claimed.remove("tutorial:active");mode=Mode.TOWN;enemy=null;combat=null;
            if(result.outcome()==CombatResult.Outcome.VICTORY){claimed.add("tutorial:done");if(claimed.add("training"))player.gainXp(15);say(Cultivation.from(claimed)?"Elder Haneul: ‘Strike, read the wind-up, brace, finish. Everything else is decoration.’ The Misty Stair waits beyond the village gate.":"Elin: ‘Good. Strike, read the wind-up, brace, finish. That is all fighting is.’ The commission waits at the barracks.");}
            else{player.setHealth(Math.max(player.getHealth(),player.getMaxHealth()/2));say(Cultivation.from(claimed)?"Haneul flicks a pebble and the wolf runs. ‘Again. Dodge when the red ring closes.’":"Elin drives the wolf off. ‘Again, when you are ready. Dodge when the red ring closes.’ Find the lesson at the Noticeboard.");}
            return;
        }
        if(SectLife.ladderActive(claimed)){
            if(result.outcome()!=CombatResult.Outcome.ACTIVE){mode=Mode.TOWN;enemy=null;combat=null;SectLife.endLadder(player,claimed,result.outcome()==CombatResult.Outcome.VICTORY).forEach(this::say);player.configureBuild(claimed,cleared);}
            return;
        }
        if(rivalActive()){
            if(result.outcome()!=CombatResult.Outcome.ACTIVE){int index=rivalValue("active");String tally=index>=YARD?yardTally():"";int hp=rivalValue("hp"),resource=rivalValue("resource"),potions=rivalValue("potions");boolean won=result.outcome()==CombatResult.Outcome.VICTORY;
                claimed.removeIf(f->f.startsWith("rival:active:")||f.startsWith("rival:hp:")||f.startsWith("rival:resource:")||f.startsWith("rival:potions:")||f.startsWith("rival:began:"));player.setHealth(hp);player.setResource(resource);player.setPotions(potions);mode=Mode.TOWN;enemy=null;combat=null;
                if(index>=YARD)say(tally);
                else if(index==200){if(won){claimed.add("vigil:done");Ranks.addFaith(claimed,10);player.addCoins(300);say("The doubt kneels and fades. Faith +10, 300 coins. Your Rite of Mending now also clears every ailment.");}else say("The candles relight. Rest, and kneel again when you are ready. Nothing was lost.");}
                else if(index>=100){Caves.Cave cv=Caves.get(index-100);
                    if(won){claimed.add(Caves.key(cv.id()));claimed.add("np:manual:"+cv.manual());int coins=120+cv.id()*160;player.addCoins(coins);say(cv.victory());say("Manual found: "+Cultivation.manual(cv.manual()).name()+". "+Cultivation.manual(cv.manual()).text()+" (+"+coins+" coins)");}
                    else say("The cave pushes you out into the light. Your health, resource and potions are restored; nothing was lost.");
                }else
                if(won){claimed.add(RivalEncounters.key(index));player.addCoins(20+index*20);say(RivalEncounters.get(index).victory());say("First duel victory: +"+(20+index*20)+" coins. Your equipment and story progress are unchanged.");}else say("Cedric offers a hand. ‘Again, when you're ready.’ Your health, resource and potions are restored; nothing was lost.");
            }return;
        }
        CombatResult.Outcome outcome=result.outcome();
        if(hz!=null&&outcome==CombatResult.Outcome.ACTIVE){
            if(work&&able)setMissionValue("work",Math.min(2,missionValue("work",0)+1));
            List<String> events=new ArrayList<>();hz.afterRound(claimed,player,enemy,action,work&&able,planned,combat.getRound(),events);
            if(hz.heldOut(claimed,enemy))events.add("The last family is through the colonnade. You fall back with them.");
            outcome=combat.settle(hz.heldOut(claimed,enemy),events);events.forEach(this::say);
            if(hz.convoyLost(claimed)&&outcome==CombatResult.Outcome.ACTIVE){mode=Mode.DEFEAT;combat=null;say("The convoy was lost. Your progress and gear are safe; regroup and try again.");return;}
        }
        switch(outcome) {
            case VICTORY -> {
                afterVictory(enemy.isBoss());
                Relics.victory(claimed,player,enemy).forEach(this::say);
                boolean calmed=calmedNow;calmedNow=false;
                {int found=WildArts.fetched(claimed,player);if(found>0){player.addCoins(found);say("Your "+WildArts.beast(claimed)+" drops "+found+" coins at your feet.");}}
                if(WildHunt.fighting(claimed)){kills++;WildHunt.win(claimed).forEach(this::say);if(!calmed)drop(false);mode=Mode.TOWN;enemy=null;combat=null;return;}
                if(PostGame.active(claimed)!=null){kills++;PostGame.win(player,inventory,claimed,random).forEach(this::say);mode=Mode.TOWN;enemy=null;combat=null;return;}
                if(hz!=null&&hz==RouteHazard.SIEGE&&!enemy.isBoss()&&RouteHazard.value(claimed,"wave",1)<3){
                    int wave=RouteHazard.value(claimed,"wave",1)+1;RouteHazard.set(claimed,"wave",wave);kills++;
                    enemy=siegeFoe(Campaign.encounter(area,Math.max(route().minLevel(),Math.min(route().maxLevel(),player.getLevel())),false,random,0));combat=newFight();
                    say("Wave "+wave+" of 3: "+enemy.getName()+" climbs the barricade.");return;
                }
                if(hz==RouteHazard.LAMPS&&!enemy.isBoss()&&RouteHazard.value(claimed,"lamp",6)>0){int miners=RouteHazard.value(claimed,"miners",0)+1;RouteHazard.set(claimed,"miners",miners);say("A trapped miner follows your lamp out. Miners rescued: "+miners+".");}
                kills++;{String map=Treasure.find(claimed,kills);if(map!=null)say(map);}Cooking.afterVictory(player,claimed).ifPresent(this::say);Crew.afterVictory(claimed).ifPresent(this::say);if(!calmed)drop(enemy.isBoss());if(towerFloor==0)Chapters.onVictory(enemy.getName(),route(),claimed,random).forEach(this::say);
                if(missionActive()&&missionValue("work",0)<2){setMissionValue("work",2);say("With the guardian down, the company secures the site.");}
                finishRoom();
                combat=null;
            }
            case DEFEAT -> {
                PostGame.abandon(claimed);WildHunt.abandon(claimed);applyDeathPenalty();mode=Mode.DEFEAT;combat=null;
            }
            case FLED -> { PostGame.abandon(claimed);WildHunt.abandon(claimed);mode=Mode.TOWN;combat=null;towerFloor=0;say("The expedition ends. Rest at the inn before trying again."); }
            default -> { }
        }
    }
    /** Real-time fights everywhere: road fights, guardians, rivals, the tower, bounties and trials. The classic "combat" command still works for tests and old clients. */
    /** The road's next foe is fixed before you reach it, so the creature standing on the road is the one you fight. */
    private Random foeRandom(){String p="foe:seed:";int seed=claimed.stream().filter(f->f.startsWith(p)).mapToInt(f->Integer.parseInt(f.substring(p.length()))).findFirst().orElse(0);return new Random(Objects.hash(seed,route().index(),room,kills,deaths));}
    private String nextFoe(){if(mode!=Mode.TRAIL||route()==null||towerFloor!=0||room==2||room>4)return null;try{return route().encounter(room,player.getLevel(),foeRandom()).getName();}catch(RuntimeException e){return null;}}
    /** A practice fight (cave, rival duel, Vigil) remembers health, resource and potions so they are restored afterward, win or lose. */
    /** What a turn in the yard came to. Read before the fight is cleared away. */
    private String yardTally(){long s=Math.max(1,clock.getAsLong()/1000-rivalValue("began"));int d=enemy.getMaxHealth()-enemy.getHealth();return "You did "+d+" damage in "+s+" seconds, "+d/s+" a second. You leave the yard as fresh as you came.";}
    private void practiceFight(int id){claimed.add("rival:active:"+id);claimed.add("rival:hp:"+player.getHealth());claimed.add("rival:resource:"+player.getResource());claimed.add("rival:potions:"+player.getPotions());}
    /** A new fight starts with no leftover real-time state (shield, Flow, ultimate) from the last one. */
    private CombatEngine newFight(){RealTime.clear(claimed);if(Relics.wearing(claimed,Relics.Relic.NAIL))BreakSystem.add(claimed,enemy,Relics.NAIL);return new CombatEngine(player,enemy,random);}
    /** Fights that start in town (the first lesson, the ladder, trials) take place in the homeland's first region: its backdrop and its dodge rule. */
    private Area homeArea(){return Kingdoms.origin(claimed).home();}
    private boolean actionFight(){return mode==Mode.COMBAT&&combat!=null&&enemy!=null&&!claimed.contains("style:classic");}
    private void act(String value){
        require(actionFight(),"There is no real-time fight here.");
        value=Objects.requireNonNull(value);
        long now=clock.getAsLong(),strike=RealTime.get(claimed,"strike");
        if(strike==0||strike<now-RealTime.STALE){RealTime.restartClock(claimed);RealTime.set(claimed,"strike",now+RealTime.FIRST);}
        if(value.equals("dodge")){long d=RealTime.get(claimed,"dodge");require(d==0||now>=d+RealTime.DODGE_COOLDOWN,"Still recovering from the last dodge.");RealTime.set(claimed,"dodge",now);}
        if(value.equals("out"))RealTime.set(claimed,"out",now);
        if(enemy.isBoss()&&RealTime.get(claimed,"shieldInit")==0){RealTime.set(claimed,"shieldInit",1);RealTime.set(claimed,"shield",Math.max(1,enemy.getMaxHealth()*RealTime.SHIELD_PERCENT/100));}
        if(beats(now))return;
        if(RealTime.sealsDue(claimed,now)&&burstSeals())return;
        CombatResult r=null;int before=enemy.getHealth();
        if(value.equals("swing")){
            require(now+RealTime.SLACK>=RealTime.get(claimed,"swing"),"Too fast.");
            boolean counter=claimed.remove("rt:open");
            double cls=RealTime.classStrike(claimed,player.getPlayerClass());
            double[] beat=RealTime.rhythm(player.getPlayerClass());int place=RealTime.chain(claimed,now,beat.length);BreakSystem.swung(claimed,now);
            double finisher=BreakSystem.finish(claimed);
            r=combat.playerMove(CombatAction.ATTACK,null,(finisher>0?finisher:RealTime.SWING_SCALE*beat[place-1]*(counter?RealTime.rule(area).counter():1))*cls*Cooking.strikeScale(claimed)*CinderArts.strikeScale(claimed,player.getPlayerClass())*Families.scale(claimed,player.getPlayerClass(),enemy.getName()));
            require(r.accepted(),String.join(" ",r.events()));
            if(finisher>0)say("Finisher!");
            if(enemy.getHealth()<before){CinderArts.struck(claimed);if(finisher>0)cinder(CinderArts.burnMarks(claimed,player.getPlayerClass(),before-enemy.getHealth()));else CinderArts.mark(claimed,player.getPlayerClass());}
            if(counter){say("Counter!");HeroStats.add(claimed,"counters",1);}
            if(finisher==0&&enemy.getHealth()<before)fillBreak(fitted(counter?BreakSystem.COUNTER:BreakSystem.fromSwing(enemy)));
            if(enemy.getHealth()<before)RealTime.afterClassStrike(claimed,player.getPlayerClass(),cls).ifPresent(this::say);
            RealTime.set(claimed,"swing",now+RealTime.SWING);
            if(enemy.getHealth()<before)RealTime.addFlow(claimed,counter?2:1);
            if(enemy.getHealth()<before&&enemy.getHealth()>0&&RealTime.landHit(claimed,enemy)){say("Staggered! "+enemy.getName()+" reels back.");HeroStats.add(claimed,"staggers",1);}
            follow(false,before-enemy.getHealth());
            if(enemy.getHealth()<before){strikeSeals();companion();}
        }else if(value.equals("charge")){
            require(now+RealTime.SLACK>=RealTime.get(claimed,"swing"),"Too fast.");
            require(RealTime.flow(claimed)>=1,"A charged strike needs 1 Flow.");
            boolean counter=claimed.remove("rt:open");
            double cls=RealTime.classStrike(claimed,player.getPlayerClass());
            double finisher=BreakSystem.finish(claimed);
            r=combat.playerMove(CombatAction.ATTACK,null,(finisher>0?finisher+RealTime.CHARGE_SCALE:RealTime.CHARGE_SCALE*(counter?RealTime.rule(area).counter():1))*cls*Cooking.strikeScale(claimed)*CinderArts.strikeScale(claimed,player.getPlayerClass())*Families.scale(claimed,player.getPlayerClass(),enemy.getName()));
            require(r.accepted(),String.join(" ",r.events()));
            if(enemy.getHealth()<before){CinderArts.struck(claimed);if(finisher>0)cinder(CinderArts.burnMarks(claimed,player.getPlayerClass(),before-enemy.getHealth()));else CinderArts.mark(claimed,player.getPlayerClass());}
            RealTime.afterClassStrike(claimed,player.getPlayerClass(),cls).ifPresent(this::say);
            if(counter)HeroStats.add(claimed,"counters",1);
            RealTime.addFlow(claimed,-1);RealTime.set(claimed,"swing",now+RealTime.CHARGE_LOCK);BreakSystem.acted(claimed,now);
            say(finisher>0?"Finisher!":"Charged strike!");
            if(finisher==0&&enemy.getHealth()<before){interrupt();fillBreak(fitted(BreakSystem.CHARGED));}
            follow(false,before-enemy.getHealth());
            if(enemy.getHealth()<before){strikeSeals();companion();}
            if(enemy.getHealth()>0&&RealTime.landHit(claimed,enemy)){say("Staggered! "+enemy.getName()+" reels back.");HeroStats.add(claimed,"staggers",1);}
        }else if(value.startsWith("ability:")){
            String id=value.substring(8);
            Ability a=player.getAvailableAbilities().stream().filter(x->x.id().equals(id)).findFirst().orElse(null);
            require(a!=null,"Unknown technique.");
            require(now>=RealTime.get(claimed,"cd:"+id),a.name()+" is not ready.");
            require(now+RealTime.SLACK>=RealTime.get(claimed,"swing"),"Too fast.");
            int fc=Moves.flowCost(a,claimed),artBefore=ArtTiers.tier(claimed,player.getPlayerClass());boolean ult=Moves.of(id).role().equals("ultimate");
            require(RealTime.flow(claimed)>=fc,"Build Flow with strikes first ("+fc+" needed).");
            require(!ult||RealTime.get(claimed,"ult")==0,a.name()+" can only be used once per fight.");
            r=combat.playerMove(CombatAction.ABILITY,id,1);
            require(r.accepted(),String.join(" ",r.events()));
            RealTime.addFlow(claimed,-fc);if(ult)RealTime.set(claimed,"ult",now);
            RealTime.set(claimed,"cd:"+id,now+Math.max(RealTime.MIN_COOLDOWN,(long)(a.cooldown()*Moves.cooldownScale(claimed,id)*RealTime.beat(enemy))));Moves.practise(claimed,id);{String ev=MasteryArts.onUse(id,claimed);if(ev!=null)say(ev);}
            RealTime.set(claimed,"swing",now+RealTime.ABILITY_LOCK);BreakSystem.acted(claimed,now);
            boolean art=ArtTiers.isArt(claimed,player.getPlayerClass(),id);int struckFor=before-enemy.getHealth();
            if(Kingdoms.from(claimed,"ninepeaks")){follow(true,struckFor);if(!art&&!enemy.isDead()){int m=ArtTiers.mark(player.getPlayerClass(),ArtTiers.tier(claimed,player.getPlayerClass()),RealTime.seals(claimed),struckFor);if(m>0)say("The mark draws it in for "+enemy.receiveDamage(m,DamageType.TRUE)+".");}}
            if(art)classArt(struckFor,artBefore,now);
            if(enemy.getHealth()<before){claimed.add("rt:abhit");if(enemy.getHealth()>0&&!PeaksMoves.setsOffSeals(claimed,id))RealTime.placeSeal(claimed,player.getPlayerClass(),before-enemy.getHealth(),now);}
            namedMove(id,struckFor);
            if(struckFor>0)CinderArts.struck(claimed);
            cinder(CinderArts.technique(claimed,player.getPlayerClass(),Moves.of(id),struckFor));
            WildArts.technique(claimed,player,struckFor).ifPresent(this::wild);
            if(struckFor>0){interrupt();fillBreak(BreakSystem.fromTechnique(enemy));}
            String star=Cultivation.onUse(id,claimed);if(star!=null)say(star);
        }else if(value.equals("potion")){
            require(!claimed.contains("asc:duel"),"No potions against your "+(Ascension.of(claimed)==null?"trial":Ascension.of(claimed).trial())+". This is your own strength.");
            require(now>=RealTime.get(claimed,"potion"),"Still drinking.");
            r=combat.playerMove(CombatAction.POTION,null,1);
            require(r.accepted(),String.join(" ",r.events()));CinderArts.drank(claimed);
            RealTime.set(claimed,"potion",now+RealTime.POTION);
        }else if(value.equals("objective")){
            // The route's task (escort, light a fire, relight a lamp...) counts at the next enemy strike, as a round of work did.
            RouteHazard hz=hazard();
            require(hz!=null&&hz.hasAction(),"No mission objective here.");
            require(!player.hasStatus(StatusEffect.Kind.STUN),"You are stunned.");
            require(now+RealTime.SLACK>=RealTime.get(claimed,"swing"),"Too fast.");
            require(!claimed.contains("rt:work"),"Already at work.");
            claimed.add("rt:work");RealTime.set(claimed,"swing",now+RealTime.ABILITY_LOCK);
            if(StoryConsequences.objective(route().index(),claimed)==MissionObjective.SEAL)player.applyStatus(new StatusEffect("ward_cover",StatusEffect.Kind.GUARD,0,2));
            return;
        }else if(value.equals("calm")){WildHunt.begin(claimed,enemy);say("You lower your weapon and hold out a hand. Let its blows miss.");return;
        }else if(value.equals("flee"))r=yard()?combat.leave():combat.playerMove(CombatAction.FLEE,null,1);
        else require(value.equals("tick")||value.equals("dodge")||value.equals("out"),"Unknown action.");
        if(r==null)return;
        if(enemy.getHealth()<before&&!enemy.isDead()&&WildHunt.stop(claimed))say("It flinches from the blow. The calm is broken.");
        soak(before,value.equals("charge")||(value.startsWith("ability:")&&!Moves.of(value.substring(8)).role().equals("opener")));
        if(enemy.getHealth()<before){RealTime.set(claimed,"dmg",RealTime.get(claimed,"dmg")+before-enemy.getHealth());struck(before-enemy.getHealth());}
        r.events().forEach(this::say);
        if(r.outcome()!=CombatResult.Outcome.ACTIVE)afterResult(r,CombatAction.ATTACK,hazard(),false,true,null);
        else if(enemy.isDead())settleSeals();
    }
    /** A boss spirit shield takes damage first; heavy blows wear it down twice as fast. before is the foe's health before the blow. */
    private void soak(int before,boolean heavy){
        int sh=RealTime.shield(claimed),dealt=before-enemy.getHealth();
        if(sh<=0||dealt<=0||!enemy.isBoss()||enemy.getHealth()<=0)return;
        int absorbed=Math.min(sh,heavy?dealt*2:dealt),give=Math.min(dealt,heavy?(absorbed+1)/2:absorbed);
        RealTime.set(claimed,"shield",sh-absorbed);enemy.heal(give);
        if(sh-absorbed==0){say("Spirit shield broken! "+enemy.getName()+" staggers.");RealTime.addFlow(claimed,1);RealTime.set(claimed,"strike",RealTime.get(claimed,"strike")+700);}
    }
    /** The class art's tier effects, on top of the move itself (ArtTiers). */
    private void classArt(int dealt,int tierBefore,long now){
        PlayerClass c=player.getPlayerClass();int tier=ArtTiers.tier(claimed,c);
        String grew=ArtTiers.grew(c,tierBefore,tier);if(grew!=null)say(grew);
        for(ArtTiers.Hit hit:ArtTiers.followUps(c,tier,dealt)){
            if(enemy.isDead())break;
            say(hit.line()+enemy.receiveDamage(hit.damage(),hit.type())+".");
        }
        if(dealt<=0)return;
        ArtTiers.arm(claimed,c,tier,dealt,now);
        if(ArtTiers.smoke(c,tier))player.applyStatus(new StatusEffect("art_smoke",StatusEffect.Kind.GUARD,0,2));
        if(ArtTiers.delay(c,tier)>0)RealTime.set(claimed,"strike",RealTime.get(claimed,"strike")+ArtTiers.delay(c,tier));
    }
    /** Read, Break, Finish: a foe whose bar fills drops, and its next blow comes late. */
    private void fillBreak(int amount){
        if(BreakSystem.add(claimed,enemy,amount)){say("Broken! "+enemy.getName()+" drops. Strike now!");RealTime.set(claimed,"strike",RealTime.get(claimed,"strike")+BreakSystem.DOWN);}
    }
    /** A heavy hit on a foe gathering power stops it. */
    private void interrupt(){
        if(!BreakSystem.on(claimed)||enemy.isDead()||enemy.move(combat.getRound())!=Enemy.Move.CHARGE||enemy.hasStatus(StatusEffect.Kind.STUN))return;
        enemy.applyStatus(new StatusEffect("interrupt",StatusEffect.Kind.STUN,1,1));say("Interrupted!");fillBreak(BreakSystem.INTERRUPT);
    }
    /** A Nine Peaks named move's own effect (PeaksMoves). */
    private void namedMove(String id,int dealt){
        if(PeaksMoves.setsOffSeals(claimed,id))strikeSeals();
        PeaksMoves.ward(claimed,id);PeaksMoves.plant(claimed,id,dealt);
        if(dealt>0&&!enemy.isDead()&&PeaksMoves.bleeds(claimed,id)){enemy.applyStatus(new StatusEffect(id,StatusEffect.Kind.DAMAGE_OVER_TIME,Math.max(2,player.getLevel()+1),2));say("The cut bleeds.");}
    }
    /** The Assassin's shadow double repeats the blow. */
    private void follow(boolean technique,int dealt){
        if(enemy.isDead()||player.getPlayerClass()!=PlayerClass.ROGUE)return;
        int e=ArtTiers.echo(claimed,ArtTiers.tier(claimed,PlayerClass.ROGUE),technique,dealt);
        if(e>0)say("Your shadow repeats it for "+enemy.receiveDamage(e,DamageType.TRUE)+".");
    }
    /** Life outside fights moves the hero on too, at well under half the pace of fighting. */
    private void tradeXp(int amount){player.gainXp(amount);say("+"+amount+" XP.");}
    /** A fitting that suits the foe breaks its guard a little faster. */
    private int fitted(int fill){return Families.bites(claimed,player.getPlayerClass(),enemy.getName())?(int)Math.round(fill*Families.BREAK):fill;}
    /** A Cindergard mechanic going off: shattered embers, sanctity or burning marks. */
    private void cinder(Optional<CinderArts.Burst> burst){
        burst.ifPresent(b->{if(!enemy.isDead())say(b.line()+enemy.receiveDamage(b.damage(),DamageType.TRUE)+".");});
    }
    /** A Wilds hero's companion, and whatever else the Wilds sets off. */
    private void companion(){WildArts.struck(claimed,player).forEach(this::wild);}
    /** Set while a calmed beast's victory is being settled: it leaves nothing to loot. Never saved; it lives inside one command. */
    private boolean calmedNow;
    private void spooked(){if(WildHunt.stop(claimed))say("It lashes out. The calm is broken.");}
    /** The beast stops fighting and goes. It counts as a win, without loot and with extra Kinship. */
    private void calm(){
        Ascension.addInsight(claimed,WildHunt.CALM_KINSHIP);say(enemy.getName()+" lowers its head, breathes out and walks away. +"+WildHunt.CALM_KINSHIP+" "+Ascension.resource(claimed)+".");
        List<String> events=new ArrayList<>();CombatResult.Outcome o=combat.settle(true,events);calmedNow=true;HeroStats.add(claimed,"calmed",1);
        CombatResult won=new CombatResult(true,o,events,player.getHealth(),enemy.getHealth());events.forEach(this::say);
        afterResult(won,CombatAction.ATTACK,hazard(),false,true,null);calmedNow=false;
    }
    private void wild(WildArts.Burst b){if(!enemy.isDead())say(b.line()+enemy.receiveDamage(b.damage(),DamageType.TRUE)+".");}
    /** Talismans set off by a plain strike: part of that blow. */
    private void strikeSeals(){
        int n=RealTime.seals(claimed),damage=RealTime.burstSeals(claimed);
        if(damage>0&&!enemy.isDead())say((n>1?n+" seals burst for ":"The seal bursts for ")+enemy.receiveDamage(damage,DamageType.TRUE)+".");
    }
    /** Talismans going off on their own (the foe attacks, or their time runs out). True when that ended the fight. */
    private boolean burstSeals(){
        int before=enemy.getHealth();strikeSeals();return landed(before);
    }
    /** The floating sword, or a thrown blade: a blow of its own between the hero's. True when it ended the fight. */
    private boolean spiritStrike(int damage,String line){
        if(damage<=0||enemy.isDead())return false;
        int before=enemy.getHealth();say(line+enemy.receiveDamage(damage,DamageType.TRUE)+".");return landed(before);
    }
    private boolean landed(int before){
        soak(before,false);
        if(enemy.getHealth()<before){RealTime.set(claimed,"dmg",RealTime.get(claimed,"dmg")+before-enemy.getHealth());struck(before-enemy.getHealth());}
        if(!enemy.isDead())return false;
        settleSeals();return true;
    }
    private void settleSeals(){
        List<String> events=new ArrayList<>();CombatResult.Outcome o=combat.settle(false,events);
        CombatResult won=new CombatResult(true,o,events,player.getHealth(),enemy.getHealth());
        events.forEach(this::say);
        if(o!=CombatResult.Outcome.ACTIVE)afterResult(won,CombatAction.ATTACK,hazard(),false,true,null);
    }
    /** Resolve every enemy strike that has landed (plus grace). A dodge just before a strike avoids it. */
    /** Returns true when a strike (or the route hazard after it) ended the fight; afterResult has then run. */
    private boolean beats(long now){
        CombatResult last;long strike=RealTime.get(claimed,"strike"),beat=RealTime.beat(enemy);
        RouteHazard hz=hazard();
        for(int i=0;i<6&&strike+RealTime.GRACE<=now&&combat.getOutcome()==CombatResult.Outcome.ACTIVE;i++){
            long d=RealTime.get(claimed,"dodge");
            boolean evaded=d>0&&d>=strike-RealTime.rule(area).window()-("swift".equals(Ranks.origin(claimed))?80:0)-Cooking.dodgeBonus(claimed)&&d<=strike+RealTime.GRACE||BreakSystem.out(claimed,combat.getRound(),strike);
            boolean marked=BreakSystem.marked(claimed,combat.getRound());
            Enemy.Move planned=enemy.move(combat.getRound());
            if(CombatEngine.damaging(planned)&&burstSeals())return true; // talismans go off as the foe attacks
            if(CombatEngine.damaging(planned)&&spiritStrike(ArtTiers.swordStrike(claimed),player.getPlayerClass()==PlayerClass.MAGE?"The array flashes for ":"The floating sword strikes for "))return true;
            if(CombatEngine.damaging(planned)&&spiritStrike(PeaksMoves.bloom(claimed),"The venom blossom bursts for "))return true;
            int blade=!evaded&&CombatEngine.damaging(planned)&&!enemy.hasStatus(StatusEffect.Kind.STUN)?ArtTiers.block(claimed):-1;
            boolean parried=!evaded&&blade<0&&!enemy.hasStatus(StatusEffect.Kind.STUN)&&BreakSystem.parries(claimed,planned,strike);
            boolean guarded=!evaded&&blade<0&&!parried&&CombatEngine.damaging(planned)&&!enemy.hasStatus(StatusEffect.Kind.STUN)&&WildArts.guards(claimed);
            if(guarded)say("Your "+WildArts.beast(claimed)+" throws itself in the way.");
            boolean blocked=blade>=0||parried||guarded;
            if(parried){say("Parry!");claimed.add("rt:open");if(BreakSystem.add(claimed,enemy,BreakSystem.PARRIED)){say("Broken! "+enemy.getName()+" drops. Strike now!");strike+=BreakSystem.DOWN;}}
            if(blade>=0){boolean bell=player.getPlayerClass()==PlayerClass.CLERIC;say(bell?"The Golden Bell takes the blow.":player.getPlayerClass()==PlayerClass.MAGE?"The Spirit Ward takes the blow.":"A blade of the Sword Ring takes the blow.");if(spiritStrike(blade,bell?"The bell rings back for ":"The blade flies home for "))return true;}
            if(planned==Enemy.Move.FRENZY&&!claimed.remove("rt:follow")&&!enemy.hasStatus(StatusEffect.Kind.STUN)){ // first blow of the combo
                int hp=player.getHealth();last=combat.enemyFirstSwing(evaded||blocked);hurt(hp);if(player.getHealth()<hp)spooked();CinderArts.foeBlow(claimed,player,player.getHealth()<hp);if(evaded)HeroStats.add(claimed,"dodges",1);sayBlow(last,blocked);
                if(last.outcome()!=CombatResult.Outcome.ACTIVE){afterResult(last,CombatAction.ATTACK,hz,false,true,null);return true;}
                claimed.add("rt:follow");RealTime.set(claimed,"dodge",0);strike+=RealTime.FOLLOW;continue;
            }
            boolean work=claimed.remove("rt:work")&&!player.hasStatus(StatusEffect.Kind.STUN);
            if(hz!=null){hz.beforeRound(claimed,enemy,work);enemy.hazardScale(hz.enemyScale(claimed,enemy.isBoss()));}
            int hp=player.getHealth();
            last=combat.enemyBeat(evaded||blocked,claimed.remove("rt:abhit"),(int)RealTime.get(claimed,"dmg"));
            RealTime.set(claimed,"dmg",0);hurt(hp);CinderArts.foeBlow(claimed,player,player.getHealth()<hp);boolean struckYou=player.getHealth()<hp;if(struckYou)spooked();int barbs=WildArts.thorns(claimed,player,struckYou);
            if(evaded&&CombatEngine.damaging(planned)){HeroStats.add(claimed,"dodges",1);if(d>=strike-RealTime.PERFECT)HeroStats.add(claimed,"perfect",1);}
            sayBlow(last,blocked);
            if(last.outcome()!=CombatResult.Outcome.ACTIVE){afterResult(last,CombatAction.ATTACK,hz,false,true,null);return true;}
            if(CombatEngine.damaging(planned)&&(evaded||blocked)&&!struckYou&&!enemy.hasStatus(StatusEffect.Kind.STUN)&&WildHunt.missed(claimed)){calm();return true;}
            if(barbs>0&&spiritStrike(barbs,"Your thorns bite back for "))return true;
            if(hz!=null){
                // A dodge counts as bracing for the hazard (rockfall, the company's wounds).
                CombatEngine fight=combat;afterResult(last,evaded?CombatAction.DEFEND:CombatAction.ATTACK,hz,work,true,planned);
                if(mode!=Mode.COMBAT||combat!=fight){RealTime.clear(claimed);return true;}
            }
            if(evaded&&CombatEngine.damaging(planned)&&d>=strike-RealTime.PERFECT&&last.outcome()==CombatResult.Outcome.ACTIVE){claimed.add("rt:open");RealTime.addFlow(claimed,1);CinderArts.light(claimed,player.getPlayerClass());say("Perfect dodge! Your next strike is a counter.");}
            if(CombatEngine.damaging(planned)&&last.outcome()==CombatResult.Outcome.ACTIVE)RealTime.afterEnemyBlow(claimed,player.getPlayerClass(),evaded||blocked,evaded&&d>=strike-RealTime.PERFECT).ifPresent(this::say);
            RealTime.newExchange(claimed);
            if(marked&&evaded){say("It hits empty ground. An opening!");strike+=BreakSystem.STUCK;
                if(BreakSystem.add(claimed,enemy,BreakSystem.MARKED)){say("Broken! "+enemy.getName()+" drops. Strike now!");strike+=BreakSystem.DOWN;}}
            strike+=RealTime.gapBefore(enemy,enemy.move(combat.getRound()));
            BreakSystem.plan(claimed,enemy,combat.getRound());
        }
        if(strike+RealTime.GRACE<=now)strike=now+beat;
        if(combat.getOutcome()==CombatResult.Outcome.ACTIVE)RealTime.set(claimed,"strike",strike);
        return false;
    }
    /** A blow's lines; a blocked one already had its own, so "you slip past" is left out. */
    private void sayBlow(CombatResult r,boolean blocked){r.events().stream().filter(e->!blocked||!e.startsWith("You slip past")).forEach(this::say);}
    private void applyDeathPenalty(){
        deaths++;int tier=penaltyTier(),percent=15+5*tier;
        int xpLoss=(player.getXp()*percent+99)/100,coinLoss=(int)(((long)player.getCoins()*(10+5*tier)+99)/100);
        player.setXp(player.getXp()-xpLoss);player.spendCoins(coinLoss);
        int materialsLost=0;for(Gathering g:Gathering.values())for(int i=0;i<3;i++){int owned=g.owned(claimed,i);int loss=owned*(5+5*tier)/100;if(loss>0){g.consume(claimed,i,loss);materialsLost+=loss;}}
        say("Defeat: lost "+xpLoss+" current-level XP, "+coinLoss+" coins and "+materialsLost+" gathered materials. Your level and equipment are preserved.");
    }
    private void finishRoom(){
                if(room==4) {
                    if(towerFloor>0) {towerBest=Math.max(towerBest,towerFloor);say("Tower floor "+towerFloor+" cleared. A harder floor awaits.");}
                    else if(route()!=null) {
                        SubArea path=route();boolean first=!path.complete(claimed,cleared);
                        claimed.add(path.key());
                        {String manual=Cultivation.onRouteClear(path.index(),claimed);if(manual!=null)say(manual);}
                        int miners=RouteHazard.value(claimed,"miners",0);if(path.index()==3&&miners>0){player.addCoins(miners*15);say("Keeper Rowan pays "+(miners*15)+" coins for the "+miners+" miners you led out.");}
                        if(claimed.remove("mission:rescue")){int payment=20+path.minLevel()*2;player.addCoins(payment);claimed.add("story:relief:"+path.index());say("The rescued workers reach the capital: +"+payment+" coins. Your relief service is recorded.");}
                        if(first){int xp=Balance.storyClearXp(player.getLevel(),player.getXp(),path.index());player.gainXp(xp);say(StoryConsequences.ending(path.index(),path.ending(),claimed));say("First route clear: +"+xp+" XP."+(nextRouteLine(path)));}
                        else say("Patrol complete. The road remains safe.");
                        if(claimed.contains(Circuit.ON))say(Circuit.finish(path,claimed,player));
                        if(path.index()%3==2){say("Boss trophy: +1 "+BossMaterials.award(claimed,path.index())+". Use it at the Forge.");boolean promoted=cleared.add(area.name());int ranks=WorldNames.promotions(cleared);if(promoted&&ranks>0&&ranks<=WorldNames.POWERS.size())say("Promotion: "+WorldNames.rank(player.getPlayerClass(),cleared)+". New power: "+WorldNames.POWERS.get(ranks-1));say(Campaign.region(area).quest()+" complete. Claim the region reward in your journal.");}
                    }
                    else {cleared.add(area.name());say("Region complete. Your existing expedition progress has been preserved.");}
                    mode=Mode.COMPLETE;room=5;
                } else { room++;mode=Mode.TRAIL; }
    }
    /** One plain hint when equipment is missing, unequipped or far behind the current road. */
    private String gearAdvice(){
        for(Equipment.Slot slot:Equipment.Slot.values()){
            if(slot==Equipment.Slot.CHARM)continue;
            String word=slot==Equipment.Slot.WEAPON?"weapon":"armour";
            Equipment worn=inventory.stream().filter(i->i.id().equals(equipped.get(slot))).findFirst().orElse(null);
            Optional<Equipment> better=inventory.stream().filter(i->i.slot()==slot&&!Homes.stored(claimed,i.id())&&(worn==null||i.power()>=worn.power()+3)).max(Comparator.comparingInt(Equipment::power));
            if(better.isPresent())return "You carry a better "+word+": "+better.get().name()+". Equip it from your pack.";
            if(worn==null)return "You have no "+word+". Buy one at the Hearthforge.";
            if(worn.level()+8<shopLevel())return "Your "+word+" is level "+worn.level()+". The Hearthforge sells level "+shopLevel()+" gear, or you can upgrade it there.";
        }
        return "";
    }
    private int openedChests() { return (int)claimed.stream().filter(id->id.startsWith("chest:")).count(); }
    /** Four regions cleared, of any kingdoms. Clearing more, or having climbed before, never closes it again. */
    private boolean towerOpen(){return cleared.size()>=4||towerBest>0;}
    private int availableChests() { return Math.max(0,(kills>=3?1:0)+cleared.size()+towerBest-openedChests()); }
    private Equipment item(String id) { return inventory.stream().filter(i->i.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Item not found.")); }
    private void drop(boolean boss) {
        if(!boss && random.nextInt(100)>=55)return;
        Equipment item=boss&&random.nextInt(100)<15?Equipment.charm(random,Math.min(player.getLevel(),enemy.getLevel()),Kingdoms.origin(claimed).id()):towerFloor>0
            ? Equipment.drop(random,Math.min(player.getLevel(),enemy.getLevel()),boss,player.getPlayerClass())
            : route()!=null?routeDrop(boss,route()):Equipment.regionalDrop(random,player.getLevel(),boss,player.getPlayerClass(),area);
        HeroStats.add(claimed,"loot",1);if(item.rarity()==Equipment.Rarity.LEGENDARY)HeroStats.add(claimed,"legendary",1);
        if(inventory.size()>=Bags.limit(claimed)) {rewardAdd("sold",1);player.addCoins(item.value());say("Pack full: sold "+item.name()+" for "+item.value()+" coins.");}
        else {inventory.add(item);if(claimed.contains("mission:ledger"))claimed.add("mission:loot:"+item.id());say("Found "+item.rarity().name().toLowerCase(Locale.ROOT)+" "+item.name()+". Equip it when you return to town.");}
    }
    /** At level 10 every hero bonds one weapon. It grows with them (Equipment.natalPower) and is kept out of the pack limit and the shop. */
    private Equipment wornCharm(){return inventory.stream().filter(i->i.slot()==Equipment.Slot.CHARM&&i.id().equals(equipped.get(Equipment.Slot.CHARM))).findFirst().orElse(null);}
    /** Charm and natal-weapon effects after a victory. Small on purpose. */
    private void itemEffects(boolean boss){
        if(player.isDead())return;
        boolean natal=inventory.stream().anyMatch(i->i.natal()&&i.id().equals(equipped.get(Equipment.Slot.WEAPON)));
        if(natal)player.heal(Math.max(1,player.getMaxHealth()*2/100));
        if("lance".equals(Ranks.order(claimed)))player.heal(Math.max(1,player.getMaxHealth()*2/100));
        Equipment c=wornCharm();if(c==null)return;
        switch(c.name()){
            case "Jade talisman" -> {if(boss)Ascension.addInsight(claimed,1);}
            case "Cloudglass bead","Owl-feather knot" -> {if(random.nextInt(100)<20){player.setPotions(player.getPotions()+1);say("Your bead glints: you find a potion.");}}
            case "Holy symbol","Elk-bone charm" -> player.heal(Math.max(1,player.getMaxHealth()*5/100));
            case "Prayer beads","Amber fang" -> {int coins=1+player.getLevel()/4;player.addCoins(coins);}
            case "Saint's relic" -> player.heal(Math.max(1,player.getMaxHealth()*(boss?10:3)/100));
            default -> {}
        }
    }
    private void bondNatal(){
        if(player.getLevel()<10||claimed.contains("natal:bonded"))return;
        claimed.add("natal:bonded");
        inventory.add(Equipment.natal(player.getPlayerClass(),Kingdoms.origin(claimed).id(),player.getLevel()));
        say("Your weapon bonds to you. It will grow as you do. Equip your natal weapon from your pack.");
    }
    private void applyEquipment() {
        int weapon=0,armour=0;player.equipAttribute(WeaponAttribute.NONE);
        for(Equipment item:inventory)if(item.id().equals(equipped.get(item.slot()))) {
            if(item.slot()==Equipment.Slot.WEAPON){weapon+=item.natal()?Equipment.natalPower(player.getLevel()):item.power();player.equipAttribute(item.attribute());}else if(item.slot()==Equipment.Slot.CHARM){weapon+=item.power()/2+(item.name().equals("Sword-spirit pendant")?2:0);armour+=item.power()-item.power()/2;}else armour+=item.power();
        }
        {String o=Ranks.origin(claimed);if("hardy".equals(o))armour+=2+player.getLevel()/8;if("keen".equals(o))weapon+=2+player.getLevel()/8;int bt=Ranks.blessWins(claimed)>0?Ranks.blessTier(claimed):0;weapon+=bt*(2+player.getLevel()/10);armour+=bt*(1+player.getLevel()/10);}
        player.equipBonuses(weapon,armour);player.equipCrownArmour(inventory.stream().anyMatch(e->e.crownArmour()&&e.id().equals(equipped.get(Equipment.Slot.ARMOUR))));
    }
    private void claim(String id) {
        require(mode!=Mode.COMBAT,"Finish combat before claiming rewards.");
        require(!claimed.contains(id),"This reward was already claimed.");
        int xp,coins;
        if("first_steps".equals(id)) {require(kills>=3,"Defeat three enemies first.");xp=20;coins=20;}
        else {
            Area target=Area.valueOf(id);require(cleared.contains(id),"Defeat this region's boss first.");
            xp=Balance.xpNeeded(target.getMinLevel());coins=40+(target.ordinal()<8?target.ordinal():target.ordinal()%4)*40;
        }
        claimed.add(id);player.gainXp(xp);player.addCoins(coins);say("Quest reward: +"+xp+" XP and +"+coins+" coins.");
    }
    public void returnFromCoop(int health,int resource,int potionsUsed,int xp,int coins,Equipment reward,boolean won) {
        inTown();if(health<=0)applyDeathPenalty();player.setHealth(Math.max(1,health));player.setResource(resource);player.setPotions(Math.max(0,player.getPotions()-potionsUsed));
        if(won){player.gainXp(xp);player.addCoins(coins);kills++;HeroStats.add(claimed,"coop",1);HeroStats.add(claimed,"earned",coins);if(inventory.size()<Bags.limit(claimed))inventory.add(reward);else{player.addCoins(reward.value());say("Co-op reward sold because your bag was full.");}say("Co-op dungeon cleared: +"+xp+" XP, +"+coins+" coins and "+reward.name()+".");}
        else say("Returned from the co-op dungeon. Rest before another expedition.");
    }
    public int completeCoopStory(int index) {
        SubArea path=SubArea.get(index);require(path.unlocked(claimed,cleared),"Story route is locked.");
        boolean first=!path.complete(claimed,cleared);claimed.add(path.key());
        int bonus=first?Balance.storyClearXp(player.getLevel(),player.getXp(),path.index()):0;
        if(first){player.gainXp(bonus);say(StoryConsequences.ending(path.index(),path.ending(),claimed));say("Shared story clear: +"+bonus+" XP.");}
        if(index%3==2){cleared.add(path.area().name());say("Boss trophy: +1 "+BossMaterials.award(claimed,index)+". Use it at the Forge.");}
        player.configureBuild(claimed,cleared);return bonus;
    }
    public GameSave snapshot() {
        GameSave.PlayerData pd=new GameSave.PlayerData(player.getName(),player.getPlayerClass(),player.getLevel(),player.getXp(),player.getHealth(),player.getResource(),player.getCoins(),player.getPotions(),player.getSwordDamage());
        GameSave.BattleData battle=mode==Mode.COMBAT?new GameSave.BattleData(enemy.getName(),enemy.getLevel(),enemy.getMaxHealth(),enemy.getHealth(),enemy.getAttackPower(),enemy.getDefence(),enemy.isBoss(),combat.getRound(),combat.snapshotCooldowns(),player.snapshotStatuses(),enemy.snapshotStatuses()):null;
        return new GameSave(1,pd,mode.name(),area,room,kills,deaths,towerBest,towerFloor,Set.copyOf(cleared),Set.copyOf(claimed),List.copyOf(inventory),Map.copyOf(equipped),List.copyOf(log),battle);
    }
    public static GameSession restore(GameSave save, Random random) {
        if(save.schemaVersion()!=1)throw new IllegalArgumentException("Unsupported save version.");
        GameSave.PlayerData pd=save.player();Player p=pd.type().create(pd.name());
        p.setLevel(pd.level());p.configureBuild(save.claimed(),save.cleared());p.setXp(pd.xp());p.setHealth(pd.health());p.setResource(pd.resource());p.setCoins(pd.coins());p.setPotions(pd.potions());p.setSwordDamage(pd.swordDamage());
        GameSession game=new GameSession(p,random);
        game.mode=Mode.valueOf(save.mode());game.area=save.area();game.room=save.room();game.kills=save.kills();game.deaths=save.deaths();
        game.towerBest=save.towerBest();game.towerFloor=save.towerFloor();game.cleared.addAll(save.cleared());game.claimed.addAll(save.claimed());if(Homes.size(game.claimed)>0)Homes.remember(game.claimed,game.cleared);
        game.inventory.addAll(save.inventory());game.equipped.putAll(save.equipped());game.applyEquipment();game.log.clear();game.log.addAll(save.log());
        if(game.mode==Mode.COMBAT) {
            GameSave.BattleData b=Objects.requireNonNull(save.battle());int xp=Balance.enemyXp(b.level())*(b.boss()?2:1);
            game.enemy=new Enemy(b.name(),b.level(),b.maxHealth(),b.attack(),b.defence(),game.rivalActive()?0:4+b.level(),game.rivalActive()?0:8+b.level()*2,game.rivalActive()?0:xp,game.rivalActive()?0:xp);
            if(b.boss())game.enemy.asBoss();if(b.boss()&&(game.room==4&&game.route()!=null&&game.towerFloor==0||String.valueOf(PostGame.active(game.claimed)).startsWith("rematch")))game.enemy.signatureFight();game.enemy.restoreHealth(b.health());Weakness.apply(game.enemy);if(!game.rivalActive())game.applyDifficulty(game.enemy);if(game.claimed.contains("elite:active"))game.enemy.elite(false);if(game.claimed.contains(Circuit.FOE))game.enemy.circuitPay(Circuit.PAY);game.combat=new CombatEngine(p,game.enemy,random);
            game.combat.restoreProgress(b.round(),b.cooldowns());p.restoreStatuses(b.playerStatuses());game.enemy.restoreStatuses(b.enemyStatuses());
        }
        return game;
    }
    /** The real-time fight alone: the part of the view that changes every moment. */
    Map<String,Object> fightView(){
        if(!actionFight())return null;
        Map<String,Object> fight=RealTime.view(claimed,enemy,combat.getRound(),player.getAvailableAbilities(),clock.getAsLong(),area);
        if(WildArts.on(claimed)){fight.put("beast",!enemy.isBoss()&&WildHunt.beast(enemy.getName()));fight.put("canCalm",WildHunt.canCalm(claimed,enemy)&&!WildHunt.calming(claimed));fight.put("calming",WildHunt.calming(claimed));}
        return fight;
    }
    /** The road's hazard in the current fight, or null when there is none. */
    Map<String,Object> hazardNow(){return missionActive()&&mode==Mode.COMBAT&&combat!=null&&!rivalActive()?hazardView(hazard()):null;}
    public Map<String,Object> view() {
        Map<String,Object> view=new LinkedHashMap<>();
        view.put("player",Map.ofEntries(Map.entry("name",player.getName()),Map.entry("type",player.getPlayerClass()),Map.entry("rank",WorldNames.rank(player.getPlayerClass(),cleared)),Map.entry("title",cleared.contains(Area.DRAGONS_SPIRE.name())?"Dragonbane":""),Map.entry("level",player.getLevel()),Map.entry("xp",player.getXp()),Map.entry("nextXp",player.getXpToNextLevel()),Map.entry("health",player.getHealth()),Map.entry("maxHealth",player.getMaxHealth()),Map.entry("resource",player.getResource()),Map.entry("maxResource",player.getMaxResource()),Map.entry("coins",player.getCoins()),Map.entry("potions",player.getPotions()),Map.entry("attack",player.getAttackPower()),Map.entry("defence",player.getDefence()),Map.entry("statuses",player.getStatuses())));
        view.put("difficulty",difficulty());view.put("watchfires",Watchfires.view(claimed));view.put("academy",Academy.view(player,claimed,cleared));view.put("bag",Bags.view(claimed));view.put("pet",Pets.view(claimed));view.put("crew",Crew.view(claimed));view.put("places",HiddenPlaces.view(claimed));view.put("storyCatchupXp",StoryConsequences.catchupXp(player,claimed,cleared));
        view.put("deathPenalty",Map.of("xpPercent",15+5*penaltyTier(),"coinPercent",10+5*penaltyTier(),"materialPercent",5+5*penaltyTier()));
        if(mode==Mode.COMPLETE&&claimed.contains("mission:ledger")&&route()!=null){int region=route().index()/3;view.put("expeditionRewards",Map.of("xp",missionValue("reward_xp",0),"coins",missionValue("reward_coins",0),"sold",missionValue("reward_sold",0),"items",inventory.stream().filter(i->claimed.contains("mission:loot:"+i.id())).toList(),"trophy",route().index()%3==2?BossMaterials.name(region):"","trophyOwned",BossMaterials.owned(claimed,region)));}
        view.put("dungeonContracts",DungeonContract.view(snapshot()));view.put("rivals",RivalEncounters.view(claimed,cleared));view.put("caves",Caves.view(claimed,cleared));view.put("yard",yard());view.put("rivalActive",rivalActive());
        view.put("npcQuests",NpcQuests.view(claimed,cleared));view.put("sideStories",Chapters.sideView(claimed,cleared));view.put("chapter",Chapters.view(claimed,cleared));view.put("chapters",Chapters.all(claimed,cleared));
        view.put("recipes",Crafting.view(player,claimed,cleared));view.put("maker",Crafting.makerView(claimed));
        view.put("cooking",Cooking.view(player,claimed));
        claimed.stream().filter(f->f.startsWith("gx:")||f.startsWith("wk:")).findFirst().ifPresent(f->view.put("castBite",Math.max(0,Long.parseLong(f.substring(f.lastIndexOf(':')+1))-clock.getAsLong()))); // a cast in progress: ms until the bite
        view.put("festival",Festivals.view(claimed,clock.getAsLong()));
        view.put("races",Races.view(claimed));
        view.put("gathering",Arrays.stream(Gathering.values()).map(g->g.view(claimed,cleared)).toList());
        if(missionActive()){RouteHazard hz=hazard();view.put("routeHazard",Map.of("title",hzText("title",hz.title),"rule",hzText("rule",hz.rule),"action",hzText("action",hz.action)));
            if(mode==Mode.COMBAT&&combat!=null&&!rivalActive()){view.put("hazard",hazardView(hz));
                if(hz.hasAction()&&hz.active(enemy.isBoss()))view.put("missionObjective",Map.of("title",hzText("title",hz.title),"action",hzText("action",hz.action),"progress",missionValue("work",0),"integrity",RouteHazard.value(claimed,"integrity",100),"escort",hz==RouteHazard.CONVOY,"help",hzText("rule",hz.rule)));}}
        view.put("story",StoryPath.view(claimed,cleared));view.put("storyDecision",StoryConsequences.view(claimed,cleared));view.put("storyCatchupXp",StoryConsequences.catchupXp(player,claimed,cleared));
        view.put("companion",WildArts.view(claimed));view.put("tracking",WildHunt.view(claimed,cleared));view.put("ridingHorsePrice",RIDING_HORSE_PRICE);view.put("heroOrigin",Objects.toString(Ranks.origin(claimed),"")); /* "origin" is the homeland */view.put("ranks",Ranks.view(player,claimed));view.put("postGame",PostGame.view(player,claimed,cleared));view.put("kingdom",Kingdoms.current(claimed).id());view.put("origin",Kingdoms.origin(claimed).id());view.put("ascension",Ascension.view(player,claimed));view.put("cultivation",Cultivation.view(player,claimed,cleared));view.put("kingdoms",Kingdoms.view(claimed,cleared));view.put("promotions",WorldNames.promotionView(player.getPlayerClass(),cleared));view.put("gearAdvice",gearAdvice());view.put("tutorial",claimed.contains("tutorial:active"));
        view.put("relics",Relics.view(claimed));view.put("circuit",Circuit.view(claimed,cleared));view.put("routes",SubArea.ALL.stream().filter(r->!Kingdoms.hiddenFrom(r.area().getKingdom(),claimed)).map(r->Map.of("kingdom",r.area().getKingdom(),"index",r.index(),"area",r.area(),"name",r.name(),"minLevel",r.minLevel(),"maxLevel",r.maxLevel(),"mission",r.mission(),"unlocked",r.unlocked(claimed,cleared),"complete",r.complete(claimed,cleared))).toList());
        if(route()!=null){Chapters.Beat beat=Chapters.beat(route().index());view.put("route",Map.of("name",route().name(),"mission",route().mission(),"opening",route().opening(),"ending",StoryConsequences.ending(route().index(),route().ending(),claimed),"guardian",route().guardian(),"waystation",beat==null?"":beat.waystation(),"guardianScene",beat==null?"":beat.guardian()));}
        List<Map<String,Object>> archive=new ArrayList<>(SubArea.ALL.stream().filter(r->r.complete(claimed,cleared)).map(r->Map.<String,Object>of("name",r.name(),"text",StoryConsequences.ending(r.index(),r.ending(),claimed))).toList());archive.addAll(Chapters.archive(claimed));view.put("storyArchive",archive);
        view.put("mode",mode);view.put("area",area);view.put("room",room);view.put("towerFloor",towerFloor);view.put("towerBest",towerBest);view.put("tower",Circuit.tower(towerOpen(),towerBest+1));
        view.put("kills",kills);view.put("deaths",deaths);view.put("stats",stats());view.put("log",List.copyOf(log));view.put("cleared",Set.copyOf(cleared));view.put("claimed",Set.copyOf(claimed));
        view.put("chests",availableChests());view.put("chestEpicChance",Math.max(highestRoute().minLevel(),Math.min(highestRoute().maxLevel(),player.getLevel()))>=31?8:0);view.put("shopPrice",Bonds.gearPrice(claimed,20+shopLevel()*6));view.put("potionPrice",Bonds.potionPrice(claimed));view.put("deeds",Deeds.view(claimed));view.put("treasureMap",Treasure.held(claimed));view.put("works",VillageWorks.view(player,claimed));view.put("fit",Families.fit(claimed,player.getPlayerClass()));view.put("bonds",Bonds.view(claimed));view.put("shopLevel",shopLevel());
        java.util.function.Function<Equipment,Map<String,Object>> gear=i->Map.of("item",i.natal()?new Equipment(i.id(),i.name(),i.slot(),i.rarity(),player.getLevel(),Equipment.natalPower(player.getLevel()),0,i.attribute()):i,"equipped",i.id().equals(equipped.get(i.slot())),"value",i.value(),"upgradeCost",i.upgradeCost(),"attributeDescription",i.effectDescription(),"protected",claimed.contains("keep:"+i.id()));
        view.put("inventory",inventory.stream().filter(i->!Homes.stored(claimed,i.id())).map(gear).toList());
        {Map<String,Object> home=Homes.view(claimed);if(Homes.size(claimed)>0)home.put("chest",inventory.stream().filter(i->Homes.stored(claimed,i.id())).map(gear).toList());view.put("home",home);}
        view.put("regions",Campaign.REGIONS.stream().filter(r->!Kingdoms.hiddenFrom(r.area().getKingdom(),claimed)).map(r->Map.of("kingdom",r.area().getKingdom(),"id",r.area(),"name",r.area().getDisplayName(),"subtitle",r.subtitle(),"story",r.story(),"boss",r.boss(),"quest",r.quest(),"minLevel",r.area().getMinLevel(),"maxLevel",r.area().getMaxLevel(),"unlocked",unlocked(r.area()))).toList());
        view.put("build",CharacterBuild.view(player,claimed,cleared));
        view.put("abilities",player.getAvailableAbilities().stream().map(a->{Map<String,Object> row=new LinkedHashMap<>(Map.of("id",a.id(),"name",a.name(),"cost",a.cost(),"unlockLevel",a.unlockLevel(),"kind",Moves.of(a.id()).kind(),"role",Moves.of(a.id()).role(),"flowCost",Moves.flowCost(a,claimed),"stars",Moves.stars(claimed,a.id()),"cooldown",combat==null?0:combat.getCooldown(a.id()),"baseCooldown",a.cooldown()));row.put("art",ArtTiers.isArt(claimed,player.getPlayerClass(),a.id()));row.put("front",claimed.contains("build:front:"+a.id()));return row;}).toList());
        {view.put("teachings",MasteryArts.taughtFor(player.getPlayerClass(),Kingdoms.origin(claimed).id()).stream().map(a->Map.<String,Object>of("id",a.id(),"name",a.name(),"known",MasteryArts.known(claimed,a.id()),"price",MasteryArts.price(player.getLevel()),"kind",Moves.of(a.id()).kind(),"role",Moves.of(a.id()).role(),"cost",a.cost())).toList());view.put("teachLevel",MasteryArts.TEACH_LEVEL);}
        view.put("artTier",Kingdoms.from(claimed,"ninepeaks")?ArtTiers.tier(claimed,player.getPlayerClass()):0);
        if(actionFight())view.put("action",fightView());
        view.put("nextEnemy",nextFoe());
        if(mode==Mode.COMBAT)view.put("enemy",Map.ofEntries(Map.entry("family",Families.of(enemy.getName())),Map.entry("name",enemy.getName()),Map.entry("elite",enemy.isElite()),Map.entry("level",enemy.getLevel()),Map.entry("health",enemy.getHealth()),Map.entry("maxHealth",enemy.getMaxHealth()),Map.entry("boss",enemy.isBoss()),Map.entry("intent",enemy.intent(combat.getRound())),Map.entry("advice",enemy.advice(combat.getRound())),Map.entry("statuses",enemy.getStatuses()),Map.entry("phase",enemy.phase()),Map.entry("lesson",BossPattern.lesson(enemy.getName())),Map.entry("airborne",enemy.airborne()),Map.entry("pack",enemy.statusPotency("pack")),Map.entry("boneShield",enemy.statusPotency("bone_shield")),Map.entry("weak",Weakness.weakTo(enemy)),Map.entry("resists",Weakness.resists(enemy))));
        return view;
    }
}
