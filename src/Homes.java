import java.util.*;

/**
 * A home of your own (Andrew: property, storage, a garden and an Animal Crossing feel for decorating). Any house you can
 * walk into and nobody works in is for sale. It is for comfort only: it never touches a fight. Everything lives in the
 * hero's flags; a piece of gear in the chest stays in the save, it just no longer counts against the bag.
 */
final class Homes {
    private Homes(){}
    static final int[] PRICE={500,1200,3000},PIECES={8,14,20},CHEST={20,40,60},BEDS={2,3,4};
    static final int MOVE=100,COPIES=4,FIGHTS=8;
    /** kingdom "" sells everywhere; region >= 0 is a trophy, free once that region's last road is cleared. */
    record Piece(String id,String name,int price,String kingdom,int region){}
    static final List<Piece> CATALOG;
    static{
        List<Piece> l=new ArrayList<>(List.of(
            new Piece("flowerpots","Flowerpots",30,"",-1),new Piece("barrel","Barrel",20,"",-1),new Piece("crate","Crate",20,"",-1),new Piece("sack","Grain sack",15,"",-1),
            new Piece("cind-bench","Carved bench",60,"cindergard",-1),new Piece("cind-banner","Ember banner",80,"cindergard",-1),new Piece("knight","Knight statue",250,"cindergard",-1),new Piece("lamp","Street lamp",90,"cindergard",-1),new Piece("cind-stall","Market counter",140,"cindergard",-1),
            new Piece("peaks-bench","Bamboo bench",60,"ninepeaks",-1),new Piece("peaks-lantern","Paper lantern",80,"ninepeaks",-1),new Piece("peaks-statue","Stone lion",250,"ninepeaks",-1),new Piece("rack","Weapon rack",140,"ninepeaks",-1),new Piece("laundry","Drying line",40,"ninepeaks",-1),
            new Piece("hay","Hay bale",25,"wilds",-1),new Piece("trough","Water trough",60,"wilds",-1),new Piece("old-bench","Split-log bench",60,"wilds",-1)));
        for(int r=0;r<KingdomData.regions().size();r++)l.add(new Piece("trophy-"+r,KingdomData.regions().get(r).boss()+" trophy",0,"",r));
        CATALOG=List.copyOf(l);
    }
    enum Crop{ HERBS("Healing herbs",10),ROOTS("Winter roots",12),TEA("Tea leaves",8); final String label;final int price; Crop(String label,int price){this.label=label;this.price=price;} }

    private static Optional<String> value(Set<String> flags,String prefix){return flags.stream().filter(f->f.startsWith(prefix)).map(f->f.substring(prefix.length())).findFirst();}
    private static int number(Set<String> flags,String prefix){return value(flags,prefix).map(Integer::parseInt).orElse(0);}
    private static void put(Set<String> flags,String prefix,Object v){flags.removeIf(f->f.startsWith(prefix));flags.add(prefix+v);}
    static int size(Set<String> flags){return number(flags,"home:size:");}
    private static void owner(Set<String> flags){CoopDungeon.require(size(flags)>0,"You have no home yet. Look for an empty house in any town.");}
    /** Gear resting in the chest. */
    static boolean stored(Set<String> flags,String item){return flags.contains("home:kept:"+item);}
    static int storedCount(Set<String> flags){return (int)flags.stream().filter(f->f.startsWith("home:kept:")).count();}

