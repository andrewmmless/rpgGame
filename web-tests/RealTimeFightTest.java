import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Real-time fights (every kingdom): the enemy strikes on a clock; you swing, dodge and use techniques. */
class RealTimeFightTest {
    long now=1_000_000;
    GameSession disciple(PlayerClass type,int seed){GameSession g=NinePeaksTest.disciple(type,seed);g.useClock(()->now);return g;}
    @SuppressWarnings("unchecked") static Map<String,Object> act(GameSession g){return (Map<String,Object>)g.view().get("action");}
    static long ms(Map<String,Object> a,String k){return ((Number)a.get(k)).longValue();}
    static boolean tryAct(GameSession g,String v){try{g.command("act",v);return true;}catch(IllegalArgumentException|IllegalStateException e){return false;}}

    @Test void enemyStrikesOnAClockAndADodgeAvoidsIt(){
        GameSession g=disciple(PlayerClass.WARRIOR,1);g.command("tutorial","");
        assertNotNull(act(g),"Nine Peaks fights are real-time");
        g.command("act","tick");assertEquals(RealTime.FIRST,ms(act(g),"strikeIn"));
        int hp=g.player().getHealth();
        now+=RealTime.FIRST-1;g.command("act","tick");assertEquals(hp,g.player().getHealth(),"nothing lands early");
        now+=1+RealTime.GRACE;g.command("act","tick");assertTrue(g.player().getHealth()<hp,"an undodged strike lands");
        // Stray Wolf: ATTACK, CHARGE, HEAVY. Skip the wind-up, then dodge the heavy blow at the last moment.
        assertEquals("CHARGE",act(g).get("next"));assertEquals(RealTime.BEAT+RealTime.HEAVY_LATER-RealTime.GRACE,ms(act(g),"strikeIn"),"a charge takes longer to come");
        now+=ms(act(g),"strikeIn")+RealTime.GRACE;g.command("act","tick");
        hp=g.player().getHealth();assertEquals("HEAVY",act(g).get("next"));assertEquals(true,act(g).get("heavy"));assertEquals(900L,ms(act(g),"tell"));
        now+=ms(act(g),"strikeIn")-100;g.command("act","dodge");
        now+=100+RealTime.GRACE;g.command("act","tick");
        assertEquals(hp,g.player().getHealth(),"the dodge avoids the heavy blow");
        assertEquals(true,act(g).get("counter"),"a last-moment dodge opens a counter");
        int before=g.snapshot().battle().health();g.command("act","swing");int counter=before-g.snapshot().battle().health();
        now+=RealTime.SWING;before=g.snapshot().battle().health();g.command("act","swing");int plain=before-g.snapshot().battle().health();
        assertTrue(counter>plain,"counter "+counter+" should beat a plain swing "+plain);
        assertThrows(IllegalArgumentException.class,()->g.command("act","swing"),"swings have a rate limit");
        g.command("act","dodge");assertThrows(IllegalArgumentException.class,()->g.command("act","dodge"),"dodges have a cooldown");
    }

