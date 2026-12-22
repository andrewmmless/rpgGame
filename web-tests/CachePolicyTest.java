import org.junit.jupiter.api.Test;
import org.springframework.mock.web.*;
import static org.junit.jupiter.api.Assertions.*;

/** Art is cached so returning players load fast, but a replaced picture must show up right after a deploy. */
class CachePolicyTest {
    static String cache(String uri,String query)throws Exception{
        MockHttpServletRequest req=new MockHttpServletRequest("GET",uri);req.setQueryString(query);
        MockHttpServletResponse res=new MockHttpServletResponse();
        new WebSecurity.CachePolicy().doFilter(req,res,new MockFilterChain());
        return res.getHeader("Cache-Control");
    }
    @Test void versionedArtIsCachedForAYearAndEverythingElseRevalidatesSoon()throws Exception{
        assertTrue(cache("/play/art/combat/fx-move-fire.webp","v=abc123").contains("max-age=31536000"),"a versioned URL never changes");
        assertTrue(cache("/play/art/ui/cursor-arrow.png",null).contains("max-age=3600"),"unversioned art refreshes within an hour");
        assertEquals("no-cache",cache("/play/world.js",null),"an unversioned script revalidates");
        assertTrue(cache("/play/world.js","v=0123456789").contains("immutable"),"a versioned script is cached for a year");
        assertEquals("no-cache",cache("/play/index.html",null),"the page itself always revalidates, so new stamps show at once");
        assertEquals("no-store",cache("/api/game",null),"game data is never cached");
    }
    @Test void everyImageInTheManifestCarriesAVersion()throws Exception{
        String js=java.nio.file.Files.readString(java.nio.file.Path.of("resources/static/play/art-manifest.js"));
        java.util.regex.Matcher m=java.util.regex.Pattern.compile("\"src\":\"([^\"]+)\"").matcher(js);int n=0;
        while(m.find()){n++;assertTrue(m.group(1).matches("/play/art/.+\\?v=[0-9a-f]{10}"),m.group(1)+" needs ?v= (run scripts/version_art.py)");}
        assertTrue(n>100);
    }
}
