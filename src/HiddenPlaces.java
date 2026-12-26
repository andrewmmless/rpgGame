import java.util.*;

/**
 * Hidden places found by exploring, one short puzzle each: bells rung in the order their clues give, lamps that flip
 * their neighbours, and stepping stones crossed without treading one twice. Solved once for coins; never required.
 */
final class HiddenPlaces {
    private HiddenPlaces(){}
    static final int PRIZE=80;

    /** A clue is {kind, bell, other}: kind "first", "last", "before", "next" (right after) or "inner" (neither end). */
    record Place(String id,String name,String kind,String intro,String reward,List<String> bells,List<int[]> clues,String board){}
    static final int FIRST=0,LAST=1,BEFORE=2,NEXT=3,INNER=4;

    static final List<Place> ALL=List.of(
        new Place("chapel","The Sunken Chapel","bells","Five cracked bells still hang. A verse is cut into the step.",
            "Under the loose step, a choir purse nobody came back for.",List.of("Dawn","Noon","Dusk","Night","Feast"),
            List.of(new int[]{FIRST,3,0},new int[]{NEXT,0,3},new int[]{BEFORE,4,1},new int[]{LAST,2,0}),""),
        new Place("watchtower","The Broken Watchtower","lamps","Nine lamps on the old signal floor. Each wick is tied to the ones beside it.",
            "The beacon catches, and a strongbox clicks open below it.",List.of(),List.of(),"x.x......"),
        new Place("ford","The Drowned Ford","stones","Flat stones cross the water. Any stone you leave sinks behind you.",
            "On the far bank, a tinker’s satchel wrapped in oilcloth.",List.of(),List.of(),"S....|.#...|...#.|....."),
        new Place("shrine","The Silent Bell Shrine","bells","Five temple bells and a line of brushwork, half washed away.",
            "The last note opens a drawer in the altar.",List.of("Crane","Tiger","Tortoise","Dragon","Sparrow"),
            List.of(new int[]{FIRST,2,0},new int[]{NEXT,3,2},new int[]{BEFORE,1,4},new int[]{LAST,0,0},new int[]{INNER,1,0}),""),
        new Place("lanterns","The Lantern Terrace","lamps","Nine stone lanterns. Touch one and its neighbours stir.",
            "With every lantern lit, an elder’s forgotten offering shows itself.",List.of(),List.of(),".x.x.x.x."),
        new Place("lotus","The Lotus Steps","stones","Lotus pads over a still pool. Each one folds under after you.",
            "A jade-inlaid box rests where the last pad meets the rock.",List.of(),List.of(),".....|..#..|S...#|.....") );

    static Place of(String id){return ALL.stream().filter(p->p.id().equals(id)).findFirst().orElse(null);}
    static boolean solved(Set<String> flags,String id){return flags.contains("place:"+id);}

    static String clueText(Place p,int[] c){
        String a=p.bells().get(c[1]),b=p.bells().get(c[2]);
        return switch(c[0]){case FIRST->a+" rings first.";case LAST->a+" rings last.";case BEFORE->a+" rings before "+b+".";
            case NEXT->a+" rings straight after "+b+".";default->a+" is neither first nor last.";};
    }
    static boolean satisfies(Place p,int[] order){
        int[] at=new int[order.length];Arrays.fill(at,-1);
        for(int i=0;i<order.length;i++){if(order[i]<0||order[i]>=order.length||at[order[i]]>=0)return false;at[order[i]]=i;}
        for(int[] c:p.clues()){int a=at[c[1]],b=at[c[2]];boolean ok=switch(c[0]){case FIRST->a==0;case LAST->a==order.length-1;case BEFORE->a<b;case NEXT->a==b+1;default->a>0&&a<order.length-1;};if(!ok)return false;}
        return true;
    }
    static boolean allLit(String start,int[] taps){
        boolean[] lit=new boolean[9];for(int i=0;i<9;i++)lit[i]=start.charAt(i)=='x';
        for(int t:taps){if(t<0||t>8)return false;int r=t/3,c=t%3;
            for(int[] d:new int[][]{{0,0},{1,0},{-1,0},{0,1},{0,-1}}){int y=r+d[0],x=c+d[1];if(y>=0&&y<3&&x>=0&&x<3)lit[y*3+x]^=true;}}
        for(boolean on:lit)if(!on)return false;return true;
    }
    /** The path lists cells (row*width+column), starting on S, one step at a time, covering every stone once. */
    static boolean crossed(String board,int[] path){
        String[] rows=board.split("\\|");int w=rows[0].length(),stones=0;
        for(String r:rows)for(char c:r.toCharArray())if(c!='#')stones++;
        if(path.length!=stones)return false;
        Set<Integer> seen=new HashSet<>();
        for(int i=0;i<path.length;i++){int n=path[i];if(n<0||n>=w*rows.length||rows[n/w].charAt(n%w)=='#'||!seen.add(n))return false;
            if(i==0){if(rows[n/w].charAt(n%w)!='S')return false;}
            else if(Math.abs(n/w-path[i-1]/w)+Math.abs(n%w-path[i-1]%w)!=1)return false;}
        return true;
    }

    /** value is "id:1,2,3": the bells, taps or stones in order. */
    static String solve(String value,Player player,Set<String> flags){
        String[] parts=value.split(":",2);Place p=parts.length==2?of(parts[0]):null;
        CoopDungeon.require(p!=null,"There is nothing like that here.");
        CoopDungeon.require(!solved(flags,p.id()),p.name()+" has already given you what it had.");
        String[] bits=parts[1].split(",");CoopDungeon.require(bits.length<=40,"That is too many moves.");
        int[] moves=new int[bits.length];
        try{for(int i=0;i<bits.length;i++)moves[i]=Integer.parseInt(bits[i].trim());}catch(NumberFormatException e){throw new IllegalArgumentException("Nothing happens.");}
        boolean ok=switch(p.kind()){case "bells"->moves.length==p.bells().size()&&satisfies(p,moves);case "lamps"->allLit(p.board(),moves);default->crossed(p.board(),moves);};
        CoopDungeon.require(ok,"Nothing happens. Try again.");
        flags.add("place:"+p.id());player.addCoins(PRIZE);
        return p.reward()+" (+"+PRIZE+" coins)";
    }
    static List<Map<String,Object>> view(Set<String> flags){
        return ALL.stream().map(p->Map.<String,Object>of("id",p.id(),"name",p.name(),"kind",p.kind(),"intro",p.intro(),"solved",solved(flags,p.id()),
            "bells",p.bells(),"clues",p.clues().stream().map(c->clueText(p,c)).toList(),"board",p.board())).toList();
    }
}
