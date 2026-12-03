package com.Librarvore.com.repository;

import com.Librarvore.com.model.Avaliacao;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AvaliacaoRepository extends JpaRepository<Avaliacao, Long> {
    List<Avaliacao> findByLivroIdOrderByCriadaEmDesc(Long livroId);
    List<Avaliacao> findAllByOrderByCriadaEmDesc();
    Optional<Avaliacao> findByLivroIdAndUsuarioEmail(Long livroId, String usuarioEmail);
}
