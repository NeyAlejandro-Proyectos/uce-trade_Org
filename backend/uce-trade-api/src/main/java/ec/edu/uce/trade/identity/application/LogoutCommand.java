package ec.edu.uce.trade.identity.application;

import java.time.Instant;

public record LogoutCommand(
        String keycloakUserId,
        String sessionId,
        String tokenId,
        String refreshToken,
        Instant expiresAt
) {
}
