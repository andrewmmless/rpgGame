import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The Nine Peaks home region: homeland choice, realm walls, Insight, the Heart Demon trial, sects and manuals. */
class NinePeaksTest {
    static GameSession disciple(PlayerClass type,int seed){GameSession g=new GameSession(type.create("D"),new Random(seed));g.chooseHomeland("ninepeaks");return g;}
    @SuppressWarnings("unchecked") static Map<String,Object> asc(GameSession g){return (Map<String,Object>)g.view().get("ascension");}
    static Set<String> flags(GameSession g){return g.snapshot().claimed();}
    static int insight(GameSession g){return (Integer)asc(g).get("insight");}
    /** Earns Insight the honest way: set out, come home, meditate. */
    static void meditateUntil(GameSession g,int target){
        for(int i=0;i<40&&insight(g)<target;i++){g.command("adventure","CLOUDFOOT_VALLEY:12");g.command("town","");g.command("rest","");g.command("meditate","");}
    }

    /** Careful play: defend on wind-ups, use the first ready ability, potion when low (outside the trial). */
    static void fightCarefully(GameSession g){
        List<String> turn=List.of();
        for(int i=0;i<400&&g.snapshot().mode().equals("COMBAT");i++){Player p=g.player();
            boolean windup=turn.stream().skip(Math.max(0,turn.size()-1)).anyMatch(x->x.contains("gathers strength")||x.contains("takes to the air")||x.contains("Rocks fall"));
            boolean trial=flags(g).contains("asc:duel");int before=g.snapshot().log().size();
            String move;
            if(!trial&&p.getHealth()<p.getMaxHealth()*0.35&&p.getPotions()>0)move="POTION";
            else if(windup)move="DEFEND";
            else{String hz=trial?null:HazardBot.choice(g,p);
                if(hz!=null)move=hz.substring(7);
                else{@SuppressWarnings("unchecked") List<Map<String,Object>> abilities=(List<Map<String,Object>>)g.view().get("abilities");
                    String pick=null;if(abilities!=null)for(Map<String,Object> a:abilities)if(((Number)a.get("cooldown")).intValue()==0&&((Number)a.get("cost")).intValue()<=p.getResource()&&((Number)a.get("unlockLevel")).intValue()<=p.getLevel()&&!String.valueOf(a.get("id")).contains("focus")){pick=String.valueOf(a.get("id"));break;}
                    move=pick==null?"ATTACK":"ability:"+pick;}}
            try{g.command("combat",move);}catch(IllegalArgumentException e){g.command("combat","ATTACK");}
            turn=g.snapshot().log(); // the enemy's intent is always the last line of a turn
        }
    }

    @Test void homelandSetsWhereYouStartAndWhichRoutesOpen(){
        GameSession g=disciple(PlayerClass.WARRIOR,1);
        assertEquals("ninepeaks",g.view().get("origin"));assertEquals("ninepeaks",g.view().get("kingdom"));
        assertTrue(SubArea.get(12).unlocked(flags(g),Set.of()));
        assertFalse(SubArea.get(0).unlocked(flags(g),Set.of()),"Cindergard opens once the home region is cleared");
        assertFalse(SubArea.get(13).unlocked(flags(g),Set.of()));
        assertTrue(SubArea.get(3).unlocked(flags(g),Set.of("CLOUDFOOT_VALLEY")),"clearing Cloudfoot opens the shared lands");
        assertEquals("Foundation Establishment — Layer 1",asc(g).get("title"));
        GameSession c=new GameSession(PlayerClass.WARRIOR.create("C"),new Random(1));
        assertNull(c.view().get("ascension"),"Cindergard has no realm walls yet");
        assertTrue(SubArea.get(0).unlocked(c.snapshot().claimed(),Set.of()));assertFalse(SubArea.get(12).unlocked(c.snapshot().claimed(),Set.of()));
    }

    @Test void experienceStopsAtTheWallUntilBreakthrough(){
        GameSession g=disciple(PlayerClass.MAGE,2);
        g.player().gainXp(1_000_000);
        assertEquals(10,g.player().getLevel());assertTrue(g.player().getXp()<Balance.xpNeeded(10));
        assertEquals(true,asc(g).get("atWall"));
        assertThrows(IllegalArgumentException.class,()->g.command("breakthrough",""),"needs Insight");
        GameSession cinder=new GameSession(PlayerClass.MAGE.create("M"),new Random(2));cinder.player().gainXp(1_000_000);
        assertTrue(cinder.player().getLevel()>10,"no walls in Cindergard");
    }

    @Test void meditationGivesInsightOncePerTrip(){
        GameSession g=disciple(PlayerClass.CLERIC,3);
        g.command("meditate","");assertEquals(3,insight(g));
        assertThrows(IllegalArgumentException.class,()->g.command("meditate",""));
        g.command("adventure","CLOUDFOOT_VALLEY:12");g.command("town","");
        g.command("rest","");g.command("meditate","");assertEquals(6,insight(g));
    }

