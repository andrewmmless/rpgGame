import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Real-time fights in the Nine Peaks: the enemy strikes on a clock; you swing, dodge and use techniques. */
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
        now+=RealTime.BEAT;g.command("act","tick");
        hp=g.player().getHealth();assertEquals("HEAVY",act(g).get("next"));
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

    @Test void abilitiesUseSecondsAndClassicCommandsStillWork(){
        GameSession g=disciple(PlayerClass.MAGE,2);g.command("tutorial","");g.command("act","tick");
        Ability a=g.player().getAvailableAbilities().get(0);
        g.command("act","ability:"+a.id());
        assertTrue(ms(act(g),"swingIn")>0);
        @SuppressWarnings("unchecked") Map<String,Long> cd=(Map<String,Long>)act(g).get("cooldowns");
        assertTrue(cd.get(a.id())>=RealTime.MIN_COOLDOWN,"cooldowns count in milliseconds");
        g.command("combat","ATTACK");assertEquals("COMBAT",g.snapshot().mode(),"classic commands still resolve a round");
        GameSession c=new GameSession(PlayerClass.WARRIOR.create("C"),new Random(3));c.command("tutorial","");
        assertNull(c.view().get("action"),"Cindergard keeps turn-based fights");
        assertThrows(IllegalArgumentException.class,()->c.command("act","swing"));
    }

    /** A player bot. skill is the chance it dodges a dangerous strike in time; the rest of the time it swings through. */
    void fight(GameSession g,double skill,Random r){
        tryAct(g,"tick");
        for(int i=0;i<20000&&g.snapshot().mode().equals("COMBAT");i++){
            Map<String,Object> a=act(g);if(a==null)return;
            Player p=g.player();long strikeIn=ms(a,"strikeIn");boolean trial=g.snapshot().claimed().contains("asc:duel");
            boolean done=false;
            if(Boolean.TRUE.equals(a.get("dangerous"))&&strikeIn<=150&&strikeIn>100&&ms(a,"dodgeIn")==0&&r.nextDouble()<skill)done=tryAct(g,"dodge");
            if(!done&&!trial&&p.getHealth()<p.getMaxHealth()*.35&&p.getPotions()>0&&ms(a,"potionIn")==0)done=tryAct(g,"potion");
            if(!done&&ms(a,"swingIn")==0){
                @SuppressWarnings("unchecked") Map<String,Long> cd=(Map<String,Long>)a.get("cooldowns");
                for(Ability ab:p.getAvailableAbilities())if(!done&&cd.getOrDefault(ab.id(),0L)==0&&ab.cost()<=p.getResource()&&ab.unlockLevel()<=p.getLevel()&&!ab.id().contains("focus"))done=tryAct(g,"ability:"+ab.id());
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
