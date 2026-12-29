package ec.edu.uce.trade.identity.adapters.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.application.GetMyProfileUseCase;
import ec.edu.uce.trade.identity.application.GetPublicProfileUseCase;
import ec.edu.uce.trade.identity.application.MyProfileResult;
import ec.edu.uce.trade.identity.application.PublicProfileResult;
import ec.edu.uce.trade.identity.application.RemoveAvatarUseCase;
import ec.edu.uce.trade.identity.application.UpdateMyProfileCommand;
import ec.edu.uce.trade.identity.application.UpdateMyProfileUseCase;
import ec.edu.uce.trade.identity.application.UploadAvatarUseCase;
import ec.edu.uce.trade.identity.domain.AvatarImage;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.StorageUnavailableException;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = UserController.class)
@Import(SecurityTestConfig.class)
class UserControllerTest {

    private static final UUID USER_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final String KEYCLOAK_ID = "kc-student-1";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GetMyProfileUseCase getMyProfileUseCase;

    @MockitoBean
    private UpdateMyProfileUseCase updateMyProfileUseCase;

    @MockitoBean
    private GetPublicProfileUseCase getPublicProfileUseCase;

    @MockitoBean
    private UploadAvatarUseCase uploadAvatarUseCase;

    @MockitoBean
    private RemoveAvatarUseCase removeAvatarUseCase;

    /** Student token with the authority that KeycloakJwtAuthenticationConverter (UT-91) derives. */
    private static JwtRequestPostProcessor studentToken() {
        return jwt()
                .jwt(token -> token.subject(KEYCLOAK_ID))
                .authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT"));
    }

    private static MyProfileResult myProfile() {
        return new MyProfileResult(
                USER_ID,
                "jmancero@uce.edu.ec",
                UserRole.UCE_STUDENT,
                "Juan Mancero",
                "Facultad de Ingenieria y Ciencias Aplicadas",
                "Student entrepreneur building web and mobile solutions.",
                "0991234567",
                "https://cdn.ucetrade.edu.ec/avatars/juan.png",
                Instant.parse("2026-11-25T01:30:00Z")
        );
    }

    @Test
    void getMyProfileReturnsTheProfileOfTheTokenSubject() throws Exception {
        when(getMyProfileUseCase.getMyProfile(KEYCLOAK_ID)).thenReturn(myProfile());

        mockMvc.perform(get("/api/v1/users/me").with(studentToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(USER_ID.toString()))
                .andExpect(jsonPath("$.email").value("jmancero@uce.edu.ec"))
                .andExpect(jsonPath("$.role").value("UCE_STUDENT"))
                .andExpect(jsonPath("$.phone").value("0991234567"));
    }

    @Test
    void getMyProfileWithoutTokenIsRejected() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().is4xxClientError());