    @Test void quickBlowsComeSoonerAndThreeHitsStaggerARegularFoe(){
        Enemy e=new Enemy("Test Bandit",5,100,10,2,1,2,10,10);
        assertEquals(RealTime.BEAT-RealTime.QUICK_SOONER,RealTime.gapBefore(e,Enemy.Move.ATTACK));
        assertEquals(RealTime.BEAT+RealTime.HEAVY_LATER,RealTime.gapBefore(e,Enemy.Move.HEAVY));
        assertEquals(RealTime.BEAT,RealTime.gapBefore(e,Enemy.Move.GUARD),"moves that deal no damage keep the plain beat");
        assertTrue(RealTime.tell(Enemy.Move.ATTACK)<RealTime.tell(Enemy.Move.HEAVY),"a heavy blow is telegraphed longer");
        Set<String> f=new HashSet<>();RealTime.set(f,"strike",5000);
        assertFalse(RealTime.landHit(f,e));assertFalse(RealTime.landHit(f,e));
        assertTrue(RealTime.landHit(f,e),"the third hit staggers");assertEquals(5000+RealTime.STAGGER_MS,RealTime.get(f,"strike"));
        assertFalse(RealTime.landHit(f,e),"only once per exchange");assertEquals(5000+RealTime.STAGGER_MS,RealTime.get(f,"strike"));
        RealTime.newExchange(f);assertEquals(0,RealTime.get(f,"hits"));
        Enemy boss=new Enemy("Test Warlord",5,300,10,2,1,2,10,10).asBoss();Set<String> b=new HashSet<>();RealTime.set(b,"strike",5000);
        for(int i=0;i<4;i++)assertFalse(RealTime.landHit(b,boss),"bosses stagger only when their shield breaks");
    }
    @Test void everyThirdChainedSwingIsAFinisher(){
        Set<String> f=new HashSet<>();
        assertEquals(1,RealTime.chain(f,1000));assertEquals(2,RealTime.chain(f,1450));assertEquals(3,RealTime.chain(f,1900));assertEquals(1,RealTime.chain(f,2350),"the chain starts over after a finisher");
        assertEquals(2,RealTime.chain(f,2800));assertEquals(1,RealTime.chain(f,2800+RealTime.COMBO_WINDOW+1),"a pause breaks the chain");
        assertEquals(RealTime.SWING_SCALE*(2+RealTime.FINISHER)/3/RealTime.SWING,.2/500,1e-6,"a steady chain keeps the old damage rate");
    }
    @Test void aTwoHitComboNeedsTwoDodges(){
        Enemy e=new Enemy("Test Raider",10,400,12,2,1,2,10,10);
        assertEquals(Enemy.Move.FRENZY,e.move(2),"plain foes past the first region mix in a combo");assertEquals(Enemy.Move.ATTACK,e.move(1));
        Player p=new Warrior("Combo Tester");CombatEngine c=new CombatEngine(p,e,new Random(4));
        c.enemyBeat(false,false,0);c.enemyBeat(false,false,0); // rounds 0 and 1: plain attacks
        int hp=p.getHealth();CombatResult first=c.enemyFirstSwing(true);
        assertEquals(hp,p.getHealth(),"the first swing is dodged");assertTrue(String.join(" ",first.events()).contains("Another is coming"));
        assertEquals(2,c.getRound(),"the first swing does not end the round");
        c.enemyBeat(false,false,0);assertTrue(p.getHealth()<hp,"the second swing still lands without a second dodge");
        Player q=new Warrior("Combo Tester");Enemy e2=new Enemy("Test Raider",10,400,12,2,1,2,10,10);CombatEngine c2=new CombatEngine(q,e2,new Random(4));
        c2.enemyBeat(false,false,0);c2.enemyBeat(false,false,0);int hq=q.getHealth();
        c2.enemyFirstSwing(false);int afterOne=q.getHealth();assertTrue(afterOne<hq);
        c2.enemyBeat(true,false,0);assertEquals(afterOne,q.getHealth(),"a second dodge avoids the second swing");
    }
    @Test void aComboInAFightPushesTheNextBlowBack(){
        GameSession g=disciple(PlayerClass.WARRIOR,10);g.command("tutorial","");g.command("act","tick");
        long first=ms(act(g),"strikeIn");
        for(int i=0;i<3;i++){g.command("act","swing");now+=RealTime.SWING;}
        if(g.view().get("action")==null)return; // the foe fell to the combo: nothing left to stagger
        assertEquals(true,act(g).get("staggered"));
        assertEquals(first-3*RealTime.SWING+RealTime.STAGGER_MS,ms(act(g),"strikeIn"),"the stagger pushes the blow back");
    }

