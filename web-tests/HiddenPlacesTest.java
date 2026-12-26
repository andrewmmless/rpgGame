import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Every hidden place has a solution (bells exactly one), wrong answers change nothing, and it pays once. */
class HiddenPlacesTest {
    static List<int[]> orders(int n){List<int[]> out=new ArrayList<>();build(new int[n],0,new boolean[n],out);return out;}
    static void build(int[] a,int i,boolean[] used,List<int[]> out){if(i==a.length){out.add(a.clone());return;}
        for(int v=0;v<a.length;v++)if(!used[v]){used[v]=true;a[i]=v;build(a,i+1,used,out);used[v]=false;}}
    static boolean walk(String board,List<Integer> path,int stones){
        if(path.size()==stones)return true;String[] r=board.split("\\|");int w=r[0].length(),at=path.get(path.size()-1);
        for(int n:new int[]{at-w,at+w,at%w>0?at-1:-1,at%w<w-1?at+1:-1}){
            if(n<0||n>=w*r.length||r[n/w].charAt(n%w)=='#'||path.contains(n))continue;
            path.add(n);if(walk(board,path,stones))return true;path.remove(path.size()-1);}
        return false;
    }
    static int[] solution(HiddenPlaces.Place p){
        switch(p.kind()){
            case "bells"->{List<int[]> ok=orders(p.bells().size()).stream().filter(o->HiddenPlaces.satisfies(p,o)).toList();assertEquals(1,ok.size(),p.id()+" needs exactly one order");return ok.get(0);}
            case "lamps"->{for(int mask=1;mask<512;mask++){int m=mask;int[] taps=java.util.stream.IntStream.range(0,9).filter(i->(m>>i&1)==1).toArray();
                    if(HiddenPlaces.allLit(p.board(),taps)){assertTrue(taps.length>=2,p.id()+" is one tap");return taps;}}}
            default->{String flat=p.board().replace("|","");int w=p.board().indexOf('|');
                    List<Integer> path=new ArrayList<>(List.of(p.board().replace("|","").indexOf('S')));
                    if(walk(p.board(),path,(int)flat.chars().filter(c->c!='#').count()))return path.stream().mapToInt(i->i).toArray();}
        }
        return fail(p.id()+" cannot be solved");
    }
    static String moves(int[] a){return Arrays.stream(a).mapToObj(String::valueOf).reduce((x,y)->x+","+y).orElse("");}

    @Test void eachCanBeSolvedOnceForItsPrize(){
        Player player=PlayerClass.ROGUE.create("R");Set<String> flags=new HashSet<>();int coins=player.getCoins();
        for(HiddenPlaces.Place p:HiddenPlaces.ALL){
            String value=p.id()+":"+moves(solution(p));
            assertThrows(IllegalArgumentException.class,()->HiddenPlaces.solve(p.id()+":0,1",player,flags));
            assertFalse(HiddenPlaces.solved(flags,p.id()));
            HiddenPlaces.solve(value,player,flags);coins+=HiddenPlaces.PRIZE;assertEquals(coins,player.getCoins(),p.id());
            assertThrows(IllegalArgumentException.class,()->HiddenPlaces.solve(value,player,flags));
        }
        assertEquals(coins,player.getCoins());
    }
    @Test void nonsenseIsRefused(){
        Player player=PlayerClass.MAGE.create("M");Set<String> flags=new HashSet<>();
        for(String v:List.of("","nowhere:1","chapel","chapel:a,b","chapel:0,0,0,0,0","watchtower:99","ford:0,0"))
            assertThrows(IllegalArgumentException.class,()->HiddenPlaces.solve(v,player,flags),v);
        assertTrue(flags.isEmpty());
    }
}
