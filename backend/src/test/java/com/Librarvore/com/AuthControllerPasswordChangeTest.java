package com.Librarvore.com;

import com.Librarvore.com.controller.AuthController;
import com.Librarvore.com.model.PasswordResetToken;
import com.Librarvore.com.model.Usuario;
import com.Librarvore.com.repository.PasswordResetTokenRepository;
import com.Librarvore.com.repository.UsuarioRepository;
import com.Librarvore.com.security.SessionTokenService;
import org.springframework.beans.factory.ObjectProvider;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.mail.javamail.JavaMailSender;

import java.security.Principal;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentCaptor.forClass;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AuthControllerPasswordChangeTest {
    @Test
    void authenticatedUserCanChangePasswordWithCurrentPassword() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        Usuario user = new Usuario();
        user.setNome("Leitor");
        user.setEmail("leitor@example.test");
        user.setSenha(encoder.encode("senha-atual"));
        when(users.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        AuthController controller = controller(users, mock(PasswordResetTokenRepository.class), encoder, null, false);

        var response = controller.alterarSenha(
            Map.of("senhaAtual", "senha-atual", "novaSenha", "senha-nova-123"),
            principal(user.getEmail())
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(encoder.matches("senha-nova-123", user.getSenha()));
        verify(users).save(user);
    }

    @Test
    void passwordChangeRejectsAnIncorrectCurrentPassword() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        Usuario user = new Usuario();
        user.setNome("Leitor");
        user.setEmail("leitor@example.test");
        user.setSenha(encoder.encode("senha-atual"));
        when(users.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        AuthController controller = controller(users, mock(PasswordResetTokenRepository.class), encoder, null, false);

        var response = controller.alterarSenha(
            Map.of("senhaAtual", "senha-errada", "novaSenha", "senha-nova-123"),
            principal(user.getEmail())
        );

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertTrue(encoder.matches("senha-atual", user.getSenha()));
        verify(users, never()).save(user);
    }

    @Test
    void passwordChangeRequiresANewPasswordOfAtLeastEightCharacters() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        AuthController controller = controller(
            users, mock(PasswordResetTokenRepository.class), new BCryptPasswordEncoder(), null, false
        );

        var response = controller.alterarSenha(
            Map.of("senhaAtual", "senha-atual", "novaSenha", "curta"),
            principal("leitor@example.test")
        );

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(users, never()).findByEmail("leitor@example.test");
    }

    @Test
    void resetRequestSendsLinkAndStoresExpiringToken() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        PasswordResetTokenRepository resetTokens = mock(PasswordResetTokenRepository.class);
        JavaMailSender sender = mock(JavaMailSender.class);
        ObjectProvider<JavaMailSender> senderProvider = mailSenderProvider(sender);
        Usuario user = userWithPassword("leitor@example.test", "senha-atual");
        when(users.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(senderProvider.getIfAvailable()).thenReturn(sender);
        AuthController controller = controller(users, resetTokens, new BCryptPasswordEncoder(), senderProvider, true);

        var response = controller.solicitarRedefinicao(
            Map.of("email", user.getEmail()), "https://librarvore.example"
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        var tokenCaptor = forClass(PasswordResetToken.class);
        verify(resetTokens).save(tokenCaptor.capture());
        PasswordResetToken savedToken = tokenCaptor.getValue();
        assertTrue(savedToken.getExpiresAt().isAfter(Instant.now()));
        assertTrue(savedToken.getExpiresAt().isBefore(Instant.now().plusSeconds(31 * 60)));
        var messageCaptor = forClass(SimpleMailMessage.class);
        verify(sender).send(messageCaptor.capture());
        assertEquals(user.getEmail(), messageCaptor.getValue().getTo()[0]);
        assertTrue(messageCaptor.getValue().getText().contains(
            "https://librarvore.example/nova-senha?token=" + savedToken.getToken()
        ));
    }

    @Test
    void resetPasswordAcceptsTokenOnceAndUpdatesPassword() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        PasswordResetTokenRepository resetTokens = mock(PasswordResetTokenRepository.class);
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        Usuario user = userWithPassword("leitor@example.test", encoder.encode("senha-atual"));
        PasswordResetToken token = new PasswordResetToken();
        token.setToken(UUID.randomUUID().toString());
        token.setUsuario(user);
        token.setExpiresAt(Instant.now().plusSeconds(60));
        when(resetTokens.findByToken(token.getToken())).thenReturn(Optional.of(token));
        AuthController controller = controller(users, resetTokens, encoder, null, false);

        var response = controller.redefinirSenha(
            Map.of("token", token.getToken(), "novaSenha", "senha-nova-123")
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(encoder.matches("senha-nova-123", user.getSenha()));
        verify(users).save(user);
        verify(resetTokens).delete(token);
    }

    @Test
    void resetPasswordRejectsExpiredToken() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        PasswordResetTokenRepository resetTokens = mock(PasswordResetTokenRepository.class);
        PasswordResetToken token = new PasswordResetToken();
        token.setToken(UUID.randomUUID().toString());
        token.setUsuario(userWithPassword("leitor@example.test", "senha-atual"));
        token.setExpiresAt(Instant.now().minusSeconds(1));
        when(resetTokens.findByToken(token.getToken())).thenReturn(Optional.of(token));
        AuthController controller = controller(users, resetTokens, new BCryptPasswordEncoder(), null, false);

        var response = controller.redefinirSenha(
            Map.of("token", token.getToken(), "novaSenha", "senha-nova-123")
        );

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(users, never()).save(any(Usuario.class));
        verify(resetTokens).delete(token);
    }

    @Test
    void resetRequestRequiresMailConfiguration() {
        UsuarioRepository users = mock(UsuarioRepository.class);
        AuthController controller = controller(
            users, mock(PasswordResetTokenRepository.class), new BCryptPasswordEncoder(), mailSenderProvider(null), true
        );

        var response = controller.solicitarRedefinicao(
            Map.of("email", "leitor@example.test"), null
        );

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        verify(users, never()).findByEmail(any(String.class));
    }

    private AuthController controller(
            UsuarioRepository users,
            PasswordResetTokenRepository resetTokens,
            BCryptPasswordEncoder encoder,
            ObjectProvider<JavaMailSender> senderProvider,
            boolean mailEnabled) {
        return new AuthController(
            users, mock(SessionTokenService.class), resetTokens, encoder, senderProvider,
            mailEnabled, "https://librarvore.example", "noreply@librarvore.example"
        );
    }

    @SuppressWarnings("unchecked")
    private ObjectProvider<JavaMailSender> mailSenderProvider(JavaMailSender sender) {
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(sender);
        return provider;
    }

    private Usuario userWithPassword(String email, String password) {
        Usuario user = new Usuario();
        user.setNome("Leitor");
        user.setEmail(email);
        user.setSenha(password);
        return user;
    }

    private Principal principal(String email) {
        return () -> email;
    }
}
