package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.AvatarImage;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserProfile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Application service for uploading and removing user profile photos (US-28 / UT-122).
 */
@Service
public class AvatarService implements UploadAvatarUseCase, RemoveAvatarUseCase {

    private static final Logger log = LoggerFactory.getLogger(AvatarService.class);

    private final UserProfileRepositoryPort userProfileRepositoryPort;
    private final AvatarStoragePort avatarStoragePort;

    public AvatarService(
            UserProfileRepositoryPort userProfileRepositoryPort,
            AvatarStoragePort avatarStoragePort
    ) {
        this.userProfileRepositoryPort = userProfileRepositoryPort;
        this.avatarStoragePort = avatarStoragePort;
    }

    @Override
    @Transactional
    public MyProfileResult uploadAvatar(String keycloakId, byte[] fileBytes) {
        UserProfile current = findOwnProfile(keycloakId);
        AvatarImage image = AvatarImage.validate(fileBytes);

        String previousUrl = current.avatarUrl();
        String newUrl = avatarStoragePort.store(
                current.id(),
                image.bytes(),
                image.contentType(),
                image.extension()
        );

        UserProfile updated;
        try {
            updated = userProfileRepositoryPort.updateProfile(current.withAvatarUrl(newUrl));
        } catch (RuntimeException ex) {
            safeDelete(newUrl);
            throw ex;
        }

        if (previousUrl != null && !previousUrl.equals(newUrl)) {
            safeDelete(previousUrl);
        }

        return MyProfileResult.from(updated);
    }

    @Override
    @Transactional
    public void removeAvatar(String keycloakId) {
        UserProfile current = findOwnProfile(keycloakId);
        String previousUrl = current.avatarUrl();

        userProfileRepositoryPort.updateProfile(current.withAvatarUrl(null));

        if (previousUrl != null) {
            safeDelete(previousUrl);
        }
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

    private void safeDelete(String avatarUrl) {
        try {
            avatarStoragePort.delete(avatarUrl);
        } catch (RuntimeException ex) {
            log.warn("Could not delete avatar object at {}", avatarUrl, ex);
        }
    }
}