    @Test void aSwingArrivingALittleEarlyStillCounts(){
        GameSession g=disciple(PlayerClass.WARRIOR,3);g.command("tutorial","");g.command("act","tick");
        g.command("act","swing");now+=RealTime.SWING-RealTime.SLACK+10;
        int before=g.snapshot().battle().health();g.command("act","swing");assertTrue(g.snapshot().battle().health()<before,"network slack: the early swing lands");
        now+=RealTime.SWING-RealTime.SLACK-60;assertThrows(IllegalArgumentException.class,()->g.command("act","swing"),"but spamming is still limited");
    }
    @Test void abilitiesUseSecondsAndClassicCommandsStillWork(){
        GameSession g=disciple(PlayerClass.MAGE,2);g.command("tutorial","");g.command("act","tick");
        Ability a=g.player().getAvailableAbilities().get(0);
        assertThrows(IllegalArgumentException.class,()->g.command("act","ability:"+a.id()),"a technique needs Flow first");
        g.command("act","swing");now+=RealTime.SWING;assertEquals(1,((Number)act(g).get("flow")).intValue(),"a landed swing builds one Flow");
        g.command("act","ability:"+a.id());assertEquals(0,((Number)act(g).get("flow")).intValue(),"the technique spent it");
        assertTrue(ms(act(g),"swingIn")>0);
        @SuppressWarnings("unchecked") Map<String,Long> cd=(Map<String,Long>)act(g).get("cooldowns");
        assertTrue(cd.get(a.id())>=RealTime.MIN_COOLDOWN,"cooldowns count in milliseconds");
        g.command("combat","ATTACK");assertEquals("COMBAT",g.snapshot().mode(),"classic commands still resolve a round");
        GameSession c=new GameSession(PlayerClass.WARRIOR.create("C"),new Random(3));c.useClock(()->now);c.command("tutorial","");
        assertNotNull(c.view().get("action"),"Cindergard fights are real-time too");
        c.command("act","tick");c.command("act","swing");
    }

    /** A player bot. skill is the chance it dodges a dangerous strike in time; the rest of the time it swings through. */
    void fight(GameSession g,double skill,Random r){
        tryAct(g,"tick");
        for(int i=0;i<20000&&g.snapshot().mode().equals("COMBAT");i++){
            Map<String,Object> a=act(g);if(a==null)return;
            Player p=g.player();long strikeIn=ms(a,"strikeIn");boolean trial=g.snapshot().claimed().contains("asc:duel");
            boolean done=false;
            String hz=HazardBot.choice(g,p);
            if(hz!=null&&hz.equals("combat:OBJECTIVE")&&!Boolean.TRUE.equals(a.get("working"))&&ms(a,"swingIn")==0)done=tryAct(g,"objective");
            if(!done&&Boolean.TRUE.equals(a.get("dangerous"))&&strikeIn<=150&&strikeIn>100&&ms(a,"dodgeIn")==0&&r.nextDouble()<skill)done=tryAct(g,"dodge");
            if(!done&&!trial&&p.getHealth()<p.getMaxHealth()*.35&&p.getPotions()>0&&ms(a,"potionIn")==0)done=tryAct(g,"potion");
            if(!done&&ms(a,"swingIn")==0){
                @SuppressWarnings("unchecked") Map<String,Long> cd=(Map<String,Long>)a.get("cooldowns");
                for(Ability ab:p.getAvailableAbilities())if(!done&&cd.getOrDefault(ab.id(),0L)==0&&ab.cost()<=p.getResource()&&ab.unlockLevel()<=p.getLevel()&&!ab.id().contains("focus")&&((Number)a.get("flow")).intValue()>=Moves.flowCost(ab))done=tryAct(g,"ability:"+ab.id());
                if(!done)done=tryAct(g,"swing");
            }
            now+=50;if(!done)tryAct(g,"tick");
        }
    }

