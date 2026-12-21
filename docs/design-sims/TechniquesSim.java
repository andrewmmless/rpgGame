// Design simulation for evolved techniques, taught techniques and the boss Spirit Shield. Not part of the build. Run against target/classes:
//   javac -cp target/classes -d /tmp/sim docs/design-sims/TechniquesSim.java && java -cp /tmp/sim:target/classes TechniquesSim
import java.util.*;
/**
 * "Simple is never worse": the default loadout must still beat a boss with careful play, evolved techniques
 * (5 stars of use) and taught techniques (bought or found pages) may only shorten the fight, and the Spirit Shield
 * (GameSession: every boss carries a shield of 20% of its health; light hits are fully absorbed and healed back,
 * heavy hits break it twice as fast and half is healed back) must not turn careful play into a loss.
 */
/*
 * Result (2026-12-21, 100 seeds per cell, levels 20/40/55, all four classes): careful play wins 100% and attack-only 0%
 * with every kit (default, evolved, taught, both), shield on or off. Techniques only shorten wins: usually 0 to 2 turns,
 * the most is the level 20 Cleric (10 turns default, 5 with taught). At level 55 a taught kit can even be a turn slower
 * (Warrior 5 to 6), so it is a sidegrade, not a must. The 20% Spirit Shield adds 0 to 2 turns (Warrior lv20 7.5 to 9.8)
 * and never turns careful play into a loss; heavy techniques break it faster, which is the intended reward.
 */
public class TechniquesSim{
  enum Kit{DEFAULT,EVOLVED,TAUGHT,BOTH}
  static Set<String> flags(PlayerClass c,Kit k){Set<String> f=new HashSet<>();
    if(k==Kit.EVOLVED||k==Kit.BOTH)for(Ability a:MasteryArts.evolutions(c))f.add("mast:"+MasteryArts.parentOf(a.id())+":"+6*MasteryArts.EVOLVE_STARS);
    if(k==Kit.TAUGHT||k==Kit.BOTH){Player probe=c.create("Probe");probe.setLevel(40);probe.configureBuild(f,Set.of());
      for(Ability a:probe.getAvailableAbilities())f.add("build:slot:"+a.id());
      for(Ability a:MasteryArts.allTaught(c)){f.add("taught:"+a.id());f.add("build:slot:"+a.id());}}
    return f;}
  static Player hero(PlayerClass c,int level,Kit k){Player p=c.create("Sim");p.setLevel(level);p.configureBuild(flags(c,k),Set.of());
    int w=2+level/2+6,a=2+level/2+6;p.equipBonuses(w,a);p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());return p;}
  /** Sized against the default hero so every kit faces the same boss. */
  static Enemy boss(PlayerClass c,int level){Player base=hero(c,level,Kit.DEFAULT);
    return new Enemy("Boss",level,(int)(base.getMaxHealth()*1.8),(int)(base.getAttackPower()*1.1),4+level,0,0,0,0).asBoss();}
  static int[] duel(PlayerClass c,int level,Kit k,boolean careful,boolean shield,long seed){
    Player p=hero(c,level,k);Enemy foe=boss(c,level);Random r=new Random(seed);CombatEngine e=new CombatEngine(p,foe,r);List<String> last=List.of();
    int sh=shield?Math.max(1,foe.getMaxHealth()*20/100):0;
    for(int i=0;i<120;i++){
      boolean windup=last.stream().anyMatch(x->x.contains("gathers strength")||x.contains("winds up")||x.contains("charges"));
      int before=foe.getHealth();String used=null;CombatResult res;
      if(careful&&windup)res=e.performAction(CombatAction.DEFEND);
      else if(careful){Ability pick=null;
        // the costliest ready technique first (finishers before openers), heals only when hurt
        for(Ability a:p.getAvailableAbilities()){boolean heal=Moves.of(a.id()).role().equals("recovery");
          if(a.id().contains("focus")||e.getCooldown(a.id())>0||p.getResource()<a.cost())continue;
          if(heal&&p.getHealth()>p.getMaxHealth()/2)continue;
          if(pick==null||a.cost()>pick.cost())pick=a;}
        if(pick==null)res=e.performAction(CombatAction.ATTACK);else{res=e.performAction(CombatAction.ABILITY,pick.id());used=pick.id();}}
      else res=e.performAction(CombatAction.ATTACK);
      if(!res.accepted()){res=e.performAction(CombatAction.ATTACK);used=null;}
      int dealt=before-foe.getHealth();
      if(sh>0&&dealt>0&&foe.getHealth()>0){boolean heavy=used!=null&&!Moves.of(used).role().equals("opener");
        int absorbed=Math.min(sh,heavy?dealt*2:dealt),give=Math.min(dealt,heavy?(absorbed+1)/2:absorbed);sh-=absorbed;foe.heal(give);}
      last=res.events();
      if(res.outcome()==CombatResult.Outcome.VICTORY)return new int[]{1,i+1};if(res.outcome()!=CombatResult.Outcome.ACTIVE)return new int[]{0,i+1};}
    return new int[]{0,120};
  }
  public static void main(String[] a){
    System.out.println("Careful win % / attack-only win % / average turns to a careful win, 100 seeds. Boss = 1.8x health, 1.1x attack of the default hero.");
    for(boolean shield:new boolean[]{false,true}){System.out.println("==== spirit shield "+(shield?"ON (20%)":"off"));
      for(int level:new int[]{20,40,55}){System.out.println("-- level "+level);
        for(PlayerClass c:PlayerClass.values()){StringBuilder sb=new StringBuilder(String.format("%-8s",c));
          for(Kit k:Kit.values()){int w=0,m=0,turns=0;for(int s=0;s<100;s++){int[] d=duel(c,level,k,true,shield,s);w+=d[0];if(d[0]==1)turns+=d[1];m+=duel(c,level,k,false,shield,s)[0];}
            sb.append(String.format("  %-7s %3d%%/%3d%% %4.1ft",k.name().toLowerCase(),w,m,w==0?0:turns/(double)w));}
          System.out.println(sb);}}}
  }
}
