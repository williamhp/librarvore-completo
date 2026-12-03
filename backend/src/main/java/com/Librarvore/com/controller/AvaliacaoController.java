package com.Librarvore.com.controller;

import com.Librarvore.com.model.Avaliacao;
import com.Librarvore.com.repository.AvaliacaoRepository;
import com.Librarvore.com.repository.LivroRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/livros/{livroId}/avaliacoes")
public class AvaliacaoController {
    private final AvaliacaoRepository avaliacoes;
    private final LivroRepository livros;

    public AvaliacaoController(AvaliacaoRepository avaliacoes, LivroRepository livros) {
        this.avaliacoes = avaliacoes;
        this.livros = livros;
    }

    public record AvaliacaoRequest(@Min(1) @Max(5) int nota, @NotBlank @Size(max = 2000) String comentario) { }
    public record AvaliacaoResponse(String autor, int nota, String comentario, Instant criadaEm) { }

    @GetMapping
    public List<AvaliacaoResponse> listar(@PathVariable Long livroId) {
        return avaliacoes.findByLivroIdOrderByCriadaEmDesc(livroId).stream()
            .map(item -> new AvaliacaoResponse(displayName(item.getUsuarioEmail()), item.getNota(), item.getComentario(), item.getCriadaEm()))
            .toList();
    }

    @PostMapping
    @Transactional
    public AvaliacaoResponse salvar(@PathVariable Long livroId, @AuthenticationPrincipal String email,
                                   @Valid @RequestBody AvaliacaoRequest request) {
        var livro = livros.findById(livroId).orElseThrow();
        var item = avaliacoes.findByLivroIdAndUsuarioEmail(livroId, email).orElseGet(Avaliacao::new);
        item.setLivro(livro);
        item.setUsuarioEmail(email);
        item.setNota(request.nota());
        item.setComentario(request.comentario().trim());
        item.setCriadaEm(Instant.now());
        item = avaliacoes.save(item);
        var all = avaliacoes.findByLivroIdOrderByCriadaEmDesc(livroId);
        livro.setNotaMedia(Math.round(all.stream().mapToInt(Avaliacao::getNota).average().orElse(request.nota()) * 10.0) / 10.0);
        livros.save(livro);
        return new AvaliacaoResponse(displayName(email), item.getNota(), item.getComentario(), item.getCriadaEm());
    }

    private static String displayName(String email) {
        if (email == null || email.isBlank()) return "Leitor";
        int at = email.indexOf('@');
        return at > 0 ? email.substring(0, at) : email;
    }
}
