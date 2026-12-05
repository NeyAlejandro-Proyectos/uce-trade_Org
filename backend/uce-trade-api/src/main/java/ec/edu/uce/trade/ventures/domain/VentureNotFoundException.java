package ec.edu.uce.trade.ventures.domain;

/** Venture does not exist or was soft-deleted: mapped to 404 NOT_FOUND. */
public class VentureNotFoundException extends RuntimeException {

    public VentureNotFoundException(String message) {
        super(message);
    }
}
