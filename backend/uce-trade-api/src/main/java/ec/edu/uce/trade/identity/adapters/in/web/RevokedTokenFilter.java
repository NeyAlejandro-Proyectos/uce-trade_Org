package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.SessionRevocationPort;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class RevokedTokenFilter extends OncePerRequestFilter {

    private final SessionRevocationPort sessionRevocationPort;
    private final AuthenticationEntryPoint authenticationEntryPoint;

    public RevokedTokenFilter(
            SessionRevocationPort sessionRevocationPort,
            AuthenticationEntryPoint authenticationEntryPoint
    ) {
        this.sessionRevocationPort = sessionRevocationPort;
        this.authenticationEntryPoint = authenticationEntryPoint;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof JwtAuthenticationToken jwtAuth) {
            Jwt jwt = jwtAuth.getToken();
            String tokenId = jwt.getId();
            String sessionId = jwt.getClaimAsString("sid");
            if (sessionRevocationPort.isRevoked(tokenId, sessionId)) {
                SecurityContextHolder.clearContext();
                authenticationEntryPoint.commence(
                        request,
                        response,
                        new InsufficientAuthenticationException("Token or session has been revoked")
                );
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}