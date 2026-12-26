import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class HomesTest {
    private static final String DOOR="door:millbrook:3|int-cind-cottage|Millbrook";
    private static GameSession hero(int coins,String... flags){
        GameSession g=new GameSession(PlayerClass.WARRIOR.create("Home"),new Random(4));g.player().addCoins(coins);
        GameSave s=g.snapshot();Set<String> c=new HashSet<>(s.claimed());c.addAll(List.of(flags));List<Equipment> bag=new ArrayList<>(s.inventory());
        for(int i=0;i<30-s.inventory().size();i++)bag.add(new Equipment("g"+i,"Plain sword",Equipment.Slot.WEAPON,Equipment.Rarity.COMMON,1,3,0,WeaponAttribute.NONE));
        return GameSession.restore(new GameSave(s.schemaVersion(),s.player(),"TOWN",s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),s.cleared(),c,bag,s.equipped(),s.log(),s.battle()),new Random(4));
    }
    @SuppressWarnings("unchecked") private static Map<String,Object> home(GameSession g){return (Map<String,Object>)g.view().get("home");}
    private static void refused(GameSession g,String action,String value){assertThrows(IllegalArgumentException.class,()->g.command(action,value),action+" "+value);}

    @Test void nothingWorksWithoutAHome(){
        GameSession g=hero(400);refused(g,"home_buy",DOOR);refused(g,"home_furnish","barrel");refused(g,"home_store","g1");refused(g,"home_plant","0:ROOTS");refused(g,"home_grow","");
        assertEquals(0,home(g).get("size"));
    }
    @Test void buyingMovingAndBuildingOnCostWhatTheySay(){
        GameSession g=hero(6000);int c=g.player().getCoins();
        refused(g,"home_buy","door:x|<b>|y");g.command("home_buy",DOOR);assertEquals(c-500,g.player().getCoins());assertEquals("Millbrook",home(g).get("town"));
        refused(g,"home_buy",DOOR);g.command("home_buy","door:capital:9|int-cind-terrace|Cindergard");assertEquals(c-600,g.player().getCoins());
        g.command("home_grow","");g.command("home_grow","");assertEquals(3,home(g).get("size"));assertEquals(c-4800,g.player().getCoins());refused(g,"home_grow","");
    }
    @Test void piecesAreBoughtPlacedMovedAndPutAway(){
        GameSession g=hero(3000);g.command("home_buy",DOOR);refused(g,"home_place","barrel:10:10:0");refused(g,"home_furnish","peaks-lantern");refused(g,"home_furnish","trophy-0");
        g.command("home_furnish","barrel");g.command("home_place","barrel:10:20:0");refused(g,"home_place","barrel:30:20:0");
        g.command("home_place","0:40:50:1");Map<?,?> p=(Map<?,?>)((List<?>)home(g).get("placed")).get(0);assertEquals(40,p.get("x"));assertEquals(true,p.get("turned"));
        refused(g,"home_place","0:400:50:1");refused(g,"home_place","5:40:50:1");
        g.command("home_away","0");assertTrue(((List<?>)home(g).get("placed")).isEmpty());refused(g,"home_away","0");
        for(int i=0;i<3;i++)g.command("home_furnish","barrel");refused(g,"home_furnish","barrel");
        for(int i=0;i<4;i++)g.command("home_furnish","crate");for(int i=0;i<4;i++){g.command("home_place","barrel:1:"+i+":0");g.command("home_place","crate:1:"+i+":0");}
        g.command("home_furnish","sack");refused(g,"home_place","sack:1:1:0");
        assertTrue(((List<?>)home(hero(0,SubArea.get(2).key(),"home:size:1","home:at:"+DOOR)).get("catalog")).toString().contains("trophy"));
    }
    @Test void theChestFreesTheBagAndLosesNothing(){
        GameSession g=hero(3000);g.command("home_buy",DOOR);refused(g,"buy_gear","WEAPON");int all=g.snapshot().inventory().size();
        g.command("home_store","g1");assertEquals(all-1,((List<?>)g.view().get("inventory")).size());assertEquals(all,g.snapshot().inventory().size(),"still in the save");
        refused(g,"home_store","g1");refused(g,"sell","g1");refused(g,"sell_many","g1,g2");
        g.command("home_store","g2");g.command("sell","g3");g.command("home_fetch","g1");assertFalse(((List<?>)home(g).get("chest")).toString().contains("id=g1"));
        g.command("equip","g2");assertTrue(((List<?>)home(g).get("chest")).isEmpty(),"putting a piece on takes it out");
        refused(g,"home_store","g2");
        for(int i=4;i<24;i++)g.command("home_store","g"+i);refused(g,"home_store","g24");
        GameSession again=GameSession.restore(g.snapshot(),new Random(1));assertEquals(20,((List<?>)home(again).get("chest")).size());
    }
    @Test void theGardenGrowsWithFightsNotWithTime(){
        GameSession g=hero(3000);g.command("home_buy",DOOR);refused(g,"home_plant","2:ROOTS");refused(g,"home_plant","0:GOLD");
        g.command("home_plant","0:ROOTS");refused(g,"home_plant","0:TEA");refused(g,"home_harvest","0");refused(g,"home_harvest","1");
        GameSave s=g.snapshot();Set<String> c=new HashSet<>(s.claimed());c.removeIf(f->f.startsWith("stat:won:"));c.add("stat:won:8");
        GameSession later=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),s.cleared(),c,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        later.command("home_harvest","0");assertEquals(1,Cooking.dishes(later.snapshot().claimed(),Cooking.HEARTY));refused(later,"home_harvest","0");
    }
    @Test void everyPieceHasAKingdomThatExists(){for(Homes.Piece p:Homes.CATALOG)assertTrue(p.kingdom().isEmpty()||KingdomData.ALL.stream().anyMatch(k->k.id().equals(p.kingdom())),p.id());}
    @Test void equippingFromTheChestStillNeedsRoomInTheBag(){
        GameSession g=hero(9000);g.command("home_buy",DOOR);g.command("home_store","g4");
        while(((List<?>)g.view().get("inventory")).size()<30)g.command("buy_gear","WEAPON");
        refused(g,"equip","g4");g.command("sell","g6");g.command("equip","g4");assertTrue(((List<?>)home(g).get("chest")).isEmpty());
    }
    @Test void anOlderSaveKeepsItsTrophies(){
        GameSession g=hero(900);GameSave s=g.snapshot();
        g=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),Set.of("WHISPERING_WOODS"),s.claimed(),s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        g.command("home_buy",DOOR);assertTrue(home(g).get("catalog").toString().contains("trophy-0"));
        // and a home bought before this was noted down: the next visit puts it right
        s=g.snapshot();Set<String> f=new HashSet<>(s.claimed());f.removeIf(x->x.startsWith("home:beat:"));
        g=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),s.cleared(),f,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        assertTrue(home(g).get("catalog").toString().contains("trophy-0"));assertTrue(home(g).get("letters").toString().contains("They sing about it"));
    }
    @Test void visitorsSeeTheRoomOnlyWhenTheDoorIsOpen(){
        GameSession g=hero(9000);assertThrows(RuntimeException.class,()->g.command("home_door",""));g.command("home_buy",DOOR);
        assertThrows(RuntimeException.class,()->Homes.visit(g.snapshot()));
        g.command("home_door","");g.command("home_furnish","crate");g.command("home_place","crate:40:50:0");
        Map<String,Object> v=Homes.visit(g.snapshot());assertEquals(Set.of("int","town","placed","catalog","name"),v.keySet());
        assertEquals(1,((List<?>)v.get("placed")).size());g.command("home_door","");assertThrows(RuntimeException.class,()->Homes.visit(g.snapshot()));
    }
    @Test void theStallSellsAfterEightFightsAndPaysOnce(){
        GameSession g=hero(9000);assertThrows(RuntimeException.class,()->g.command("home_stall","g4"));g.command("home_buy",DOOR);
        int bag=((List<?>)g.view().get("inventory")).size();Equipment item=g.snapshot().inventory().stream().filter(i->i.id().equals("g4")).findFirst().orElseThrow();
        g.command("home_stall","g4");assertEquals(bag-1,((List<?>)g.view().get("inventory")).size());refused(g,"home_stall","g5");refused(g,"home_takings","");
        GameSave s=g.snapshot();Set<String> f=new HashSet<>(s.claimed());HeroStats.add(f,"won",8);
        GameSession h=GameSession.restore(new GameSave(s.schemaVersion(),s.player(),s.mode(),s.area(),s.room(),s.kills(),s.deaths(),s.towerBest(),s.towerFloor(),s.cleared(),f,s.inventory(),s.equipped(),s.log(),s.battle()),new Random(1));
        int had=h.player().getCoins();h.command("home_takings","");assertEquals(had+item.value()*3/2,h.player().getCoins());assertThrows(RuntimeException.class,()->h.command("home_takings",""));
    }
    /** Buying at the shop to sell on the stall must never pay. */
    @Test void theStallIsNoTradingMachine(){
        for(int level:new int[]{1,15,30,60}){Player p=PlayerClass.MAGE.create("S");p.setLevel(level);p.addCoins(1_000_000);GameSession g=new GameSession(p,new Random(level));
            for(int i=0;i<12;i++){int had=g.player().getCoins();Set<String> old=new HashSet<>();g.snapshot().inventory().forEach(x->old.add(x.id()));g.command("buy_gear","WEAPON");
                Equipment got=g.snapshot().inventory().stream().filter(x->!old.contains(x.id())).findFirst().orElseThrow();assertTrue(Homes.stallPrice(got)<=had-g.player().getCoins(),level+": "+got.name()+" "+Homes.stallPrice(got)+" for "+(had-g.player().getCoins()));}}
    }
}
