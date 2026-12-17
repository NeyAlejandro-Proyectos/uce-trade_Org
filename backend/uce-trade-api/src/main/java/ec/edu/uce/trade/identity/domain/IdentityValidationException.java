package ec.edu.uce.trade.identity.domain;

public class IdentityValidationException extends RuntimeException {

    public IdentityValidationException(String message) {
        super(message);
    }

    public IdentityValidationException(String message, Throwable cause) {
        super(message, cause);
    }
}
