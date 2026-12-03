package com.Librarvore.com.repository;

import com.Librarvore.com.model.LivroSalvo;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LivroSalvoRepository extends JpaRepository<LivroSalvo, Long> {
    @EntityGraph(attributePaths = {"livro", "livro.categoria"})
    List<LivroSalvo> findByUsuario_IdOrderByIdDesc(Long usuarioId);
    Optional<LivroSalvo> findByUsuario_IdAndLivro_Id(Long usuarioId, Long livroId);
}
