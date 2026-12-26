import java.util.*;

/** A persisted two-player encounter. No UI or network dependencies. */
public class CoopDungeon {
    public String state="LOBBY",leader;
    /** Who walked out of a live run (null if nobody). */
    public String leftBy;
    /** A player leaves. A live run ends for both; the one who stayed is never punished for it. */
    public void leave(String user){if(LIVE.contains(state)){state="ABANDONED";leftBy=user;say("A player left. The party returned to town.");}}
    /** Health a member goes home with: a partner who stayed in an abandoned run comes home on their feet, with no death penalty. */
    public int homeHealth(Member m){int h=m.restoredHealth();return "ABANDONED".equals(state)&&leftBy!=null&&!leftBy.equals(m.username)?Math.max(1,h):h;}
    public Integer storyRoute;
    public String contractId="ROOTBOUND";
    public DungeonContract contract(){return DungeonContract.get(contractId);}
    public String approach="standard";
    public int stageStartRound;
    public int stage,objectiveProgress,comboReadyRound;
    /** Contract dungeons are four rooms: 0 opening fight, 1 vault-or-shrine choice, 2 hazard, 3 boss with its own task. */
    public int room,taskCycles;
    public boolean vault;
    public String resumeState;
    public static final Set<String> LIVE=Set.of("LOBBY","BATTLE","CHOICE","HAZARD","RESCUE");
    public static final Set<String> RUNNING=Set.of("BATTLE","CHOICE","HAZARD","RESCUE");
    public boolean fighting(){return state.equals("BATTLE")||state.equals("HAZARD");}
    public boolean dungeonRun(){return storyRoute==null;}
    public String roomName(){return !dungeonRun()?"":switch(room){case 0->"Opening fight";case 1->"Crossroads";case 2->contract().hazard();default->"Boss: "+contract().boss();};}
    public int hazardDamage(){return 12+2*(Math.max(1,level)-1);}
    public int integrity=100;
    public int round,enemyHealth,enemyMaxHealth,level;
    public int supportHealth,supportMaxHealth;
    public List<Character.StatusState> supportStatuses=new ArrayList<>();
    public boolean bridgewatch(){return dungeonRun()&&DungeonContract.BRIDGEWATCH.equals(contractId);}
    public String supportName(){return "Mistbinder";}

