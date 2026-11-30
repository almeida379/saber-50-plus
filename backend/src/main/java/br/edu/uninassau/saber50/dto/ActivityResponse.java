package br.edu.uninassau.saber50.dto;

import java.time.LocalDate;

public record ActivityResponse(
        String kind,
        LocalDate date,
        PublicationResponse publication,
        CommentResponse comment,
        UserResponse actor) { }
