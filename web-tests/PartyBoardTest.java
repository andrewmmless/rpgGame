import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** The Party Board shows waiting parties only, never your own, and forgets them when they start, fill or go stale. */
class PartyBoardTest {
    private static CoopDungeon party(int members){
        CoopDungeon p=new CoopDungeon();
        for(int i=0;i<members;i++){Player pl=PlayerClass.WARRIOR.create("P"+i);pl.setLevel(20);pl.setHealth(pl.getMaxHealth());p.add("p"+i,new GameSession(pl,new Random(i)).snapshot());}
        return p;
    }
    @Test void aWaitingPartyIsListedForOthers(){
        PartyBoard b=new PartyBoard();CoopDungeon p=party(1);b.pin("p0","abcdef",p,1000);
        var seen=b.list("someone",2000,c->p);assertEquals(1,seen.size());
        assertEquals("abcdef",seen.get(0).get("code"));assertEquals("P0",seen.get(0).get("name"));assertEquals("cindergard",seen.get(0).get("home"));
        assertTrue(b.list("p0",2000,c->p).isEmpty(),"not your own");assertEquals(1,b.list("someone",2000,c->p).size(),"and it stays pinned");
    }
    @Test void onlyAHostWithRoomMayPin(){
        PartyBoard b=new PartyBoard();
        assertThrows(IllegalArgumentException.class,()->b.pin("p1","x",party(1),0),"not the host");
        assertThrows(IllegalArgumentException.class,()->b.pin("p0","x",party(2),0),"full");
        assertThrows(IllegalArgumentException.class,()->b.pin("p0",null,null,0),"no party");
    }
    @Test void pinsAreDroppedWhenTheyNoLongerHold(){
        for(int why=0;why<3;why++){
            PartyBoard b=new PartyBoard();CoopDungeon p=party(1);b.pin("p0","abcdef",p,0);
            long now=why==0?PartyBoard.LASTS+1:10;if(why==1)p.state="BATTLE";int gone=why;
            assertTrue(b.list("x",now,c->gone==2?null:p).isEmpty(),"reason "+why);
            p.state="LOBBY";assertTrue(b.list("x",10,c->p).isEmpty(),"and it does not come back");
        }
    }
}
