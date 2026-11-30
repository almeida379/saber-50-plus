package br.edu.uninassau.saber50.service;

import br.edu.uninassau.saber50.dto.UserResponse;
import br.edu.uninassau.saber50.model.AppUser;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

public final class UserMapper {
    private UserMapper() { }

    public static UserResponse toResponse(AppUser user) {
        List<String> skills = user.getUserSkills().stream().map(link -> link.getSkill().getName()).toList();
        String initials = java.util.Arrays.stream(user.getFullName().trim().split("\\s+"))
                .limit(2).map(part -> part.substring(0, 1).toUpperCase()).reduce("", String::concat);
        return new UserResponse(user.getId(), user.getFullName(), user.getCity().getName(),
                user.getBio(), skills, user.getAvatarUrl(), initials,
                LocalDate.ofInstant(user.getCreatedAt(), ZoneOffset.UTC));
    }
}
