import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
/** Pacing bands from the difficulty pass: careful play at each route's minimum level with route gear.
 *  Fights should last several turns, bosses should be long but finite, careful play should usually win and mashing should not. */
class PacingTest {
    static final int SEEDS=12;
    static String act(GameSession g,Player p,boolean smart,boolean windup){
        if(!smart)return "combat:ATTACK";
        if(p.getHealth()<p.getMaxHealth()*.40&&p.getPotions()>0)return "combat:POTION";
        var cd=g.snapshot().battle()==null?Map.<String,Integer>of():g.snapshot().battle().cooldowns();
        List<Ability> ready=new ArrayList<>();for(Ability a:p.getAvailableAbilities())if(a.cost()<=p.getResource()&&cd.getOrDefault(a.id(),0)==0)ready.add(a);
        if(p.getHealth()<p.getMaxHealth()*.6)for(Ability a:ready)if(a.id().equals("prayer")||a.id().equals("second_wind"))return "combat:ability:"+a.id();
        String hz=HazardBot.choice(g,p);if(hz!=null)return hz;
        if(g.view().get("enemy") instanceof Map<?,?> en&&Boolean.TRUE.equals(en.get("airborne")))return "combat:DEFEND";
        if(windup)return "combat:DEFEND";
        for(String id:List.of("judgement","execution","meteor","deathmark","smite","fireball","ko_slash","backstab"))for(Ability a:ready)if(a.id().equals(id))return "combat:ability:"+a.id();
        return "combat:ATTACK";
    }
    // returns won, normalTurns, normalFights, bossTurns, potionsUsed, lowestHpPct
    static int[] play(PlayerClass t,int route,boolean smart,int seed){
        SubArea sa=SubArea.get(route);int lv=sa.minLevel();Player p0=t.create("T");p0.setLevel(lv);p0.setHealth(p0.getMaxHealth());p0.setResource(p0.getMaxResource());p0.setPotions(3);
        GameSave sv=new GameSession(p0,new Random(1)).snapshot();
        Equipment gear=new Equipment("w","W",Equipment.Slot.WEAPON,Equipment.Rarity.RARE,lv,2+lv/2+3,0),coat=new Equipment("c","C",Equipment.Slot.ARMOUR,Equipment.Rarity.COMMON,lv,2+lv/2,0);
        Set<String> flags=new HashSet<>();for(int i=0;i<route;i++)flags.add(SubArea.get(i).key());
        GameSession g=GameSession.restore(new GameSave(1,sv.player(),"TOWN",sv.area(),0,0,0,0,0,Set.of(),flags,List.of(gear,coat),Map.of(Equipment.Slot.WEAPON,"w",Equipment.Slot.ARMOUR,"c"),List.of(),null),new Random(seed*7919L+route));Player p=g.player();
        g.command("adventure",sa.area().name()+":"+route);
        int nt=0,nf=0,bt=0,low=100,pots=p.getPotions(),bought=0;boolean windup=false;
        for(int i=0;i<800;i++){String m=g.snapshot().mode();
            if(System.getenv("PACE_DEBUG")!=null&&route==8&&smart&&seed==0&&m.equals("COMPLETE"))System.out.println("DEBUG "+t+" "+String.join("\n",g.snapshot().log()));
            if(m.equals("COMPLETE")||m.equals("DEFEAT")||m.equals("TOWN"))return new int[]{m.equals("COMPLETE")?1:0,nt,nf,bt,pots+bought-p.getPotions(),low};
            if(m.equals("TRAIL"))g.command("continue","");
            else if(m.equals("SHRINE")){if(p.getHealth()<p.getMaxHealth()*.7)g.command("spring","");else{g.command("cache","");bought++;}}
            else if(m.equals("OBJECTIVE"))g.command("objective","");
            else{boolean boss=g.snapshot().battle().boss();String a=act(g,p,smart,windup);String[] s=a.split(":",2);
                try{g.command(s[0],s[1]);}catch(RuntimeException e){g.command("combat","ATTACK");}
                if(boss)bt++;else nt++;
                low=Math.min(low,100*p.getHealth()/p.getMaxHealth());
                String m2=g.snapshot().mode();List<String> l2=g.snapshot().log();if(!boss&&(!m2.equals("COMBAT")||l2.get(l2.size()-1).contains("climbs the barricade")))nf++;
                List<String> log=g.snapshot().log();windup=log.stream().skip(Math.max(0,log.size()-4)).anyMatch(x->x.contains("gathers strength"));}
        }
        if(System.getenv("PACE_DEBUG")!=null)System.out.println("DEBUG "+t+" "+route+" "+g.snapshot().log());
        return new int[]{0,nt,nf,bt,0,low};
    }
    @Test void pacingBands(){
        List<String> bad=new ArrayList<>();
        StringBuilder o=new StringBuilder("\nREPORT class route  win%  mash%  turns/fight  bossTurns  potions  lowHP%\n");
        for(PlayerClass t:PlayerClass.values())for(int r=0;r<12;r++){
            int w=0,mw=0,nt=0,nf=0,bt=0,bw=0,pot=0,low=0;
            for(int s=0;s<SEEDS;s++){int[] x=play(t,r,true,s);w+=x[0];nt+=x[1];nf+=x[2];if(x[0]==1){bt+=x[3];bw++;}pot+=x[4];low+=x[5];mw+=play(t,r,false,s)[0];}
            double turns=nf==0?0:nt/(double)nf,boss=bw==0?0:bt/(double)bw;
            o.append(String.format("REPORT %-7s %2d  %4d  %4d  %6.1f  %6.1f  %5.1f  %4d%n",t,r,100*w/SEEDS,100*mw/SEEDS,turns,boss,pot/(double)SEEDS,low/SEEDS));
            if(r>=3){bad.add(w*100/SEEDS<80?t+" route "+r+" careful win "+w*100/SEEDS+"%":null);bad.add(turns<2||turns>9?t+" route "+r+" "+turns+" turns per fight":null);bad.add(boss>24?t+" route "+r+" boss "+boss+" turns":null);}
            if(r>=2)bad.add(mw*100/SEEDS>30?t+" route "+r+" mash win "+mw*100/SEEDS+"%":null);}
        System.out.println(o);bad.removeIf(Objects::isNull);
        assertTrue(bad.isEmpty(),"Pacing outside its bands: "+bad);
    }
}
