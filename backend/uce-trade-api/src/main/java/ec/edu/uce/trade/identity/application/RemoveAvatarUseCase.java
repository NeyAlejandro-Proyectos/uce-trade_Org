package ec.edu.uce.trade.identity.application;

/**
 * Removes the authenticated user's profile photo and clears {@code avatar_url} (US-28 / UT-122).
 */
public interface RemoveAvatarUseCase {

    void removeAvatar(String keycloakId);
}
