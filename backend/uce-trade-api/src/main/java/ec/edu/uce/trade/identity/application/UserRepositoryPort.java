package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.User;

public interface UserRepositoryPort {

    boolean existsByEmail(String email);

    User save(User user);
}
