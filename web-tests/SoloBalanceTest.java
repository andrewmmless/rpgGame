import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
/** Solo balance harness: every class plays every story route at the route's minimum level with starter-ish gear.
 *  "mash" only attacks; "smart" uses potions, heals, abilities and defends after a wind-up. Asserts win-rate bands. */
class SoloBalanceTest {
    static final int SEEDS=12;
    static Player make(PlayerClass t,int level){Player p=t.create(t.name());p.setLevel(level);p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());p.setPotions(3);return p;}
    static String act(GameSession g,Player p,boolean smart,boolean windup){
        if(!smart)return "combat:ATTACK";
        if(p.getHealth()<p.getMaxHealth()*.40&&p.getPotions()>0)return "combat:POTION";
        var cd=g.snapshot().battle()==null?Map.<String,Integer>of():g.snapshot().battle().cooldowns();
        List<Ability> ready=new ArrayList<>();for(Ability a:p.getAvailableAbilities())if(a.cost()<=p.getResource()&&cd.getOrDefault(a.id(),0)==0)ready.add(a);
        if(p.getHealth()<p.getMaxHealth()*.6)for(Ability a:ready)if(a.id().equals("prayer")||a.id().equals("second_wind"))return "combat:ability:"+a.id();
        if(windup)return "combat:DEFEND";
        for(String id:List.of("judgement","execution","meteor","deathmark","smite","fireball","ko_slash","backstab"))for(Ability a:ready)if(a.id().equals(id))return "combat:ability:"+a.id();
        return "combat:ATTACK";
    }
    /** @return {won(1/0), turns} */
    static int[] play(PlayerClass t,int route,boolean smart,int seed){
        SubArea sa=SubArea.get(route);int lv=sa.minLevel();Player p0=make(t,lv);GameSave sv=new GameSession(p0,new Random(1)).snapshot();
        Equipment gear=new Equipment("w","Test weapon",Equipment.Slot.WEAPON,Equipment.Rarity.COMMON,lv,2+lv/3,0),coat=new Equipment("c","Test coat",Equipment.Slot.ARMOUR,Equipment.Rarity.COMMON,lv,2+lv/3,0);
        Set<String> flags=new HashSet<>();for(int i=0;i<route;i++)flags.add(SubArea.get(i).key());
        GameSession g=GameSession.restore(new GameSave(1,sv.player(),"TOWN",sv.area(),0,0,0,0,0,Set.of(),flags,List.of(gear,coat),Map.of(Equipment.Slot.WEAPON,"w",Equipment.Slot.ARMOUR,"c"),List.of(),null),new Random(seed*7919L+route));Player p=g.player();
        try{g.command("adventure",sa.area().name()+":"+route);}catch(RuntimeException e){return new int[]{-1,0};}
        int turns=0;boolean windup=false;
        for(int i=0;i<600;i++){String m=g.snapshot().mode();
            if(m.equals("COMPLETE"))return new int[]{1,turns};
            if(m.equals("DEFEAT")||m.equals("TOWN"))return new int[]{0,turns};
            try{
                if(m.equals("TRAIL"))g.command("continue","");
                else if(m.equals("SHRINE"))g.command(p.getHealth()<p.getMaxHealth()*.7?"spring":"cache","");
                else if(m.equals("OBJECTIVE"))g.command("objective","");
                else{String a=act(g,p,smart,windup);String[] s=a.split(":",2);int before=g.snapshot().log().size();g.command(s[0],s[1]);turns++;
                    List<String> log=g.snapshot().log();windup=log.stream().skip(Math.max(0,log.size()-4)).anyMatch(x->x.contains("gathers strength"));}
            }catch(RuntimeException e){return new int[]{0,turns};}
        }
        return new int[]{0,turns};
    }
    @Test void balanceBands(){
        StringBuilder out=new StringBuilder("\nclass   mode  win% by route 0..11\n");double[] tot=new double[2];int[] cnt=new int[2];
        for(PlayerClass t:PlayerClass.values())for(boolean smart:new boolean[]{false,true}){
            out.append(String.format("%-8s%-6s",t,smart?"smart":"mash"));
            for(int r=0;r<12;r++){int w=0,n=0;for(int s=0;s<SEEDS;s++){int[] res=play(t,r,smart,s);if(res[0]<0)continue;n++;w+=res[0];}
                out.append(n==0?"  -- ":String.format(" %3d ",100*w/n));if(n>0){tot[smart?1:0]+=w;cnt[smart?1:0]+=n;}}
            out.append("\n");}
        double mash=tot[0]/cnt[0],smart=tot[1]/cnt[1];
        out.append(String.format("overall mash %.0f%%  smart %.0f%%\n",mash*100,smart*100));System.out.println(out);
        assertTrue(smart>=.85,"skilled play should win most routes, got "+smart);
        assertTrue(mash<=.5,"mashing Attack should not win most routes, got "+mash);
    }
}
