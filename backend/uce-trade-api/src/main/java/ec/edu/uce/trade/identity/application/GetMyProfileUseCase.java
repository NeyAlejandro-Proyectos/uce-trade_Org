package ec.edu.uce.trade.identity.application;

public interface GetMyProfileUseCase {

    /**
     * Returns the full profile (including private fields) of the authenticated user.
     *
     * @param keycloakId the {@code sub} claim of the caller's JWT
     */
    MyProfileResult getMyProfile(String keycloakId);
}
