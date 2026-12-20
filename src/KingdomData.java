import java.io.InputStream;
import java.util.*;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Loads a kingdom's story content (routes, chapters, side stories, scenes, bounties) from
 * resources/kingdoms/&lt;name&gt;.json. Rules stay in Java; adding a kingdom means adding a data file.
 */
public final class KingdomData {
    private KingdomData(){}

    /** Route fields as stored; SubArea builds itself from these so loading never initialises SubArea. */
    public record Route(int index,Area area,String name,int minLevel,int maxLevel,String captain,String mission,String opening,String ending,String guardian){}
    public record BeatEntry(int route,String waystation,String guardian){}
    public record Kingdom(String kingdom,String about,List<Route> routes,List<Chapters.Chapter> chapters,
                          List<Chapters.SideStory> sideStories,List<BeatEntry> beats,List<PostGame.Bounty> bounties,List<String> bosses){}

    public static final Kingdom CINDERGARD=load("cindergard");

    public static Kingdom load(String name){
        String path="kingdoms/"+name+".json";
        try(InputStream in=KingdomData.class.getClassLoader().getResourceAsStream(path)){
            if(in==null)throw new IllegalStateException("Missing kingdom data: "+path);
            Kingdom k=JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build().readValue(in,Kingdom.class);
            validate(k,path);
            return k;
        }catch(java.io.IOException e){throw new IllegalStateException("Could not read "+path,e);}
    }

    private static void validate(Kingdom k,String path){
        for(int i=0;i<k.routes().size();i++)if(k.routes().get(i).index()!=i)throw new IllegalStateException(path+": route "+i+" has index "+k.routes().get(i).index());
        Set<String> ids=new HashSet<>();
        for(Chapters.SideStory s:k.sideStories())if(!ids.add(s.id()))throw new IllegalStateException(path+": duplicate side story "+s.id());
        for(PostGame.Bounty b:k.bounties())if(!ids.add(b.id()))throw new IllegalStateException(path+": duplicate id "+b.id());
    }
}
