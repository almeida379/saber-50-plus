package br.edu.uninassau.saber50.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class NormalizationTest {
    @Test
    void foldsAccentsAndCollapsesWhitespaceForStableKeys() {
        assertEquals("sao cristovao, se", Normalization.key("  São   Cristóvão, SE "));
    }
}
