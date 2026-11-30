package br.edu.uninassau.saber50.dto;

import java.time.LocalDate;
import java.util.UUID;

public record CommentResponse(UUID id, UUID authorId, UserResponse author, String text, LocalDate createdAt) { }
