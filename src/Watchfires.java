import java.util.*;

/**
 * Watchfires: a small board game played in town. 5×5 with a well in the middle, you and a townsperson light fires in turn.
 * A new fire takes over a neighbouring rival fire that now has two or more of yours beside it, and more than of its own.
 * When all 24 squares are lit, the most fires wins. The first win against each opponent pays coins, once.
 */
final class Watchfires {
    private Watchfires(){}
    static final int SIDE=5,WELL=12;
    static final char EMPTY='.',MINE='m',THEIRS='t',WALL='#';
    private static final String BOARD="wf:board:",FOE="wf:foe:",WON="wf:won:";
    static final List<String> CINDER=List.of("Pip the stable hand","Sergeant Bram of the gate","Old Maud the archivist");
    static final List<String> PEAKS=List.of("Little Ren of the inn","Gatekeeper Shu","Old Master Yun");
    static final int[] PRIZE={30,60,120};

    static String fresh(){char[] b=new char[SIDE*SIDE];Arrays.fill(b,EMPTY);b[WELL]=WALL;return new String(b);}
    private static List<Integer> beside(int i){
        List<Integer> out=new ArrayList<>(4);int r=i/SIDE,c=i%SIDE;
        if(r>0)out.add(i-SIDE);if(r<SIDE-1)out.add(i+SIDE);if(c>0)out.add(i-1);if(c<SIDE-1)out.add(i+1);return out;
    }
    private static int count(char[] b,int i,char who){int n=0;for(int j:beside(i))if(b[j]==who)n++;return n;}
    /** Light a fire for one side; the board after it, with any fires it takes over. */
    static String place(String board,int at,char who){
        char[] b=board.toCharArray();if(at<0||at>=b.length||b[at]!=EMPTY)throw new IllegalArgumentException("That square is not free.");
        b[at]=who;char other=who==MINE?THEIRS:MINE;List<Integer> taken=new ArrayList<>();
        for(int j:beside(at))if(b[j]==other&&count(b,j,who)>=2&&count(b,j,who)>count(b,j,other))taken.add(j);
        for(int j:taken)b[j]=who;return new String(b);
    }
    static int fires(String board,char who){int n=0;for(char c:board.toCharArray())if(c==who)n++;return n;}
    static boolean over(String board){return board.indexOf(EMPTY)<0;}
    private static int lead(String board,char who){return fires(board,who)-fires(board,who==MINE?THEIRS:MINE);}
    /** The townsperson's square. Skill 0 often plays anywhere, 1 takes what it can, 2 also thinks about your answer. */
    static int choose(String board,int skill,char who,Random random){
        char other=who==MINE?THEIRS:MINE;List<Integer> free=new ArrayList<>(),best=new ArrayList<>();
        for(int i=0;i<board.length();i++)if(board.charAt(i)==EMPTY)free.add(i);
        if(skill==0&&random.nextInt(3)>0)return free.get(random.nextInt(free.size()));
        int top=Integer.MIN_VALUE;
        for(int i:free){String after=place(board,i,who);int score=lead(after,who)*10;
            if(skill>=2){int worst=score;for(int j:free)if(j!=i)worst=Math.min(worst,lead(place(after,j,other),who)*10);score=worst;}
            if(skill>=1)for(int j:beside(i))if(after.charAt(j)==who)score+=1; // fires that stand together are hard to take
            if(score>top){top=score;best.clear();}if(score==top)best.add(i);}
        return best.get(random.nextInt(best.size()));
    }

    private static String read(Set<String> flags,String prefix){for(String f:flags)if(f.startsWith(prefix))return f.substring(prefix.length());return null;}
    private static void write(Set<String> flags,String prefix,String value){flags.removeIf(f->f.startsWith(prefix));if(value!=null)flags.add(prefix+value);}
    private static boolean peaks(Set<String> flags){return Kingdoms.from(flags,"ninepeaks");}
    private static List<String> names(Set<String> flags){return peaks(flags)?PEAKS:CINDER;}

    /** "start:N" sits down with opponent N; "place:I" lights a square, and the opponent answers at once. */
    static String command(String value,Set<String> flags,Player player,Random random){
        String[] p=value.split(":",2);if(p.length!=2)throw new IllegalArgumentException("Choose a square or an opponent.");
        int n=Integer.parseInt(p[1]);
        if(p[0].equals("start")){if(n<0||n>2)throw new IllegalArgumentException("Nobody by that name plays.");
            write(flags,FOE,String.valueOf(n));String opened=fresh();
            // the host lights first, so the last fire of the game is yours
            write(flags,BOARD,place(opened,choose(opened,n,THEIRS,random),THEIRS));return names(flags).get(n)+" sets out the board and lights the first fire.";}
        String board=read(flags,BOARD),foe=read(flags,FOE);
        if(!p[0].equals("place")||board==null||foe==null||over(board))throw new IllegalArgumentException("Sit down to a game first.");
        int who=Integer.parseInt(foe);
        board=place(board,n,MINE);if(!over(board))board=place(board,choose(board,who,THEIRS,random),THEIRS);
        write(flags,BOARD,board);
        if(!over(board))return "Fires: you "+fires(board,MINE)+", them "+fires(board,THEIRS)+".";
        String name=names(flags).get(who),score=fires(board,MINE)+" to "+fires(board,THEIRS);
        if(lead(board,MINE)==0)return "A draw with "+name+", "+score+".";
        if(lead(board,MINE)<0)return name+" wins, "+score+".";
        if(!flags.add(WON+(peaks(flags)?"p":"c")+who))return "You beat "+name+", "+score+".";
        player.addCoins(PRIZE[who]);return "You beat "+name+", "+score+", for the first time: +"+PRIZE[who]+" coins.";
    }
    static Map<String,Object> view(Set<String> flags){
        Map<String,Object> m=new LinkedHashMap<>();String board=read(flags,BOARD),foe=read(flags,FOE);List<String> names=names(flags);
        List<Map<String,Object>> list=new ArrayList<>();
        for(int i=0;i<3;i++)list.add(Map.of("name",names.get(i),"prize",PRIZE[i],"beaten",flags.contains(WON+(peaks(flags)?"p":"c")+i)));
        m.put("opponents",list);
        if(board!=null&&foe!=null){m.put("board",board);m.put("foe",names.get(Integer.parseInt(foe)));m.put("mine",fires(board,MINE));m.put("theirs",fires(board,THEIRS));m.put("over",over(board));}
        return m;
    }
}
