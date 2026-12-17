import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;

/** Contract dungeons are four rooms: opening fight, vault-or-shrine crossroads, hazard, boss with its own task. */
class DungeonRoomsTest {
    private CoopDungeon party(){
        CoopDungeon p=new CoopDungeon();
        p.add("a",new GameSession(new Warrior("A"),new Random(1)).snapshot());p.add("b",new GameSession(new Mage("B"),new Random(1)).snapshot());
        p.start("a",0);return p;
    }
    private void bothChoose(CoopDungeon p,String a,String b){int r=p.round;p.choose("a",r,a,r+1,new Random(r));p.choose("b",r,b,r+1,new Random(r));}
    private CoopDungeon atCrossroads(){CoopDungeon p=party();p.enemyHealth=1;bothChoose(p,"ATTACK","ATTACK");assertEquals("CHOICE",p.state);return p;}
    private CoopDungeon atHazard(String path){CoopDungeon p=atCrossroads();p.choosePath("a",path,10);assertEquals("HAZARD",p.state);return p;}
    private CoopDungeon atBoss(){CoopDungeon p=atHazard("shrine");bothChoose(p,"OBJECTIVE","OBJECTIVE");bothChoose(p,"OBJECTIVE","OBJECTIVE");assertEquals("BATTLE",p.state);assertEquals(3,p.room);return p;}

