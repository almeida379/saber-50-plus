package br.edu.uninassau.saber50.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record PublicationResponse(
        UUID id, String type, String status, String title, String description, String objectives,
        String category, String city, String modality, String cover, String offer,
        UUID authorId, UserResponse author, LocalDate createdAt, List<LessonResponse> lessons,
        long likeCount, boolean liked, long enrollmentCount, boolean enrolled,
        long interestCount, boolean interested, long commentCount, List<CommentResponse> comments) { }
