// domain/Usuario.java
package Librarvore.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.*;

@Entity @Table(name="usuarios")
@Getter @Setter @NoArgsConstructor
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false, unique=true, length=180)
    private String email;
    @Column(nullable=false)
    private String senhaHash;
    @Column(nullable=false, length=120)
    private String nome;
    private String avatarUrl;
    private Instant criadoEm = Instant.now();

    @OneToMany(mappedBy="usuario", cascade=CascadeType.ALL, orphanRemoval=true)
    private List<ListaLeitura> lista = new ArrayList<>();
}