    @Test void breakthroughWinRaisesTheRealmAndLossCostsOnlyInsight(){
        for(PlayerClass type:PlayerClass.values()){
            GameSession g=disciple(type,4);g.player().gainXp(1_000_000);meditateUntil(g,27);
            int hp=g.player().getMaxHealth();
            g.command("breakthrough","");assertEquals("COMBAT",g.snapshot().mode());
            assertThrows(IllegalArgumentException.class,()->g.command("combat","POTION"));
            fightCarefully(g);
            assertEquals("TOWN",g.snapshot().mode(),type+" trial should end in town");
            assertEquals(1,asc(g).get("broken"),type+" careful play should break through");
            assertEquals("Qi Condensation — Layer 1",asc(g).get("title"),"a breakthrough moves you into the next realm at once");
            assertEquals(2,insight(g),"27 Insight minus the 25 needed");assertTrue(g.player().getMaxHealth()>hp);
            g.player().gainXp(1_000_000);assertEquals(20,g.player().getLevel());
            assertEquals("Qi Condensation — Layer 9 · Peak",asc(g).get("title"));
        }
        GameSession g=disciple(PlayerClass.WARRIOR,5);g.player().gainXp(1_000_000);meditateUntil(g,27);
        g.command("breakthrough","");
        for(int i=0;i<200&&g.snapshot().mode().equals("COMBAT");i++)g.command("combat","ATTACK");
        assertEquals("TOWN",g.snapshot().mode());assertEquals(0,asc(g).get("broken"),"attack-only play loses the trial");
        assertEquals(18,insight(g),"loses 30% of Insight (27 -> 18)");assertEquals(10,g.player().getLevel());
    }

    @Test void sectsAndManualsAddTechniques(){
        GameSession g=disciple(PlayerClass.ROGUE,6);
        assertThrows(IllegalArgumentException.class,()->g.command("sect","iron_bell"),"stage 5 first");
        g.player().gainXp(Balance.xpNeeded(1)+Balance.xpNeeded(2)+Balance.xpNeeded(3)+Balance.xpNeeded(4));
        g.command("sect","iron_bell");
        assertTrue(g.player().getAvailableAbilities().stream().anyMatch(a->a.id().equals("sect_iron_bell")));
        assertThrows(IllegalArgumentException.class,()->g.command("sect","azure_crane"));
        Set<String> f=new HashSet<>(flags(g));
        assertNotNull(Cultivation.onRouteClear(12,f));assertNull(Cultivation.onRouteClear(12,f),"once only");
        String star=null;for(int i=0;i<4;i++)star=Cultivation.onUse("art_cloud_steps",f);
        assertNotNull(star);assertEquals(1,Cultivation.stars(f,"cloud_steps"));
        GameSession c=new GameSession(PlayerClass.ROGUE.create("C"),new Random(6));c.player().setLevel(6);
        assertThrows(IllegalArgumentException.class,()->c.command("sect","iron_bell"),"Cindergard heroes cannot join");
    }

    /** A bot plays the whole home region for each class: tutorial, three routes, the wall and the breakthrough. */
    @Test void botsClearCloudfootAndBreakThrough(){
        for(PlayerClass type:PlayerClass.values()){
            GameSession g=disciple(type,10+type.ordinal());
            g.command("tutorial","");fightCarefully(g);assertTrue(flags(g).contains("tutorial:done"),type+" tutorial");
            int runs=0,deaths=0;
            for(int route=12;route<=14;route++){
                while(!SubArea.get(route).complete(flags(g),g.snapshot().cleared())&&runs<60){
                    runs++;
                    if(g.snapshot().mode().equals("DEFEAT")){deaths++;g.command("recover","");}
                    if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
                    g.command("rest","");
                    if(Cultivation.sect(flags(g))==null&&g.player().getLevel()>=5)g.command("sect",Cultivation.SECTS.get(type.ordinal()).id());
                    if(Boolean.TRUE.equals(asc(g).get("ready"))){g.command("breakthrough","");fightCarefully(g);g.command("rest","");}
                    if(!Boolean.TRUE.equals(asc(g).get("meditated")))g.command("meditate","");
                    g.command("adventure","CLOUDFOOT_VALLEY:"+route);
                    for(int s=0;s<300;s++){String m=g.snapshot().mode();
                        if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))break;
                        switch(m){case "TRAIL"->g.command("continue","");case "OBJECTIVE"->g.command("objective","");case "SHRINE"->g.command("spring","");default->fightCarefully(g);}
                    }
                }
            }
            if(g.snapshot().mode().equals("DEFEAT"))g.command("recover","");
            if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
            for(int tries=0;tries<10&&Ascension.broken(flags(g))==0;tries++){g.command("rest","");if(!Boolean.TRUE.equals(asc(g).get("ready"))){meditateUntil(g,Ascension.need(flags(g)));}g.command("breakthrough","");fightCarefully(g);}
            System.out.println("NINEPEAKS "+type+" runs "+runs+" deaths "+deaths+" level "+g.player().getLevel()+" realm "+asc(g).get("title")+" insight "+insight(g)+" sect "+Cultivation.sect(flags(g)).name()+" manuals "+((Map<?,?>)g.view().get("cultivation")).get("manuals"));
            assertTrue(g.snapshot().cleared().contains("CLOUDFOOT_VALLEY"),type+" should clear Cloudfoot");
            assertTrue(Ascension.broken(flags(g))>=1,type+" should have broken through at level 10");
            assertTrue(SubArea.get(3).unlocked(flags(g),g.snapshot().cleared()));
            assertTrue(runs<=20,type+" took "+runs+" runs");
        }
    }
}