    public long deadline;
    public int rescuesUsed;
    public boolean duoUnlocked,duoUsed;
    public record Reward(String name,int xp,int coins,Equipment item,int convertedCoins) {}
    public List<Reward> rewards=new ArrayList<>();
    public List<Member> members=new ArrayList<>();
    public List<Character.StatusState> enemyStatuses=new ArrayList<>();
    public List<String> log=new ArrayList<>();
    public List<String> lastRoundEvents=new ArrayList<>();
    public static class Member {
        public String username,action;
        public boolean high,dodge,supportTarget;
        public GameSave original;
        public int health,resource,potions;
        public int syncedLevel;
        public Map<String,Integer> cooldowns=new HashMap<>();
        /** Real-time fights: when each timer is ready (ms), the stance held for the next strike, the last hit for combos. */
        public Map<String,Long> timers=new HashMap<>();
        public String stance,hit;
        public long dodgeAt;
        /** Cindergard class mechanics: this fight's embers, light, marks and oath memory (CinderArts). */
        public Set<String> art=new HashSet<>();
        public List<Character.StatusState> statuses=new ArrayList<>();
        public Member() {}
        Member(String username,GameSave save){this.username=username;original=save;health=save.player().health();resource=save.player().resource();potions=Math.min(3,save.player().potions());}
        Player player(){Player p=original.player().type().create(original.player().name());p.setLevel(syncedLevel>0?syncedLevel:original.player().level());
            Set<String> flags=original.claimed();Set<String> clears=original.cleared();
            if(syncedLevel>0&&syncedLevel<original.player().level()){
                flags=new HashSet<>();clears=Set.of();
                for(String f:original.claimed())if(f.startsWith(Kingdoms.ORIGIN))flags.add(f); // the homeland stays: it names the techniques
                for(CharacterBuild.Attribute a:CharacterBuild.Attribute.values())CharacterBuild.put(flags,a.name(),CharacterBuild.value(original.claimed(),a.name())*(syncedLevel-1)/Math.max(1,original.player().level()-1));
            }
            p.configureBuild(flags,clears);p.setHealth(health);p.setResource(resource);p.setPotions(potions);int weapon=0,armour=0;
            for(Equipment e:original.inventory())if(e.id().equals(original.equipped().get(e.slot()))){if(e.slot()==Equipment.Slot.WEAPON){weapon=e.power();p.equipAttribute(e.attribute());}else armour=e.power();}
            if(syncedLevel>0&&syncedLevel<original.player().level()){weapon=Math.min(4+syncedLevel/2,weapon*syncedLevel/original.player().level());armour=Math.min(4+syncedLevel/2,armour*syncedLevel/original.player().level());if(p.getWeaponAttribute()!=WeaponAttribute.WAYBOND)p.equipAttribute(WeaponAttribute.NONE);}
            p.equipBonuses(weapon,armour);p.equipCrownArmour((syncedLevel==0||syncedLevel>=original.player().level())&&original.inventory().stream().anyMatch(e->e.crownArmour()&&e.id().equals(original.equipped().get(Equipment.Slot.ARMOUR))));p.setSwordDamage(syncedLevel>0&&syncedLevel<original.player().level()?Math.min(4+syncedLevel/2,original.player().swordDamage()*syncedLevel/original.player().level()):original.player().swordDamage());p.restoreStatuses(statuses);return p;}
        void sync(int target){Player before=player();syncedLevel=Math.min(target,original.player().level());Player after=player();health=health==0?0:Math.max(1,(int)((long)health*after.getMaxHealth()/before.getMaxHealth()));resource=(int)((long)resource*after.getMaxResource()/before.getMaxResource());}
        int restoredHealth(){Player scaled=player();int saved=syncedLevel;syncedLevel=0;Player normal=player();syncedLevel=saved;return health==0?0:Math.max(1,(int)((long)health*normal.getMaxHealth()/scaled.getMaxHealth()));}
        int restoredResource(){Player scaled=player();int saved=syncedLevel;syncedLevel=0;Player normal=player();syncedLevel=saved;return (int)((long)resource*normal.getMaxResource()/scaled.getMaxResource());}
        void store(Player p){health=p.getHealth();resource=p.getResource();potions=p.getPotions();statuses=p.snapshotStatuses();}
    }
    public String missionName(){return storyRoute==null?contract().name():SubArea.get(storyRoute).name();}
    public String enemyName(){return storyRoute==null?(room==3?contract().boss():contract().guard()):stage==2?SubArea.get(storyRoute).guardian():Campaign.region(SubArea.get(storyRoute).area()).enemies()[stage];}
    public MissionObjective objective(){return storyRoute==null?null:StoryConsequences.objective(storyRoute,members.isEmpty()?Set.of():members.get(0).original.claimed());}
    public void selectStory(int index){require(members.isEmpty()&&index>=0&&index<SubArea.ALL.size(),"Choose a story route.");storyRoute=index;}
    public void chooseApproach(String user,String choice){require(state.equals("LOBBY")&&user.equals(leader)&&storyRoute!=null,"Only the host can set a story approach before departure.");require(Set.of("standard","rescue","scout").contains(choice),"Choose an approach.");approach=choice;}
    private void prepareStage(){stageStartRound=round;enemyMaxHealth=stage==2?150+22*(level-1):90+15*(level-1);enemyHealth=enemyMaxHealth;enemyStatuses=new ArrayList<>();objectiveProgress=0;say("Stage "+(stage+1)+"/3: "+enemyName()+". "+objective().help);}
    private void prepareRoom(long now){
        deadline=now+60000;objectiveProgress=0;enemyStatuses=new ArrayList<>();
        supportHealth=0;
        supportMaxHealth=0;
        supportStatuses=new ArrayList<>();

        switch(room){
            case 0->{state="BATTLE";enemyMaxHealth=70+12*(level-1);enemyHealth=enemyMaxHealth;say("Room 1/4: "+contract().guard()+" bars the way.");}
            case 1->{state="CHOICE";enemyHealth=0;say("Room 2/4, the crossroads: a sealed vault glints to one side, a quiet shrine to the other. The host chooses.");}
            case 2->{state="HAZARD";enemyHealth=0;say("Room 3/4: "+contract().hazard()+"! Disarm it (3 turns of work between you) while it strikes every turn.");}
            default->{state="BATTLE";enemyMaxHealth=160+28*(level-1);enemyHealth=enemyMaxHealth;say("Room 4/4: "+contract().boss()+". "+contract().taskHelp());}
        }
        if(bridgewatch() && (room==0||room==3)){
            enemyMaxHealth=room==0?54+10*(level-1):130+21*(level-1);
            enemyHealth=enemyMaxHealth;
            supportHealth=supportMaxHealth=(room==0?36:48)+7*(level-1);
            say("The Mistbinder heals its ally every other turn. Choose which enemy to attack.");
        }
    }
    /** Host choice at the crossroads: the vault pays more but springs a trap; the shrine heals. */
    public void choosePath(String user,String choice,long now){
        require(state.equals("CHOICE")&&user.equals(leader),"Only the host chooses at the crossroads.");
        require(Set.of("vault","shrine").contains(choice),"Choose the vault or the shrine.");
        for(Member m:members){Player p=m.player();
            if(choice.equals("vault")){int hit=Math.max(1,p.getMaxHealth()*12/100);p.setHealth(Math.max(1,p.getHealth()-hit));}
            else{p.heal(Math.max(1,p.getMaxHealth()*35/100));p.restoreResource(15);}
            m.store(p);}
        if(choice.equals("vault")){vault=true;say("The vault opens: gold and a better reward later, but a trap bites each of you for 12% health.");}
        else say("The shrine restores 35% health and 15 resource to both of you.");
        room=2;prepareRoom(now);
    }
    private void roomCleared(long now){
        if(room==3){state="VICTORY";say("The "+contract().boss()+" falls! Individual rewards are ready.");return;}
        room++;
        if(room==2||room==3){for(Member m:members){Player p=m.player();p.heal(Math.max(1,p.getMaxHealth()*15/100));p.restoreResource(10);m.store(p);}say("The company catches its breath: +15% health and 10 resource.");}
        prepareRoom(now);
    }
    private void stageCleared(long now){
        if(dungeonRun()){roomCleared(now);return;}
        if(storyRoute!=null && objectiveProgress<3){say("The enemy is down. Finish the mission objective to continue.");return;}
        if(storyRoute!=null&&stage<2){stage++;prepareStage();for(Member m:members){Player p=m.player();p.heal(p.getMaxHealth()/5);p.restoreResource(12);m.store(p);}say("The company regroups: +20% health and 12 resource.");deadline=now+60000;}
        else{state="VICTORY";say(storyRoute==null?"The Warden falls! Individual rewards are ready.":StoryConsequences.ending(storyRoute,SubArea.get(storyRoute).ending(),members.get(0).original.claimed()));}
    }
    public void add(String user,GameSave save){if(storyRoute!=null)require(SubArea.get(storyRoute).unlocked(save.claimed(),save.cleared()),"This story route must be unlocked for both characters. Choose the earlier player's route.");require(state.equals("LOBBY")&&members.size()<2,"This party is full or already started.");require(save.mode().equals("TOWN")&&save.player().health()>0,"Return to town and recover before joining.");if(storyRoute==null)require(contract().unlocked(save),"Both players must complete the preceding region before this dungeon.");members.add(new Member(user,save));if(leader==null)leader=user;}
    public void start(String user,long now){require(user.equals(leader),"Only the host can start.");require(state.equals("LOBBY")&&members.size()==2,"Two players are needed.");if("rescue".equals(approach)){require(members.stream().allMatch(m->m.resource>=12),"Both partners need 12 resource for relief duty.");for(Member m:members)m.resource-=12;say("Relief duty: you escort survivors alongside the mission. Completion earns extra coins.");}else if("scout".equals(approach))say("Scouted approach: guard on the first turn of each stage; completion pays 20% fewer coins.");level=members.stream().mapToInt(m->m.original.player().level()).min().orElse(1);int cap=storyRoute==null?contract().maxLevel():SubArea.get(storyRoute).maxLevel();int shared=Math.min(level,cap);for(Member m:members)m.sync(shared);level=Math.min(level,cap);say("Party level sync: "+shared+". Higher-level partners use scaled stats, equipment and the class abilities available at this level.");state="BATTLE";deadline=now+60000;
        if(storyRoute!=null){SubArea route=SubArea.get(storyRoute);level=Math.max(route.minLevel(),Math.min(route.maxLevel(),level));say(route.opening());prepareStage();}
        else{level=Math.max(contract().minLevel(),level);say(contract().description());room=0;prepareRoom(now);}}
    public boolean regionalBoss(){return storyRoute==null?room==3&&!contract().id().equals("ROOTBOUND")&&!bridgewatch():stage==2&&storyRoute%3==2;}
    private Enemy bossEnemy(){Enemy e=new Enemy(enemyName(),level,enemyMaxHealth,16+3*(level-1),5+level,0,0,0,0).asBoss();e.restoreHealth(enemyHealth);return e;}
    public String phase(){return regionalBoss()?bossEnemy().phase():"";}
    public String intent(){String base=intent0();return dungeonRun()||storyRoute!=null?base+" Ledge: dodges single hits (partner must stay on the ground), weaker attacks, cannot disarm.":base;}
    private String intent0(){if(dungeonRun()&&state.equals("HAZARD"))return contract().hazard()+" strikes both of you for "+hazardDamage()+" each turn unless disarmed ("+objectiveProgress+"/3). Defend to halve it.";if(dungeonRun()&&state.equals("CHOICE"))return "Choose the vault or the shrine.";if(regionalBoss()&&enemyHealth>0)return bossEnemy().intent(round)+" · Target: "+members.get(round%2).original.player().name()+". Protect can intercept; both guard against heavy sweeps.";if(enemyHealth==0)return supportHealth>0?"The Mistbinder attacks the party.":"Enemy defeated — complete the objective.";String target=members.size()<2?"your party":members.get(round%2).original.player().name();return round%3==2?"Heavy strike against "+target+" — defend or have your partner protect you.":round%3==1?(bridgewatch()?"Sweeping strike hits both players.":"Root sweep hits both players."):"Strike against "+target+".";}
    /** Early story routes are forgiving so a first co-op session is fun even without perfect play; threat rises to full strength by route 7. */
    public double threat(){return storyRoute==null?1.0:Math.min(1.0,0.5+0.07*storyRoute);}
    public boolean ledge(int i){return members.size()==2&&members.get(i).high&&!members.get(1-i).high;}
    public void choose(String user,int expectedRound,String action,long now,Random random){
        require(fighting()&&round==expectedRound,"The round has changed. Refresh your party.");
        Member member=members.stream().filter(m->m.username.equals(user)).findFirst().orElseThrow();
        require(member.action==null,"Your move is already locked in.");
        boolean high=false,dodge=false,support=false;
        while(action!=null){
            if(action.endsWith("@high")){high=true;action=action.substring(0,action.length()-5);}
            else if(action.endsWith("@dodge")){dodge=true;action=action.substring(0,action.length()-6);}
            else if(action.endsWith("@support")){support=true;action=action.substring(0,action.length()-8);}
            else break;
        }
        validate(member,action);
        if(support)require(state.equals("BATTLE")&&bridgewatch()&&supportHealth>0&&
            (action.equals("ATTACK")||action.startsWith("ability:")),"Choose a living target for your attack.");
        member.action=action;
        member.high=high;
        member.dodge=dodge;
        member.supportTarget=support;
        if(members.stream().allMatch(m->m.action!=null))resolve(now,random);
    }
    public void cover(int expectedRound,long now,Random random){require(fighting()&&round==expectedRound,"The round has changed.");require(now>=deadline,"Give your partner a minute to choose.");require(members.stream().anyMatch(m->m.action!=null),"Choose your own move first.");for(Member m:members)if(m.action==null){m.action="DEFEND";m.high=false;m.dodge=false;m.supportTarget=false;}say("The missing move defaults to defend.");resolve(now,random);}
    private void validate(Member m,String action){require(action!=null,"Choose a move.");Player p=m.player();
        if(state.equals("HAZARD")){require(Set.of("OBJECTIVE","DEFEND","PROTECT","MEND","POTION").contains(action),"Only disarming, guarding, mending or potions work in a trap room.");if(action.equals("MEND"))require(p.getResource()>=12,"Mend needs 12 resource.");if(action.equals("POTION"))require(p.getPotions()>0&&p.getHealth()<p.getMaxHealth(),"No potion needed or available.");return;}if(action.startsWith("ability:")){Ability a=p.getAvailableAbilities().stream().filter(x->x.id().equals(action.substring(8))).findFirst().orElse(null);require(a!=null&&m.cooldowns.getOrDefault(a.id(),0)==0&&p.getResource()>=a.cost(),"Ability unavailable or insufficient resource.");}else{require(Set.of("ATTACK","DEFEND","PROTECT","MEND","POTION","RALLY","OBJECTIVE").contains(action),"Unknown party move.");if(action.equals("OBJECTIVE"))require(dungeonRun()?room==3:(objectiveProgress<3||objective()==MissionObjective.ESCORT),"No objective work is needed.");if(action.equals("RALLY"))require(duoUnlocked&&!duoUsed,"Rally requires bond milestone 3 and can be used once per run.");if(action.equals("MEND"))require(p.getResource()>=12,"Mend needs 12 resource.");if(action.equals("POTION"))require(p.getPotions()>0&&p.getHealth()<p.getMaxHealth(),"No potion needed or available.");}}
    private void shareGuardResource(Player guard,Player partner){
        if(guard.getWeaponAttribute()!=WeaponAttribute.WAYBOND)return;
        int prior=partner.getResource();
        partner.restoreResource(5);
        if(partner.getResource()>prior)
            say("Waybond restores "+(partner.getResource()-prior)+" resource to "+partner.getName()+".");
    }
    private void resolveHazard(long now){
        Player[] players=members.stream().map(Member::player).toArray(Player[]::new);
        int workers=(int)members.stream().filter(m->"OBJECTIVE".equals(m.action)&&!m.high).count();
        for(int i=0;i<2;i++)if("OBJECTIVE".equals(members.get(i).action)&&members.get(i).high)say(players[i].getName()+" cannot reach the "+contract().hazard()+" from the ledge.");
        boolean[] guard=new boolean[2];
        for(int i=0;i<2;i++){String a=members.get(i).action;if(a.equals("DEFEND"))guard[i]=true;if(a.equals("PROTECT")){guard[1-i]=true;guard[i]=true;}}
        for(int i=0;i<2;i++){Member m=members.get(i);Player p=players[i];m.cooldowns.replaceAll((id,n)->Math.max(0,n-1));
            switch(m.action){
                case "OBJECTIVE"->say(p.getName()+" works at disarming the "+contract().hazard()+".");
                case "DEFEND"->say(p.getName()+" braces.");
                case "PROTECT"->{say(p.getName()+" shields their partner.");shareGuardResource(p,players[1-i]);}
                case "MEND"->{p.spendResource(12);Player partner=players[1-i];int hp=partner.getHealth();partner.heal(Math.max(10,partner.getMaxHealth()/5));say(p.getName()+" mends "+partner.getName()+" for "+(partner.getHealth()-hp)+".");}
                case "POTION"->{p.usePotion();say(p.getName()+" drinks a potion.");}
                default->{}
            }}
        objectiveProgress=Math.min(3,objectiveProgress+workers);
        if(objectiveProgress>=3){say("Click! The "+contract().hazard()+" falls silent.");}
        else for(int i=0;i<2;i++){if(ledge(i)&&workers>0){say(players[i].getName()+" stays clear on the ledge.");continue;}int dmg=hazardDamage();if(guard[i])dmg=Math.max(1,dmg/2);say(contract().hazard()+" hits "+players[i].getName()+" for "+players[i].receiveDamage(dmg,DamageType.PHYSICAL)+".");}
        for(int i=0;i<2;i++){players[i].restoreResource(4);players[i].endTurn();members.get(i).store(players[i]);members.get(i).action=null;}
        round++;deadline=now+60000;
        if(Arrays.stream(players).anyMatch(Player::isDead)){
            if(Arrays.stream(players).filter(Player::isDead).count()==1&&rescuesUsed==0){resumeState=state;state="RESCUE";deadline=now+60000;say("A partner is down! The survivor has one minute to rescue them. One rescue per run.");}
            else{state="DEFEAT";say("Your party fell. The wardens return you to town without clear rewards.");}
        }
        else if(objectiveProgress>=3)roomCleared(now);
    }
    private void resolve(long now,Random random){
        int[] hpBefore=members.stream().mapToInt(m->m.health).toArray();
        lastRoundEvents=new ArrayList<>();
        if(state.equals("HAZARD")){resolveHazard(now);return;}
        Player[] players=members.stream().map(Member::player).toArray(Player[]::new);
        int bossAttack=(int)Math.max(1,Math.round((16+3*(level-1))*threat()*(storyRoute==null&&level>=16?2.1:1)));if(regionalBoss()&&objective()==MissionObjective.SEAL&&members.stream().anyMatch(m->"OBJECTIVE".equals(m.action)))bossAttack=(bossAttack+1)/2;
        int taskWorkers=dungeonRun()&&room==3?(int)members.stream().filter(m->"OBJECTIVE".equals(m.action)).count():0;if(taskWorkers>0)bossAttack=Math.max(1,bossAttack*(4-taskWorkers)/4);
        Enemy enemy=new Enemy(enemyName(),level,enemyMaxHealth,bossAttack,5+level,0,0,0,0);enemy.restoreHealth(enemyHealth);enemy.restoreStatuses(enemyStatuses);if(regionalBoss())enemy.asBoss();Enemy.Move planned=enemy.move(round);
        Enemy support=null;
        if(supportHealth>0){
            support=new Enemy(supportName(),level,supportMaxHealth,7+level,2+level,0,0,0,0);
            support.restoreHealth(supportHealth);
            support.restoreStatuses(supportStatuses);
        }
        int workers=(int)members.stream().filter(m->"OBJECTIVE".equals(m.action)).count();
        boolean[] guard=new boolean[2];if("scout".equals(approach)&&round==stageStartRound)Arrays.fill(guard,true);int[] protector={-1,-1};
        // Both players commit before resolution; defensive support is applied before attacks.
        for(int i=0;i<2;i++){String action=members.get(i).action;if(action.equals("DEFEND"))guard[i]=true;if(action.equals("PROTECT")){guard[i]=true;protector[1-i]=i;}}
        boolean damagingAbility=false;
        Enemy comboTarget=null;
        for(int i=0;i<2;i++){Member m=members.get(i);Player p=players[i];String action=m.action;
            if(action.equals("WAIT")){p.endTurn();continue;} // real-time: this player's moves already landed between strikes
            boolean aimAtSupport=support!=null&&!support.isDead()&&(m.supportTarget||enemy.isDead());
            Enemy target=aimAtSupport?support:enemy;
            int before=target.getHealth();m.cooldowns.replaceAll((id,n)->Math.max(0,n-1));List<String> effects=new ArrayList<>();CombatAction kind=CombatAction.ATTACK;
            switch(action){
                case "OBJECTIVE" -> {kind=CombatAction.ABILITY;objectiveProgress=Math.min(3,objectiveProgress+1);if(dungeonRun())say(p.getName()+": "+contract().task()+" ("+objectiveProgress+"/3).");else{if(objective()==MissionObjective.ESCORT)integrity=Math.min(100,integrity+15);say(p.getName()+": "+objective().action+" ("+objectiveProgress+"/3).");}}
                case "ATTACK" -> {if(!target.isDead()){int raw=(int)Math.round(p.rollDamage(random,-2,2)*Families.pairScale(members.get(i).original.claimed(),p.getPlayerClass(),target.getName()));if(ledge(i))raw=Math.max(1,raw*7/10);say(p.getName()+(supportMaxHealth>0?" strikes "+target.getName()+" for ":" strikes for ")+target.receiveDamage(raw,DamageType.PHYSICAL)+"."+(ledge(i)?" (from the ledge)":""));}}
                case "DEFEND","PROTECT" -> {
                    kind=CombatAction.DEFEND;
                    say(p.getName()+(action.equals("PROTECT")?" protects their partner.":" defends."));
                    if(action.equals("PROTECT"))shareGuardResource(p,players[1-i]);
                }
                case "MEND" -> {kind=CombatAction.ABILITY;p.spendResource(12);Player partner=players[1-i];int hp=partner.getHealth();partner.heal(Math.max(10,partner.getMaxHealth()/5));say(p.getName()+" mends "+partner.getName()+" for "+(partner.getHealth()-hp)+" health.");}
                case "RALLY" -> {kind=CombatAction.DEFEND;if(!duoUsed){duoUsed=true;for(Player partner:players){partner.heal(Math.max(1,partner.getMaxHealth()/10));partner.restoreResource(6);}say("Together: Rally restores 10% health and 6 resource to both partners.");}else say(p.getName()+" supports the rally.");}
                case "POTION" -> {kind=CombatAction.POTION;p.usePotion();say(p.getName()+" drinks a potion.");}
                default -> {kind=CombatAction.ABILITY;Ability a=p.getAvailableAbilities().stream().filter(x->x.id().equals(action.substring(8))).findFirst().orElseThrow();p.spendResource(a.cost());if(!target.isDead())a.effect().apply(p,target,random,effects);m.cooldowns.put(a.id(),a.cooldown());}
            }
            if(target==enemy&&action.startsWith("ability:")&&before>target.getHealth())damagingAbility=true;
            p.getWeaponAttribute().apply(kind,before-target.getHealth(),p,target,effects);
            if(before>target.getHealth() && (comboTarget==null||comboTarget.isDead()))comboTarget=target;
            if(target==support&&before>0&&support.isDead())say(supportName()+" falls. No more healing.");
            for(String line:effects)say(p.getName()+": "+line);p.endTurn();
        }
        if(dungeonRun() && room==3 && "ROOTBOUND".equals(contractId) &&
                !enemy.isDead() && objectiveProgress<3){
            for(int i=0;i<2;i++){
                Member cutter=members.get(i);
                if("OBJECTIVE".equals(cutter.action) && protector[i]>=0){
                    objectiveProgress++;
                    say("Covered cut: "+players[protector[i]].getName()+" shields "+
                            players[i].getName()+" long enough to sever a second root.");
                }
            }
        }
        if(dungeonRun()&&room==3&&objectiveProgress>=3&&!enemy.isDead()){taskCycles++;objectiveProgress=0;int blow=Math.max(1,enemyMaxHealth/5);say("The task is complete: "+contract().boss()+" reels and takes "+enemy.receiveDamage(blow,DamageType.TRUE)+" damage and is stunned!");enemy.applyStatus(new StatusEffect("task-stun",StatusEffect.Kind.STUN,0,1));}
        if(round>=comboReadyRound&&(comboTarget!=null||enemy.getHealth()<enemyHealth||liveBeat&&beatDamage>0)&&DuoCombos.eligible(players,comboMove(0),comboMove(1))){
            for(String line:DuoCombos.apply(players,comboTarget==null?enemy:comboTarget))say(line);comboReadyRound=round+3;
        }
        for(int i=0;i<2;i++)if(guard[i])players[i].applyStatus(new StatusEffect("party-guard",StatusEffect.Kind.GUARD,0,1));
        if(!enemy.isDead()){
            List<String> counters=new ArrayList<>();boolean interrupted=BossCounters.interrupt(enemy,planned,damagingAbility||liveBeat&&beatAbilityHit,enemyHealth-enemy.getHealth()+(liveBeat?beatDamage:0),counters);for(String line:counters)say(line);
            if(interrupted)cutShort=true;
            else if(enemy.hasStatus(StatusEffect.Kind.STUN))say(enemyName()+" is stunned; its attack is interrupted.");
            else if(regionalBoss()){
                int target=round%2,recipient=protector[target]>=0?protector[target]:target;
                List<String> events=new ArrayList<>();
                boolean wave=planned==Enemy.Move.HEAVY;
                if(wave&&members.get(recipient).dodge)events.add(jumps(recipient,players[recipient].getName()," jumps the shockwave!"));
                else if(!wave&&(ledge(recipient)||liveBeat&&members.get(recipient).dodge)&&planned!=Enemy.Move.GUARD&&planned!=Enemy.Move.RECOVER)events.add(jumps(recipient,players[recipient].getName()," leaps clear from the ledge."));else enemy.performPlannedTurn(planned,players[recipient],random,events);
                if(wave){int other=1-recipient;if(members.get(other).dodge)events.add(jumps(other,players[other].getName()," jumps the shockwave!"));else{int splash=players[other].receiveDamage(Math.max(1,bossAttack/2),DamageType.PHYSICAL);events.add("The shockwave hits "+players[other].getName()+" for "+splash+".");}}
                for(String line:events)say(line);
            }
            else {int[] targets=round%3==1?new int[]{0,1}:new int[]{round%2};for(int target:targets){int raw=bossAttack;if(round%3==2)raw*=2;if(round%3==1)raw=(int)Math.round(raw*.75);if(taskWorkers>0)raw=Math.max(1,raw*(4-taskWorkers)/4);if(storyRoute!=null&&objective()==MissionObjective.SEAL&&workers>0)raw=(raw+1)/2;
                if(storyRoute!=null&&objective()==MissionObjective.INVESTIGATE&&"OBJECTIVE".equals(members.get(target).action))raw=(int)Math.round(raw*1.25);int recipient=protector[target]>=0?protector[target]:target;if((round%3!=0||liveBeat)&&members.get(recipient).dodge){say(jumps(recipient,players[recipient].getName()," jumps the "+(round%3==1?"sweep":"heavy blow")+"!"));continue;}if(round%3==0&&ledge(recipient)){say(players[recipient].getName()+" leaps clear from the ledge.");continue;}int damage=players[recipient].receiveDamage(raw,DamageType.PHYSICAL);say(enemyName()+" hits "+players[recipient].getName()+" for "+damage+".");}}
            enemy.endTurn();
        }
        if(support!=null&&!support.isDead()){
            if(support.hasStatus(StatusEffect.Kind.STUN)){
                say(supportName()+" is stunned.");
            }else if(!enemy.isDead()&&round%2==0){
                int before=enemy.getHealth();
                enemy.heal(Math.max(1,enemyMaxHealth/11));
                say(supportName()+" restores "+(enemy.getHealth()-before)+" health to "+enemyName()+".");
            }else{
                int target=1-round%2,recipient=protector[target]>=0?protector[target]:target;
                int damage=players[recipient].receiveDamage(5+level,DamageType.ARCANE);
                say(supportName()+" strikes "+players[recipient].getName()+" for "+damage+".");
            }
            support.endTurn();
        }
        supportHealth=support==null?0:support.getHealth();
        supportStatuses=support==null?new ArrayList<>():support.snapshotStatuses();
        for(Player p:players)p.removeStatus("party-guard");
        for(int i=0;i<2;i++){int barbs=WildArts.thorns(members.get(i).original.claimed(),players[i],players[i].getHealth()<hpBefore[i]);
            if(barbs>0&&!enemy.isDead())say(players[i].getName()+"'s thorns bite back for "+enemy.receiveDamage(barbs,DamageType.TRUE)+".");}
        enemyStatuses=enemy.snapshotStatuses();enemyHealth=enemy.getHealth();for(int i=0;i<2;i++){players[i].restoreResource(4);members.get(i).store(players[i]);members.get(i).action=null;}
        for(int i=0;i<2;i++){Member m=members.get(i);Set<String> art=artFlags(m);CinderArts.foeBlow(art,players[i],m.health<hpBefore[i]);keepArt(m,art);}
        round++;deadline=now+60000;
        if(storyRoute!=null&&objective()==MissionObjective.ESCORT&&workers==0){integrity=Math.max(0,integrity-10);say("Unescorted supplies: integrity "+integrity+"/100.");}
        if(storyRoute!=null&&integrity==0){state="DEFEAT";say("The supply line is lost. Withdraw and try again; no story clear was awarded.");}
        else if(Arrays.stream(players).anyMatch(Player::isDead)){
            if(Arrays.stream(players).filter(Player::isDead).count()==1&&rescuesUsed==0){state="RESCUE";deadline=now+60000;say("A partner is down! The survivor has one minute to rescue them. One rescue per run.");}
            else{state="DEFEAT";say("Your party fell. The wardens return you to town without clear rewards.");}
        }
        else if(enemy.isDead()&&supportHealth==0)stageCleared(now);
    }
    // ---------- Real-time fights ----------
    // The enemy strikes on a clock. Each strike runs one round of resolve(): stances (Defend, Protect, the task) count
    // there, as do dodges made just before it. Swings, techniques, potions, Mend and Rally land the moment they are used.
    public static final long BEAT=2000,FIRST=2600,GRACE=250,WINDOW=450,SWING=500,LOCK=1000,POTION_LOCK=1500,MIN_COOLDOWN=1500,DODGE_COOLDOWN=650,STALE=12000;
    public static final double SWING_SCALE=.25;
    public long strikeAt;
    public int beatDamage;
    public boolean beatAbilityHit;
    private boolean liveBeat,cutShort;
    // ---------- The shared break bar (BreakSystem, for two) ----------
    /** How full the foe's bar is, and until when it lies open; who has already used their finisher on it. */
    public int brk;
    public long downUntil;
    public List<String> finished=new ArrayList<>();
    static final long PAIR_DOWN=2600;static final double TOGETHER=1.5;static final int PAIR_DODGE=12;
    private boolean bossFight(){return regionalBoss()||dungeonRun()&&room==3;}
    int brkMax(){return bossFight()?220:110;}
    boolean isDown(long now){return downUntil>now&&enemyHealth>0;}
    private static boolean reads(Member m){return BreakSystem.on(m.original.claimed());}
    /** Fill the bar; a full one drops the foe, and its next blow waits until it is back up. */
    private void breaks(int amount,long now){
        if(amount<=0||enemyHealth<=0||isDown(now)||!state.equals("BATTLE"))return;
        brk=Math.min(brkMax(),brk+amount);if(brk<brkMax())return;
        brk=0;downUntil=now+PAIR_DOWN;finished.clear();strikeAt=Math.max(strikeAt,now)+PAIR_DOWN;say("Broken! "+enemyName()+" drops. Finish it together!");
    }
    /** Whether this swing is a finisher: each partner has one while the foe is down, and the second lands harder. 0 when not. */
    private double finisher(Member m,long now){
        if(!isDown(now)||!reads(m)||finished.contains(m.username))return 0;
        finished.add(m.username);if(finished.size()<2)return BreakSystem.FINISHER;
        downUntil=0;strikeAt=Math.min(strikeAt,now+FIRST);return BreakSystem.FINISHER*TOGETHER;
    }
    /** Who the next blow is aimed at. */
    List<Integer> targets(){
        if(state.equals("HAZARD")||enemyHealth>0&&(regionalBoss()?foe(1).move(round)==Enemy.Move.HEAVY:round%3==1))return List.of(0,1);
        return enemyHealth==0?List.of():List.of((int)(round%2));
    }
    /** A blow a rested, well-timed strike can turn aside: one aimed at a single partner, and not a heavy one. */
    private boolean quickBlow(){
        if(!state.equals("BATTLE")||enemyHealth==0||foe(1).hasStatus(StatusEffect.Kind.STUN))return false;
        return regionalBoss()?BreakSystem.quick(foe(1).move(round)):round%3==0;
    }
    private boolean parried(Member m){long at=timer(m,"parry");return at>0&&at>=strikeAt-BreakSystem.PARRY&&at<=strikeAt+GRACE;}
    private String comboMove(int i){Member m=members.get(i);return liveBeat&&m.hit!=null?m.hit:m.action;}
    private static int flow(Member m){return (int)timer(m,"flow");}
    private static void addFlow(Member m,int d){m.timers.put("flow",(long)Math.max(0,Math.min(RealTime.FLOW_MAX,flow(m)+d)));}
    private static long timer(Member m,String key){return m.timers.getOrDefault(key,0L);}
    private Member member(String user){return members.stream().filter(m->m.username.equals(user)).findFirst().orElseThrow(()->new IllegalArgumentException("Not a party member."));}
    private Enemy foe(int attack){Enemy e=new Enemy(enemyName(),level,enemyMaxHealth,attack,5+level,0,0,0,0);e.restoreHealth(enemyHealth);e.restoreStatuses(enemyStatuses);if(regionalBoss())e.asBoss();return e;}
    /** The member's own flags plus this fight's memory, the shape CinderArts reads. */
    private static Set<String> artFlags(Member m){Set<String> f=new HashSet<>(m.original.claimed());f.removeIf(x->x.startsWith("rt:art")||x.startsWith("rt:cin")||x.startsWith("rt:wild")||x.startsWith("beastdo:"));f.addAll(m.art);return f;} // a companion simply attacks in a party
    private static void keepArt(Member m,Set<String> f){m.art=new HashSet<>();for(String x:f)if(x.startsWith("rt:art")||x.startsWith("rt:cin")||x.startsWith("rt:wild"))m.art.add(x);}
    /** A Wilds hero's companion or class mechanic joining in. */
    private void wild(Player p,Enemy target,WildArts.Burst b){if(target!=null&&!target.isDead())say(p.getName()+": "+b.line()+target.receiveDamage(b.damage(),DamageType.TRUE)+".");}
    /** A Nine Peaks class art at the tier this hero brought in (mastery is only earned solo): its follow-up hits, then the
     *  helpers it leaves behind. Any other technique is repeated by an Assassin's double. */
    private void artHits(Set<String> f,Player p,Enemy target,String id,int dealt,boolean main){
        if(!RealTime.peaks(f))return;PlayerClass c=p.getPlayerClass();int tier=ArtTiers.tier(f,c);
        shadow(f,p,target,true,dealt);
        if(!ArtTiers.isArt(f,c,id))return;
        for(ArtTiers.Hit hit:ArtTiers.followUps(c,tier,dealt)){
            if(target.isDead())break;say(p.getName()+": "+hit.line()+target.receiveDamage(hit.damage(),hit.type())+".");}
        ArtTiers.arm(f,c,tier,dealt,clock);
        if(ArtTiers.smoke(c,tier))p.applyStatus(new StatusEffect("art_smoke",StatusEffect.Kind.GUARD,0,2));
        if(main&&!isDown(clock))strikeAt+=ArtTiers.delay(c,tier);
    }
    private void shadow(Set<String> f,Player p,Enemy target,boolean technique,int dealt){
        if(p.getPlayerClass()!=PlayerClass.ROGUE||!RealTime.peaks(f)||target.isDead())return;
        int e=ArtTiers.echo(f,ArtTiers.tier(f,PlayerClass.ROGUE),technique,dealt);
        if(e>0)say(p.getName()+"'s shadow repeats it for "+target.receiveDamage(e,DamageType.TRUE)+".");
    }
    /** As the foe strikes: a floating sword or array hits it, and a blade or bell takes the blow for whoever it would land on. */
    private void helpers(){
        int back=0;
        for(Member m:members){Set<String> f=artFlags(m);if(m.health<=0||!RealTime.peaks(f))continue;
            int hit=ArtTiers.swordStrike(f);if(hit>0){back+=hit;say(m.original.player().name()+(m.original.player().type()==PlayerClass.MAGE?"'s array flashes for ":"'s floating sword strikes for ")+hit+".");}
            keepArt(m,f);}
        for(int t:targets()){int r="PROTECT".equals(members.get(1-t).stance)?1-t:t;Member m=members.get(r);Set<String> f=artFlags(m);
            if(m.health<=0||m.dodge||!RealTime.peaks(f))continue;int blade=ArtTiers.block(f);if(blade<0)continue;
            m.dodge=true;covered.add(r);keepArt(m,f);back+=blade;
            say(m.original.player().type()==PlayerClass.CLERIC?"The Golden Bell takes the blow.":m.original.player().type()==PlayerClass.MAGE?"The Spirit Ward takes the blow.":"A blade of the Sword Ring takes the blow.");}
        if(back>0){Enemy e=foe(1);e.receiveDamage(back,DamageType.TRUE);enemyHealth=e.getHealth();enemyStatuses=e.snapshotStatuses();}
    }
    /** Whose blow a helper took this time, so it is not also called a jump; and the time of the move being made. */
    private final Set<Integer> covered=new HashSet<>();
    private long clock;
    private String jumps(int i,String name,String how){return covered.contains(i)?name+" is untouched.":name+how;}
    /** What this member's class mechanic has built up, in words for the party view; empty for most classes. */
    public String artCount(Member m){
        Set<String> f=artFlags(m);if(WildArts.on(f))return "with a "+WildArts.beast(f);
        if(RealTime.peaks(f)){int sw=ArtTiers.swordStrikes(f),bl=ArtTiers.blades(f);boolean mage=m.original.player().type()==PlayerClass.MAGE;
            return String.join(", ",java.util.stream.Stream.of(sw>0?(mage?"array ":"sword ")+sw:"",bl>0?(m.original.player().type()==PlayerClass.CLERIC?"bell ":"blades ")+bl:"").filter(x->!x.isEmpty()).toList());}
        if(!CinderArts.on(f))return "";
        return switch(m.original.player().type()){
            case MAGE->CinderArts.count(f,"Embers")>0?"embers "+CinderArts.count(f,"Embers")+"/"+CinderArts.EMBERS_MAX:"";
            case CLERIC->CinderArts.count(f,"Light")>0?"light "+CinderArts.count(f,"Light")+"/"+CinderArts.LIGHT_MAX:"";
            case ROGUE->CinderArts.count(f,"Marks")>0?"marks "+CinderArts.count(f,"Marks")+"/"+CinderArts.MARKS_MAX:"";
            default->"";
        };
    }
    /** A technique or mend setting off a class mechanic against this foe. */
    private void burst(Set<String> f,Player p,Enemy target,Moves.Info move,int dealt){
        CinderArts.technique(f,p.getPlayerClass(),move,dealt).ifPresent(b->{if(target!=null&&!target.isDead())say(p.getName()+": "+b.line()+target.receiveDamage(b.damage(),DamageType.TRUE)+".");});
    }
    private void resetClock(){
        for(Member m:members){ // a Knight who kept the oath through the last fight is steadied by it (Faith is only earned solo)
            if(!m.art.isEmpty()&&CinderArts.on(artFlags(m))&&m.health>0&&m.original.player().type()==PlayerClass.WARRIOR&&CinderArts.kept(artFlags(m))){
                Player p=m.player();p.heal(Math.max(1,p.getMaxHealth()*CinderArts.OATH_HEAL_PERCENT/100));m.store(p);say(p.getName()+" kept their oath.");}
            m.art=new HashSet<>();}
        strikeAt=0;brk=0;downUntil=0;finished.clear();beatDamage=0;beatAbilityHit=false;for(Member m:members){m.timers.remove("parry");m.timers.remove("act");m.stance=null;m.hit=null;m.dodgeAt=0;m.timers.remove("flow");}}
    public void act(String user,String value,long now,Random random){
        require(fighting(),"There is no fight right now.");
        Member m=member(user);int i=members.indexOf(m);value=value==null?"":value;
        if(strikeAt==0||strikeAt<now-STALE)strikeAt=now+FIRST;
        if(value.equals("dodge")){require(m.health>0,"You are down.");require(now>=m.dodgeAt+DODGE_COOLDOWN,"Still recovering from the last dodge.");m.dodgeAt=now;}
        if(beats(now,random)||value.equals("tick")||value.equals("dodge"))return;
        if(value.startsWith("high:")){m.high=value.equals("high:1");return;}
        require(m.health>0,"You are down.");
        boolean atSupport=value.endsWith("@support");if(atSupport)value=value.substring(0,value.length()-8);
        String action=value.equals("swing")?"ATTACK":value.startsWith("ability:")?value:value.toUpperCase(Locale.ROOT);
        validate(m,action);
        require(!m.player().hasStatus(StatusEffect.Kind.STUN),"You are stunned.");
        require(now>=timer(m,"swing"),"Too fast.");
        if(Set.of("DEFEND","PROTECT","OBJECTIVE").contains(action)){
            require(m.stance==null,"You already have a move ready for the next strike.");
            m.stance=action;m.timers.put("swing",now+LOCK);return;
        }
        if(atSupport)require(state.equals("BATTLE")&&bridgewatch()&&supportHealth>0,"Choose a living target for your attack.");
        if(action.equals("ATTACK")||action.startsWith("ability:"))require(state.equals("BATTLE")&&(enemyHealth>0||supportHealth>0),"Nothing left to strike. Finish the task.");
        Ability ability=null;
        if(action.startsWith("ability:")){String id=action.substring(8);ability=m.player().getAvailableAbilities().stream().filter(a->a.id().equals(id)).findFirst().orElseThrow();require(now>=timer(m,"cd:"+id),ability.name()+" is not ready.");require(flow(m)>=Moves.flowCost(ability,m.player().getBuildFlags()),"Build Flow with strikes first ("+Moves.flowCost(ability,m.player().getBuildFlags())+" needed).");}
        if(action.equals("POTION"))require(now>=timer(m,"potion"),"Still drinking.");
        boolean wasUp=enemyHealth>0||supportHealth>0;
        boolean swing=action.equals("ATTACK");
        if(swing&&(timer(m,"act")==0||now-timer(m,"act")>=BreakSystem.PARRY_REST))m.timers.put("parry",now);
        if(swing||ability!=null)m.timers.put("act",now);
        finish=swing&&!atSupport?finisher(m,now):0;boolean whole=finish==0;
        clock=now;applyNow(i,action,atSupport,random);finish=0;

        if(whole&&reads(m)&&!atSupport&&ability!=null&&Moves.flowCost(ability,m.player().getBuildFlags())>0)breaks(BreakSystem.TECHNIQUE/2,now); // plain strikes do not fill it: two pairs of hands would mash it open
        m.timers.put("swing",now+(action.equals("ATTACK")?SWING:LOCK));
        if(action.equals("ATTACK"))addFlow(m,1);else if(ability!=null)addFlow(m,-Moves.flowCost(ability,m.player().getBuildFlags()));
        if(action.equals("POTION"))m.timers.put("potion",now+POTION_LOCK);
        if(ability!=null)m.timers.put("cd:"+ability.id(),now+Math.max(MIN_COOLDOWN,ability.cooldown()*BEAT));
        if(state.equals("BATTLE")&&enemyHealth==0&&supportHealth==0&&wasUp){String st=state;int rm=room,sg=stage;stageCleared(now);if(!state.equals(st)||room!=rm||stage!=sg)resetClock();}
    }
    private double finish;
    /** One player's instant move: the same effects as in resolve(), applied now. */
    private void applyNow(int i,String action,boolean atSupport,Random random){
        Player[] players=members.stream().map(Member::player).toArray(Player[]::new);Member m=members.get(i);Player p=players[i];
        Enemy enemy=state.equals("BATTLE")?foe(1):null,support=null;
        if(enemy!=null&&supportHealth>0){support=new Enemy(supportName(),level,supportMaxHealth,7+level,2+level,0,0,0,0);support.restoreHealth(supportHealth);support.restoreStatuses(supportStatuses);}
        Enemy target=enemy==null?null:support!=null&&!support.isDead()&&(atSupport||enemy.isDead())?support:enemy;
        int before=target==null?0:target.getHealth();List<String> effects=new ArrayList<>();CombatAction kind;Set<String> art=artFlags(m);
        switch(action){
            case "ATTACK" -> {kind=CombatAction.ATTACK;if(target!=null&&!target.isDead()){int raw=Math.max(1,(int)Math.round(p.rollDamage(random,-2,2)*(finish>0?finish:SWING_SCALE)*CinderArts.strikeScale(art,p.getPlayerClass())*Families.pairScale(m.original.claimed(),p.getPlayerClass(),target.getName())));if(ledge(i))raw=Math.max(1,raw*7/10);int had=target.getHealth();target.receiveDamage(raw,DamageType.PHYSICAL);if(finish>0)say((finish>BreakSystem.FINISHER?"Together! ":"Finisher! ")+p.getName()+" lands "+(had-target.getHealth())+".");
                if(target.getHealth()<had){CinderArts.struck(art);CinderArts.mark(art,p.getPlayerClass());shadow(art,p,target,false,had-target.getHealth());for(WildArts.Burst b:WildArts.struck(art,p)){wild(p,target,b);if(WildArts.beast(art).equals("hawk"))addFlow(m,1);}}}}
            case "MEND" -> {kind=CombatAction.ABILITY;p.spendResource(12);Player partner=players[1-i];int hp=partner.getHealth();partner.heal(Math.max(10,partner.getMaxHealth()/5));say(p.getName()+" mends "+partner.getName()+" for "+(partner.getHealth()-hp)+" health.");CinderArts.light(art,p.getPlayerClass());}
            case "RALLY" -> {kind=CombatAction.DEFEND;duoUsed=true;for(Player partner:players){partner.heal(Math.max(1,partner.getMaxHealth()/10));partner.restoreResource(6);}say("Together: Rally restores 10% health and 6 resource to both partners.");}
            case "POTION" -> {kind=CombatAction.POTION;p.usePotion();say(p.getName()+" drinks a potion.");CinderArts.drank(art);}
            default -> {kind=CombatAction.ABILITY;Ability a=p.getAvailableAbilities().stream().filter(x->x.id().equals(action.substring(8))).findFirst().orElseThrow();p.spendResource(a.cost());if(target!=null&&!target.isDead()){int had=target.getHealth();a.effect().apply(p,target,random,effects);int did=had-target.getHealth();if(did>0)CinderArts.struck(art);burst(art,p,target,Moves.of(a.id()),did);{Enemy at=target;WildArts.technique(art,p,did).ifPresent(b->wild(p,at,b));}artHits(art,p,target,a.id(),did,target==enemy);}else effects.add(a.name()+" finds no target.");}
        }
        keepArt(m,art);
        int dealt=target==null?0:before-target.getHealth();
        if(target!=null&&target==enemy){beatDamage+=dealt;if(action.startsWith("ability:")&&dealt>0)beatAbilityHit=true;}
        if(dealt>0)m.hit=action.equals("ATTACK")?"ATTACK":action;
        p.getWeaponAttribute().apply(kind,dealt,p,target==null?foe(1):target,effects);
        if(target!=null&&target==support&&before>0&&support.isDead())say(supportName()+" falls. No more healing.");
        for(String line:effects)say(p.getName()+": "+line);
        if(enemy!=null){enemyHealth=enemy.getHealth();enemyStatuses=enemy.snapshotStatuses();}
        if(support!=null){supportHealth=support.getHealth();supportStatuses=support.snapshotStatuses();}
        for(int k=0;k<2;k++)members.get(k).store(players[k]);
    }
    /** Resolve every strike that has landed. True when the fight moved on (new room, stage, rescue or an ending). */
    private boolean beats(long now,Random random){
        String st=state;int rm=room,sg=stage;
        for(int k=0;k<6&&fighting()&&strikeAt+GRACE<=now;k++){
            for(Member m:members){m.action=m.health>0&&m.stance!=null?m.stance:"WAIT";m.dodge=m.health>0&&m.dodgeAt>0&&m.dodgeAt>=strikeAt-WINDOW&&m.dodgeAt<=strikeAt+GRACE;}
            int fill=0;boolean quick=quickBlow(),real=state.equals("BATTLE")&&enemyHealth>0&&!foe(1).hasStatus(StatusEffect.Kind.STUN)&&(!regionalBoss()||CombatEngine.damaging(foe(1).move(round)));
            if(real)for(int t:targets()){Member m=members.get(t);if(m.health<=0||!reads(m))continue;
                if(m.dodge)fill+=PAIR_DODGE;else if(quick&&parried(m)&&!"PROTECT".equals(members.get(1-t).stance)){m.dodge=true;fill+=BreakSystem.PARRIED;say("Parry! "+m.original.player().name()+" turns the blow aside.");}}
            covered.clear();if(real)helpers();
            liveBeat=true;try{resolve(now,random);}finally{liveBeat=false;}
            for(Member m:members){m.stance=null;m.hit=null;m.action=null;m.dodge=false;}
            beatDamage=0;beatAbilityHit=false;strikeAt+=BEAT;long landed=strikeAt-BEAT;if(cutShort){cutShort=false;fill+=BreakSystem.INTERRUPT;}
            if(!state.equals(st)||room!=rm||stage!=sg){resetClock();return true;}
            breaks(fill,Math.max(landed,now-GRACE));
        }
        if(strikeAt+GRACE<=now)strikeAt=now+BEAT;
        return false;
    }
    /** What a client needs to draw the live fight. */
    public Map<String,Object> liveView(String user,long now){
        Map<String,Object> v=new LinkedHashMap<>();if(!fighting())return v;
        v.put("strikeIn",strikeAt==0?FIRST:Math.max(0,strikeAt-now));v.put("beat",BEAT);v.put("window",WINDOW);
        List<Integer> targets=new ArrayList<>();boolean heavy=false,danger=true;String next="ATTACK";
        if(state.equals("HAZARD")){targets.add(0);targets.add(1);next="HAZARD";}
        else if(enemyHealth==0){danger=false;next="DOWN";}
        else{Enemy e=foe(1);
            if(e.hasStatus(StatusEffect.Kind.STUN)){danger=false;next="STUNNED";}
            else if(regionalBoss()){Enemy.Move mv=e.move(round);next=mv.name();heavy=mv==Enemy.Move.HEAVY;danger=CombatEngine.damaging(mv);if(heavy){targets.add(0);targets.add(1);}else targets.add(round%2);}
            else if(round%3==1){targets.add(0);targets.add(1);next="SWEEP";}
            else{targets.add(round%2);heavy=round%3==2;next=heavy?"HEAVY":"ATTACK";}}
        v.put("targets",targets);v.put("heavy",heavy);v.put("tell",heavy?900:650);v.put("dangerous",danger);v.put("next",next);v.put("quick",quickBlow());v.put("brk",brk);v.put("brkMax",brkMax());v.put("down",isDown(now));v.put("downIn",Math.max(0,downUntil-now));v.put("finished",finished.contains(user)); // co-op keeps a steady beat (two players share it); solo fights have the varied rhythm
        Member me=members.stream().filter(m->m.username.equals(user)).findFirst().orElse(null);
        if(me!=null){v.put("you",members.indexOf(me));v.put("swingIn",Math.max(0,timer(me,"swing")-now));v.put("dodgeIn",Math.max(0,me.dodgeAt+DODGE_COOLDOWN-now));v.put("potionIn",Math.max(0,timer(me,"potion")-now));
            Map<String,Long> cd=new LinkedHashMap<>();for(Ability a:me.player().getAvailableAbilities())cd.put(a.id(),Math.max(0,timer(me,"cd:"+a.id())-now));v.put("cooldowns",cd);v.put("flow",flow(me));v.put("flowMax",RealTime.FLOW_MAX);}
        v.put("stances",members.stream().map(m->m.stance==null?"":m.stance).toList());
        v.put("high",members.stream().map(m->m.high).toList());
        return v;
    }
    public void rescue(String user,long now){
        require(state.equals("RESCUE"),"No rescue is pending.");
        Member survivor=members.stream().filter(m->m.username.equals(user)).findFirst().orElseThrow();
        require(survivor.health>0,"Your partner must rescue you.");
        if(now>deadline){state="DEFEAT";say("The rescue window closed. The wardens return you both to town.");return;}
        Member fallen=members.stream().filter(m->m.health==0).findFirst().orElseThrow();
        Player p=fallen.player();p.setHealth(Math.max(1,p.getMaxHealth()*35/100));p.clearStatuses();fallen.store(p);rescuesUsed++;
        state=resumeState==null?"BATTLE":resumeState;resumeState=null;if(state.equals("BATTLE")&&enemyHealth==0&&supportHealth==0)stageCleared(now);deadline=now+60000;say(survivor.original.player().name()+" rescued "+p.getName()+" at 35% health. The rescue is spent for this run.");
    }
    public void endRescue(long now){require(state.equals("RESCUE"),"No rescue is pending.");require(now>deadline,"Your partner still has time to rescue you.");state="DEFEAT";say("The rescue window closed. Returned to town.");}
    public int xpReward(){int xp=40+12*(level-1);return vault?xp*125/100:xp;}public int coinReward(){int base=40+8*(level-1);if(vault)base=base*3/2;return "rescue".equals(approach)?base+20+level*2:"scout".equals(approach)?base*80/100:base;}
    public void say(String line){lastRoundEvents.add(line);while(lastRoundEvents.size()>30)lastRoundEvents.remove(0);log.add(line);while(log.size()>25)log.remove(0);}
    public static void require(boolean condition,String message){if(!condition)throw new IllegalArgumentException(message);}
}
