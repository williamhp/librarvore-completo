package com.Librarvore.com.controller;

import com.Librarvore.com.model.Livro;
import com.Librarvore.com.repository.LivroRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Locale;
import java.util.Comparator;

@RestController
@RequestMapping("/api/livros")
public class LivroController {
    private final LivroRepository livros;
    public LivroController(LivroRepository livros) { this.livros = livros; }

    @GetMapping
    public List<Livro> listar(@RequestParam(required = false) String q,
                              @RequestParam(required = false) String categoria) {
        List<Livro> resultado = q == null || q.isBlank()
            ? livros.findAll()
            : livros.findByTituloContainingIgnoreCaseOrAutorContainingIgnoreCase(q, q);
        if (categoria == null || categoria.isBlank()) return resultado;
        String slug = categoria.toLowerCase(Locale.ROOT);
        return resultado.stream()
            .filter(livro -> livro.getCategoria() != null && slug.equals(livro.getCategoria().getSlug()))
            .toList();
    }

    @GetMapping("/melhores")
    public List<Livro> melhoresAvaliados(@RequestParam(required = false) String categoria) {
        var resultado = livros.findAll().stream();
        if (categoria != null && !categoria.isBlank()) {
            String slug = categoria.toLowerCase(Locale.ROOT);
            resultado = resultado.filter(livro -> livro.getCategoria() != null && slug.equals(livro.getCategoria().getSlug()));
        }
        return resultado
            .sorted(Comparator.comparing(Livro::getNotaMedia, Comparator.nullsLast(Comparator.reverseOrder())))
            .limit(50)
            .toList();
    }

    @GetMapping("/{id}")
    public Livro obter(@PathVariable Long id) { return livros.findById(id).orElseThrow(); }
}
