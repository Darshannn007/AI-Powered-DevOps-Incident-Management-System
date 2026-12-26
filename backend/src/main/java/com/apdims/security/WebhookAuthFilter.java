package com.apdims.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

/**
 * Authenticates incoming alert webhook requests using a shared secret
 * via the X-Webhook-Secret header or Bearer token, unless already authenticated via JWT.
 */
@Slf4j
@Component
public class WebhookAuthFilter extends OncePerRequestFilter {

    private static final String WEBHOOK_PATH_PREFIX = "/api/v1/alerts/webhook";

    @Value("${webhook.secret:}")
    private String webhookSecret;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        String path = request.getRequestURI();
        if (!path.startsWith(WEBHOOK_PATH_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }

        // Allow already-authenticated JWT users (ADMIN/ENGINEER) through to @PreAuthorize
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }

        if (webhookSecret == null || webhookSecret.isBlank()) {
            log.warn("WEBHOOK_SECRET is not configured; rejecting unauthenticated webhook request to {}", path);
            writeUnauthorized(response);
            return;
        }

        String providedSecret = extractProvidedSecret(request);
        if (providedSecret == null || !constantTimeEquals(webhookSecret, providedSecret)) {
            log.warn("Rejected webhook request to {} with missing or invalid secret", path);
            writeUnauthorized(response);
            return;
        }

        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                "webhook-service",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_WEBHOOK"))
        );
        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authToken);

        filterChain.doFilter(request, response);
    }

    private String extractProvidedSecret(HttpServletRequest request) {
        String headerSecret = request.getHeader("X-Webhook-Secret");
        if (headerSecret != null && !headerSecret.isBlank()) {
            return headerSecret.trim();
        }
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7).trim();
        }
        return null;
    }

    private boolean constantTimeEquals(String expected, String actual) {
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                actual.getBytes(StandardCharsets.UTF_8)
        );
    }

    private void writeUnauthorized(HttpServletResponse response) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"Unauthorized webhook request\"}");
    }
}
