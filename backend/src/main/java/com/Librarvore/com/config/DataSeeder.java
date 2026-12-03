package com.Librarvore.com.config;

import com.Librarvore.com.model.Categoria;
import com.Librarvore.com.model.Livro;
import com.Librarvore.com.repository.CategoriaRepository;
import com.Librarvore.com.repository.LivroRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {
    @Bean
    ApplicationRunner popularAcervo(CategoriaRepository categorias, LivroRepository livros,
                                    LegacyCatalogImporter catalogImporter) {
        return args -> {
            criarCategoria(categorias, "Literatura", "literatura");
            criarCategoria(categorias, "Educação", "educacao");
            criarCategoria(categorias, "História", "historia");
            catalogImporter.importarTitulos();
            if (livros.count() > 0) return;

            Categoria literatura = categorias.findBySlug("literatura").orElseThrow();
            criarLivro(livros, literatura, "Dom Casmurro", "Machado de Assis", 4.8,
                "Romance de Machado de Assis narrado por Bento Santiago, que revisita sua história e seu relacionamento com Capitu.");
            criarLivro(livros, literatura, "Memórias Póstumas de Brás Cubas", "Machado de Assis", 4.9,
                "Um narrador já falecido conta sua vida com ironia e observa a sociedade de seu tempo.");
            criarLivro(livros, literatura, "O Cortiço", "Aluísio Azevedo", 4.6,
                "Romance naturalista sobre os moradores de um cortiço no Rio de Janeiro do século XIX.");
            criarLivro(livros, literatura, "O Alienista", "Machado de Assis", 4.7,
                "Novela satírica sobre o médico Simão Bacamarte e suas experiências em Itaguaí.");
            criarLivro(livros, literatura, "Iracema", "José de Alencar", 4.5,
                "Romance indianista que acompanha o encontro entre Iracema e Martim.");
            criarLivro(livros, literatura, "A Moreninha", "Joaquim Manuel de Macedo", 4.4,
                "Romance brasileiro sobre uma promessa de amor feita na juventude.");
        };
    }

    private void criarCategoria(CategoriaRepository repository, String nome, String slug) {
        if (repository.findBySlug(slug).isPresent()) return;
        Categoria categoria = new Categoria();
        categoria.setNome(nome);
        categoria.setSlug(slug);
        repository.save(categoria);
    }

    private void criarLivro(LivroRepository repository, Categoria categoria, String titulo,
                            String autor, double nota, String sinopse) {
        Livro livro = new Livro();
        livro.setTitulo(titulo);
        livro.setAutor(autor);
        livro.setNotaMedia(nota);
        livro.setSinopse(sinopse);
        livro.setCategoria(categoria);
        repository.save(livro);
    }
}
