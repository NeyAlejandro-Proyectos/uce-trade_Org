package ec.edu.uce.trade.identity.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class UserTest {

    @Test
    void createStudentNormalizesEmailAndAssignsStudentRole() {
        User student = User.createStudent(
                "  María José Paredes  ",
                "  MJ.Paredes@UCE.EDU.EC  ",
                "Str0ngPass!",
                "  Facultad de Ingeniería y Ciencias Aplicadas  "
        );

        assertThat(student.fullName()).isEqualTo("María José Paredes");
        assertThat(student.email()).isEqualTo("mj.paredes@uce.edu.ec");
        assertThat(student.faculty()).isEqualTo("Facultad de Ingeniería y Ciencias Aplicadas");
        assertThat(student.accountType()).isEqualTo(AccountType.STUDENT);
        assertThat(student.role()).isEqualTo(UserRole.UCE_STUDENT);
    }

    @Test
    void createStudentRejectsNonUceEmail() {
        assertThatThrownBy(() -> User.createStudent(
                "Carlos Ruiz",
                "carlos.ruiz@gmail.com",
                "Str0ngPass!",
                "Ingeniería"
        ))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("@uce.edu.ec");
    }

    @Test
    void createStudentRejectsClientAccountType() {
        assertThatThrownBy(() -> User.createStudent(
                AccountType.CLIENT,
                "Carlos Ruiz",
                "cruiz@uce.edu.ec",
                "Str0ngPass!",
                "Ingeniería"
        ))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("STUDENT");
    }

    @Test
    void createStudentRejectsShortPassword() {
        assertThatThrownBy(() -> User.createStudent(
                "Carlos Ruiz",
                "cruiz@uce.edu.ec",
                "short",
                "Ingeniería"
        ))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("8");
    }

    @Test
    void createStudentRejectsBlankNameOrFaculty() {
        assertThatThrownBy(() -> User.createStudent(
                "   ",
                "cruiz@uce.edu.ec",
                "Str0ngPass!",
                "Ingeniería"
        ))
                .isInstanceOf(IdentityValidationException.class);

        assertThatThrownBy(() -> User.createStudent(
                "Carlos Ruiz",
                "cruiz@uce.edu.ec",
                "Str0ngPass!",
                "  "
        ))
                .isInstanceOf(IdentityValidationException.class);
    }
}
