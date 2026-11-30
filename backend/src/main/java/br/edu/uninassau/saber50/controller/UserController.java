package br.edu.uninassau.saber50.controller;

import br.edu.uninassau.saber50.dto.PublicationResponse;
import br.edu.uninassau.saber50.dto.ActivityResponse;
import br.edu.uninassau.saber50.dto.UpdateProfileRequest;
import br.edu.uninassau.saber50.dto.UserResponse;
import br.edu.uninassau.saber50.model.AppUser;
import br.edu.uninassau.saber50.service.PublicationService;
import br.edu.uninassau.saber50.service.UserAccountService;
import br.edu.uninassau.saber50.service.UserMapper;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserAccountService accounts;
    private final PublicationService publications;

    public UserController(UserAccountService accounts, PublicationService publications) {
        this.accounts = accounts;
        this.publications = publications;
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return UserMapper.toResponse(accounts.requireByEmail(authentication.getName()));
    }

    @PatchMapping("/me")
    public UserResponse update(Authentication authentication, @Valid @RequestBody UpdateProfileRequest request) {
        AppUser current = accounts.requireByEmail(authentication.getName());
        return UserMapper.toResponse(accounts.update(current, request));
    }

    @GetMapping("/me/interactions")
    public List<ActivityResponse> interactions(Authentication authentication) {
        return publications.listReceivedInteractions(accounts.requireByEmail(authentication.getName()));
    }

    @GetMapping("/{id}")
    public UserResponse publicProfile(@PathVariable UUID id) {
        return UserMapper.toResponse(accounts.requirePublicUser(id));
    }

    @GetMapping("/{id}/publications")
    public List<PublicationResponse> userPublications(@PathVariable UUID id, Authentication authentication) {
        AppUser current = accounts.requireByEmail(authentication.getName());
        return publications.listForProfile(id, current.getId());
    }
}
