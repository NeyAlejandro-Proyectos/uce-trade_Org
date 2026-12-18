package ec.edu.uce.trade.identity.application;

public interface SyncUserUseCase {

    UserProfileResult syncUser(SyncUserCommand command);
}
