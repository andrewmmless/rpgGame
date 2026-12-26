import java.util.*;
import java.util.function.Predicate;

/**
 * Letters that wait at your home, from the innkeeper, the smith and the friend of your homeland. Each comes once, because of
 * something you did, never on a clock. Some enclose a small thing for the house. Comfort only: no letter asks for anything.
 */
final class Letters {
    private Letters(){}
    /** from: whose hand it is (Bonds). gift: a furniture id, "coins:n", a dish name, or "". */
    record Letter(String id,Bonds from,String title,String text,String gift,Predicate<Set<String>> when){}
    private static boolean road(Set<String> f,int nth){int i=Kingdoms.origin(f).routes().get(0).index()+nth;return f.contains(SubArea.get(i).key())||f.contains("home:beat:"+i/3);}
    private static long stat(Set<String> f,String name){return HeroStats.get(f,name);}
    static final List<Letter> ALL=List.of(
        new Letter("key",Bonds.INN,"So you have a door of your own","I heard about the house before you had the key in the lock. Every empty room wants something growing in it. Put these by the window.","flowerpots",f->Homes.size(f)>0),
        new Letter("road",Bonds.SHOP,"From the counter","The first carts came through your road this morning. Nobody aboard knew who cleared it, so I told them. Twice.","coins:30",f->road(f,0)),
        new Letter("harvest",Bonds.INN,"Your garden","You grew something and it did not die. My mother would have called that a talent. Come by, the pot is on.","HEARTY",f->f.contains("home:grew")),
        new Letter("region",Bonds.FRIEND,"They sing about it, badly","There is a song about what you did. The tune is stolen and it gets your hair wrong. I know all the words now, and I am sorry.","sack",f->road(f,2)),
        new Letter("dog",Bonds.FRIEND,"Regarding your animal","It followed me to the well and back and expected to be thanked. I thanked it. Bring it again.","coins:25",f->f.stream().anyMatch(x->x.startsWith("pet:own:"))),
        new Letter("smith",Bonds.SHOP,"Your own work","Somebody showed me a piece with your mark on it and asked if it was mine. I took a long time to say no.","crate",f->stat(f,"crafted")>=3),
        new Letter("fall",Bonds.INN,"Eat something","They carried you in again, I hear. I will not lecture. There is a dish in this parcel and it is the lecture.","CALM",f->stat(f,"lost")>=3),
        new Letter("hundred",Bonds.SHOP,"A hundred","I keep a count, because someone should. That was a hundred fights won. I have put a barrel aside for you. It is empty. Mostly.","barrel",f->stat(f,"won")>=100),
        new Letter("house",Bonds.FRIEND,"The new room","I walked past and counted the windows. You have more than I do now. I would like to be shown around by someone who is not smug about it.","coins:60",f->Homes.size(f)>1),
        new Letter("map",Bonds.FRIEND,"You smell of digging","Three times now you have come back with mud to the elbows and a grin. If you ever find anything cursed, I was never your friend.","coins:40",f->stat(f,"treasure")>=3),
        new Letter("far",Bonds.INN,"When you are far off","A trader says you were seen half a world from here. We kept your place at the table. We do not dust it, but we kept it.","PILGRIM",f->f.stream().anyMatch(x->x.startsWith("route:clear:")&&!Kingdoms.origin(f).id().equals(SubArea.get(Integer.parseInt(x.substring(12))).area().getKingdom()))),
        new Letter("last",Bonds.FRIEND,"I had to sit down","They say it is over, the thing at the end of your road. I read it standing up and then I had to sit down. Come home when you can. Bring nothing.","coins:150",f->road(f,11)));

    static List<Letter> waiting(Set<String> flags){return Homes.size(flags)==0?List.of():ALL.stream().filter(l->!flags.contains("letter:"+l.id())&&l.when().test(flags)).toList();}
    /** Open one: it is kept, and what came with it is yours. */
    static String open(String id,Player p,Set<String> flags){
        Letter l=waiting(flags).stream().filter(x->x.id().equals(id)).findFirst().orElseThrow(()->new IllegalArgumentException("No such letter is waiting."));
        String got="";
        if(l.gift().startsWith("coins:")){int n=Integer.parseInt(l.gift().substring(6));p.addCoins(n);got=" Enclosed: "+n+" coins.";}
        else if(l.gift().equals(l.gift().toUpperCase(Locale.ROOT))){Cooking c=Cooking.valueOf(l.gift());CoopDungeon.require(Cooking.dishes(flags,c)<Cooking.MAX_DISHES,"There is a dish in this parcel and you carry enough of it already. Eat one first.");Cooking.give(flags,c);got=" Enclosed: "+c.name(flags)+".";}
        else got=" Enclosed: "+Homes.gift(flags,l.gift())+".";
        flags.add("letter:"+l.id());return "A letter from "+l.from().name(flags)+"."+got;
    }
    private static Map<String,Object> row(Letter l,Set<String> flags){return Map.of("id",l.id(),"from",l.from().name(flags),"title",l.title(),"text",l.text());}
    static Map<String,Object> view(Set<String> flags){
        return Map.of("waiting",waiting(flags).stream().map(l->row(l,flags)).toList(),"kept",ALL.stream().filter(l->flags.contains("letter:"+l.id())).map(l->row(l,flags)).toList());
    }
}
