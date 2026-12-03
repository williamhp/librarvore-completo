package com.Librarvore.com.config;

import com.Librarvore.com.security.BearerTokenFilter;
import com.Librarvore.com.security.SessionTokenService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http, SessionTokenService sessions) throws Exception {
        return http
            .csrf(csrf -> csrf.ignoringRequestMatchers("/api/auth/login", "/api/auth/esqueci-senha", "/api/auth/redefinir-senha", "/api/auth/cadastro", "/api/auth/alterar-senha", "/api/minha-lista", "/api/minha-lista/**", "/api/livros/*/avaliacoes"))
            .exceptionHandling(exceptions -> exceptions.authenticationEntryPoint(
                (request, response, exception) -> response.setStatus(HttpServletResponse.SC_UNAUTHORIZED)))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/api/livros/melhores").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/livros/*/avaliacoes").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/avaliacoes").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/livros", "/api/livros/**", "/api/categorias", "/api/categorias/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/esqueci-senha", "/api/auth/redefinir-senha", "/api/auth/cadastro").permitAll()
                .anyRequest().authenticated())
            .addFilterBefore(new BearerTokenFilter(sessions), UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}
