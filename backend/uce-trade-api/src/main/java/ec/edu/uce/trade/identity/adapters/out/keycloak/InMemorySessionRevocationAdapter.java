package ec.edu.uce.trade.identity.adapters.out.keycloak;

import ec.edu.uce.trade.identity.application.SessionRevocationPort;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class InMemorySessionRevocationAdapter implements SessionRevocationPort {

    private static final Duration DEFAULT_TTL = Duration.ofHours(1);

    private final Map<String, Instant> revokedTokens = new ConcurrentHashMap<>();
    private final Map<String, Instant> revokedSessions = new ConcurrentHashMap<>();
    private final Clock clock;

    public InMemorySessionRevocationAdapter() {
        this(Clock.systemUTC());
    }

    InMemorySessionRevocationAdapter(Clock clock) {
        this.clock = clock;
    }

    @Override
    public void revokeSession(String tokenId, String sessionId, Instant expiresAt) {
        Instant now = clock.instant();
        Instant effectiveExpiry = (expiresAt != null && expiresAt.isAfter(now))
                ? expiresAt
                : now.plus(DEFAULT_TTL);

        if (StringUtils.hasText(tokenId)) {
            revokedTokens.put(tokenId.trim(), effectiveExpiry);
        }
        if (StringUtils.hasText(sessionId)) {
            revokedSessions.put(sessionId.trim(), effectiveExpiry);
        }
        purgeExpired(now);
    }

    @Override
    public boolean isRevoked(String tokenId, String sessionId) {
        Instant now = clock.instant();
        purgeExpired(now);

        if (StringUtils.hasText(tokenId) && isActiveRevocation(revokedTokens.get(tokenId.trim()), now)) {
            return true;
        }
        return StringUtils.hasText(sessionId) && isActiveRevocation(revokedSessions.get(sessionId.trim()), now);
    }

    private boolean isActiveRevocation(Instant expiresAt, Instant now) {
        return expiresAt != null && expiresAt.isAfter(now);
    }

    private void purgeExpired(Instant now) {
        revokedTokens.entrySet().removeIf(entry -> !entry.getValue().isAfter(now));
        revokedSessions.entrySet().removeIf(entry -> !entry.getValue().isAfter(now));
    }
}
