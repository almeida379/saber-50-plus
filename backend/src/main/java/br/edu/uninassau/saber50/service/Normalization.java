package br.edu.uninassau.saber50.service;

import java.text.Normalizer;
import java.util.Locale;

public final class Normalization {
    private Normalization() { }
    public static String key(String value) {
        return Normalizer.normalize(value.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", " ");
    }
}
