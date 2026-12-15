import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * Keeps a free-tier host and database awake. Every 10 minutes it runs a trivial database query
 * (stops Supabase pausing for inactivity) and calls its own public /health URL (counts as traffic,
 * so Render's 15-minute idle sleep does not trigger). Only active when KEEPALIVE_URL or
 * RENDER_EXTERNAL_URL is set, so local runs are unaffected. It cannot wake a server that is
 * already asleep; it only prevents the sleep once the server is running.
 */
public class KeepAlive {
    private final JdbcTemplate jdbc;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    KeepAlive(JdbcTemplate jdbc,
              @Value("${KEEPALIVE_URL:${RENDER_EXTERNAL_URL:}}") String baseUrl) {
        this.jdbc = jdbc;
        this.baseUrl = baseUrl == null ? "" : baseUrl.replaceAll("/+$", "");
    }

    @Scheduled(initialDelayString = "${keepalive.initial-delay-ms:300000}", fixedDelayString = "${keepalive.interval-ms:600000}")
    void ping() {
        if (baseUrl.isEmpty()) return;
        try { jdbc.queryForObject("SELECT 1", Integer.class); } catch (Exception e) { System.err.println("keepalive: db check failed: " + e.getMessage()); }
        try {
            HttpResponse<Void> r = http.send(HttpRequest.newBuilder(URI.create(baseUrl + "/health")).timeout(Duration.ofSeconds(20)).GET().build(), HttpResponse.BodyHandlers.discarding());
            if (r.statusCode() != 200) System.err.println("keepalive: /health returned " + r.statusCode());
        } catch (Exception e) { System.err.println("keepalive: self ping failed: " + e.getMessage()); }
    }
}
