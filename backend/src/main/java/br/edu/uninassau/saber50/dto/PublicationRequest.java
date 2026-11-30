package br.edu.uninassau.saber50.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record PublicationRequest(
        @NotBlank @Pattern(regexp = "(?i)course|project") String type,
        @NotBlank @Pattern(regexp = "(?i)draft|published") String status,
        @NotBlank @Size(min = 4, max = 90) String title,
        @Size(max = 1200) String description,
        @Size(max = 1200) String objectives,
        @Size(max = 100) String category,
        @Size(max = 120) String city,
        @Size(max = 20) String modality,
        @Size(max = 2048) @Pattern(regexp = "^$|^/media/[a-f0-9-]+\\.(png|jpe?g)$", message = "Envie uma imagem para usar como capa") String cover,
        @Size(max = 1200) String offer,
        @Valid @Size(max = 20) List<LessonRequest> lessons) { }
