package ec.edu.uce.trade.identity.application;

import java.time.Instant;

public interface SessionRevocationPort {

    void revokeSession(String tokenId, String sessionId, Instant expiresAt);

    boolean isRevoked(String tokenId, String sessionId);
}
