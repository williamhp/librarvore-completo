package com.Librarvore.com.controller;

import com.Librarvore.com.model.PasswordResetToken;
import com.Librarvore.com.model.Usuario;
import com.Librarvore.com.repository.PasswordResetTokenRepository;
import com.Librarvore.com.repository.UsuarioRepository;
import com.Librarvore.com.security.SessionTokenService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private static final String RESET_MESSAGE = "Se o e-mail estiver cadastrado, enviaremos instruções para redefinir sua senha.";

    private final UsuarioRepository users;
    private final SessionTokenService sessions;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder passwordEncoder;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final boolean mailEnabled;
    private final String frontendUrl;
    private final String senderAddress;

    public AuthController(UsuarioRepository users,
                          SessionTokenService sessions,
                          PasswordResetTokenRepository resetTokens,
                          PasswordEncoder passwordEncoder,
                          ObjectProvider<JavaMailSender> mailSender,
                          @Value("${app.mail.enabled:false}") boolean mailEnabled,
                          @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
                          @Value("${app.mail.from:noreply@librarvore.local}") String senderAddress) {
        this.users = users;
        this.sessions = sessions;
        this.resetTokens = resetTokens;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.mailEnabled = mailEnabled;
        this.frontendUrl = frontendUrl;
        this.senderAddress = senderAddress;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("senha", "");
        Usuario user = users.findByEmail(email).orElse(null);
        if (user == null || !passwordEncoder.matches(password, user.getSenha())) {
            return ResponseEntity.status(401).body(Map.of("erro", "E-mail ou senha inválidos."));
        }
        return ResponseEntity.ok(Map.of(
            "token", sessions.create(user.getEmail()),
            "nome", user.getNome(),
            "email", user.getEmail()
        ));
    }

    @PostMapping("/esqueci-senha")
    @Transactional
    public ResponseEntity<Map<String, String>> solicitarRedefinicao(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Origin", required = false) String origin) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Informe um e-mail válido."));
        }

        JavaMailSender sender = mailEnabled ? mailSender.getIfAvailable() : null;
        if (sender == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("erro", "O envio de e-mail não está configurado neste servidor."));
        }

        users.findByEmail(email).ifPresent(user -> criarEEnviarLink(user, origin, sender));
        return ResponseEntity.ok(Map.of("mensagem", RESET_MESSAGE));
    }

    @PostMapping("/alterar-senha")
    @Transactional
    public ResponseEntity<Map<String, String>> alterarSenha(
            @RequestBody Map<String, String> body,
            Principal principal) {
        String currentPassword = body.getOrDefault("senhaAtual", "");
        String newPassword = body.getOrDefault("novaSenha", "");
        if (newPassword.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("erro", "A nova senha precisa ter pelo menos 8 caracteres."));
        }

        Usuario user = users.findByEmail(principal.getName()).orElse(null);
        if (user == null || !passwordEncoder.matches(currentPassword, user.getSenha())) {
            return ResponseEntity.badRequest().body(Map.of("erro", "A senha atual está incorreta."));
        }

        user.setSenha(passwordEncoder.encode(newPassword));
        users.save(user);
        return ResponseEntity.ok(Map.of("mensagem", "Senha alterada com sucesso."));
    }

    @PostMapping("/redefinir-senha")
    @Transactional
    public ResponseEntity<Map<String, String>> redefinirSenha(@RequestBody Map<String, String> body) {
        String rawToken = body.getOrDefault("token", "").trim();
        String newPassword = body.getOrDefault("novaSenha", "");
        if (newPassword.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("erro", "A senha precisa ter pelo menos 8 caracteres."));
        }

        PasswordResetToken resetToken = resetTokens.findByToken(rawToken).orElse(null);
        if (resetToken == null || !resetToken.getExpiresAt().isAfter(Instant.now())) {
            if (resetToken != null) resetTokens.delete(resetToken);
            return ResponseEntity.badRequest().body(Map.of("erro", "Este link expirou ou já foi usado."));
        }

        Usuario user = resetToken.getUsuario();
        user.setSenha(passwordEncoder.encode(newPassword));
        users.save(user);
        resetTokens.delete(resetToken);
        return ResponseEntity.ok(Map.of("mensagem", "Senha redefinida com sucesso."));
    }

    @PostMapping("/cadastro")
    public ResponseEntity<Map<String, String>> cadastrar(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("nome", "").trim();
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("senha", "");
        if (name.isBlank() || !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") || password.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Informe nome, e-mail válido e senha com pelo menos 8 caracteres."));
        }
        if (users.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Este e-mail já está cadastrado."));
        }
        Usuario user = new Usuario();
        user.setNome(name);
        user.setEmail(email);
        user.setSenha(passwordEncoder.encode(password));
        users.save(user);
        return ResponseEntity.ok(Map.of("mensagem", "Conta criada com sucesso."));
    }

    private void criarEEnviarLink(Usuario user, String origin, JavaMailSender sender) {
        resetTokens.deleteByUsuarioId(user.getId());
        String tokenValue = UUID.randomUUID().toString();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(tokenValue);
        resetToken.setUsuario(user);
        resetToken.setExpiresAt(Instant.now().plusSeconds(30 * 60));
        resetTokens.save(resetToken);

        String baseUrl = isLocalOrigin(origin) ? origin : frontendUrl;
        String resetLink = baseUrl.replaceAll("/$", "") + "/nova-senha?token=" + tokenValue;
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderAddress);
        message.setTo(user.getEmail());
        message.setSubject("Redefina sua senha da Librárvore");
        message.setText("Abra o link abaixo para criar uma nova senha. Ele expira em 30 minutos e só pode ser usado uma vez:\n\n" + resetLink);
        try {
            sender.send(message);
        } catch (MailException exception) {
            resetTokens.delete(resetToken);
            log.error("Não foi possível enviar o e-mail de redefinição.", exception);
        }
    }

    private boolean isLocalOrigin(String origin) {
        return origin != null && origin.matches("https?://(localhost|127\\.0\\.0\\.1):\\d+");
    }
}
