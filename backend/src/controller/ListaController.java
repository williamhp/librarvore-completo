package com.librarvore.web;

import com.librarvore.domain.ListaLeitura;
import com.librarvore.domain.Livro;
import com.librarvore.domain.Usuario;
import com.librarvore.repo.ListaRepository;
import com.librarvore.repo.LivroRepository;
import com.librarvore.repo.UsuarioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/minha-lista")
@CrossOrigin(origins = "*")
public class ListaController {
    private final ListaRepository listaRepo;
    private final UsuarioRepository userRepo;
    private final LivroRepository livroRepo;

    public ListaController(ListaRepository listaRepo, UsuarioRepository userRepo, LivroRepository livroRepo) {
        this.listaRepo = listaRepo;
        this.userRepo = userRepo;
        this.livroRepo = livroRepo;
    }

    @GetMapping
    public List<Livro> listar() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario user = userRepo.findByEmail(email).orElseThrow();
        return listaRepo.findByUsuario(user).stream().map(ListaLeitura::getLivro).collect(Collectors.toList());
    }

    @PostMapping("/{livroId}")
    public ResponseEntity<?> adicionar(@PathVariable Long livroId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario user = userRepo.findByEmail(email).orElseThrow();
        Livro livro = livroRepo.findById(livroId).orElseThrow();

        ListaLeitura item = new ListaLeitura();
        item.setUsuario(user);
        item.setLivro(livro);
        listaRepo.save(item);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{livroId}")
    public ResponseEntity<Void> remover(@PathVariable Long livroId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario user = userRepo.findByEmail(email).orElseThrow();

        listaRepo.findByUsuario(user).stream()
                .filter(item -> item.getLivro().getId().equals(livroId))
                .findFirst()
                .ifPresent(listaRepo::delete);

        return ResponseEntity.noContent().build();
    }
}
