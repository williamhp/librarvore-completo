package com.Librarvore.com.repository;
import com.Librarvore.com.model.Livro;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface LivroRepository extends JpaRepository<Livro,Long> {
 List<Livro> findByTituloContainingIgnoreCaseOrAutorContainingIgnoreCase(String titulo,String autor);
 List<Livro> findByCategoriaSlug(String slug);
 Optional<Livro> findFirstByIsbnOrderByIdAsc(String isbn);
 long countByIsbn(String isbn);
}
