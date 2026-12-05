package ec.edu.uce.trade.ventures.domain;

/** Caller is not a student or not the owner of the venture: mapped to 403 FORBIDDEN. */
public class VentureAccessDeniedException extends RuntimeException {

    public VentureAccessDeniedException(String message) {
        super(message);
    }
}
