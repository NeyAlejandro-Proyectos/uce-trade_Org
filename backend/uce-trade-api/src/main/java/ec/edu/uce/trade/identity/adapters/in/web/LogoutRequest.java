package ec.edu.uce.trade.identity.adapters.in.web;

public record LogoutRequest(
        String refreshToken
) {
}