    @Test void runStartsWithGuardFightNotTheBoss(){
        CoopDungeon p=party();
        assertEquals(0,p.room);assertEquals("BATTLE",p.state);assertEquals("Thornback Sentinel",p.enemyName());
        assertTrue(p.enemyMaxHealth<160,"the guard is weaker than the boss");assertEquals("Opening fight",p.roomName());
    }
    @Test void clearingTheOpeningFightLeadsToTheCrossroads(){
        CoopDungeon p=atCrossroads();
        assertEquals(1,p.room);assertEquals("Crossroads",p.roomName());
        assertThrows(IllegalArgumentException.class,()->p.choose("a",p.round,"ATTACK",20,new Random(1)),"no combat at the crossroads");
    }
    @Test void onlyTheHostChoosesAndOnlyValidPaths(){
        CoopDungeon p=atCrossroads();
        assertThrows(IllegalArgumentException.class,()->p.choosePath("b","vault",10));
        assertThrows(IllegalArgumentException.class,()->p.choosePath("a","sneak",10));
        assertEquals("CHOICE",p.state);
    }
    @Test void shrineHealsBothPlayersAndAddsNoBonus(){
        CoopDungeon p=atCrossroads();for(var m:p.members)m.health=10;int xp=p.xpReward(),coins=p.coinReward();
        p.choosePath("a","shrine",10);
        for(var m:p.members)assertTrue(m.health>10+m.player().getMaxHealth()*30/100,"shrine heals about 35%");
        assertFalse(p.vault);assertEquals(xp,p.xpReward());assertEquals(coins,p.coinReward());
    }
    @Test void vaultPaysMoreButSpringsATrap(){
        CoopDungeon p=atCrossroads();int[] before=p.members.stream().mapToInt(m->m.health).toArray();int xp=p.xpReward(),coins=p.coinReward();
        p.choosePath("a","vault",10);
        for(int i=0;i<2;i++)assertTrue(p.members.get(i).health<before[i],"the vault trap costs health");
        assertTrue(p.vault);assertTrue(p.xpReward()>xp);assertTrue(p.coinReward()>coins);
    }
    @Test void vaultTrapNeverKills(){
        CoopDungeon p=atCrossroads();for(var m:p.members)m.health=1;p.choosePath("a","vault",10);
        for(var m:p.members)assertEquals(1,m.health);assertEquals("HAZARD",p.state);
    }
    @Test void hazardOnlyAllowsDisarmGuardMendAndPotion(){
        CoopDungeon p=atHazard("shrine");
        assertThrows(IllegalArgumentException.class,()->p.choose("a",p.round,"ATTACK",20,new Random(1)));
        assertThrows(IllegalArgumentException.class,()->p.choose("a",p.round,"ability:ko_slash",20,new Random(1)));
        assertNull(p.members.get(0).action,"a rejected move is not locked in");
    }
    @Test void hazardHurtsBothEveryTurnUntilDisarmed(){
        CoopDungeon p=atHazard("shrine");int[] hp=p.members.stream().mapToInt(m->m.health).toArray();
        bothChoose(p,"OBJECTIVE","DEFEND");
        assertEquals(1,p.objectiveProgress);
        assertTrue(p.members.get(0).health<hp[0],"the disarming player is exposed");
        assertTrue(p.members.get(1).health<hp[1],"even the guarding player is hit, but less");
        assertTrue(hp[0]-p.members.get(0).health>hp[1]-p.members.get(1).health,"defending halves the damage");
    }
    @Test void finalDisarmStopsDamageAndOpensTheBoss(){
        CoopDungeon p=atHazard("shrine");bothChoose(p,"OBJECTIVE","OBJECTIVE");int[] hp=p.members.stream().mapToInt(m->m.health).toArray();
        bothChoose(p,"OBJECTIVE","OBJECTIVE");
        assertEquals(3,p.room);assertEquals("BATTLE",p.state);assertEquals("Boss: Rootbound Warden",p.roomName());
        for(int i=0;i<2;i++)assertTrue(p.members.get(i).health>=hp[i],"no hazard damage on the disarming round, and the company regroups");
        assertEquals(p.enemyMaxHealth,p.enemyHealth);assertEquals(0,p.objectiveProgress);
    }
    @Test void bossTaskIsOnlyAvailableInTheBossRoom(){
        CoopDungeon p=party();
        assertThrows(IllegalArgumentException.class,()->p.choose("a",p.round,"OBJECTIVE",20,new Random(1)));
    }
    @Test void bossTaskWeakensAttacksThenStunsAndStrikes(){
        CoopDungeon p=atBoss();
        for(int i=0;i<3;i++){
            int hp=p.enemyHealth;bothChoose(p,"OBJECTIVE","DEFEND");
            if(i<2){assertEquals(i+1,p.objectiveProgress);assertEquals(hp,p.enemyHealth,"working the task does not hurt yet");}
        }
        assertEquals(1,p.taskCycles);assertEquals(0,p.objectiveProgress,"the task resets for another cycle");
        assertTrue(p.enemyHealth<=p.enemyMaxHealth-p.enemyMaxHealth/5,"payoff blow lands");
        assertTrue(p.log.stream().anyMatch(l->l.contains("task is complete")));
    }
    @Test void protectingTheCutterSeversAnExtraRootInEitherOrder(){
        for(boolean firstCuts : new boolean[]{true,false}){
            CoopDungeon p=atBoss();
            bothChoose(p,firstCuts?"OBJECTIVE":"PROTECT",firstCuts?"PROTECT":"OBJECTIVE");
            assertEquals(2,p.objectiveProgress);
            assertTrue(p.lastRoundEvents.stream().anyMatch(line->line.startsWith("Covered cut:")));
            bothChoose(p,"PROTECT","OBJECTIVE");
            assertEquals(1,p.taskCycles);
            assertEquals(0,p.objectiveProgress);
        }
    }
    @Test void victoryComesOnlyFromTheBoss(){
        CoopDungeon p=atBoss();p.enemyHealth=1;bothChoose(p,"ATTACK","ATTACK");
        assertEquals("VICTORY",p.state);
    }
    @Test void hazardRescueResumesTheHazard(){
        CoopDungeon p=atHazard("shrine");p.members.get(0).health=1;bothChoose(p,"OBJECTIVE","OBJECTIVE");
        // two disarms is only 2/3, so the hazard still strikes and the weak player drops
        assertEquals("RESCUE",p.state);
        p.rescue("b",20);
        assertEquals("HAZARD",p.state);assertEquals(1,p.rescuesUsed);
    }
    @Test void everyoneDownInAHazardEndsTheRun(){
        CoopDungeon p=atHazard("shrine");for(var m:p.members)m.health=1;bothChoose(p,"DEFEND","DEFEND");
        assertEquals("DEFEAT",p.state);
    }
    @Test void dungeonStateSurvivesSaveAndLoad(){
        var mapper=tools.jackson.databind.json.JsonMapper.builder().build();
        CoopDungeon p=atHazard("vault");bothChoose(p,"OBJECTIVE","DEFEND");
        CoopDungeon r=mapper.readValue(mapper.writeValueAsString(p),CoopDungeon.class);
        assertEquals(p.room,r.room);assertEquals(p.state,r.state);assertTrue(r.vault);assertEquals(p.objectiveProgress,r.objectiveProgress);
        bothChoose(r,"OBJECTIVE","OBJECTIVE");assertEquals(3,r.room);
    }
    @Test void livePartiesIncludeTheNewRoomStates(){
        assertTrue(CoopDungeon.LIVE.containsAll(Set.of("LOBBY","BATTLE","CHOICE","HAZARD","RESCUE")));
        assertFalse(CoopDungeon.LIVE.contains("VICTORY"));assertTrue(CoopDungeon.RUNNING.contains("HAZARD"));
    }
    @Test void everyContractHasItsOwnGuardHazardAndTask(){
        Set<String> guards=new HashSet<>(),tasks=new HashSet<>();
        for(DungeonContract c:DungeonContract.ALL){assertFalse(c.guard().isBlank());assertFalse(c.hazard().isBlank());assertFalse(c.task().isBlank());guards.add(c.guard());tasks.add(c.task());}
        assertEquals(DungeonContract.ALL.size(),guards.size());assertEquals(DungeonContract.ALL.size(),tasks.size());
    }

