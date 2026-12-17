package ec.edu.uce.trade.identity.application;

public interface RegisterStudentUseCase {

    RegisteredUserResult registerStudent(RegisterStudentCommand command);
}
