package ec.edu.uce.trade.ventures.domain;

/** The student has a valid token but was never synced into the database: mapped to 404. */
public class StudentProfileNotFoundException extends RuntimeException {

    public StudentProfileNotFoundException(String message) {
        super(message);
    }
}
