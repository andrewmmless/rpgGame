import java.util.*;
public final class BossCounters {
 private BossCounters(){}
 public static boolean interrupt(Enemy enemy,Enemy.Move planned,boolean damagingAbility,int damage,List<String> events){
  if(!enemy.isBoss())return false;
  if(enemy.getName().contains("Lich")&&planned==Enemy.Move.RECOVER&&damagingAbility){events.add("The damaging ability shatters the soul ritual. Healing interrupted.");return true;}
  if(enemy.getName().contains("Chieftain")&&planned==Enemy.Move.GUARD&&damage>0){events.add("Your strike cracks the Chieftain's iron stance before it forms.");return true;}
  return false;
 }
 /** Signature boss reactions to what the player just did. */
 public static void afterPlayerAction(Enemy enemy,boolean damagingAbility,int shieldBefore,List<String> events){
  if(!enemy.isBoss()||enemy.isDead())return;
  int shield=enemy.statusPotency("bone_shield");
  if(shield<shieldBefore)events.add(shield>0?"The bone shield absorbs the blow. "+shield+" left.":"The bone shield shatters.");
  int pack=enemy.statusPotency("pack");
  if(pack>0&&damagingAbility){enemy.removeStatus("pack");if(pack>1)enemy.applyStatus(new StatusEffect("pack",StatusEffect.Kind.MARK,pack-1,99));events.add(pack>1?"Your strike scatters a packmate. One remains.":"Your strike scatters the last packmate.");}
  if(enemy.signatureFightOn()&&BossPattern.signature(enemy.getName()).equals("lich")&&enemy.desperate()&&!enemy.hasStatus("bone_used")){enemy.applyStatus(new StatusEffect("bone_used",StatusEffect.Kind.MARK,0,999));enemy.applyStatus(new StatusEffect("bone_shield",StatusEffect.Kind.MARK,2,99));events.add(enemy.getName()+" raises a bone shield. It will absorb the next two hits.");}
 }
}
