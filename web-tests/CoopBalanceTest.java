import org.junit.jupiter.api.Test;
import java.util.*;
/** Measurement harness (prints win rates); thresholds are asserted in CoopBalanceTest. */
class CoopBalanceTest {
    static GameSave save(PlayerClass type,int level){Player p=type.create(type.name());p.setLevel(level);p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());p.setPotions(3);GameSave s=new GameSession(p,new Random(1)).snapshot();
        Equipment gear=new Equipment("w","Test weapon",Equipment.Slot.WEAPON,Equipment.Rarity.COMMON,level,2+level/3,0);Set<String> flags=new HashSet<>();for(int i=0;i<12;i++)flags.add(SubArea.get(i).key());
        return new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,Set.of(),flags,List.of(gear),Map.of(Equipment.Slot.WEAPON,"w"),List.of(),null);}
    static String smart(CoopDungeon party,int i,boolean boss){var m=party.members.get(i);Player p=m.player();Set<String> ready=new HashSet<>();for(Ability a:p.getAvailableAbilities())if(a.cost()<=p.getResource()&&m.cooldowns.getOrDefault(a.id(),0)==0)ready.add(a.id());
        if(p.getHealth()<p.getMaxHealth()*.5&&p.getPotions()>0)return "POTION";
        if(p.getHealth()<p.getMaxHealth()*.65&&ready.contains("prayer"))return "ability:prayer";
        if(p.getHealth()<p.getMaxHealth()*.65&&ready.contains("second_wind"))return "ability:second_wind";
        if(party.intent().contains("Heavy"))return "DEFEND";
        for(String id:List.of("judgement","execution","meteor","deathmark","smite","fireball","ko_slash","backstab"))if(ready.contains(id))return "ability:"+id;
        return "ATTACK";}
    /** returns true on VICTORY. mode: mash or smart */
    static boolean run(String id,PlayerClass a,PlayerClass b,boolean smart,int seed){
        CoopDungeon party=new CoopDungeon();party.contractId=id;int lv=party.contract().minLevel();party.add("a",save(a,lv));party.add("b",save(b,lv));party.start("a",0);
        for(int n=0;n<400&&CoopDungeon.RUNNING.contains(party.state);n++){
            if(party.state.equals("CHOICE")){party.choosePath("a","shrine",n);continue;}
            int round=party.round;Random r=new Random(seed*1000+n);
            if(party.state.equals("HAZARD")){party.choose("a",round,"OBJECTIVE",n,r);party.choose("b",round,"OBJECTIVE",n,r);continue;}
            boolean boss=party.room==3;String[] act=new String[2];
            for(int i=0;i<2;i++){act[i]=smart?smart(party,i,boss):"ATTACK";}
            if(boss&&party.objectiveProgress<3&&!party.members.stream().anyMatch(m->false)){int w=n%2;try{party.choose("a",round,w==0?"OBJECTIVE":act[0],n,r);party.choose("b",round,w==1?"OBJECTIVE":act[1],n,r);}catch(IllegalArgumentException e){try{party.choose("b",round,act[1],n,r);}catch(IllegalArgumentException e2){}}continue;}
            try{party.choose("a",round,act[0],n,r);party.choose("b",round,act[1],n,r);}catch(IllegalArgumentException e){break;}
        }
        return party.state.equals("VICTORY");
    }
    static boolean story(int route,PlayerClass a,PlayerClass b,boolean smart,int seed,int[] stats){
        CoopDungeon party=new CoopDungeon();party.selectStory(route);int lv=SubArea.get(route).minLevel();
        GameSave sa=save(a,lv),sb=save(b,lv);
        Set<String> fl=new HashSet<>();for(int i=0;i<route;i++)fl.add(SubArea.get(i).key());
        party.add("a",withFlags(sa,fl,route));party.add("b",withFlags(sb,fl,route));
        try{party.start("a",0);}catch(IllegalArgumentException e){return false;}
        int n=0;for(;n<600&&CoopDungeon.RUNNING.contains(party.state);n++){
            int round=party.round;Random r=new Random(seed*1000+n);
                        String[] act=new String[2];for(int i=0;i<2;i++)act[i]=smart?smart(party,i,false):"ATTACK";
            if(party.objectiveProgress<3&&party.enemyHealth<=0||party.objectiveProgress<3&&n%3==0)act[n%2]="OBJECTIVE";
            try{party.choose("a",round,act[0],n,r);party.choose("b",round,act[1],n,r);}catch(IllegalArgumentException e){
                try{party.choose("a",round,"ATTACK",n,r);party.choose("b",round,"ATTACK",n,r);}catch(IllegalArgumentException e2){break;}}
        }
        stats[0]+=n;return party.state.equals("VICTORY");
    }
    static GameSave withFlags(GameSave s,Set<String> extra,int route){Set<String> f=new HashSet<>(s.claimed());f.addAll(extra);return new GameSave(1,s.player(),"TOWN",s.area(),0,0,0,0,0,s.cleared(),f,s.inventory(),s.equipped(),List.of(),null);}
    @Test void carefulPairsWinEveryRouteAndMashingWinsTheFirstTwo(){
        for(int route=0;route<12;route++)for(PlayerClass[] pr:new PlayerClass[][]{{PlayerClass.WARRIOR,PlayerClass.CLERIC},{PlayerClass.MAGE,PlayerClass.ROGUE}})for(int s=0;s<6;s++){int[] st={0,0};
            org.junit.jupiter.api.Assertions.assertTrue(story(route,pr[0],pr[1],true,s,st),"careful r"+route+" "+pr[0]);if(route<2)org.junit.jupiter.api.Assertions.assertTrue(story(route,pr[0],pr[1],false,s,st),"mash r"+route+" "+pr[0]);}
    }
    @Test void printStory(){
        PlayerClass[][] pairs={{PlayerClass.WARRIOR,PlayerClass.CLERIC},{PlayerClass.MAGE,PlayerClass.ROGUE}};
        for(int route=0;route<12;route++)for(PlayerClass[] pr:pairs){int ms=0,sm=0;int[] st={0,0};for(int s=0;s<12;s++){if(story(route,pr[0],pr[1],false,s,st))ms++;if(story(route,pr[0],pr[1],true,s,st))sm++;}
            System.out.println("STORY r"+route+" "+pr[0]+"+"+pr[1]+" mash "+ms+"/12 smart "+sm+"/12 avgRounds "+st[0]/24);}
    }
    @Test void contractsStayWinnableForCarefulPairs(){for(String id:List.of("ROOTBOUND","FORGE","ARCHIVE"))for(PlayerClass[] pr:new PlayerClass[][]{{PlayerClass.WARRIOR,PlayerClass.CLERIC},{PlayerClass.MAGE,PlayerClass.ROGUE}})for(int s=0;s<5;s++)org.junit.jupiter.api.Assertions.assertTrue(run(id,pr[0],pr[1],true,s),id+" "+pr[0]+"+"+pr[1]);}
    @Test void print(){
        PlayerClass[][] pairs={{PlayerClass.WARRIOR,PlayerClass.CLERIC},{PlayerClass.MAGE,PlayerClass.ROGUE},{PlayerClass.WARRIOR,PlayerClass.MAGE},{PlayerClass.CLERIC,PlayerClass.ROGUE}};
        for(String id:List.of("ROOTBOUND","FORGE","ARCHIVE"))for(PlayerClass[] pr:pairs){int ms=0,sm=0;for(int s=0;s<3;s++){if(run(id,pr[0],pr[1],false,s))ms++;if(run(id,pr[0],pr[1],true,s))sm++;}
            System.out.println("SIM "+id+" "+pr[0]+"+"+pr[1]+" mash "+ms+"/20 smart "+sm+"/20");}
    }
}
