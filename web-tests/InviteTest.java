import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.security.Principal;
import java.util.*;
class InviteTest {
    static Principal who(String n){return ()->n;}
    @SuppressWarnings("unchecked") static List<Map<String,Object>> invites(Map<String,Object> r){return (List<Map<String,Object>>)r.get("invites");}
    @Test void nearbyPlayerReceivesInviteAndCanDeclineIt(){
        PresenceController c=new PresenceController(null);
        c.ping(who("ann"),new PresenceController.Ping("map",10,10,"MAGE",false,"Ann"));
        c.ping(who("bob"),new PresenceController.Ping("map",20,20,"WARRIOR",false,"Bob"));
        c.invite(who("ann"),new PresenceController.InviteBody(PresenceController.id("bob"),"abc234","Rootbound Gate"));
        var got=invites(c.ping(who("bob"),new PresenceController.Ping("map",20,20,"WARRIOR",false,"Bob")));
        assertEquals(1,got.size());assertEquals("Ann",got.get(0).get("from"));assertEquals("abc234",got.get(0).get("code"));
        assertTrue(invites(c.ping(who("ann"),new PresenceController.Ping("map",10,10,"MAGE",false,"Ann"))).isEmpty());
        c.decline(who("bob"),new PresenceController.Decline("abc234"));
        assertTrue(invites(c.ping(who("bob"),new PresenceController.Ping("map",20,20,"WARRIOR",false,"Bob"))).isEmpty());
    }
    @Test void badInvitesAreRejected(){
        PresenceController c=new PresenceController(null);
        c.ping(who("ann"),new PresenceController.Ping("map",10,10,"MAGE",false,"Ann"));
        assertThrows(IllegalArgumentException.class,()->c.invite(who("ann"),new PresenceController.InviteBody("nobody","abc234","x")));
        assertThrows(IllegalArgumentException.class,()->c.invite(who("ann"),new PresenceController.InviteBody(PresenceController.id("ann"),"abc234","x")));
        assertThrows(IllegalArgumentException.class,()->c.invite(who("ann"),new PresenceController.InviteBody(PresenceController.id("ann"),"bad code!","x")));
    }
}
