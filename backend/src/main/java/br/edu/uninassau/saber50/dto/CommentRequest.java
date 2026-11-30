package br.edu.uninassau.saber50.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentRequest(@NotBlank @Size(min = 2, max = 600) String text) { }
