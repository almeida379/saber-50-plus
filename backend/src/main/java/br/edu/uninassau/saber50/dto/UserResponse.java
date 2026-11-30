package br.edu.uninassau.saber50.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record UserResponse(UUID id, String name, String city, String bio, List<String> skills,
                          String avatar, String initials, LocalDate joinedAt) { }
