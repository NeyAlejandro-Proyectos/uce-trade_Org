package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.UUID;

/**
 * Profile returned to its owner, including private fields such as {@code phone}.
 */
public record MyProfileResult(
        UUID id,
        String email,
        UserRole role,
        String fullName,
        String faculty,
        String bio,
        String phone,
        String avatarUrl,
        Instant updatedAt
) {
    public static MyProfileResult from(UserProfile profile) {
        return new MyProfileResult(
                profile.id(),
                profile.email(),
                profile.role(),
                profile.fullName(),
                profile.faculty(),
                profile.bio(),
                profile.phone(),
                profile.avatarUrl(),
                profile.updatedAt() != null ? profile.updatedAt() : profile.createdAt()
        );
    }
}
