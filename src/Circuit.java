import java.util.*;

/** The Second Circuit (docs/NEW_AREAS.md 51): a cleared road walked again, tougher, with one stated twist and better pay. */
final class Circuit {
    private Circuit(){}
    static final String ON="circuit:on",FOE="circuit:foe",DONE="circuit:done:";
    static final double PAY=1.4;
    enum Twist {
        PICKED("Picked foes","The second and third fights are elites.","The second and third fights are elites."),
        HARDENED("Hardened foes","Every foe has more health.","Every foe here has more health."),
        FIERCE("Fierce foes","Every foe hits harder.","Every foe here hits harder.");
        final String title,text,floor;
        Twist(String title,String text,String floor){this.title=title;this.text=text;this.floor=floor;}
    }
    static Twist twist(int route){return Twist.values()[route%3];}
    static int bonus(SubArea path){return 40+path.minLevel()*6;}
    /** Shape a freshly met foe by the road's twist. Rooms 0, 1, 3 are ordinary fights and room 4 is the guardian. */
    static void shape(Enemy enemy,int route,int room,Set<String> flags){
        switch(twist(route)){
            case PICKED -> {if((room==1||room==3)&&!enemy.isBoss()){enemy.elite(true);flags.add("elite:active");}}
            case HARDENED -> {enemy.circuit(1.3,1.0,PAY);flags.add(FOE);}
            case FIERCE -> {enemy.circuit(1.0,1.2,PAY);flags.add(FOE);}
        }
    }
    /** The Endless Tower's one choice before a floor: foes with less health, or foes that hit softer. */
    static final String KEEN="boon:keen",STOUT="boon:stout";
    static final double BOON=0.88;
    static String choose(String boon,Set<String> flags){
        flags.remove(KEEN);flags.remove(STOUT);
        if("keen".equals(boon)){flags.add(KEEN);return " You climb with a keen edge: foes here are easier to cut down.";}
        if("stout".equals(boon)){flags.add(STOUT);return " You climb with a stout heart: foes here hit softer.";}
        return "";
    }
    static void boon(Enemy enemy,Set<String> flags){
        if(flags.contains(KEEN))enemy.circuit(BOON,1.0,1.0);
        if(flags.contains(STOUT))enemy.circuit(1.0,BOON,1.0);
    }
    static Map<String,Object> tower(boolean open,int floor){
        Map<String,Object> m=new LinkedHashMap<>();m.put("open",open);m.put("floor",floor);
        m.put("twist",floor>1?twist(floor).title:"");m.put("text",floor>1?twist(floor).floor:"A plain floor.");return m;
    }
    static String finish(SubArea path,Set<String> flags,Player player){
        flags.remove(ON);
        if(!flags.add(DONE+path.index()))return "Second Circuit walked again: "+path.name()+".";
        player.addCoins(bonus(path));HeroStats.add(flags,"circuits",1);return "Second Circuit complete: "+path.name()+". +"+bonus(path)+" coins, once for this road.";
    }
    static List<Map<String,Object>> view(Set<String> flags,Set<String> cleared){
        return SubArea.ALL.stream().filter(r->r.complete(flags,cleared)).map(r->{Map<String,Object> m=new LinkedHashMap<>();
            m.put("index",r.index());m.put("name",r.name());m.put("kingdom",r.area().getKingdom());m.put("maxLevel",r.maxLevel());
            m.put("twist",twist(r.index()).title);m.put("text",twist(r.index()).text);m.put("done",flags.contains(DONE+r.index()));m.put("bonus",bonus(r));return m;}).toList();
    }
}
