package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.UserRole;

public record SyncUserCommand(
        String keycloakId,
        String fullName,
        String email,
        String faculty,
        UserRole role
) {
}
