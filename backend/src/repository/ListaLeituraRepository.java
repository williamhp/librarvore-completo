@Entity @Table(name="lista_leitura", uniqueConstraints=@UniqueConstraint(columnNames={"usuario_id","livro_id"}))
@Getter @Setter @NoArgsConstructor
public class ListaLeitura {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne @JoinColumn(name="usuario_id") private Usuario usuario;
    @ManyToOne @JoinColumn(name="livro_id") private Livro livro;
    private Instant salvoEm = Instant.now();
}
public interface ListaLeituraRepository extends JpaRepository<ListaLeitura, Long> {
    List<ListaLeitura> findByUsuarioEmailOrderBySalvoEmDesc(String email);
    Optional<ListaLeitura> findByUsuarioEmailAndLivroId(String email, Long livroId);
}