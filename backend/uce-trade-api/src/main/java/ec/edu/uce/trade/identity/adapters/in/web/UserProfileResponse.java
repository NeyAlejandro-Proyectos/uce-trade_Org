package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.UserProfileResult;
import java.time.Instant;
import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String keycloakId,
        String fullName,
        String email,
        String faculty,
        String accountType,
        String role,
        Instant createdAt
) {
    public static UserProfileResponse from(UserProfileResult result) {
        return new UserProfileResponse(
                result.id(),
                result.keycloakId(),
                result.fullName(),
                result.email(),
                result.faculty(),
                result.accountType().name(),
                result.role().name(),
                result.createdAt()
        );
    }
}