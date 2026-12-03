package com.Librarvore.com.config;

import com.Librarvore.com.model.Categoria;
import com.Librarvore.com.model.Livro;
import com.Librarvore.com.repository.CategoriaRepository;
import com.Librarvore.com.repository.LivroRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class LegacyCatalogImporter {
    private static final Logger log = LoggerFactory.getLogger(LegacyCatalogImporter.class);
    private static final Pattern YEAR = Pattern.compile("\\b(1\\d{3}|2\\d{3})\\b");
    private static final String TITULOS_TABLE = "titulos";
    private static final String TITULOS_QUERY = """
        SELECT isbn, titulo, autor, categoria, copyright, editora, paginas, sinopse
        FROM titulos
        """;

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;
    private final CategoriaRepository categorias;
    private final LivroRepository livros;

    public LegacyCatalogImporter(DataSource dataSource, JdbcTemplate jdbcTemplate,
                                 CategoriaRepository categorias, LivroRepository livros) {
        this.dataSource = dataSource;
        this.jdbcTemplate = jdbcTemplate;
        this.categorias = categorias;
        this.livros = livros;
    }

    public int importarTitulos() {
        if (!tableExists(TITULOS_TABLE)) return 0;

        List<TituloLegado> titles = jdbcTemplate.query(TITULOS_QUERY, (result, row) ->
            new TituloLegado(
                result.getString("isbn"),
                result.getString("titulo"),
                result.getString("autor"),
                result.getString("categoria"),
                result.getString("copyright"),
                result.getString("editora"),
                nullableInt(result, "paginas"),
                result.getString("sinopse")
            )
        );

        for (TituloLegado title : titles) {
            Livro book = title.isbn() == null || title.isbn().isBlank()
                ? new Livro()
                : livros.findFirstByIsbnOrderByIdAsc(title.isbn()).orElseGet(Livro::new);
            book.setTitulo(title.titulo());
            book.setAutor(title.autor());
            book.setCategoria(obterCategoria(title.categoria()));
            book.setIsbn(title.isbn());
            book.setEditora(title.editora());
            book.setAno(parseYear(title.copyright()));
            book.setPaginas(title.paginas());
            book.setSinopse(title.sinopse());
            livros.save(book);
        }

        if (!titles.isEmpty()) {
            log.info("Importados/atualizados {} livros da tabela '{}' para 'livros'.", titles.size(), TITULOS_TABLE);
        }
        return titles.size();
    }

    private boolean tableExists(String tableName) {
        try (var connection = dataSource.getConnection()) {
            DatabaseMetaData metadata = connection.getMetaData();
            String catalog = connection.getCatalog();
            for (String pattern : List.of(tableName, tableName.toUpperCase(Locale.ROOT))) {
                try (ResultSet tables = metadata.getTables(catalog, null, pattern, new String[] {"TABLE"})) {
                    if (tables.next()) return true;
                }
            }
            return false;
        } catch (SQLException exception) {
            throw new IllegalStateException("Não foi possível verificar a tabela de catálogo 'titulos'.", exception);
        }
    }

    private Categoria obterCategoria(String name) {
        String categoryName = name == null || name.isBlank() ? "Literatura" : name.trim();
        String slug = Normalizer.normalize(categoryName, Normalizer.Form.NFD)
            .replaceAll("\\p{M}", "")
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("^-|-$", "");
        return categorias.findByNome(categoryName).or(() -> categorias.findBySlug(slug)).orElseGet(() -> {
            Categoria category = new Categoria();
            category.setNome(categoryName);
            category.setSlug(slug);
            return categorias.save(category);
        });
    }

    private Integer parseYear(String value) {
        if (value == null) return null;
        Matcher matcher = YEAR.matcher(value);
        return matcher.find() ? Integer.valueOf(matcher.group(1)) : null;
    }

    private Integer nullableInt(ResultSet result, String column) throws SQLException {
        int value = result.getInt(column);
        return result.wasNull() ? null : value;
    }

    private record TituloLegado(String isbn, String titulo, String autor, String categoria,
                                String copyright, String editora, Integer paginas, String sinopse) { }
}