    /** "door|room picture|town", as the door you stand in describes itself. */
    static String buy(String where,Player p,Set<String> flags){
        CoopDungeon.require(where!=null&&where.matches("door:[A-Za-z0-9:_-]{1,40}\\|[a-z0-9-]{0,40}\\|[A-Za-z0-9 '’-]{1,40}"),"That house is not for sale.");
        boolean moving=size(flags)>0;
        CoopDungeon.require(!value(flags,"home:at:").orElse("").equals(where),"You already live here.");
        int price=moving?MOVE:PRICE[0];CoopDungeon.require(p.spendCoins(price),(moving?"Moving house costs ":"This house costs ")+price+" coins.");
        put(flags,"home:at:",where);if(!moving)put(flags,"home:size:",1);
        String town=where.substring(where.lastIndexOf('|')+1);
        return moving?"The carter brings everything over. You live in "+town+" now.":"The key is yours. You have a home in "+town+".";
    }
    static String grow(Player p,Set<String> flags){
        owner(flags);int s=size(flags);CoopDungeon.require(s<PRICE.length,"Your home is as large as it gets.");
        CoopDungeon.require(p.spendCoins(PRICE[s]),"Building on costs "+PRICE[s]+" coins.");put(flags,"home:size:",s+1);
        return "The builders finish: room for "+PIECES[s]+" pieces, a bigger chest and another garden bed.";
    }
    // ---------- Furnishing ----------
    private static Piece piece(String id){return CATALOG.stream().filter(x->x.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("Nobody sells that."));}
    private static boolean trophyWon(Piece x,Set<String> flags){return flags.contains(SubArea.get(x.region()*3+2).key())||flags.contains("home:beat:"+x.region());}
    /** Older saves remember a beaten region by its name only: note those down so their trophies are here too. */
    static void remember(Set<String> flags,Set<String> cleared){
        for(Piece x:CATALOG)if(x.region()>=0&&!trophyWon(x,flags)&&SubArea.get(x.region()*3+2).complete(flags,cleared))flags.add("home:beat:"+x.region());
    }
    static int owned(Set<String> flags,Piece x){return x.region()>=0?(trophyWon(x,flags)?1:0):number(flags,"home:own:"+x.id()+":");}
    private static List<String[]> placed(Set<String> flags){
        return flags.stream().filter(f->f.startsWith("home:put:")).map(f->f.substring(9).split(":")).sorted(Comparator.comparingInt(a->Integer.parseInt(a[0]))).toList();
    }
    static long out(Set<String> flags,String id){return placed(flags).stream().filter(a->a[1].equals(id)).count();}
    static String furnish(String id,Player p,Set<String> flags){
        owner(flags);Piece x=piece(id);CoopDungeon.require(x.region()<0,"A trophy is won, not bought.");
        CoopDungeon.require(owned(flags,x)<COPIES,"You have plenty of those.");
        CoopDungeon.require(x.kingdom().isEmpty()||x.kingdom().equals(Kingdoms.current(flags).id()),"That is made in another land. Buy it while you are there.");
        CoopDungeon.require(p.spendCoins(x.price()),x.name()+" costs "+x.price()+" coins.");
        put(flags,"home:own:"+x.id()+":",owned(flags,x)+1);return x.name()+" delivered to your home.";
    }
    /** A piece that came as a present; it may go past the number the carpenter would sell you. */
    static String gift(Set<String> flags,String id){Piece x=piece(id);put(flags,"home:own:"+x.id()+":",owned(flags,x)+1);return x.name().toLowerCase(Locale.ROOT);}
    /** "id:x:y:turned" puts a piece down; "n:x:y:turned" with a number moves the piece already standing there. x and y are 0 to 100. */
    static String place(String v,Set<String> flags){
        owner(flags);String[] a=v==null?new String[0]:v.split(":");CoopDungeon.require(a.length==4&&a[1].matches("\\d{1,3}")&&a[2].matches("\\d{1,3}")&&a[3].matches("[01]"),"Choose a spot.");
        CoopDungeon.require(Integer.parseInt(a[1])<=100&&Integer.parseInt(a[2])<=100,"Choose a spot inside.");
        List<String[]> now=placed(flags);String id;int n;
        if(a[0].matches("\\d{1,2}")){n=Integer.parseInt(a[0]);id=now.stream().filter(q->Integer.parseInt(q[0])==n).findFirst().orElseThrow(()->new IllegalArgumentException("Nothing stands there."))[1];}
        else{Piece x=piece(a[0]);id=x.id();CoopDungeon.require(out(flags,id)<owned(flags,x),"You have none of those left to put down.");
            CoopDungeon.require(now.size()<PIECES[size(flags)-1],"Your home is full. Put something away first.");
            int free=0;while(taken(now,free))free++;n=free;}
        put(flags,"home:put:"+n+":",id+":"+a[1]+":"+a[2]+":"+a[3]);return "";
    }
    private static boolean taken(List<String[]> now,int n){return now.stream().anyMatch(q->Integer.parseInt(q[0])==n);}
    static String putAway(String n,Set<String> flags){
        CoopDungeon.require(n!=null&&n.matches("\\d{1,2}")&&flags.removeIf(f->f.startsWith("home:put:"+n+":")),"Nothing stands there.");return "";
    }
    // ---------- The chest ----------
    static String store(Equipment item,boolean worn,Set<String> flags){
        owner(flags);CoopDungeon.require(!worn&&!item.natal(),"You are using that.");CoopDungeon.require(!stored(flags,item.id()),"It is already in the chest.");
        CoopDungeon.require(storedCount(flags)<CHEST[size(flags)-1],"The chest is full.");flags.add("home:kept:"+item.id());return item.name()+" goes into the chest.";
    }
    static String fetch(Equipment item,int carried,Set<String> flags){
        CoopDungeon.require(stored(flags,item.id()),"That is not in the chest.");CoopDungeon.require(carried<Bags.size(flags),"Make room in your bag first.");
        flags.remove("home:kept:"+item.id());return "You take "+item.name()+" out of the chest.";
    }
    // ---------- The stall by the door: gear left on it sells for half as much again, once you have been out ----------
    static int stallPrice(Equipment item){return item.value()*3/2;}
    /** "home:stall:slot:price:when:name". The piece is gone for good; only its price is still to come. */
    static String stall(Equipment item,Set<String> flags){
        owner(flags);int slot=0;while(value(flags,"home:stall:"+slot+":").isPresent())slot++;
        CoopDungeon.require(slot<size(flags),"The stall is full.");
        flags.add("home:stall:"+slot+":"+stallPrice(item)+":"+season(flags)+":"+item.name());
        return item.name()+" goes on the stall for "+stallPrice(item)+" coins. It will be sold after "+FIGHTS+" fights won.";
    }
    static String takings(Player p,Set<String> flags){
        owner(flags);int coins=0;List<String> sold=new ArrayList<>();
        for(String f:List.copyOf(flags))if(f.startsWith("home:stall:")){String[] a=f.split(":",6);if(stallLeft(flags,a)>0)continue;coins+=Integer.parseInt(a[3]);sold.add(a[5]);flags.remove(f);}
        CoopDungeon.require(!sold.isEmpty(),"Nothing has sold yet.");p.addCoins(coins);return "Sold: "+String.join(", ",sold)+". "+coins+" coins.";
    }
    private static long stallLeft(Set<String> flags,String[] a){return Math.max(0,Long.parseLong(a[4])+FIGHTS-season(flags));}
    // ---------- The garden: it grows while you win fights, never on a clock ----------
    private static long season(Set<String> flags){return HeroStats.get(flags,"won")+4*HeroStats.get(flags,"coop");}
    static String plant(String v,Player p,Set<String> flags){
        owner(flags);String[] a=v==null?new String[0]:v.split(":");CoopDungeon.require(a.length==2&&a[0].matches("\\d")&&Integer.parseInt(a[0])<BEDS[size(flags)-1],"Choose a garden bed.");
        Crop c;try{c=Crop.valueOf(a[1]);}catch(IllegalArgumentException e){throw new IllegalArgumentException("Choose what to plant.");}
        CoopDungeon.require(value(flags,"home:bed:"+a[0]+":").isEmpty(),"Something is already growing there.");
        CoopDungeon.require(p.spendCoins(c.price),"The seeds cost "+c.price+" coins.");
        flags.add("home:bed:"+a[0]+":"+c.name()+":"+season(flags));return c.label+" planted. Ready after you win "+FIGHTS+" fights.";
    }
    static String harvest(String bed,Player p,Set<String> flags){
        owner(flags);CoopDungeon.require(bed!=null&&bed.matches("\\d"),"Choose a garden bed.");
        String[] a=value(flags,"home:bed:"+bed+":").orElseThrow(()->new IllegalArgumentException("Nothing grows there.")).split(":");Crop c=Crop.valueOf(a[0]);
        CoopDungeon.require(left(flags,a)==0,"Not ripe yet.");String got;
        if(c==Crop.HERBS){CoopDungeon.require(p.getPotions()<=97,"Make room in your potion pouch.");p.setPotions(p.getPotions()+2);got="two potions";}
        else{Cooking dish=c==Crop.ROOTS?Cooking.HEARTY:Cooking.CALM;CoopDungeon.require(Cooking.dishes(flags,dish)<Cooking.MAX_DISHES,"You carry enough of that dish already.");Cooking.give(flags,dish);got="a dish of "+dish.name(flags);}
        flags.removeIf(f->f.startsWith("home:bed:"+bed+":"));flags.add("home:grew");return c.label+" gathered: "+got+".";
    }
    private static long left(Set<String> flags,String[] bed){return Math.max(0,Long.parseLong(bed[1])+FIGHTS-season(flags));}

