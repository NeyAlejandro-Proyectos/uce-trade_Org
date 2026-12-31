package ec.edu.uce.trade.identity.domain;

/**
 * Thrown when the object storage backend (AWS S3) cannot store a profile photo (US-28 / UT-122).
 * Mapped to HTTP 503 Service Unavailable.
 */
public class StorageUnavailableException extends RuntimeException {

    public StorageUnavailableException(String message) {
        super(message);
    }

    public StorageUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
