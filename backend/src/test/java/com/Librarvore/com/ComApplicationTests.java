package com.Librarvore.com;

import com.Librarvore.com.model.Usuario;
import com.Librarvore.com.model.Livro;
import com.Librarvore.com.model.Categoria;
import com.Librarvore.com.repository.LivroRepository;
import com.Librarvore.com.repository.CategoriaRepository;
import com.Librarvore.com.repository.SessionTokenRepository;
import com.Librarvore.com.repository.UsuarioRepository;
import com.Librarvore.com.config.LegacyCatalogImporter;
import com.Librarvore.com.security.SessionTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:librarvore-session-test;DB_CLOSE_DELAY=-1;MODE=MySQL")
class ComApplicationTests {
	@Autowired
	private SessionTokenRepository tokens;
	@Autowired
	private UsuarioRepository users;
	@Autowired
	private LivroRepository books;
	@Autowired
	private CategoriaRepository categoryRepository;
	@Autowired
	private JdbcTemplate jdbcTemplate;
	@Autowired
	private LegacyCatalogImporter catalogImporter;
	@Autowired
	private PasswordEncoder passwordEncoder;
	@Autowired
	private WebApplicationContext context;

	@Test
	void contextLoads() {
	}

	@Test
	void bookDetailsExposePublicationMetadata() throws Exception {
		Livro book = new Livro();
		book.setTitulo("Livro com metadados de teste");
		book.setAutor("Autora de teste");
		book.setEditora("Rocco");
		book.setAno(1977);
		book.setPaginas(96);
		book.setIsbn("978-8500000203");
		book = books.save(book);

		MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(context)
			.apply(springSecurity())
			.build();
		String response = mockMvc.perform(get("/api/livros/" + book.getId()))
			.andExpect(status().isOk())
			.andReturn()
			.getResponse()
			.getContentAsString();

		assertTrue(response.contains("\"editora\":\"Rocco\""));
		assertTrue(response.contains("\"ano\":1977"));
		assertTrue(response.contains("\"paginas\":96"));
		assertTrue(response.contains("\"isbn\":\"978-8500000203\""));
	}

	@Test
	void legacyTitlesAreImportedIntoTheCatalogAndUpdatedByIsbn() {
		Categoria existingCategory = new Categoria();
		existingCategory.setNome("Ficção Científica");
		existingCategory.setSlug("ficção-científica");
		existingCategory = categoryRepository.save(existingCategory);
		jdbcTemplate.execute("""
			CREATE TABLE IF NOT EXISTS titulos (
				isbn VARCHAR(20), titulo VARCHAR(255), autor VARCHAR(255), categoria VARCHAR(120),
				numero_de_edicao VARCHAR(20), copyright VARCHAR(20), editora VARCHAR(255),
				paginas INT, sinopse VARCHAR(4000), disponivel BOOLEAN, destaque BOOLEAN
			)
			""");
		jdbcTemplate.update("DELETE FROM titulos");
		jdbcTemplate.update("""
			INSERT INTO titulos (isbn, titulo, autor, categoria, copyright, editora, paginas, sinopse)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)
			""", "9788595081512", "Harry Potter e a Pedra Filosofal", "J.K. Rowling",
			"Ficção Científica", "1997", "Rocco", 264, "Um garoto descobre que é bruxo.");

		assertEquals(1, catalogImporter.importarTitulos());
		assertEquals(1, catalogImporter.importarTitulos());

		Livro imported = books.findFirstByIsbnOrderByIdAsc("9788595081512").orElseThrow();
		assertEquals(1, books.countByIsbn("9788595081512"));
		assertEquals("Rocco", imported.getEditora());
		assertEquals(1997, imported.getAno());
		assertEquals(264, imported.getPaginas());
		assertEquals(existingCategory.getId(), imported.getCategoria().getId());
	}

	@Test
	void sessionTokenRemainsValidWhenServiceIsRecreated() {
		String token = new SessionTokenService(tokens).create("leitor@example.test");

		assertEquals("leitor@example.test", new SessionTokenService(tokens).findEmail(token));
	}

	@Test
	void unauthenticatedSavedBooksRequestReturnsUnauthorized() throws Exception {
		MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(context)
			.apply(springSecurity())
			.build();

		mockMvc.perform(get("/api/minha-lista"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void passwordChangeRequiresAnAuthenticatedSession() throws Exception {
		MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(context)
			.apply(springSecurity())
			.build();

		mockMvc.perform(post("/api/auth/alterar-senha")
				.contentType(APPLICATION_JSON)
				.content("{\"senhaAtual\":\"senha-antiga\",\"novaSenha\":\"senha-nova-123\"}"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void authenticatedUserCanChangeTheirPassword() throws Exception {
		Usuario user = new Usuario();
		user.setNome("Leitor de teste");
		user.setEmail("troca-senha@example.test");
		user.setSenha(passwordEncoder.encode("senha-atual-123"));
		users.save(user);

		MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(context)
			.apply(springSecurity())
			.build();
		String loginResponse = mockMvc.perform(post("/api/auth/login")
				.contentType(APPLICATION_JSON)
				.content("{\"email\":\"troca-senha@example.test\",\"senha\":\"senha-atual-123\"}"))
			.andExpect(status().isOk())
			.andReturn()
			.getResponse()
			.getContentAsString();
		Matcher tokenMatcher = Pattern.compile("\"token\":\"([^\"]+)\"").matcher(loginResponse);
		assertTrue(tokenMatcher.find());

		mockMvc.perform(post("/api/auth/alterar-senha")
				.header("Authorization", "Bearer " + tokenMatcher.group(1))
				.contentType(APPLICATION_JSON)
				.content("{\"senhaAtual\":\"senha-atual-123\",\"novaSenha\":\"senha-nova-123\"}"))
			.andExpect(status().isOk());

		Usuario updatedUser = users.findByEmail(user.getEmail()).orElseThrow();
		assertTrue(passwordEncoder.matches("senha-nova-123", updatedUser.getSenha()));
	}

	@Test
	void tokenReturnedByLoginCanAccessSavedBooks() throws Exception {
		Usuario user = new Usuario();
		user.setNome("Leitor de teste");
		user.setEmail("sessao-teste@example.test");
		user.setSenha(passwordEncoder.encode("senha-segura-123"));
		users.save(user);

		MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(context)
			.apply(springSecurity())
			.build();
		String loginResponse = mockMvc.perform(post("/api/auth/login")
				.contentType(APPLICATION_JSON)
				.content("{\"email\":\"sessao-teste@example.test\",\"senha\":\"senha-segura-123\"}"))
			.andExpect(status().isOk())
			.andReturn()
			.getResponse()
			.getContentAsString();
		Matcher tokenMatcher = Pattern.compile("\"token\":\"([^\"]+)\"").matcher(loginResponse);
		assertTrue(tokenMatcher.find());
		String token = tokenMatcher.group(1);

		Long bookId = books.findAll().stream().findFirst().orElseThrow().getId();
		mockMvc.perform(post("/api/minha-lista/" + bookId)
				.header("Authorization", "Bearer " + token))
			.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/minha-lista").header("Authorization", "Bearer " + token))
			.andExpect(status().isOk());
	}
}
