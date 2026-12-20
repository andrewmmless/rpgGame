import java.util.*;

/** After Ashwing: named bounty hunts and rematches with the four region bosses. Single fights, scaled to the player. */
public final class PostGame {
    private PostGame(){}
    public record Bounty(String id,String name,Area area,String text){}
    public static final List<Bounty> BOUNTIES=List.of(
        new Bounty("grey_widow","The Grey Widow",Area.WHISPERING_WOODS,"A wolf mother with a coat like ash. She leads what is left of the Alpha's pack."),
        new Bounty("old_tusk","Old Tusk",Area.WHISPERING_WOODS,"A boar the size of a cart. Hearthglen's fences are matchwood to him."),
        new Bounty("pale_queen","The Pale Queen",Area.STONEFANG_CAVES,"A white spider nesting in the abandoned lower shafts."),
        new Bounty("grimjaw","Grimjaw",Area.STONEFANG_CAVES,"A cave troll who learned to use the miners' own picks."),
        new Bounty("lantern_thief","The Lantern Thief",Area.FORGOTTEN_RUINS,"A wraith that snuffs Lanternfall's lamps and takes the names inside."),
        new Bounty("hollowmere","Sir Hollowmere",Area.FORGOTTEN_RUINS,"An armoured dead knight still holding a bridge for a king long buried."),
        new Bounty("cinderwing","Cinderwing",Area.DRAGONS_SPIRE,"Ashwing's last wyvern. It burns supply camps out of spite."),
        new Bounty("storm_crone","The Storm Crone",Area.DRAGONS_SPIRE,"A harpy matriarch calling lightning down on the Ashwatch road."));
    public static final String[] BOSSES={"Alpha Wolf","Orc Chieftain","Lich Acolyte","Ashwing, the Red Wyrm"};
    public static final int DAILY=5;

    public static boolean unlocked(Set<String> cleared){return cleared.contains(Area.DRAGONS_SPIRE.name());}
    public static int level(Player p){return Math.max(60,Math.min(Balance.MAX_LEVEL,p.getLevel()));}
    static String today(){return java.time.LocalDate.now().toString();}
    public static int usedToday(Set<String> flags){String d="post:day:"+today()+":";return (int)flags.stream().filter(f->f.startsWith(d)).count();}
    public static String active(Set<String> flags){return flags.stream().filter(f->f.startsWith("post:active:")).map(f->f.substring(12)).findFirst().orElse(null);}
    public static Bounty bounty(String id){return BOUNTIES.stream().filter(b->b.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Unknown bounty."));}

    /** Starts a fight; the caller puts the session into combat with the returned enemy. */
    public static Enemy start(String kind,String id,Player p,Set<String> flags,Set<String> cleared){
        CoopDungeon.require(unlocked(cleared),"Defeat Ashwing to open the bounty board.");
        CoopDungeon.require(!p.isDead(),"Rest before the hunt.");
        CoopDungeon.require(usedToday(flags)<DAILY,"The board has no more work for today. Come back tomorrow.");
        int level=level(p),hp=Balance.enemyHealth(level),attack=9+2*(level-1),xp=Balance.enemyXp(level);
        Enemy e;
        if(kind.equals("bounty")){Bounty b=bounty(id);e=new Enemy(b.name(),level,hp*2,(int)(attack*1.15),4+level,10+level,20+level*2,xp*3,xp*3).asBoss();}
        else{int i;try{i=Integer.parseInt(id);}catch(NumberFormatException x){throw new IllegalArgumentException("Choose a rematch.");}
            CoopDungeon.require(i>=0&&i<BOSSES.length,"Choose a rematch.");
            e=new Enemy(BOSSES[i],level,(int)(hp*1.4*1.5),(int)(attack*1.35),4+level,20+level,40+level*2,xp*5,xp*5).asBoss().signatureFight();}
        Weakness.apply(e);
        flags.removeIf(f->f.startsWith("post:active:"));flags.add("post:active:"+kind+":"+id);
        flags.add("post:day:"+today()+":"+usedToday(flags));
        flags.removeIf(f->f.startsWith("post:day:")&&!f.startsWith("post:day:"+today()+":"));
        return e;
    }
    /** Rewards for the fight just won. Returns log lines. */
    public static List<String> win(Player p,List<Equipment> inventory,Set<String> flags,Random random){
        String a=active(flags);flags.removeIf(f->f.startsWith("post:active:"));List<String> out=new ArrayList<>();if(a==null)return out;
        String[] parts=a.split(":",2);boolean bounty=parts[0].equals("bounty");String key="post:won:"+a;boolean first=flags.add(key);
        int level=level(p);
        Area area=bounty?bounty(parts[1]).area():Area.values()[Integer.parseInt(parts[1])];
        int coins=bounty?(first?300:80):(first?600:150);p.addCoins(coins);
        if(first||!bounty){Equipment item=Equipment.regionalDrop(random,level,true,p.getPlayerClass(),area);
            if(inventory.size()<30){inventory.add(item);out.add("Reward: "+item.name()+" ("+item.rarity().name().toLowerCase(Locale.ROOT)+").");}else{p.addCoins(item.value());out.add("Pack full: sold the reward for "+item.value()+" coins.");}}
        if(!bounty)out.add("Boss trophy: +1 "+BossMaterials.award(flags,Integer.parseInt(parts[1])*3+2)+".");
        out.add((first?"First "+(bounty?"bounty":"rematch")+" victory":"Victory")+": +"+coins+" coins.");
        if(bounty&&first&&BOUNTIES.stream().allMatch(b->flags.contains("post:won:bounty:"+b.id())))out.add("Every bounty on the board is crossed out. The wardens toast your name at the Lantern Inn.");
        if(!bounty&&first&&java.util.stream.IntStream.range(0,4).allMatch(i->flags.contains("post:won:rematch:"+i)))out.add("All four old foes defeated again. Cindergard's songs need a new verse.");
        return out;
    }
    public static void abandon(Set<String> flags){flags.removeIf(f->f.startsWith("post:active:"));}
    public static Map<String,Object> view(Player p,Set<String> flags,Set<String> cleared){
        Map<String,Object> m=new LinkedHashMap<>();
        m.put("unlocked",unlocked(cleared));m.put("level",level(p));m.put("left",Math.max(0,DAILY-usedToday(flags)));
        m.put("bounties",BOUNTIES.stream().map(b->Map.of("id",b.id(),"name",b.name(),"region",b.area().getDisplayName(),"text",b.text(),"done",flags.contains("post:won:bounty:"+b.id()))).toList());
        List<Map<String,Object>> rematches=new ArrayList<>();
        for(int i=0;i<BOSSES.length;i++)rematches.add(Map.of("id",String.valueOf(i),"name",BOSSES[i],"region",Area.values()[i].getDisplayName(),"text",BossPattern.lesson(BOSSES[i]),"done",flags.contains("post:won:rematch:"+i)));
        m.put("rematches",rematches);
        return m;
    }
}
