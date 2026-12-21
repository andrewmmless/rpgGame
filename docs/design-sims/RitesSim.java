// Design simulation for the Cindergard Faith rites. Not part of the build. Run against target/classes:
//   javac -cp target/classes -d /tmp/sim docs/design-sims/RitesSim.java && java -cp /tmp/sim:target/classes RitesSim
import java.util.*;
/**
 * Do the Rites of Blessing (tier 1) and Valour (tier 2) stay sidegrades? They add weapon and armour for a few victories
 * (GameSession.applyEquipment: weapon += tier*(2+level/10), armour += tier*(1+level/10)). The rule we want:
 * the plain hero (no rite) still beats the boss with careful play, an attack-only hero still mostly loses,
 * and a rite helps a little, never turning a loss-by-mashing into a win.
 */
/*
 * Result (2026-12-21, 100 seeds per cell): every class wins 100% careful and 0% attack-only, plain, blessed or valorous,
 * at levels 20, 40 and 55. The rites only shorten a win: at most about 25% (Cleric lv40 with Valour, 21 to 16 turns), usually 0 to 10%.
 * So they are sidegrades: the plain hero clears, mashing still loses, a rite never flips a result.
 */
public class RitesSim{
  static Player hero(PlayerClass c,int level,int tier){Player p=c.create("Sim");p.setLevel(level);
    int w=2+level/2+2*3+tier*(2+level/10),a=2+level/2+2*3+tier*(1+level/10);p.equipBonuses(w,a);p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());return p;}
  /** A boss sized against the plain hero of this level, so the rite is measured against the same foe. */
  static Enemy boss(PlayerClass c,int level){Player base=hero(c,level,0);
    return new Enemy("Boss",level,(int)(base.getMaxHealth()*1.8),(int)(base.getAttackPower()*1.1),4+level,0,0,0,0).asBoss();}
  static int[] duel(PlayerClass c,int level,int tier,boolean careful,long seed){
    Player p=hero(c,level,tier);Enemy foe=boss(c,level);Random r=new Random(seed);CombatEngine e=new CombatEngine(p,foe,r);List<String> last=List.of();
    for(int i=0;i<90;i++){
      boolean windup=last.stream().anyMatch(x->x.contains("gathers strength")||x.contains("winds up")||x.contains("charges"));
      CombatResult res;
      if(careful&&windup)res=e.performAction(CombatAction.DEFEND);
      else if(careful){Ability pick=null;for(Ability a:p.getAvailableAbilities())if(e.getCooldown(a.id())==0&&p.getResource()>=a.cost()&&!a.id().contains("focus")){pick=a;break;}
        res=pick==null?e.performAction(CombatAction.ATTACK):e.performAction(CombatAction.ABILITY,pick.id());}
      else res=e.performAction(CombatAction.ATTACK);
      if(!res.accepted())res=e.performAction(CombatAction.ATTACK);
      last=res.events();
      if(res.outcome()==CombatResult.Outcome.VICTORY)return new int[]{1,i+1};if(res.outcome()!=CombatResult.Outcome.ACTIVE)return new int[]{0,i+1};}
    return new int[]{0,90};
  }
  public static void main(String[] a){
    System.out.println("Win rate careful/attack-only and average turns to win, 100 seeds, boss = 1.8x health, 1.1x attack of the plain hero");
    for(int level:new int[]{20,40,55}){System.out.println("-- level "+level);
      for(PlayerClass c:PlayerClass.values()){StringBuilder sb=new StringBuilder(String.format("%-8s",c));
        for(int tier=0;tier<=2;tier++){int w=0,m=0,turns=0;for(int s=0;s<100;s++){int[] d=duel(c,level,tier,true,s);w+=d[0];if(d[0]==1)turns+=d[1];m+=duel(c,level,tier,false,s)[0];}
          sb.append(String.format("  %s %3d%%/%3d%% %4.1ft",tier==0?"plain":tier==1?"bless":"valour",w,m,w==0?0:turns/(double)w));}
        System.out.println(sb);}}
  }
}
