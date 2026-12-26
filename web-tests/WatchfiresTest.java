import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class WatchfiresTest {
    @Test void aNewFireTakesAWeakNeighbour(){
        String b=Watchfires.place(Watchfires.fresh(),0,Watchfires.THEIRS);
        b=Watchfires.place(b,1,Watchfires.MINE);
        assertEquals(Watchfires.THEIRS,b.charAt(0),"one neighbour is not enough");
        b=Watchfires.place(b,5,Watchfires.MINE);
        assertEquals(Watchfires.MINE,b.charAt(0),"two of yours beside it, none of theirs");
        String full=b;assertThrows(IllegalArgumentException.class,()->Watchfires.place(full,0,Watchfires.MINE));
        assertThrows(IllegalArgumentException.class,()->Watchfires.place(full,Watchfires.WELL,Watchfires.MINE));
    }
    private static int winsAgainst(int skill,int games){
        int won=0;
        for(int s=0;s<games;s++){Random r=new Random(s);String b=Watchfires.fresh();
            while(!Watchfires.over(b)){b=Watchfires.place(b,Watchfires.choose(b,skill,Watchfires.THEIRS,r),Watchfires.THEIRS);
                if(!Watchfires.over(b))b=Watchfires.place(b,Watchfires.choose(b,2,Watchfires.MINE,r),Watchfires.MINE);}
            if(Watchfires.fires(b,Watchfires.MINE)>Watchfires.fires(b,Watchfires.THEIRS))won++;}
        return won;
    }
    @Test void aCarefulPlayerCanBeatEveryoneAndTheOpponentsGetHarder(){
        int easy=winsAgainst(0,200),mid=winsAgainst(1,200),hard=winsAgainst(2,200);
        System.out.println("watchfires careful-player wins of 200: "+easy+" "+mid+" "+hard);
        assertTrue(easy>=150,"first opponent "+easy);assertTrue(mid>=80,"second "+mid);assertTrue(hard>=30,"the master can be beaten "+hard);
        assertTrue(easy>mid&&mid>hard,easy+" "+mid+" "+hard);
    }
    @Test void thePrizeIsPaidOnce(){
        Player p=PlayerClass.WARRIOR.create("K");Set<String> flags=new HashSet<>();int coins=p.getCoins(),wins=0;
        for(int seed=0;seed<40&&wins<2;seed++){Random r=new Random(seed);Watchfires.command("start:0",flags,p,r);String last="";
            while(!Boolean.TRUE.equals(Watchfires.view(flags).get("over"))){String b=(String)Watchfires.view(flags).get("board");last=Watchfires.command("place:"+Watchfires.choose(b,2,Watchfires.MINE,r),flags,p,r);}
            if(last.startsWith("You beat"))wins++;}
        assertEquals(2,wins);assertEquals(coins+Watchfires.PRIZE[0],p.getCoins());
    }
    @Test void itIsPlayedInTownThroughTheServer(){
        GameSession g=new GameSession(PlayerClass.MAGE.create("M"),new Random(3));g.command("watchfire","start:1");
        String b=(String)((Map<?,?>)g.view().get("watchfires")).get("board");assertEquals(1,Watchfires.fires(b,Watchfires.THEIRS));
        g.command("watchfire","place:"+b.indexOf(Watchfires.EMPTY));
        b=(String)((Map<?,?>)g.view().get("watchfires")).get("board");assertEquals(3,Watchfires.fires(b,Watchfires.MINE)+Watchfires.fires(b,Watchfires.THEIRS));
        assertEquals(3,((List<?>)((Map<?,?>)g.view().get("watchfires")).get("opponents")).size());
    }
}
