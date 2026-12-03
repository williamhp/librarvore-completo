package com.Librarvore.com.model;

import jakarta.persistence.*;

@Entity
@Table(name = "livros")
public class Livro {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String titulo;
    @Column(nullable = false) private String autor;
    private String editora;
    private Integer ano;
    private Integer paginas;
    private String isbn;
    private String capaUrl;
    private Double notaMedia;
    @Column(length = 4000) private String sinopse;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    public Long getId() { return id; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String value) { titulo = value; }
    public String getAutor() { return autor; }
    public void setAutor(String value) { autor = value; }
    public String getEditora() { return editora; }
    public void setEditora(String value) { editora = value; }
    public Integer getAno() { return ano; }
    public void setAno(Integer value) { ano = value; }
    public Integer getPaginas() { return paginas; }
    public void setPaginas(Integer value) { paginas = value; }
    public String getIsbn() { return isbn; }
    public void setIsbn(String value) { isbn = value; }
    public String getCapaUrl() { return capaUrl; }
    public void setCapaUrl(String value) { capaUrl = value; }
    public Double getNotaMedia() { return notaMedia; }
    public void setNotaMedia(Double value) { notaMedia = value; }
    public String getSinopse() { return sinopse; }
    public void setSinopse(String value) { sinopse = value; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria value) { categoria = value; }
}
