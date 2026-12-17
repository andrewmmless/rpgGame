import org.junit.jupiter.api.Test;
import java.util.Random;
import static org.junit.jupiter.api.Assertions.*;

class MountTest {
    @Test void ridingHorseCostsCoinsOnceAndSurvivesSaving() {
        Player player = new Warrior("Rider");
        GameSession game = new GameSession(player, new Random(1));
        player.setCoins(649);
        assertThrows(IllegalArgumentException.class, () -> game.command("buy_mount", "horse"));
        assertEquals(649, player.getCoins());

        player.setCoins(740);
        game.command("buy_mount", "horse");
        GameSession restored = GameSession.restore(game.snapshot(), new Random(1));
        assertTrue(restored.snapshot().claimed().contains("mount:horse"));
        assertThrows(IllegalArgumentException.class, () -> restored.command("buy_mount", "horse"));
        assertEquals(90, restored.player().getCoins());
    }
}
