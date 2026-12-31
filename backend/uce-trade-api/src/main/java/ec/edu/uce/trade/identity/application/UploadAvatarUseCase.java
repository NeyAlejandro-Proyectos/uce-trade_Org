package ec.edu.uce.trade.identity.application;

/**
 * Uploads and sets the authenticated user's profile photo (US-28 / UT-122).
 */
public interface UploadAvatarUseCase {

    MyProfileResult uploadAvatar(String keycloakId, byte[] fileBytes);
}
