package ec.edu.uce.trade.ventures.domain;

/** Business rule violation: mapped to 400 VALIDATION_ERROR. */
public class VentureValidationException extends RuntimeException {

    public VentureValidationException(String message) {
        super(message);
    }
}
