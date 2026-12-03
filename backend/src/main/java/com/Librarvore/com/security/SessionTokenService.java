package com.Librarvore.com.security;

import com.Librarvore.com.model.SessionToken;
import com.Librarvore.com.repository.SessionTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class SessionTokenService {
    private final SessionTokenRepository tokens;

    public SessionTokenService(SessionTokenRepository tokens) {
        this.tokens = tokens;
    }

    @Transactional
    public String create(String email) {
        String token = UUID.randomUUID() + UUID.randomUUID().toString().replace("-", "");
        Instant now = Instant.now();
        tokens.deleteByExpiresAtBefore(now);
        SessionToken session = new SessionToken();
        session.setTokenHash(hash(token));
        session.setEmail(email);
        session.setExpiresAt(now.plusSeconds(24 * 60 * 60));
        tokens.save(session);
        return token;
    }

    public String findEmail(String token) {
        if (token == null || token.isBlank()) return null;
        return tokens.findByTokenHashAndExpiresAtAfter(hash(token), Instant.now())
            .map(SessionToken::getEmail)
            .orElse(null);
    }

    @Transactional
    public void revoke(String token) {
        if (token != null && !token.isBlank()) tokens.deleteById(hash(token));
    }

    private String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable.", exception);
        }
    }
}
