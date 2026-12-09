package ec.edu.uce.trade.identity.application;

import java.util.UUID;

public interface GetPublicProfileUseCase {

    /**
     * Returns the public profile of a user. Private fields (email, phone) are never included.
     */
    PublicProfileResult getPublicProfile(UUID userId);
}
