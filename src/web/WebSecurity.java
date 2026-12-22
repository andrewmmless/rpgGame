import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.*;

@Configuration(proxyBeanMethods=false)
public class WebSecurity {
    @Bean PasswordEncoder passwordEncoder() {return new BCryptPasswordEncoder(12);}
    @Bean UserDetailsService users(JdbcTemplate jdbc) {
        return username -> jdbc.query("SELECT username,password_hash FROM hearthglen.rpg_users WHERE username=?",(rs,n)->User.withUsername(rs.getString(1)).password(rs.getString(2)).roles("PLAYER").build(),username.toLowerCase(Locale.ROOT))
            .stream().findFirst().orElseThrow(()->new UsernameNotFoundException("Account not found"));
    }
    /** Last resort when no secret is configured: a random key kept in data/remember.key so it survives restarts. */
    private static String storedKey() {
        java.nio.file.Path f=java.nio.file.Path.of("data","remember.key");
        try{
            if(java.nio.file.Files.exists(f)){String k=java.nio.file.Files.readString(f).trim();if(!k.isBlank())return k;}
            String k=java.util.UUID.randomUUID()+"-"+java.util.UUID.randomUUID();
            java.nio.file.Files.createDirectories(f.getParent());java.nio.file.Files.writeString(f,k);return k;
        }catch(java.io.IOException e){return java.util.UUID.randomUUID().toString();}
    }
    /** Stable across restarts (Render sleeps and wakes) so "stay signed in" survives; derived from a server secret. */
    private static String rememberKey(org.springframework.core.env.Environment env) {
        String secret=env.getProperty("REMEMBER_ME_KEY");
        if(secret==null||secret.isBlank())secret=env.getProperty("spring.datasource.password");
        if(secret==null||secret.isBlank())secret=storedKey();
        try{return java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(("wayfarer-remember|"+secret).getBytes(java.nio.charset.StandardCharsets.UTF_8)));}
        catch(java.security.NoSuchAlgorithmException e){throw new IllegalStateException(e);}
    }
    @Bean SecurityFilterChain security(HttpSecurity http,UserDetailsService users,org.springframework.core.env.Environment env) throws Exception {
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/","/index.html","/app.js","/style.css","/favicon.svg","/landscape.svg","/town.svg","/api/csrf","/api/register","/api/me","/health","/play/**").permitAll()
            .anyRequest().authenticated());
        // Spring Security keeps session-based CSRF protection enabled for every mutation, including login/logout.
        http.formLogin(form -> form.loginProcessingUrl("/api/login")
            .successHandler((req,res,auth)->res.setStatus(204))
            .failureHandler((req,res,error)->{res.setStatus(401);res.setContentType("application/json");res.getWriter().write("{\"error\":\"Account name or password is incorrect.\"}");}).permitAll());
        http.rememberMe(r -> r.key(rememberKey(env)).userDetailsService(users).rememberMeParameter("remember").rememberMeCookieName("wf-remember").tokenValiditySeconds(30*24*3600));
        http.logout(logout -> logout.logoutUrl("/api/logout").logoutSuccessHandler((req,res,auth)->res.setStatus(204)));
        http.exceptionHandling(errors -> errors.authenticationEntryPoint((req,res,error)->res.setStatus(401)));
        http.headers(headers -> headers.contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'")));
        http.headers(h->h.cacheControl(c->c.disable()));
        http.addFilterBefore(new CachePolicy(),UsernamePasswordAuthenticationFilter.class);
        http.addFilterBefore(new AuthThrottle(),UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
    /** Bounded per-address authentication throttling. Persistent distributed limiting can replace this for multiple replicas. */
    private static final class AuthThrottle extends OncePerRequestFilter {
        private record Window(long since,int count) {}
        private final Map<String,Window> windows=new LinkedHashMap<>();
        private synchronized boolean allowed(String address) {
            long now=System.currentTimeMillis();windows.entrySet().removeIf(e->now-e.getValue().since()>600_000);
            Window old=windows.get(address);
            if(old==null) {if(windows.size()>=10_000)return false;windows.put(address,new Window(now,1));return true;}
            if(old.count()>=30)return false;windows.put(address,new Window(old.since(),old.count()+1));return true;
        }
        @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)throws ServletException,IOException {
            if(req.getMethod().equals("POST") && Set.of("/api/login","/api/register").contains(req.getRequestURI()) && !allowed(req.getRemoteAddr())) {
                res.setStatus(429);res.setContentType("application/json");res.getWriter().write("{\"error\":\"Too many sign-in attempts. Try again in ten minutes.\"}");return;
            }
            chain.doFilter(req,res);
        }
    }

    /** Spring Security marks every response no-store, which made the browser re-download 2.5 MB on every visit. Game data stays no-store; versioned painted art is cached for a year, other art and the engine for an hour; scripts revalidate (a 304 costs almost nothing). */
    static final class CachePolicy extends OncePerRequestFilter {
        @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
            String path=req.getRequestURI();
            if(path.startsWith("/api")){res.setHeader("Cache-Control","no-store");chain.doFilter(req,res);return;}
            String q=req.getQueryString();
            boolean versioned=(path.startsWith("/play/art/")||path.matches("/play/[A-Za-z0-9_/-]+\\.js"))&&q!=null&&q.startsWith("v=");
            // Versioned art (art-manifest.js stamps ?v=<content hash>) never changes under its URL: cache it for a year.
            // Unversioned art (cursors, the small fallback sheets) and the engine: an hour, so a replaced file shows up soon after a deploy.
            final String value=versioned?"public, max-age=31536000, immutable":path.startsWith("/play/art/")||path.endsWith("phaser.min.js")?"public, max-age=3600":"no-cache";
            res.setHeader("Cache-Control",value);
            chain.doFilter(req,new HttpServletResponseWrapper(res){
                @Override public void setHeader(String n,String v){if(!"Cache-Control".equalsIgnoreCase(n))super.setHeader(n,v);}
                @Override public void addHeader(String n,String v){if(!"Cache-Control".equalsIgnoreCase(n))super.addHeader(n,v);}
            });
        }
    }
}
