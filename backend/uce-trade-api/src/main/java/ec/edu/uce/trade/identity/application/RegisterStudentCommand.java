package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.AccountType;

public record RegisterStudentCommand(
        String fullName,
        String email,
        String password,
        String faculty,
        AccountType accountType
) {
    public RegisterStudentCommand(String fullName, String email, String password, String faculty) {
        this(fullName, email, password, faculty, AccountType.STUDENT);
    }
}
