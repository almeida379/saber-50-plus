package br.edu.uninassau.saber50.dto;

import java.util.Map;

public record ApiError(String code, String message, Map<String, String> fields) { }
