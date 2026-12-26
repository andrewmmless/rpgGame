import org.springframework.web.bind.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.json.JsonMapper;
import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/coop")
@org.springframework.boot.sql.init.dependency.DependsOnDatabaseInitialization
public class CoopController {
    private final JdbcTemplate jdbc;private final TransactionTemplate tx;private final GameRepository games;private final SocialStore social;
    private final JsonMapper json=JsonMapper.builder().build();
    public CoopController(JdbcTemplate jdbc,PlatformTransactionManager manager,GameRepository games,SocialStore social){this.social=social;this.jdbc=jdbc;this.tx=new TransactionTemplate(manager);this.games=games;}
    private static final java.security.SecureRandom CODES=new java.security.SecureRandom();
    private static final String ALPHABET="abcdefghjkmnpqrstuvwxyz23456789";
    private final Map<String,long[]> joinAttempts=new HashMap<>();
    private String inviteCode(){StringBuilder code=new StringBuilder();for(int i=0;i<6;i++)code.append(ALPHABET.charAt(CODES.nextInt(ALPHABET.length())));return code.toString();}
    private synchronized void joinLimit(String user){long now=System.currentTimeMillis();joinAttempts.entrySet().removeIf(e->now-e.getValue()[0]>=60000);long[] window=joinAttempts.get(user);if(window==null){if(joinAttempts.size()>=10000)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.TOO_MANY_REQUESTS,"Try again in a minute.");window=new long[]{now,0};joinAttempts.put(user,window);}if(++window[1]>10)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.TOO_MANY_REQUESTS,"Too many party-code attempts. Try again in a minute.");}
    public record Create(Integer route,Long generation,String dungeon) {}
    public record Join(String code,Long generation) {} public record Move(String id,int round,String action,String value) {}
    private String membership(String user){return jdbc.query("SELECT party_id FROM hearthglen.rpg_coop_members WHERE username=?",(rs,n)->rs.getString(1),user).stream().findFirst().orElse(null);}
    private CoopDungeon party(String id,boolean lock){return jdbc.query("SELECT payload FROM hearthglen.rpg_coop WHERE id=?"+(lock?" FOR UPDATE":""),(rs,n)->json.readValue(rs.getString(1),CoopDungeon.class),id).stream().findFirst().orElseThrow(()->new IllegalArgumentException("Party not found."));}
    private void save(String id,CoopDungeon party){jdbc.update("UPDATE hearthglen.rpg_coop SET payload=?,active=? WHERE id=?",json.writeValueAsString(party),CoopDungeon.LIVE.contains(party.state),id);}
    private GameSave character(String user){String text=jdbc.query("SELECT payload FROM hearthglen.rpg_saves WHERE username=? FOR UPDATE",(rs,n)->rs.getString(1),user).stream().findFirst().orElseThrow(()->new IllegalArgumentException("Create a normal character first."));return json.readValue(text,GameSave.class);}
    private GameSave eligible(String user){GameSave save=character(user);CoopDungeon.require(membership(user)==null,"Leave your existing party first.");Boolean ranked=jdbc.queryForObject("SELECT ranked FROM hearthglen.rpg_scores WHERE username=?",Boolean.class,user);CoopDungeon.require(Boolean.TRUE.equals(ranked),"Co-op requires a normal, server-created character.");return save;}
    @GetMapping public Map<String,Object> get(Principal principal){String id=membership(principal.getName());return id==null?Map.of("joined",false):view(id,party(id,false),principal.getName());}
    @PostMapping("/create") public Map<String,Object> create(Principal principal,@RequestBody(required=false) Create body){
        for(int attempt=0;attempt<5;attempt++){try{return createParty(principal.getName(),body);}catch(org.springframework.dao.DuplicateKeyException collision){/* Retry with a fresh transaction and code. */}}
        throw new IllegalArgumentException("Could not allocate a party code. Please try again.");
    }
    private Map<String,Object> createParty(String user,Create body){return tx.execute(status->{SocialStore.lock(jdbc);CharacterSlots.validate(jdbc,user,body==null||body.generation()==null?0:body.generation());GameSave s=eligible(user);CoopDungeon p=new CoopDungeon();if(body!=null&&body.route()!=null)p.selectStory(body.route());else if(body!=null)p.contractId=DungeonContract.get(body.dungeon()).id();p.add(user,s);String id=inviteCode();jdbc.update("INSERT INTO hearthglen.rpg_coop(id,active,payload) VALUES (?,TRUE,?)",id,json.writeValueAsString(p));jdbc.update("INSERT INTO hearthglen.rpg_coop_members(username,party_id) VALUES (?,?)",user,id);return view(id,p,user);});}
    @PostMapping("/join") public Map<String,Object> join(Principal principal,@RequestBody Join body){String user=principal.getName();String id=body.code()==null?"":body.code().strip().toLowerCase(Locale.ROOT);joinLimit(user);CoopDungeon.require(id.matches("[a-z2-9]{6}|[a-f0-9]{16}"),"Enter the six-character party code (older codes also work).");return tx.execute(status->{SocialStore.lock(jdbc);CharacterSlots.validate(jdbc,user,body.generation()==null?0:body.generation());CoopDungeon p=party(id,true);p.add(user,eligible(user));jdbc.update("INSERT INTO hearthglen.rpg_coop_members(username,party_id) VALUES (?,?)",user,id);save(id,p);return view(id,p,user);});}
    @PostMapping("/move") public Map<String,Object> move(Principal principal,@RequestBody Move body){String user=principal.getName();return tx.execute(status->{SocialStore.lock(jdbc);String id=membership(user);CoopDungeon.require(id!=null&&id.equals(body.id()),"This is not your current party.");CoopDungeon p=party(id,true);CoopDungeon.require(p.members.stream().anyMatch(m->m.username.equals(user)),"Not a party member.");String before=p.state;
        switch(body.action()==null?"":body.action()){
            case "approach" -> p.chooseApproach(user,body.value());
            case "start" -> {p.duoUnlocked=social.duoUnlocked(p);p.start(user,System.currentTimeMillis());}
            case "choose" -> p.choose(user,body.round(),body.value(),System.currentTimeMillis(),new Random());
            case "act" -> p.act(user,body.value(),System.currentTimeMillis(),new Random());
            case "path" -> p.choosePath(user,body.value(),System.currentTimeMillis());
            case "rescue" -> p.rescue(user,System.currentTimeMillis());
            case "end_rescue" -> p.endRescue(System.currentTimeMillis());
            case "cover" -> p.cover(body.round(),System.currentTimeMillis(),new Random());
            case "leave" -> {p.leave(user);jdbc.update("DELETE FROM hearthglen.rpg_coop_members WHERE username=? AND party_id=?",user,id);}
            default -> throw new IllegalArgumentException("Unknown party action.");
        }
        if(CoopDungeon.RUNNING.contains(before)&&!CoopDungeon.RUNNING.contains(p.state)){finish(p);if(p.state.equals("VICTORY"))social.completed(p);}
        save(id,p);return body.action().equals("leave")?Map.<String,Object>of("joined",false):view(id,p,user);
    });}
    private void finish(CoopDungeon party){
        // Party row lock serializes final resolution; reward writes and completion commit together.
        for(CoopDungeon.Member member:party.members.stream().sorted(Comparator.comparing(m->m.username)).toList()){
            GameSave stored=character(member.username);GameSession game=GameSession.restore(stored,new Random());boolean won=party.state.equals("VICTORY");
            SubArea route=party.storyRoute==null?null:SubArea.get(party.storyRoute);
            int itemLevel=route==null?Math.max(party.contract().minLevel(),Math.min(party.contract().maxLevel(),party.level)):Math.max(route.minLevel(),Math.min(route.maxLevel(),member.original.player().level()));
            Equipment reward=won?Equipment.regionalDrop(new Random(),itemLevel,true,member.original.player().type(),route==null?party.contract().area():route.area()):null;
            if(won&&party.bridgewatch()){
                PlayerClass type=member.original.player().type();
                String weapon=switch(type){case WARRIOR->"Sword";case MAGE->"Staff";case CLERIC->"Mace";case ROGUE->"Daggers";};
                reward=new Equipment(UUID.randomUUID().toString(),"Bridgewatch "+weapon,Equipment.Slot.WEAPON,
                        Equipment.Rarity.RARE,itemLevel,5+itemLevel/2,0,WeaponAttribute.WAYBOND);
            }
            // loot follows the path: a third of victories give a charm of the member's own kingdom, so nobody gets another kingdom's relic
            if(won&&!party.bridgewatch()&&new Random().nextInt(100)<35)reward=Equipment.charm(new Random(),itemLevel,Kingdoms.origin(member.original.claimed()).id());
            int used=Math.min(3,member.original.player().potions())-member.potions;
            if(won&&social.infirmary(party)){Player healed=member.player();healed.heal(Math.max(1,healed.getMaxHealth()*15/100));member.store(healed);party.say("The guild infirmary tends "+healed.getName()+" after victory.");}
            game.returnFromCoop(party.homeHealth(member),member.restoredResource(),used,party.xpReward(),party.coinReward(),reward,won);
            int bonus=won&&route!=null?game.completeCoopStory(route.index()):0;
            if(won)party.rewards.add(new CoopDungeon.Reward(member.original.player().name(),party.xpReward()+bonus,party.coinReward(),reward,stored.inventory().size()>=Bags.limit(stored.claimed())?reward.value():0));
            jdbc.update("UPDATE hearthglen.rpg_saves SET payload=?,version=version+1 WHERE username=?",json.writeValueAsString(game.snapshot()),member.username);games.scores(member.username,game,null);
            if(won)party.say(member.original.player().name()+" found "+reward.name()+" ("+reward.rarity().name().toLowerCase(Locale.ROOT)+").");
        }
    }
    private Map<String,Object> view(String id,CoopDungeon p,String user){Map<String,Object> out=new LinkedHashMap<>();out.put("missionName",p.missionName());out.put("area",(p.storyRoute==null?p.contract().area():SubArea.get(p.storyRoute).area()).name());out.put("scene",SharedMissionScene.view(p));out.put("lastRoundEvents",p.lastRoundEvents);out.put("trophy",p.state.equals("VICTORY")&&p.storyRoute!=null&&p.storyRoute%3==2?BossMaterials.name(p.storyRoute/3):"");out.put("storyChoice",p.members.isEmpty()?"":StoryConsequences.choice(p.members.get(0).original.claimed()));out.put("approach",p.approach);out.put("story",p.storyRoute!=null);out.put("stage",p.stage+1);
        if(p.dungeonRun())out.put("dungeon",Map.ofEntries(Map.entry("room",p.room+1),Map.entry("rooms",4),Map.entry("roomName",p.roomName()),Map.entry("vault",p.vault),Map.entry("progress",p.objectiveProgress),Map.entry("task",p.contract().task()),Map.entry("taskHelp",p.contract().taskHelp()),Map.entry("hazard",p.contract().hazard()),Map.entry("hazardDamage",p.hazardDamage()),Map.entry("taskCycles",p.taskCycles)));
        if(p.supportMaxHealth>0)out.put("supportEnemy",Map.of("name",p.supportName(),"health",p.supportHealth,"maxHealth",p.supportMaxHealth,
                "intent",p.round%2==0&&p.enemyHealth>0?"Heals its ally this round":"Casts an arcane strike"));
        if(p.storyRoute!=null)out.put("objective",Map.of("title",p.objective().title,"action",p.objective().action,"help",p.objective().help,"progress",p.objectiveProgress,"target",3,"integrity",p.integrity,"escort",p.objective()==MissionObjective.ESCORT));
        out.put("live",p.liveView(user,System.currentTimeMillis()));out.put("comboCooldown",Math.max(0,p.comboReadyRound-p.round));out.put("joined",true);out.put("id",id);out.put("state",p.state);out.put("host",user.equals(p.leader));out.put("round",p.round);out.put("rescuesUsed",p.rescuesUsed);out.put("duoUnlocked",p.duoUnlocked);out.put("duoUsed",p.duoUsed);out.put("deadline",p.deadline);out.put("serverTime",System.currentTimeMillis());out.put("log",p.log);out.put("rewards",p.rewards);out.put("enemy",Map.of("name",p.enemyName(),"health",p.enemyHealth,"maxHealth",p.enemyMaxHealth,"intent",p.intent(),"phase",p.phase()));
        out.put("members",p.members.stream().map(m->{Player player=m.player();Map<String,Object> row=new LinkedHashMap<>();row.put("name",player.getName());row.put("type",player.getPlayerClass());row.put("home",Kingdoms.origin(m.original.claimed()).id());row.put("level",player.getLevel());row.put("originalLevel",m.original.player().level());row.put("health",m.health);row.put("maxHealth",player.getMaxHealth());row.put("resource",m.resource);row.put("maxResource",player.getMaxResource());row.put("potions",m.potions);row.put("art",p.artCount(m));row.put("you",m.username.equals(user));row.put("ready",m.action!=null);row.put("high",m.high);row.put("dodge",m.dodge);row.put("action",m.action==null?"":m.action);row.put("supportTarget",m.supportTarget);row.put("abilities",player.getAvailableAbilities().stream().map(a->Map.of("id",a.id(),"name",MoveNames.of(a.id(),a.name(),m.original.claimed()),"cost",a.cost(),"cooldown",m.cooldowns.getOrDefault(a.id(),0),"flowCost",Moves.flowCost(a,player.getBuildFlags()),"kind",Moves.of(a.id()).kind(),"role",Moves.of(a.id()).role(),"unlockLevel",a.unlockLevel(),"front",m.original.claimed().contains("build:front:"+a.id()),"art",ArtTiers.isArt(m.original.claimed(),player.getPlayerClass(),a.id()))).toList());return row;}).toList());return out;}
}
