import java.util.*;

/** Small choices met while exploring the overworld. Rewards are modest and capped per day so they add variety without becoming a grind. */
public final class RoadEvents {
    private RoadEvents() {}
    public static final int DAILY_CAP=15;
    private static final Map<String,Set<String>> CHOICES=Map.of(
        "merchant",Set.of("help","haggle","ignore"),
        "knight",Set.of("aid","loot","leave"),
        "pup",Set.of("follow","ignore"),
        "shrine",Set.of("pray","offer","leave"),
        "fork",Set.of("safe","risky"),
        "trap",Set.of("disarm","spring","leave"));
    public static boolean valid(String id,String choice){return CHOICES.getOrDefault(id,Set.of()).contains(choice);}
    /** Applies the outcome to the player and returns the line shown to them. Never kills the player. */
    public static String resolve(String id,String choice,Player p,Random r){
        int lv=p.getLevel(),coins=4+lv,xp=Math.max(6,Balance.enemyXp(lv)/2);
        switch(id+":"+choice){
            case "merchant:help"->{p.addCoins(coins);if(r.nextInt(100)<60){p.addPotion();return "You mend the wheel. He presses "+coins+" coins and a potion into your hands.";}return "You mend the wheel. He thanks you with "+coins+" coins.";}
            case "merchant:haggle"->{p.addCoins(coins*2);if(r.nextInt(100)<35){hurt(p,8);return "You drive a hard bargain and win "+(coins*2)+" coins, but his guard dog bites you on the way out.";}return "You drive a hard bargain and win "+(coins*2)+" coins.";}
            case "knight:aid"->{if(p.getPotions()>0){p.setPotions(p.getPotions()-1);p.gainXp(xp*2);p.heal(p.getMaxHealth()/4);return "You share a potion. The knight shares a campaign story and a blessing: +"+(xp*2)+" XP and you feel stronger.";}p.gainXp(xp);return "You bind his wounds with strips of cloth. He teaches you a trick: +"+xp+" XP.";}
            case "knight:loot"->{p.addCoins(coins*3);hurt(p,12);return "You take "+(coins*3)+" coins from his purse. Something about it feels wrong, and the road is cold for a while.";}
            case "pup:follow"->{p.gainXp(xp);p.addCoins(coins/2);return "The pup leads you to a hunter's cache. +"+xp+" XP and a few coins.";}
            case "shrine:pray"->{p.heal(p.getMaxHealth()*3/10);return "A warm light settles over you. Health restored by a third.";}
            case "shrine:offer"->{if(p.spendCoins(10)){p.gainXp(xp*2);return "You leave 10 coins. The shrine remembers: +"+(xp*2)+" XP.";}return "You have nothing to offer. The shrine waits.";}
            case "fork:safe"->{p.gainXp(xp);return "The safe path is long and pleasant. +"+xp+" XP.";}
            case "fork:risky"->{if(r.nextInt(100)<55){p.gainXp(xp*2);p.addCoins(coins*2);return "The hard road pays: +"+(xp*2)+" XP and "+(coins*2)+" coins.";}hurt(p,p.getMaxHealth()/6);return "The shortcut collapses under you. You climb out bruised.";}
            case "trap:disarm"->{p.gainXp(xp);return "You disarm the trap neatly. +"+xp+" XP.";}
            case "trap:spring"->{hurt(p,p.getMaxHealth()/20+1);return "The trap snaps shut on a branch. You still lose some skin.";}
            default->{return "You continue on your way.";}
        }
    }
    private static void hurt(Player p,int amount){p.setHealth(Math.max(1,p.getHealth()-amount));}
}
