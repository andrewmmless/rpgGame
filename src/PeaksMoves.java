import java.util.*;

/**
 * What the Nine Peaks named moves do beyond their shared numbers (docs/NINE_PEAKS_CLASSES.md). Ids, costs and saves are
 * the shared techniques'; only a Nine Peaks hero gets these. Ward and bloom state lives in rt:art* flags.
 */
final class PeaksMoves {
    private PeaksMoves(){}
    static final int BLOOM_BEATS=3;static final double BLOOM_SHARE=.4;

    private static boolean is(Set<String> flags,String id,String... ids){return RealTime.peaks(flags)&&List.of(ids).contains(id);}
    /** Heavenly Tribulation sets off every talisman instead of leaving one. */
    static boolean setsOffSeals(Set<String> flags,String id){return is(flags,id,"realm_ruin");}
    /** Spirit Ward: the next blow is stopped outright, not just softened. */
    static void ward(Set<String> flags,String id){if(is(flags,id,"trained_barrier")){RealTime.set(flags,"artBlades",1);RealTime.set(flags,"artBladePow",0);}}
    /** Severing Cut leaves a wound that bleeds. */
    static boolean bleeds(Set<String> flags,String id){return is(flags,id,"signature_ambush");}
    /** Venom Blossom: the poison bursts after the foe's next few blows. */
    static void plant(Set<String> flags,String id,int dealt){
        if(dealt<=0||!is(flags,id,"venom","evo_blackvenom"))return;
        RealTime.set(flags,"artBloom",BLOOM_BEATS);RealTime.set(flags,"artBloomPow",Math.max(1,Math.round(dealt*BLOOM_SHARE)));
    }
    /** Count one of the foe's blows; the burst's damage when the blossom opens, else 0. */
    static int bloom(Set<String> flags){
        int left=(int)RealTime.get(flags,"artBloom");if(left<=0)return 0;
        RealTime.set(flags,"artBloom",left-1);return left==1?(int)RealTime.get(flags,"artBloomPow"):0;
    }
}
