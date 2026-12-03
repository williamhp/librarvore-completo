@Entity @Table(name="livros") @Getter @Setter @NoArgsConstructor
public class Livro {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String titulo;
    private String autor;
    private String capaUrl;
    private Double notaMedia;
    private Integer totalAvaliacoes;
    @ManyToOne @JoinColumn(name="categoria_id") private Categoria categoria;
}
public interface LivroRepository extends JpaRepository<Livro, Long> {
    Page<Livro> findByTituloContainingIgnoreCaseOrAutorContainingIgnoreCase(String t, String a, Pageable p);
    Page<Livro> findByCategoriaSlug(String slug, Pageable p);
    List<Livro> findTop10ByOrderByNotaMediaDesc(); // Para "Melhores Avaliados"
    List<Livro> findTop10ByOrderByIdDesc(); // Para "Novidades"
}