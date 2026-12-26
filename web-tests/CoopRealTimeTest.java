import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import tools.jackson.databind.json.JsonMapper;
/** The co-op dungeon in real time: the boss strikes on a clock, partners swing, dodge, guard and work between strikes. */
class CoopRealTimeTest {
    static CoopDungeon party(PlayerClass a,PlayerClass b,int level){
        CoopDungeon p=new CoopDungeon();
        for(int i=0;i<2;i++){Player pl=(i==0?a:b).create("P"+i);pl.setLevel(level);pl.setHealth(pl.getMaxHealth());pl.setResource(pl.getMaxResource());p.add("p"+i,new GameSession(pl,new Random(i)).snapshot());}
        p.start("p0",0);return p;
    }
    static boolean tryAct(CoopDungeon p,String user,String v,long now,Random r){try{p.act(user,v,now,r);return true;}catch(IllegalArgumentException e){return false;}}
    @SuppressWarnings("unchecked")
    /** Two bots play the dungeon. skill is how often they dodge in time and use teamwork; 0 just swings. Returns the end state. */
    static String play(CoopDungeon p,double skill,long seed){
        Random r=new Random(seed);long now=1000;var json=JsonMapper.builder().build();
        for(int step=0;step<40000;step++){
            if(p.state.equals("CHOICE")){p.choosePath("p0","shrine",now);continue;}
            if(p.state.equals("RESCUE")){CoopDungeon.Member alive=p.members.stream().filter(m->m.health>0).findFirst().orElseThrow();p.rescue(alive.username,now);continue;}
            if(!p.fighting())return p.state;
            for(int i=0;i<2;i++){
                String user="p"+i;Map<String,Object> v=p.liveView(user,now);if(v.isEmpty())break;
                CoopDungeon.Member me=p.members.get(i),other=p.members.get(1-i);if(me.health==0)continue;
                Player pl=me.player();long strikeIn=((Number)v.get("strikeIn")).longValue();
                boolean targeted=((List<Integer>)v.get("targets")).contains(i)&&Boolean.TRUE.equals(v.get("dangerous"));
                boolean ready=((Number)v.get("swingIn")).longValue()==0;boolean hz=p.state.equals("HAZARD");
                if(targeted&&!hz&&strikeIn<=150&&strikeIn>100&&((Number)v.get("dodgeIn")).longValue()==0&&r.nextDouble()<skill){tryAct(p,user,"dodge",now,r);continue;}
                if(!ready)continue;
                if(skill>0&&pl.getHealth()<pl.getMaxHealth()*.35&&pl.getPotions()>0&&((Number)v.get("potionIn")).longValue()==0&&tryAct(p,user,"potion",now,r))continue;
                if(skill>0&&other.health>0&&other.health<other.player().getMaxHealth()*.35&&me.resource>=12&&tryAct(p,user,"mend",now,r))continue;
                if(hz){if(me.stance==null)tryAct(p,user,skill>0||i==0?"objective":"defend",now,r);continue;}
                boolean boss=p.dungeonRun()&&p.room==3;
                if(skill>0&&boss&&me.stance==null&&p.objectiveProgress<3&&tryAct(p,user,i==0?"objective":"protect",now,r))continue;
                boolean story=p.storyRoute!=null,work=story&&(p.objectiveProgress<3||p.objective()==MissionObjective.ESCORT&&p.integrity<70);
                if(story&&i==0&&work&&me.stance==null&&tryAct(p,user,"objective",now,r))continue;
                if(story&&p.enemyHealth==0&&me.stance==null){tryAct(p,user,"objective",now,r);continue;}
                Map<String,Long> cd=(Map<String,Long>)v.get("cooldowns");boolean done=false;
                if(skill>0)for(Ability a:pl.getAvailableAbilities())if(!done&&cd.getOrDefault(a.id(),0L)==0&&a.cost()<=pl.getResource()&&a.unlockLevel()<=pl.getLevel())done=tryAct(p,user,"ability:"+a.id(),now,r);
                if(!done)tryAct(p,user,"swing",now,r);
            }
            now+=50;tryAct(p,"p0","tick",now,r);
            if(step%400==0){CoopDungeon copy=json.readValue(json.writeValueAsString(p),CoopDungeon.class);assertEquals(p.state,copy.state);assertEquals(p.strikeAt,copy.strikeAt);}
        }
        return p.state;
    }
    @Test void strikesLandOnTheClockAndADodgeAvoidsThem(){
        CoopDungeon p=party(PlayerClass.WARRIOR,PlayerClass.CLERIC,6);Random r=new Random(1);
        p.act("p0","tick",0,r);assertEquals(CoopDungeon.FIRST,p.liveView("p0",0).get("strikeIn"));
        int hp0=p.members.get(0).health,hp1=p.members.get(1).health;
        p.act("p0","tick",CoopDungeon.FIRST-1,r);assertEquals(hp0,p.members.get(0).health,"nothing lands early");
        p.act("p0","tick",CoopDungeon.FIRST+CoopDungeon.GRACE,r);
        assertTrue(p.members.get(0).health<hp0||p.members.get(1).health<hp1,"an undodged strike lands");assertEquals(1,p.round);
        // Round 1 is a sweep at both partners: both dodge just before it lands.
        long next=CoopDungeon.FIRST+CoopDungeon.BEAT;hp0=p.members.get(0).health;hp1=p.members.get(1).health;
        p.act("p0","dodge",next-100,r);p.act("p1","dodge",next-100,r);p.act("p0","tick",next+CoopDungeon.GRACE,r);
        assertEquals(hp0,p.members.get(0).health);assertEquals(hp1,p.members.get(1).health,"dodges avoid the sweep");
        int e=p.enemyHealth;p.act("p0","swing",next+300,r);assertTrue(p.enemyHealth<e,"swings land at once");
        assertThrows(IllegalArgumentException.class,()->p.act("p0","swing",next+310,r),"swings have a rate limit");
        p.act("p1","protect",next+300,r);assertEquals("PROTECT",p.members.get(1).stance);
        assertThrows(IllegalArgumentException.class,()->p.act("p1","defend",next+2000,r),"one stance per strike");
        p.act("p0","tick",next+CoopDungeon.BEAT+CoopDungeon.GRACE,r);assertNull(p.members.get(1).stance,"the stance is spent on the strike");
    }
    @Test void skilledPartnersClearTheFirstDungeon(){
        int skilled=0,mashers=0;
        for(int seed=0;seed<4;seed++){
            PlayerClass[] pair={PlayerClass.values()[seed],PlayerClass.values()[(seed+1)%4]};
            if(play(party(pair[0],pair[1],4),.85,seed).equals("VICTORY"))skilled++;
            if(play(party(pair[0],pair[1],4),0,seed).equals("VICTORY"))mashers++;
        }
        System.out.println("Co-op real-time wins: skilled "+skilled+"/4, mashing "+mashers+"/4");
        assertTrue(skilled>=3,"teamwork should usually win: "+skilled);
    }
    @Test void harderContractsRewardDodging(){
        int skilled=0,mashers=0,n=0;
        for(String id:List.of("FORGE","ARCHIVE"))for(int seed=0;seed<3;seed++){
            PlayerClass[] pair={PlayerClass.values()[seed],PlayerClass.values()[(seed+2)%4]};int lv=DungeonContract.get(id).minLevel();n++;
            CoopDungeon a=contract(id,pair,lv);if(play(a,.85,seed).equals("VICTORY"))skilled++;
            CoopDungeon b=contract(id,pair,lv);if(play(b,0,seed).equals("VICTORY"))mashers++;
        }
        System.out.println("Co-op real-time contracts: skilled "+skilled+"/"+n+", mashing "+mashers+"/"+n);
        assertTrue(skilled>=n-1,"skilled pairs should clear: "+skilled);
        assertTrue(mashers<=n/2,"mashing should lose as often as not in the harder contracts: "+mashers);
    }
    static CoopDungeon contract(String id,PlayerClass[] pair,int level){
        CoopDungeon p=new CoopDungeon();p.contractId=id;
        for(int i=0;i<2;i++){Player pl=pair[i].create("C"+i);pl.setLevel(level);pl.setHealth(pl.getMaxHealth());pl.setResource(pl.getMaxResource());
            GameSave g=new GameSession(pl,new Random(i)).snapshot();Set<String> claimed=new HashSet<>(g.claimed()),cleared=new HashSet<>(g.cleared());
            for(int r=0;r<=DungeonContract.get(id).requiredRoute();r++){claimed.add(SubArea.get(r).key());cleared.add(SubArea.get(r).area().name());}
            p.add("p"+i,new GameSave(g.schemaVersion(),g.player(),g.mode(),g.area(),g.room(),g.kills(),g.deaths(),g.towerBest(),g.towerFloor(),cleared,claimed,g.inventory(),g.equipped(),g.log(),g.battle()));}
        p.start("p0",0);return p;
    }
    @Test void storyRoutesPlayInRealTimeToo(){
        CoopDungeon p=new CoopDungeon();p.selectStory(0);
        for(int i=0;i<2;i++){Player pl=PlayerClass.values()[i].create("S"+i);pl.setLevel(SubArea.get(0).maxLevel());pl.setHealth(pl.getMaxHealth());pl.setResource(pl.getMaxResource());p.add("p"+i,new GameSession(pl,new Random(i)).snapshot());}
        p.start("p0",0);String end=play(p,.85,7);
        assertEquals("VICTORY",end,String.join("\n",p.log));
    }
    /** Dodges and parries fill one bar for both; each partner then has one finisher, and the second hits harder. */
    @Test void partnersBreakAFoeAndFinishItTogether(){
        CoopDungeon p=party(PlayerClass.WARRIOR,PlayerClass.WARRIOR,4);Random r=new Random(3);p.act("p0","tick",0,r);
        assertEquals(Boolean.TRUE,p.liveView("p0",0).get("quick"),"the first blow is a quick one at one partner");
        int hp=p.members.get(0).health;p.act("p0","swing",p.strikeAt-150,r);p.act("p0","tick",p.strikeAt+CoopDungeon.GRACE,r);
        assertEquals(hp,p.members.get(0).health,"parried");assertTrue(p.brk>=BreakSystem.PARRIED,"bar "+p.brk);
        p.enemyHealth=p.enemyMaxHealth;p.brk=p.brkMax()-1;
        while(p.targets().size()!=2)p.act("p0","tick",p.strikeAt+CoopDungeon.GRACE,r);
        p.act("p1","dodge",p.strikeAt-100,r);long now=p.strikeAt+CoopDungeon.GRACE;p.act("p0","tick",now,r);assertTrue(p.isDown(now));assertTrue(p.strikeAt>=now+CoopDungeon.PAIR_DOWN,"it cannot strike while down");
        int before=p.enemyHealth;p.act("p0","swing",now,r);int first=before-p.enemyHealth;assertTrue(p.isDown(now),"the partner still has a finisher");
        before=p.enemyHealth;p.act("p1","swing",now+100,r);int second=before-p.enemyHealth;
        assertTrue(second>first,"together hits harder: "+first+" then "+second);assertFalse(p.isDown(now+100));assertEquals(0,p.brk);
        before=p.enemyHealth;p.act("p0","swing",now+CoopDungeon.SWING,r);assertTrue(before-p.enemyHealth<first,"back to plain strikes");
    }
    @Test void aCoopFightTellsTheClientWhatIsComing(){
        CoopDungeon p=party(PlayerClass.MAGE,PlayerClass.ROGUE,4);p.act("p0","tick",0,new Random(1));Map<String,Object> v=p.liveView("p0",0);
        for(String key:List.of("dangerous","next","targets","heavy","tell","brk","brkMax","down"))assertTrue(v.containsKey(key),key);
        assertEquals(Boolean.TRUE,v.get("dangerous"));
    }
    /** A blow a partner steps in front of lands on the partner, so the one it was meant for has nothing to parry. */
    @Test void aCoveredPartnerDoesNotAlsoParry(){
        CoopDungeon p=party(PlayerClass.WARRIOR,PlayerClass.WARRIOR,4);Random r=new Random(3);p.act("p0","tick",0,r);
        p.act("p1","protect",p.strikeAt-900,r);p.act("p0","swing",p.strikeAt-150,r);p.act("p0","tick",p.strikeAt+CoopDungeon.GRACE,r);assertEquals(0,p.brk);
    }
}
