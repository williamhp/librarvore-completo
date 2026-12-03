package com.librarvore.web;

import com.librarvore.domain.Livro;
import com.librarvore.repo.LivroRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/livros")
@CrossOrigin(origins = "*")
public class LivroController {
    private final LivroRepository repo;

    public LivroController(LivroRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Livro> listar(@RequestParam(required = false) String q) {
        if (q != null && !q.isEmpty()) {
            return repo.findByTituloContainingIgnoreCaseOrAutorContainingIgnoreCase(q, q);
        }
        return repo.findAll();
    }
}