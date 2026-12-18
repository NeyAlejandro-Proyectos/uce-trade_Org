package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.UUID;

public record UserProfileResult(
        UUID id,
        String keycloakId,
        String fullName,
        String email,
        String faculty,
        AccountType accountType,
        UserRole role,
        Instant createdAt
) {
    public static UserProfileResult from(User user) {
        return new UserProfileResult(
                user.id(),
                user.keycloakId(),
                user.fullName(),
                user.email(),
                user.faculty(),
                user.accountType(),
                user.role(),
                user.createdAt()
        );
    }
}
