import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootConfiguration
@EnableAutoConfiguration
@EnableScheduling
@Import({KeepAlive.class, WebSecurity.class, GameRepository.class, GameController.class, WebErrors.class, ProductionGuard.class, DeveloperLab.class, CoopController.class, AcademyController.class, SocialStore.class, SocialController.class, PresenceController.class,VisitController.class, CharacterSlots.class})
public class RpgApplication {
    public static void main(String[] args) { SpringApplication.run(RpgApplication.class,args); }
}
