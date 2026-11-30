package br.edu.uninassau.saber50.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record LessonRequest(
        @Size(max = 120) String title,
        @Size(max = 600) String description,
        @Size(max = 2048) @Pattern(regexp = "^$|^https://[^\\s]+$", message = "O material deve usar um endereço HTTPS") String link) { }
