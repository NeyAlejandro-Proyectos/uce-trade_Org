package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserProfile;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserProfileService implements GetMyProfileUseCase, UpdateMyProfileUseCase, GetPublicProfileUseCase {

    private final UserProfileRepositoryPort userProfileRepositoryPort;

    public UserProfileService(UserProfileRepositoryPort userProfileRepositoryPort) {
        this.userProfileRepositoryPort = userProfileRepositoryPort;
    }

    @Override
    @Transactional(readOnly = true)
    public MyProfileResult getMyProfile(String keycloakId) {
        return MyProfileResult.from(findOwnProfile(keycloakId));
    }

    @Override
    @Transactional
    public MyProfileResult updateMyProfile(String keycloakId, UpdateMyProfileCommand command) {
        if (command == null) {
            throw new IdentityValidationException("Profile data must not be null");
        }
        UserProfile current = findOwnProfile(keycloakId);
        UserProfile changed = current.withDetails(
                command.fullName(),
                command.faculty(),
                command.bio(),
                command.phone(),
                command.avatarUrl()
        );
        return MyProfileResult.from(userProfileRepositoryPort.updateProfile(changed));
    }

    @Override
    @Transactional(readOnly = true)
    public PublicProfileResult getPublicProfile(UUID userId) {
        if (userId == null) {
            throw new IdentityValidationException("User ID must not be null");
        }
        return userProfileRepositoryPort.findProfileById(userId)
                .map(PublicProfileResult::from)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));
    }

    private UserProfile findOwnProfile(String keycloakId) {
        if (keycloakId == null || keycloakId.isBlank()) {
            throw new IdentityValidationException("Authenticated user subject must not be blank");
        }
        return userProfileRepositoryPort.findProfileByKeycloakId(keycloakId.trim())
                .orElseThrow(() -> new UserNotFoundException(
                        "User profile not found. Call POST /api/v1/auth/sync after the first login."
                ));
    }
}
