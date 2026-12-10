package ec.edu.uce.trade.identity.application;

public interface UpdateMyProfileUseCase {

    /**
     * Updates the profile of the authenticated user. Only the owner can edit a profile:
     * the user is always taken from the JWT, never from the request.
     *
     * @param keycloakId the {@code sub} claim of the caller's JWT
     */
    MyProfileResult updateMyProfile(String keycloakId, UpdateMyProfileCommand command);
}
