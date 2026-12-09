package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.util.UUID;

/**
 * Profile visible to other users. It has no email and no phone (FR-04).
 */
public record PublicProfileResult(
        UUID id,
        String fullName,
        UserRole role,
        String faculty,
        String bio,
        String avatarUrl
) {
    public static PublicProfileResult from(UserProfile profile) {
        return new PublicProfileResult(
                profile.id(),
                profile.fullName(),
                profile.role(),
                profile.faculty(),
                profile.bio(),
                profile.avatarUrl()
        );
    }
}
