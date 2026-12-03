package com.Librarvore.com.model;

import jakarta.persistence.*;

@Entity
@Table(name = "categorias")
public class Categoria {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String nome;
    @Column(nullable = false, unique = true) private String slug;

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String value) { nome = value; }
    public String getSlug() { return slug; }
    public void setSlug(String value) { slug = value; }
}
