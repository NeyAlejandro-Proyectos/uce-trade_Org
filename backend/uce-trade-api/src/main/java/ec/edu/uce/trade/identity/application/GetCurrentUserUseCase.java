package ec.edu.uce.trade.identity.application;

public interface GetCurrentUserUseCase {

    UserProfileResult getCurrentUser(SyncUserCommand query);
}
