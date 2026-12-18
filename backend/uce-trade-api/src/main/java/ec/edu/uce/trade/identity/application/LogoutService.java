package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import org.springframework.stereotype.Service;

@Service
public class LogoutService implements LogoutUseCase {

    private final IdentityProviderPort identityProviderPort;
    private final SessionRevocationPort sessionRevocationPort;

    public LogoutService(
            IdentityProviderPort identityProviderPort,
            SessionRevocationPort sessionRevocationPort
    ) {
        this.identityProviderPort = identityProviderPort;
        this.sessionRevocationPort = sessionRevocationPort;
    }

    @Override
    public void logout(LogoutCommand command) {
        if (command == null || (isBlank(command.keycloakUserId()) && isBlank(command.refreshToken()))) {
            throw new IdentityValidationException("Authenticated user or refresh token is required for logout");
        }

        identityProviderPort.logout(
                command.keycloakUserId(),
                command.sessionId(),
                command.refreshToken()
        );
        sessionRevocationPort.revokeSession(
                command.tokenId(),
                command.sessionId(),
                command.expiresAt()
        );
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
