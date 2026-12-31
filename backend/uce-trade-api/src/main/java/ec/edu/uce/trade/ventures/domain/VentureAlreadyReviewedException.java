package ec.edu.uce.trade.ventures.domain;

/** The venture is no longer PENDING: mapped to 409 CONFLICT. */
public class VentureAlreadyReviewedException extends RuntimeException {

    public VentureAlreadyReviewedException(String message) {
        super(message);
    }
}