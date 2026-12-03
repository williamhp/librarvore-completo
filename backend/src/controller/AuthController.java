package com.librarvore.web;

import com.librarvore.domain.Usuario;
import com.librarvore.repo.UsuarioRepository;
import com.librarvore.security.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwtService) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String senha = body.get("senha");

        Optional<Usuario> userOpt = usuarios.findByEmail(email);
        if (userOpt.isEmpty() || !encoder.matches(senha, userOpt.get().getSenha())) {
            return ResponseEntity.status(401).body(Map.of("erro", "E-mail ou senha inválidos"));
        }

        String token = jwtService.gerarToken(email);
        return ResponseEntity.ok(Map.of("token", token, "nome", userOpt.get().getNome()));
    }

    @PostMapping("/cadastro")
    public ResponseEntity<?> cadastro(@RequestBody Map<String, String> body) {
        if (usuarios.findByEmail(body.get("email")).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "E-mail já cadastrado"));
        }
        Usuario u = new Usuario();
        u.setNome(body.get("nome"));
        u.setEmail(body.get("email"));
        u.setSenha(encoder.encode(body.get("senha")));
        usuarios.save(u);
        return ResponseEntity.ok(Map.of("mensagem", "Conta criada com sucesso"));
    }

    @PostMapping("/esqueci-senha")
    public ResponseEntity<?> esqueciSenha(@RequestBody Map<String, String> body) {
        // Lógica de envio de e-mail fictícia (Apenas retorna OK para segurança)
        return ResponseEntity.ok(Map.of("mensagem", "Se o e-mail existir, enviaremos instruções"));
    }
}