    // ---------- Visitors ----------
    static String door(Set<String> flags){owner(flags);if(flags.remove("home:open"))return "You close your door to visitors.";flags.add("home:open");return "Your door is open. Anyone who meets you on the road may look in.";}
    /** Only what stands in the room: nothing about the hero, their gear or their purse. */
    static Map<String,Object> visit(GameSave save){
        Set<String> flags=save.claimed();CoopDungeon.require(size(flags)>0&&flags.contains("home:open"),"Their door is closed.");
        Map<String,Object> all=view(flags),v=new LinkedHashMap<>();for(String k:List.of("int","town","placed"))v.put(k,all.get(k));
        v.put("catalog",CATALOG.stream().filter(x->out(flags,x.id())>0).map(x->Map.of("id",x.id(),"name",x.name(),"boss",x.region()<0?"":KingdomData.regions().get(x.region()).boss())).toList());
        v.put("name",save.player().name());return v;
    }

    static Map<String,Object> view(Set<String> flags){
        Map<String,Object> v=new LinkedHashMap<>();int s=size(flags);v.put("size",s);v.put("price",s==0?PRICE[0]:MOVE);
        if(s==0)return v;
        String[] at=value(flags,"home:at:").orElse("||Home").split("\\|",-1);v.put("door",at[0]);v.put("int",at[1]);v.put("town",at[2]);v.put("open",flags.contains("home:open"));
        v.put("next",s<PRICE.length?PRICE[s]:0);v.put("pieces",PIECES[s-1]);v.put("chestSize",CHEST[s-1]);
        String here=Kingdoms.current(flags).id();
        v.put("catalog",CATALOG.stream().filter(x->owned(flags,x)>0||x.region()<0).map(x->Map.of("id",x.id(),"name",x.name(),"price",x.price(),"owned",owned(flags,x),"out",out(flags,x.id()),"sold",x.region()<0&&(x.kingdom().isEmpty()||x.kingdom().equals(here))&&owned(flags,x)<COPIES,"boss",x.region()<0?"":KingdomData.regions().get(x.region()).boss())).toList());
        v.put("placed",placed(flags).stream().map(a->Map.of("n",Integer.parseInt(a[0]),"id",a[1],"x",Integer.parseInt(a[2]),"y",Integer.parseInt(a[3]),"turned",a[4].equals("1"))).toList());
        List<Map<String,Object>> beds=new ArrayList<>();
        for(int i=0;i<BEDS[s-1];i++){Optional<String> b=value(flags,"home:bed:"+i+":");beds.add(b.isEmpty()?Map.of("n",i,"crop",""):Map.of("n",i,"crop",Crop.valueOf(b.get().split(":")[0]).label,"left",left(flags,b.get().split(":"))));}
        v.put("letters",Letters.view(flags));v.put("beds",beds);
        v.put("stallSize",s);v.put("stall",flags.stream().filter(f->f.startsWith("home:stall:")).sorted().map(f->f.split(":",6)).map(a->Map.of("name",a[5],"price",Integer.parseInt(a[3]),"left",stallLeft(flags,a))).toList());v.put("crops",Arrays.stream(Crop.values()).map(c->Map.of("id",c.name(),"name",c.label,"price",c.price,"gives",c==Crop.HERBS?"two potions":"a dish of "+(c==Crop.ROOTS?Cooking.HEARTY:Cooking.CALM).name(flags))).toList());
        return v;
    }
}
