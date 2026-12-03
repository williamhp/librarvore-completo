package com.Librarvore.com.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "avaliacoes", uniqueConstraints = @UniqueConstraint(columnNames = {"livro_id", "usuario_email"}))
public class Avaliacao {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "livro_id")
    private Livro livro;
    @Column(name = "usuario_email", nullable = false)
    private String usuarioEmail;
    @Column(nullable = false)
    private Integer nota;
    @Column(nullable = false, length = 2000)
    private String comentario;
    @Column(nullable = false)
    private Instant criadaEm = Instant.now();

    public Long getId() { return id; }
    public Livro getLivro() { return livro; }
    public void setLivro(Livro value) { livro = value; }
    public String getUsuarioEmail() { return usuarioEmail; }
    public void setUsuarioEmail(String value) { usuarioEmail = value; }
    public Integer getNota() { return nota; }
    public void setNota(Integer value) { nota = value; }
    public String getComentario() { return comentario; }
    public void setComentario(String value) { comentario = value; }
    public Instant getCriadaEm() { return criadaEm; }
    public void setCriadaEm(Instant value) { criadaEm = value; }
}
