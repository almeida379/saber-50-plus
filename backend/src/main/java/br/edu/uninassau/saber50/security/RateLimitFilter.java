package br.edu.uninassau.saber50.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Clock;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

/** Small single-process guard for auth endpoints; production deployments must also rate-limit at the edge. */
public final class RateLimitFilter extends OncePerRequestFilter {
    private static final int MAX_KEYS = 10_000;
    private static final long MAX_DECLARED_BODY_BYTES = 1_500_000;
    private final Map<String, Window> windows = new LinkedHashMap<>(128, 0.75f, true);
    private final Clock clock = Clock.systemUTC();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (request.getContentLengthLong() > MAX_DECLARED_BODY_BYTES) {
            response.setStatus(413);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Cache-Control", "no-store");
            response.setHeader("X-Content-Type-Options", "nosniff");
            response.getWriter().write("{\"code\":\"REQUEST_TOO_LARGE\",\"message\":\"A solicitação excede o tamanho máximo permitido.\"}");
            return;
        }
        String path = request.getRequestURI();
        if (!"POST".equalsIgnoreCase(request.getMethod()) || !isLimited(path)) {
            chain.doFilter(request, response);
            return;
        }
        int limit = path.endsWith("/login") ? 10 : 5;
        long windowMs = path.endsWith("/register") ? 3_600_000L : 900_000L;
        long now = clock.millis();
        String key = path + "|" + request.getRemoteAddr();
        boolean allowed;
        synchronized (windows) {
            windows.entrySet().removeIf(entry -> entry.getValue().expiresAt <= now);
            Window current = windows.get(key);
            if (current == null || current.expiresAt <= now) {
                current = new Window(now + windowMs, 0);
                windows.put(key, current);
            }
            current.count++;
            allowed = current.count <= limit;
            while (windows.size() > MAX_KEYS) {
                Iterator<String> iterator = windows.keySet().iterator();
                if (!iterator.hasNext()) break;
                iterator.next();
                iterator.remove();
            }
        }
        if (!allowed) {
            response.setStatus(429);
            response.setHeader("Retry-After", Long.toString(windowMs / 1000));
            response.setHeader("Cache-Control", "no-store");
            response.setHeader("X-Content-Type-Options", "nosniff");
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write("{\"code\":\"RATE_LIMITED\",\"message\":\"Muitas tentativas. Aguarde alguns minutos e tente novamente.\"}");
            return;
        }
        chain.doFilter(request, response);
    }

    private boolean isLimited(String path) {
        return path.endsWith("/api/auth/login") || path.endsWith("/api/auth/register") || path.endsWith("/api/auth/password-reset");
    }

    private static final class Window {
        private final long expiresAt;
        private int count;
        private Window(long expiresAt, int count) { this.expiresAt = expiresAt; this.count = count; }
    }
}
