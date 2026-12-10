package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.UserRole;

public interface IdentityProviderPort {

    String createUserWithRole(String email, String fullName, String password, UserRole role);

    void deleteUser(String keycloakUserId);

    void logout(String keycloakUserId, String sessionId, String refreshToken);
}
