package br.edu.uninassau.saber50.dto;

import java.util.UUID;

public record LessonResponse(UUID id, String title, String description, String link, int position) { }
