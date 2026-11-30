package br.edu.uninassau.saber50.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record UpdateProfileRequest(
        @NotBlank @Size(min = 3, max = 120) String name,
        @NotBlank @Size(min = 2, max = 120) String city,
        @Size(max = 280) String bio,
        @Size(max = 2048) @Pattern(regexp = "^$|^/media/[a-f0-9-]+\\.(png|jpe?g)$", message = "Envie uma imagem para usar como foto") String avatar,
        @Size(max = 8) List<@NotBlank @Size(max = 80) String> skills) { }
