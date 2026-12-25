import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class OutgrownTest {
    @Test void foesFarBelowYouPayLess(){
        assertEquals(100,Balance.outgrown(100,10,10));assertEquals(100,Balance.outgrown(100,13,10),"three levels of grace");
        assertEquals(100,Balance.outgrown(100,5,10),"nothing extra for punching up");
        assertEquals(85,Balance.outgrown(100,14,10));assertEquals(25,Balance.outgrown(100,40,10));
    }
}