    @Test void skilledPlayersClearTheValleyAndBeatTheirHeartDemon(){
        for(PlayerClass type:PlayerClass.values()){
            GameSession g=disciple(type,10+type.ordinal());Random r=new Random(type.ordinal());
            g.command("tutorial","");fight(g,.8,r);assertTrue(NinePeaksTest.flags(g).contains("tutorial:done"),type+" tutorial");
            int runs=0,deaths=0;
            for(int route=12;route<=14;route++){
                while(!SubArea.get(route).complete(NinePeaksTest.flags(g),g.snapshot().cleared())&&runs<60){
                    runs++;
                    if(g.snapshot().mode().equals("DEFEAT")){deaths++;g.command("recover","");}
                    if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
                    g.command("rest","");
                    if(Cultivation.sect(NinePeaksTest.flags(g))==null&&g.player().getLevel()>=5)g.command("sect",Cultivation.SECTS.get(type.ordinal()).id());
                    if(Boolean.TRUE.equals(NinePeaksTest.asc(g).get("ready"))){g.command("breakthrough","");fight(g,.8,r);g.command("rest","");}
                    if(!Boolean.TRUE.equals(NinePeaksTest.asc(g).get("meditated")))g.command("meditate","");
                    g.command("adventure","CLOUDFOOT_VALLEY:"+route);
                    for(int s=0;s<300;s++){String m=g.snapshot().mode();
                        if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                        switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->fight(g,.8,r);}
                    }
                }
            }
            System.out.println("real-time "+type+": runs "+runs+", deaths "+deaths+", level "+g.player().getLevel()+", "+NinePeaksTest.asc(g).get("title"));
            assertTrue(runs<=8,type+" took "+runs+" runs");assertTrue(deaths<=2,type+" died "+deaths+" times");
        }
    }

    @Test void cindergardRoadsPlayInRealTimeWithTheirHazards(){
        for(PlayerClass type:PlayerClass.values()){
            GameSession g=new GameSession(type.create("K"),new Random(40+type.ordinal()));g.useClock(()->now);Random r=new Random(type.ordinal());
            g.command("tutorial","");fight(g,.8,r);assertTrue(g.snapshot().claimed().contains("tutorial:done"),type+" tutorial");
            int runs=0,deaths=0;
            for(SubArea route:SubArea.ALL.stream().filter(x->x.area().getKingdom().equals("cindergard")).toList()){
                while(!route.complete(g.snapshot().claimed(),g.snapshot().cleared())&&runs<80){
                    runs++;
                    if(g.snapshot().mode().equals("DEFEAT")){deaths++;g.command("recover","");}
                    if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
                    g.command("rest","");
                    g.command("adventure",route.area().name()+":"+route.index());
                    for(int s=0;s<300;s++){String m=g.snapshot().mode();
                        if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                        switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");
                            default->{assertNotNull(act(g),"every road fight is real-time");fight(g,.8,r);}}
                    }
                }
                assertTrue(route.complete(g.snapshot().claimed(),g.snapshot().cleared()),type+" never cleared "+route.name());
            }
            if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
            g.command("rest","");g.command("rival","0");assertNotNull(act(g),"rival duels are real-time");fight(g,.8,r);assertEquals("TOWN",g.snapshot().mode());
            g.command("rest","");g.command("tower","");g.command("continue","");
            if(g.snapshot().mode().equals("COMBAT")){assertNotNull(act(g),"tower floors are real-time");fight(g,.8,r);}
            System.out.println("real-time Cindergard "+type+": runs "+runs+", deaths "+deaths+", level "+g.player().getLevel());
            assertTrue(deaths<=6,type+" died "+deaths+" times");
        }
    }

    @Test void heartDemonRewardsDodgingNotMashing(){
        int skilled=0,mashers=0;
        for(PlayerClass type:PlayerClass.values())for(int seed=0;seed<3;seed++){
            for(double skill:new double[]{.8,0}){
                GameSession g=disciple(type,100+seed);g.player().gainXp(1_000_000);NinePeaksTest.meditateUntil(g,27);
                g.command("breakthrough","");fight(g,skill,new Random(seed));
                boolean won=(Integer)NinePeaksTest.asc(g).get("broken")==1;
                if(skill>0&&won)skilled++;if(skill==0&&won)mashers++;
            }
        }
        System.out.println("Heart Demon wins: dodging "+skilled+"/12, mashing "+mashers+"/12");
        assertTrue(skilled>=10,"dodging should usually win: "+skilled);
        assertTrue(mashers<=3,"mashing should usually lose: "+mashers);
    }
}
