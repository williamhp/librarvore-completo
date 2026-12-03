import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "lista_leitura")
@Getter @Setter @NoArgsConstructor
public class ListaLeitura {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne
    @JoinColumn(name = "livro_id")
    private Livro livro;
}