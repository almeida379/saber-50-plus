package br.edu.uninassau.saber50.security;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

class PasswordHashTest {
    @Test
    void storesOnlyAnAdaptiveBcryptHash() {
        PasswordEncoder encoder = new SecurityConfig().passwordEncoder();
        String password = "Minha senha longa 50+";
        String hash = encoder.encode(password);

        assertTrue(hash.startsWith("$2"));
        assertTrue(hash.contains("$12$"));
        assertTrue(encoder.matches(password, hash));
        assertFalse(hash.equals(password));
    }
}
