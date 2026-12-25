import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class VillageWorksTest {
    private static Set<String> stocked(String home){
        Set<String> f=new HashSet<>();if(!home.isEmpty())f.add("origin:"+home);
        for(String g:List.of("FORAGING","MINING","FISHING"))for(int t=0;t<3;t++)f.add("gather:"+g+":item"+t+":99");return f;
    }
    @Test void aVillageIsRebuiltInThreeWorksAndHelpsGathering(){
        Player p=PlayerClass.MAGE.create("M");p.addCoins(1000);Set<String> f=stocked("");
        assertEquals(0,VillageWorks.bonus(f));
        for(int i=0;i<3;i++)VillageWorks.build("hearthglen",p,f);
        assertEquals(3,VillageWorks.stage(f,"hearthglen"));assertEquals(1,VillageWorks.bonus(f));assertEquals(300,VillageWorks.xp(f,"hearthglen"));
        assertThrows(IllegalArgumentException.class,()->VillageWorks.build("hearthglen",p,f));
        assertThrows(IllegalArgumentException.class,()->VillageWorks.build("reedwater",p,f),"the other kingdom's village");
    }
    @Test void theNinePeaksRebuildTheirOwnAndNothingIsFree(){
        Player p=PlayerClass.MAGE.create("M");p.addCoins(1000);Set<String> f=stocked("ninepeaks");
        VillageWorks.build("reedwater",p,f);assertEquals(1,VillageWorks.stage(f,"reedwater"));
        assertThrows(IllegalArgumentException.class,()->VillageWorks.build("bellrest",p,new HashSet<>(Set.of("origin:ninepeaks"))));
        assertEquals(4,VillageWorks.view(p,f).size());
    }
}
