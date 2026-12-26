/** Predictable boss cycles. Plans are locked before player actions so the pattern stays readable.
 *  Each story region boss teaches one idea: the Alpha Wolf calls its pack, the Orc Chieftain goes berserk,
 *  the Lich Acolyte hides behind a bone shield, and Ashwing takes to the air. */
public final class BossPattern {
    private BossPattern() {}
    public static boolean regional(String name){return name.equals("Ironbound Chieftain")||name.equals("Lantern Lich")||name.contains("Alpha Wolf")||name.contains("Orc Chieftain")||name.contains("Lich Acolyte")||name.contains("Ashwing")||name.contains("Old Mossback")||name.contains("Thunder Elk")||name.contains("White Lynx")||name.contains("Rootwyrm");}
    /** Solo story bosses with their own fight; co-op bosses keep the shared cycle. */
    /** A stand-in name that keeps the boss's shared-cycle special without its signature fight. */
    public static String shared(String name){return name.contains("Wolf")?"Wolf":name.contains("Chieftain")?"Chieftain":name.contains("Lich")?"Lich":"Boss";}
    public static String signature(String name){return name.contains("Alpha Wolf")?"wolf":name.contains("Orc Chieftain")?"chieftain":name.contains("Lich Acolyte")?"lich":name.contains("Ashwing")?"ashwing":name.contains("Old Mossback")?"mossback":name.contains("Thunder Elk")?"elk":name.contains("White Lynx")?"lynx":name.contains("Rootwyrm")?"rootwyrm":"";}
    public static Enemy.Move move(String name,int round,boolean desperate){
        return switch(signature(name)){
            // pounce, howl for a packmate, wind-up, heavy maul
            case "wolf" -> switch(Math.floorMod(round,4)){case 0->Enemy.Move.POISON;case 1->Enemy.Move.HOWL;case 2->Enemy.Move.CHARGE;default->Enemy.Move.HEAVY;};
            // shield wall first; at half health it drops the shield and swings twice
            case "chieftain" -> desperate
                ? switch(Math.floorMod(round,4)){case 0->Enemy.Move.FRENZY;case 1->Enemy.Move.CHARGE;case 2->Enemy.Move.HEAVY;default->Enemy.Move.ATTACK;}
                : switch(Math.floorMod(round,4)){case 0->Enemy.Move.GUARD;case 1->Enemy.Move.CHARGE;case 2->Enemy.Move.HEAVY;default->Enemy.Move.ATTACK;};
            // ritual, strike, wind-up, heavy; drains once desperate
            case "lich" -> switch(Math.floorMod(round,4)){case 0->Enemy.Move.RECOVER;case 1->Enemy.Move.ATTACK;case 2->Enemy.Move.CHARGE;default->desperate?Enemy.Move.DRAIN:Enemy.Move.HEAVY;};
            // curls into its mossy hide, rears up, mauls, then swipes twice; once hurt the Rot drives it
            case "mossback" -> desperate
                ? switch(Math.floorMod(round,4)){case 0->Enemy.Move.FRENZY;case 1->Enemy.Move.HEAVY;case 2->Enemy.Move.DRAIN;default->Enemy.Move.HEAVY;}
                : switch(Math.floorMod(round,4)){case 0->Enemy.Move.GUARD;case 1->Enemy.Move.HEAVY;case 2->Enemy.Move.FRENZY;default->Enemy.Move.HEAVY;};
            // lowers its antlers, strikes, rears, then kicks twice
            case "elk" -> desperate
                ? switch(Math.floorMod(round,4)){case 0->Enemy.Move.FRENZY;case 1->Enemy.Move.CHARGE;case 2->Enemy.Move.HEAVY;default->Enemy.Move.HEAVY;}
                : switch(Math.floorMod(round,4)){case 0->Enemy.Move.CHARGE;case 1->Enemy.Move.HEAVY;case 2->Enemy.Move.GUARD;default->Enemy.Move.FRENZY;};
            // quick: two swipes, a crouch into a pounce; hurt, it barely pauses
            case "lynx" -> desperate
                ? switch(Math.floorMod(round,4)){case 0->Enemy.Move.FRENZY;case 1->Enemy.Move.HEAVY;case 2->Enemy.Move.FRENZY;default->Enemy.Move.DRAIN;}
                : switch(Math.floorMod(round,4)){case 0->Enemy.Move.FRENZY;case 1->Enemy.Move.GUARD;case 2->Enemy.Move.CHARGE;default->Enemy.Move.HEAVY;};
            // armoured coil, poison breath, crushing fall; hurt, it feeds on you
            case "rootwyrm" -> desperate
                ? switch(Math.floorMod(round,4)){case 0->Enemy.Move.DRAIN;case 1->Enemy.Move.CHARGE;case 2->Enemy.Move.HEAVY;default->Enemy.Move.FRENZY;}
                : switch(Math.floorMod(round,4)){case 0->Enemy.Move.GUARD;case 1->Enemy.Move.POISON;case 2->Enemy.Move.CHARGE;default->Enemy.Move.HEAVY;};
            // claw, take off, dive from the sky, breathe in, fire
            case "ashwing" -> switch(Math.floorMod(round,5)){case 0->Enemy.Move.ATTACK;case 1->Enemy.Move.TAKEOFF;case 2->Enemy.Move.DIVE;case 3->Enemy.Move.CHARGE;default->Enemy.Move.HEAVY;};
            default -> {Enemy.Move special=name.contains("Wolf")?Enemy.Move.POISON:name.contains("Chieftain")?Enemy.Move.GUARD:name.contains("Lich")?Enemy.Move.RECOVER:Enemy.Move.SAP;
                yield switch(Math.floorMod(round,4)){case 0->special;case 1->Enemy.Move.CHARGE;case 2->Enemy.Move.HEAVY;default->desperate?Enemy.Move.DRAIN:Enemy.Move.ATTACK;};}
        };
    }
    /** What the boss teaches, shown before the fight. */
    public static String lesson(String name){return switch(signature(name)){
        case "wolf" -> "The Alpha Wolf howls for its pack. Each packmate bites every round; a damaging ability scatters one.";
        case "chieftain" -> "The Chieftain hides behind a shield wall. Strike as it raises the wall to crack it. At half health it throws the shield away, swings twice and takes more damage.";
        case "lich" -> "The Lich heals with a soul ritual: break it with a damaging ability. At half health a bone shield absorbs the next two hits.";
        case "ashwing" -> "Ashwing takes to the air. Plain attacks cannot reach it there and abilities do half damage. Defend against the dive that follows.";
        case "mossback" -> "Old Mossback rears before every mauling and swipes twice. Dodge both, and strike after. Hurt, the Rot lets it feed on you.";
        case "elk" -> "The Thunder Elk rears before it strikes and kicks twice. Dodge both kicks.";
        case "lynx" -> "The White Lynx swipes twice and crouches before the pounce. Wait for the second swipe.";
        case "rootwyrm" -> "The Rootwyrm coils behind its bark, breathes poison, then falls on you. Hurt, it drinks what it takes.";
        default -> "";
    };}
}
