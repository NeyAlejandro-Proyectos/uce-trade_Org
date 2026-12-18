package ec.edu.uce.trade.identity.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;

import ec.edu.uce.trade.identity.adapters.out.keycloak.InMemorySessionRevocationAdapter;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class LogoutServiceTest {

    @Mock
    private IdentityProviderPort identityProviderPort;

    @Test
    void logoutInvokesIdentityProviderAndRevokesTokenAndSession() {
        InMemorySessionRevocationAdapter revocationAdapter = new InMemorySessionRevocationAdapter();
        LogoutService logoutService = new LogoutService(identityProviderPort, revocationAdapter);
        Instant expiresAt = Instant.now().plusSeconds(600);

        LogoutCommand command = new LogoutCommand(
                "kc-user-123",
                "session-abc",
                "jti-xyz",
                "refresh-token-1",
                expiresAt
        );

        logoutService.logout(command);

        verify(identityProviderPort).logout("kc-user-123", "session-abc", "refresh-token-1");
        assertThat(revocationAdapter.isRevoked("jti-xyz", "session-abc")).isTrue();
    }
}