    @Test void ledgeCannotDisarmButDodgesTheHazardWhilePartnerWorksTheGround(){
        CoopDungeon p=atHazard("shrine");int[] hp=p.members.stream().mapToInt(m->m.health).toArray();
        bothChoose(p,"OBJECTIVE@high","OBJECTIVE");
        assertEquals(1,p.objectiveProgress,"only the ground worker disarms");
        assertEquals(hp[0],p.members.get(0).health,"the ledge player dodges the hazard");
        assertTrue(p.members.get(1).health<hp[1],"the ground worker is hit");
    }
    @Test void bothOnTheLedgeGetsNoCoverAndNoProgress(){
        CoopDungeon p=atHazard("shrine");int[] hp=p.members.stream().mapToInt(m->m.health).toArray();
        bothChoose(p,"OBJECTIVE@high","OBJECTIVE@high");
        assertEquals(0,p.objectiveProgress);
        assertTrue(p.members.get(0).health<hp[0]);assertTrue(p.members.get(1).health<hp[1]);
    }
    @Test void ledgeDodgesSingleTargetHitsButNotSweeps(){
        CoopDungeon p=party();int target=p.round%2,other=1-target;
        int before=p.members.get(target).health;
        String[] moves=new String[2];moves[target]="DEFEND@high";moves[other]="DEFEND";
        // round 0 is a single-target strike on member 0 (round%3==0)
        assertEquals(0,p.round%3);
        p.choose("a",p.round,moves[0],5,new Random(1));p.choose("b",p.round,moves[1],5,new Random(1));
        assertEquals(before,p.members.get(target).health,"the targeted ledge player leaps clear");
    }

    private int[] bossRound(int round,String a,String b){CoopDungeon p=atBoss();p.round=round;
        int[] hp=p.members.stream().mapToInt(m->m.health).toArray();
        p.choose("a",p.round,a,50,new Random(3));p.choose("b",p.round,b,50,new Random(3));
        return new int[]{hp[0]-p.members.get(0).health,hp[1]-p.members.get(1).health};}
    @Test void jumpingTheHeavyBlowAvoidsIt(){
        assertEquals(2,2%3);assertEquals(0,2%2,"round 2: heavy strike on member 0");
        int[] plain=bossRound(2,"ATTACK","ATTACK"),jumped=bossRound(2,"ATTACK@dodge","ATTACK");
        assertTrue(plain[0]>0);assertEquals(0,jumped[0]);
    }
    @Test void eachPlayerJumpsTheSweepForThemselves(){
        int[] plain=bossRound(1,"ATTACK","ATTACK"),oneJumped=bossRound(1,"ATTACK","ATTACK@dodge");
        assertTrue(plain[0]>0&&plain[1]>0,"the root sweep hits both");
        assertEquals(plain[0],oneJumped[0]);assertEquals(0,oneJumped[1]);
    }
    @Test void theLedgeStopsASingleStrikeButNotAHeavyBlow(){
        assertEquals(1,3%2);assertEquals(0,3%3,"round 3: plain strike on member 1");
        assertEquals(0,bossRound(3,"ATTACK","DEFEND@high")[1],"ledge dodges the plain strike");
        assertTrue(bossRound(2,"DEFEND@high","ATTACK")[0]>0,"no shelter from the heavy blow");
    }
}
