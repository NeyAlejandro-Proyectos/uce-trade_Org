package ec.edu.uce.trade.identity.application;

import java.util.UUID;

/**
 * Output port for storing and removing user avatar images in object storage (US-28 / UT-122).
 */
public interface AvatarStoragePort {

    /**
     * Stores the validated avatar bytes and returns its public {@code https://} URL.
     * Implementations must never leak the internal storage key to API callers.
     */
    String store(UUID userId, byte[] bytes, String contentType, String extension);

    /**
     * Best-effort removal of a previously stored avatar URL. External URLs not managed by
     * this storage adapter must be ignored silently.
     */
    void delete(String avatarUrl);
}