        verify(getMyProfileUseCase, never()).getMyProfile(anyString());
    }

    @Test
    void getMyProfileReturns404WhenUserIsNotSynced() throws Exception {
        when(getMyProfileUseCase.getMyProfile(KEYCLOAK_ID))
                .thenThrow(new UserNotFoundException("User profile not found"));

        mockMvc.perform(get("/api/v1/users/me").with(studentToken()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void updateMyProfileUsesTheTokenSubjectAndReturns200() throws Exception {
        when(updateMyProfileUseCase.updateMyProfile(eq(KEYCLOAK_ID), any(UpdateMyProfileCommand.class)))
                .thenReturn(myProfile());

        String payload = """
                {
                  "fullName": "Juan Mancero",
                  "faculty": "Facultad de Ingenieria y Ciencias Aplicadas",
                  "bio": "Student entrepreneur building web and mobile solutions.",
                  "phone": "0991234567",
                  "avatarUrl": "https://cdn.ucetrade.edu.ec/avatars/juan.png"
                }
                """;

        mockMvc.perform(put("/api/v1/users/me")
                        .with(studentToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Juan Mancero"))
                .andExpect(jsonPath("$.updatedAt").value("2026-11-25T01:30:00Z"));

        verify(updateMyProfileUseCase).updateMyProfile(eq(KEYCLOAK_ID), any(UpdateMyProfileCommand.class));
    }

    @Test
    void updateMyProfileReturns400ForInvalidPhone() throws Exception {
        String payload = """
                {
                  "fullName": "Juan Mancero",
                  "phone": "099-abc"
                }
                """;

        mockMvc.perform(put("/api/v1/users/me")
                        .with(studentToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors.phone").exists());

        verify(updateMyProfileUseCase, never()).updateMyProfile(anyString(), any(UpdateMyProfileCommand.class));
    }

    @Test
    void updateMyProfileReturns400ForInternationalFormat() throws Exception {
        mockMvc.perform(put("/api/v1/users/me")
                        .with(studentToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\": \"Juan Mancero\", \"phone\": \"+593991234567\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.phone").value("Phone must have 10 digits and start with 09"));

        verify(updateMyProfileUseCase, never()).updateMyProfile(anyString(), any(UpdateMyProfileCommand.class));
    }

    @Test
    void updateMyProfileReturns400ForBlankFullName() throws Exception {
        mockMvc.perform(put("/api/v1/users/me")
                        .with(studentToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\": \"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.fullName").exists());
    }

    @Test
    void publicProfileNeverExposesEmailOrPhone() throws Exception {
        when(getPublicProfileUseCase.getPublicProfile(USER_ID)).thenReturn(new PublicProfileResult(
                USER_ID,
                "Juan Mancero",
                UserRole.UCE_STUDENT,
                "Facultad de Ingenieria y Ciencias Aplicadas",
                "Student entrepreneur building web and mobile solutions.",
                "https://cdn.ucetrade.edu.ec/avatars/juan.png"
        ));

        mockMvc.perform(get("/api/v1/users/" + USER_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Juan Mancero"))
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.phone").doesNotExist());
    }

    @Test
    void publicProfileReturns404ForUnknownUser() throws Exception {
        when(getPublicProfileUseCase.getPublicProfile(USER_ID))
                .thenThrow(new UserNotFoundException("User not found: " + USER_ID));

        mockMvc.perform(get("/api/v1/users/" + USER_ID))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void publicProfileReturns400ForInvalidId() throws Exception {
        mockMvc.perform(get("/api/v1/users/not-a-uuid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void uploadAvatarReturns200WithUpdatedProfile() throws Exception {
        byte[] jpeg = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0};
        MockMultipartFile file = new MockMultipartFile("file", "avatar.jpg", "image/jpeg", jpeg);
        when(uploadAvatarUseCase.uploadAvatar(eq(KEYCLOAK_ID), eq(jpeg))).thenReturn(myProfile());

        mockMvc.perform(multipart("/api/v1/users/me/avatar")
                        .file(file)
                        .with(studentToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.avatarUrl").value("https://cdn.ucetrade.edu.ec/avatars/juan.png"));

        verify(uploadAvatarUseCase).uploadAvatar(eq(KEYCLOAK_ID), eq(jpeg));
    }

    @Test
    void uploadAvatarReturns400ForInvalidImageType() throws Exception {
        byte[] pdf = new byte[] {'%', 'P', 'D', 'F', '-'};
        MockMultipartFile file = new MockMultipartFile("file", "fake.jpg", "image/jpeg", pdf);
        when(uploadAvatarUseCase.uploadAvatar(eq(KEYCLOAK_ID), any(byte[].class)))
                .thenThrow(new IdentityValidationException(AvatarImage.INVALID_TYPE_MESSAGE));

        mockMvc.perform(multipart("/api/v1/users/me/avatar")
                        .file(file)
                        .with(studentToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.detail").value(AvatarImage.INVALID_TYPE_MESSAGE));
    }

    @Test
    void uploadAvatarReturns400WhenFileExceedsTwoMegabytes() throws Exception {
        byte[] oversized = new byte[AvatarImage.MAX_AVATAR_BYTES + 1];
        MockMultipartFile file = new MockMultipartFile("file", "big.jpg", "image/jpeg", oversized);
        when(uploadAvatarUseCase.uploadAvatar(eq(KEYCLOAK_ID), any(byte[].class)))
                .thenThrow(new IdentityValidationException(AvatarImage.TOO_LARGE_MESSAGE));

        mockMvc.perform(multipart("/api/v1/users/me/avatar")
                        .file(file)
                        .with(studentToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.detail").value(AvatarImage.TOO_LARGE_MESSAGE));
    }

    @Test
    void uploadAvatarReturns400WhenFileIsMissing() throws Exception {
        mockMvc.perform(multipart("/api/v1/users/me/avatar").with(studentToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        verify(uploadAvatarUseCase, never()).uploadAvatar(anyString(), any(byte[].class));
    }

    @Test
    void uploadAvatarWithoutTokenReturns401() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "avatar.jpg", "image/jpeg", new byte[] {1, 2, 3});

        mockMvc.perform(multipart("/api/v1/users/me/avatar").file(file))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verify(uploadAvatarUseCase, never()).uploadAvatar(anyString(), any(byte[].class));
    }

    @Test
    void uploadAvatarReturns503WhenStorageUnavailable() throws Exception {
        byte[] jpeg = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
        MockMultipartFile file = new MockMultipartFile("file", "avatar.jpg", "image/jpeg", jpeg);
        when(uploadAvatarUseCase.uploadAvatar(eq(KEYCLOAK_ID), any(byte[].class)))
                .thenThrow(new StorageUnavailableException("Photo storage is temporarily unavailable."));

        mockMvc.perform(multipart("/api/v1/users/me/avatar")
                        .file(file)
                        .with(studentToken()))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("STORAGE_UNAVAILABLE"));
    }

    @Test
    void removeAvatarReturns204NoContent() throws Exception {
        mockMvc.perform(delete("/api/v1/users/me/avatar").with(studentToken()))
                .andExpect(status().isNoContent());

        verify(removeAvatarUseCase).removeAvatar(KEYCLOAK_ID);
    }

    @Test
    void removeAvatarWithoutTokenReturns401() throws Exception {
        mockMvc.perform(delete("/api/v1/users/me/avatar"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verify(removeAvatarUseCase, never()).removeAvatar(anyString());
    }
}
