package ec.edu.uce.trade.identity.application;

public record UpdateMyProfileCommand(
        String fullName,
        String faculty,
        String bio,
        String phone,
        String avatarUrl
) {
}
