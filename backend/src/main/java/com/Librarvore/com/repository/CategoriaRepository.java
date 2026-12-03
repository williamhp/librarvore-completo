package com.Librarvore.com.repository;

import com.Librarvore.com.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    Optional<Categoria> findByNome(String nome);
    Optional<Categoria> findBySlug(String slug);
}
