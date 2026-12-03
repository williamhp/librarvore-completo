package com.Librarvore.com.controller;

import com.Librarvore.com.model.Avaliacao;
import com.Librarvore.com.repository.AvaliacaoRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/avaliacoes")
public class MuralAvaliacaoController {
    private final AvaliacaoRepository avaliacoes;

    public MuralAvaliacaoController(AvaliacaoRepository avaliacoes) { this.avaliacoes = avaliacoes; }

    public record LivroResumo(Long id, String titulo, String autor, String capaUrl) { }
    public record AvaliacaoFeed(Long id, String autor, int nota, String comentario, Instant criadaEm, LivroResumo livro) { }

    @GetMapping
    @Transactional(readOnly = true)
    public List<AvaliacaoFeed> listar() {
        return avaliacoes.findAllByOrderByCriadaEmDesc().stream().map(MuralAvaliacaoController::toFeed).toList();
    }

    private static AvaliacaoFeed toFeed(Avaliacao item) {
        var livro = item.getLivro();
        String email = item.getUsuarioEmail();
        int at = email == null ? -1 : email.indexOf('@');
        String autor = email == null || email.isBlank() ? "Leitor" : at > 0 ? email.substring(0, at) : email;
        return new AvaliacaoFeed(item.getId(), autor, item.getNota(), item.getComentario(), item.getCriadaEm(),
            new LivroResumo(livro.getId(), livro.getTitulo(), livro.getAutor(), livro.getCapaUrl()));
    }
}
