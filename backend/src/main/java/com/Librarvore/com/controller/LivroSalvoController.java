package com.Librarvore.com.controller;

import com.Librarvore.com.model.Livro;
import com.Librarvore.com.model.LivroSalvo;
import com.Librarvore.com.repository.LivroRepository;
import com.Librarvore.com.repository.LivroSalvoRepository;
import com.Librarvore.com.repository.UsuarioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/minha-lista")
public class LivroSalvoController {
    private final LivroSalvoRepository savedBooks;
    private final UsuarioRepository users;
    private final LivroRepository books;

    public LivroSalvoController(LivroSalvoRepository savedBooks, UsuarioRepository users, LivroRepository books) {
        this.savedBooks = savedBooks;
        this.users = users;
        this.books = books;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<Livro> listar(Principal principal) {
        var user = users.findByEmail(principal.getName()).orElseThrow();
        return savedBooks.findByUsuario_IdOrderByIdDesc(user.getId()).stream()
            .map(LivroSalvo::getLivro)
            .toList();
    }

    @PostMapping("/{livroId}")
    @Transactional
    public ResponseEntity<Void> salvar(@PathVariable Long livroId, Principal principal) {
        var user = users.findByEmail(principal.getName()).orElseThrow();
        var book = books.findById(livroId).orElse(null);
        if (book == null) return ResponseEntity.notFound().build();
        if (savedBooks.findByUsuario_IdAndLivro_Id(user.getId(), livroId).isEmpty()) {
            LivroSalvo saved = new LivroSalvo();
            saved.setUsuario(user);
            saved.setLivro(book);
            savedBooks.save(saved);
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{livroId}")
    @Transactional
    public ResponseEntity<Void> remover(@PathVariable Long livroId, Principal principal) {
        var user = users.findByEmail(principal.getName()).orElseThrow();
        savedBooks.findByUsuario_IdAndLivro_Id(user.getId(), livroId).ifPresent(savedBooks::delete);
        return ResponseEntity.noContent().build();
    }
}
