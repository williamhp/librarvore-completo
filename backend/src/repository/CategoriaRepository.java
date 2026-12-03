package com.Librarvore.com.repository;

import com.Librarvore.com.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/** Repository for the category entity. The compiled source is under src/main/java. */
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    Optional<Categoria> findBySlug(String slug);
}
