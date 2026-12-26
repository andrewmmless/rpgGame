import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Life in a Nine Peaks sect: missions earn merit, the treasury sells pills and manuals, the Training Yard ladder. */
class SectLifeTest {
    static GameSession member(PlayerClass type,int seed){
        GameSession g=NinePeaksTest.disciple(type,seed);g.player().gainXp(Balance.xpNeeded(1)+Balance.xpNeeded(2)+Balance.xpNeeded(3)+Balance.xpNeeded(4));
        g.command("sect","iron_bell");return g;
    }
    /** Rebuilds a session with extra flags, the way a saved game would load. */
    static GameSession with(GameSession g,String... extra){
        GameSave s=g.snapshot();Set<String> c=new HashSet<>(s.claimed());c.addAll(List.of(extra));
        return GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),s.cleared(),c,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(9));
    }
    @SuppressWarnings("unchecked") static Map<String,Object> life(GameSession g){return (Map<String,Object>)((Map<String,Object>)g.view().get("cultivation")).get("life");}

    @Test void sectMissionsCountRoadWinsAndPayMerit(){
        GameSession g=member(PlayerClass.WARRIOR,1);
        assertThrows(IllegalArgumentException.class,()->g.command("sect_task","herb_carts"),"the Bamboo Sea is not open yet");
        g.command("sect_task","wolf_dens");
        assertThrows(IllegalArgumentException.class,()->g.command("sect_task","wolf_dens"),"one mission at a time");
        assertThrows(IllegalArgumentException.class,()->g.command("sect_turnin",""),"not done yet");
        int wins=0;
        for(int trip=0;trip<12&&wins<4;trip++){
            g.command("rest","");g.command("adventure","CLOUDFOOT_VALLEY:12");g.command("continue","");
            NinePeaksTest.fightCarefully(g);
            @SuppressWarnings("unchecked") Map<String,Object> t=(Map<String,Object>)life(g).get("task");wins=((Number)t.get("progress")).intValue();
            if(!g.snapshot().mode().equals("TOWN"))g.command("town","");
        }
        assertEquals(4,wins,"road victories on the Misty Stair count");
        int coins=g.player().getCoins();g.command("sect_turnin","");
        assertEquals(15,life(g).get("merit"));assertEquals(coins+20,g.player().getCoins());assertNull(life(g).get("task"));
    }

    @Test void treasurySellsPillsAndManualsForMerit(){
        GameSession g=with(member(PlayerClass.MAGE,2),"np:merit:200");
        int potions=g.player().getPotions();g.command("treasury","spirit_pill");assertEquals(potions+2,g.player().getPotions());
        int insight=NinePeaksTest.insight(g);g.command("treasury","qi_pill");assertEquals(insight+SectLife.QI_INSIGHT,NinePeaksTest.insight(g));
        assertThrows(IllegalArgumentException.class,()->g.command("treasury","qi_pill"),"one per trip");
        g.command("adventure","CLOUDFOOT_VALLEY:12");g.command("town","");g.command("treasury","qi_pill");
        g.command("treasury","iron_root");
        assertThrows(IllegalArgumentException.class,()->g.command("treasury","iron_root"),"already known");
        @SuppressWarnings("unchecked") List<Map<String,Object>> abilities=(List<Map<String,Object>>)g.view().get("abilities");
        assertTrue(abilities.stream().anyMatch(a->"art_iron_root".equals(a.get("id"))),"the manual adds a technique");
        assertEquals(200-10-15-15-60,life(g).get("merit"));
        g.command("treasury","falling_leaf");assertEquals(20,life(g).get("merit"));
        assertThrows(IllegalArgumentException.class,()->g.command("treasury","foundation_pill"),"not enough merit");
    }

    @Test void foundationPillWeakensTheNextHeartDemon(){
        GameSession a=with(NinePeaksTest.disciple(PlayerClass.ROGUE,3),"asc:insight:40");a.player().gainXp(1_000_000);
        GameSession b=with(a,"np:pill:foundation");
        a.command("breakthrough","");b.command("breakthrough","");
        int full=a.snapshot().battle().maxHealth(),eased=b.snapshot().battle().maxHealth();
        assertTrue(eased<full*0.9,"the pill takes "+SectLife.FOUNDATION_PERCENT+"% off: "+full+" vs "+eased);
        assertFalse(b.snapshot().claimed().contains("np:pill:foundation"),"used up");
    }

    @Test void ladderRestoresYouAndCrownsAChampion(){
        GameSession g=member(PlayerClass.CLERIC,4);g.player().gainXp(1_000_000);
        int potions=g.player().getPotions();
        for(int round=0;round<5;round++){
            for(int tries=0;tries<6&&SectLife.ladder(g.snapshot().claimed())==round;tries++){
                g.command("rest","");g.command("ladder","");assertEquals("COMBAT",g.snapshot().mode());
                NinePeaksTest.fightCarefully(g);
                assertEquals("TOWN",g.snapshot().mode(),"a bout always ends in town");
                assertEquals(potions,g.player().getPotions(),"potions are given back");
            }
        }
        assertEquals(5,SectLife.ladder(g.snapshot().claimed()),"careful play climbs the whole ladder");
        assertTrue(g.snapshot().claimed().contains("np:manual:heaven_fist"));
        assertTrue(((Number)life(g).get("merit")).intValue()>=10+15+20+25+30);
        g.command("ladder","");g.command("combat","FLEE");
        assertEquals("TOWN",g.snapshot().mode());assertTrue(g.player().getHealth()>0);
    }

    @Test void outsidersCannotServeASect(){
        GameSession c=new GameSession(PlayerClass.WARRIOR.create("C"),new Random(5));
        assertThrows(IllegalArgumentException.class,()->c.command("sect_task","wolf_dens"));
        assertThrows(IllegalArgumentException.class,()->c.command("ladder",""));
        GameSession unaffiliated=NinePeaksTest.disciple(PlayerClass.WARRIOR,6);
        assertThrows(IllegalArgumentException.class,()->unaffiliated.command("treasury","qi_pill"),"join a sect first");
    }
    /** With several manuals learned, the hero says which one is always ready in a fight; it survives a new loadout, not a reset. */
    @SuppressWarnings("unchecked") @Test void theHeroChoosesWhichManualArtIsReady(){
        GameSession g=with(member(PlayerClass.WARRIOR,2),"np:manual:cloud_steps","np:manual:azure_wave","np:manual:iron_root");
        assertThrows(IllegalArgumentException.class,()->g.command("manual_art","art_heaven_fist"));assertThrows(IllegalArgumentException.class,()->g.command("manual_art","ko_slash"));
        g.command("manual_art","art_cloud_steps");g.command("manual_art","art_azure_wave");
        List<Object> front=new ArrayList<>();for(Map<String,Object> a:(List<Map<String,Object>>)g.view().get("abilities"))if(Boolean.TRUE.equals(a.get("front")))front.add(a.get("id"));
        assertEquals(List.of("art_azure_wave"),front);
        g.command("default_loadout","");assertTrue(g.snapshot().claimed().contains("build:front:art_azure_wave"));
    }
}
