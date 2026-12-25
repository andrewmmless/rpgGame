import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.security.Principal;
import java.util.*;
class InviteTest {
    @Test void presenceUsesFullTownCoordinatesAndSeparatesVillages(){
        PresenceController c=new PresenceController(null);
        for(String scene:List.of("town","saltreach","stonefang","hearthglen","lanternfall","ashwatch")){
            double x=scene.equals("town")?6250:4020;
            double y=scene.equals("town")?4600:2500;
            var position=new PresenceController.Ping(scene,x,y,"MAGE",false,"Ann","ninepeaks");
            c.ping(who("ann"),position);
            var result=c.ping(who("bob"),position);
            var others=(List<?>)result.get("others");
            assertEquals(1,others.size());
            var other=(Map<?,?>)others.get(0);
            assertEquals(x,other.get("x"));
            assertEquals(y,other.get("y"));
            var outside=new PresenceController.Ping("map",100,100,"MAGE",false,"Bob","ninepeaks");
            assertEquals(List.of(),c.ping(who("bob"),outside).get("others"));
        }
    }
    static Principal who(String n){return ()->n;}
    @SuppressWarnings("unchecked") static List<Map<String,Object>> invites(Map<String,Object> r){return (List<Map<String,Object>>)r.get("invites");}
    @Test void nearbyPlayerReceivesInviteAndCanDeclineIt(){
        PresenceController c=new PresenceController(null);
        c.ping(who("ann"),new PresenceController.Ping("map",10,10,"MAGE",false,"Ann","ninepeaks"));
        c.ping(who("bob"),new PresenceController.Ping("map",20,20,"WARRIOR",false,"Bob","ninepeaks"));
        c.invite(who("ann"),new PresenceController.InviteBody(PresenceController.id("bob"),"abc234","Rootbound Gate"));
        var got=invites(c.ping(who("bob"),new PresenceController.Ping("map",20,20,"WARRIOR",false,"Bob","ninepeaks")));
        assertEquals(1,got.size());assertEquals("Ann",got.get(0).get("from"));assertEquals("abc234",got.get(0).get("code"));
        assertTrue(invites(c.ping(who("ann"),new PresenceController.Ping("map",10,10,"MAGE",false,"Ann","ninepeaks"))).isEmpty());
        c.decline(who("bob"),new PresenceController.Decline("abc234"));
        assertTrue(invites(c.ping(who("bob"),new PresenceController.Ping("map",20,20,"WARRIOR",false,"Bob","ninepeaks"))).isEmpty());
    }
    @Test void badInvitesAreRejected(){
        PresenceController c=new PresenceController(null);
        c.ping(who("ann"),new PresenceController.Ping("map",10,10,"MAGE",false,"Ann","ninepeaks"));
        assertThrows(IllegalArgumentException.class,()->c.invite(who("ann"),new PresenceController.InviteBody("nobody","abc234","x")));
        assertThrows(IllegalArgumentException.class,()->c.invite(who("ann"),new PresenceController.InviteBody(PresenceController.id("ann"),"abc234","x")));
        assertThrows(IllegalArgumentException.class,()->c.invite(who("ann"),new PresenceController.InviteBody(PresenceController.id("ann"),"bad code!","x")));
    }
}
