// Design simulation for docs/POWER_SYSTEM.md. Not part of the build. Run against target/classes:
//   javac -cp target/classes:<deps> -d /tmp/sim docs/design-sims/HeartDemonSim.java && java -cp /tmp/sim:target/classes:<deps> HeartDemonSim
import java.util.*;
/** Design check for the cultivation kingdom: realm pacing and a Heart Demon breakthrough duel, using the real game classes. */
public class HeartDemonSim{ static boolean DEBUG=false;
  static Player hero(PlayerClass c,int level){Player p=c.create("Sim");p.setLevel(level);int w=2+level/2+2*3,a=2+level/2+2*3;p.equipBonuses(w,a);p.setHealth(p.getMaxHealth());p.setResource(p.getMaxResource());p.setPotions(0);return p;}
  /** careful: defend on wind-ups, use abilities; careless: attack only. */
  static boolean duel(PlayerClass c,int level,double hpMul,double atkMul,boolean careful,long seed){
    Player p=hero(c,level);
    Enemy demon=new Enemy("Heart Demon",level,(int)(p.getMaxHealth()*hpMul),(int)(p.getAttackPower()*atkMul),4+level,0,0,0,0).asBoss();
    Random r=new Random(seed);CombatEngine e=new CombatEngine(p,demon,r);List<String> last=List.of();
    for(int i=0;i<80;i++){
      boolean windup=last.stream().anyMatch(x->x.contains("gathers strength")||x.contains("winds up")||x.contains("charges"));
      CombatResult res;
      if(careful&&windup)res=e.performAction(CombatAction.DEFEND);
      else if(careful){Ability pick=null;for(Ability a:p.getAvailableAbilities())if(e.getCooldown(a.id())==0&&p.getResource()>=a.cost()&&!a.id().contains("focus")){pick=a;break;}
        res=pick==null?e.performAction(CombatAction.ATTACK):e.performAction(CombatAction.ABILITY,pick.id());}
      else res=e.performAction(CombatAction.ATTACK);
      if(!res.accepted())res=e.performAction(CombatAction.ATTACK);
      last=res.events();if(DEBUG)System.out.println(i+" "+res.outcome()+" p"+p.getHealth()+" e"+demon.getHealth()+" "+res.events());
      if(res.outcome()==CombatResult.Outcome.VICTORY)return true;if(res.outcome()!=CombatResult.Outcome.ACTIVE)return false;}
    return false;
  }
  public static void main(String[] a){ if(a.length>0){DEBUG=true;duel(PlayerClass.WARRIOR,20,1.0,0.8,true,1);return;}
    System.out.println("== Pacing: route fights per realm (10 levels each), using xpNeeded / enemyXp");
    String[] realms={"Third-rate","Second-rate","First-rate","Peak","Transcendent","Mystic"};
    for(int r=0;r<6;r++){double fights=0;for(int l=r*10+1;l<=r*10+10&&l<60;l++)fights+=Balance.xpNeeded(l)/(double)Balance.enemyXp(l);
      System.out.printf("%-13s levels %2d-%2d  ~%3.0f fights (~%2.0f route runs of 5 stops)%n",realms[r],r*10+1,r*10+10,fights,fights/5);}
    System.out.println("== Heart Demon duel win rate, 200 seeds each, no potions. Rows: level; cells careful/careless");
    double[][] tunes={{1.8,1.2},{1.8,1.1},{1.6,1.1}};
    for(double[] t:tunes){System.out.printf("-- demon health x%.1f of yours, attack x%.1f of yours%n",t[0],t[1]);
      for(int level:new int[]{10}){StringBuilder sb=new StringBuilder(String.format("lv%2d ",level));
        for(PlayerClass c:PlayerClass.values()){int w=0,m=0;for(int s=0;s<100;s++){if(duel(c,level,t[0],t[1],true,s))w++;if(duel(c,level,t[0],t[1],false,s))m++;}
          sb.append(String.format("%-8s %3d%%/%3d%%  ",c,w,m));}
        System.out.println(sb);}}
  }
}
