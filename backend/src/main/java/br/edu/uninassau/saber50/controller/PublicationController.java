package br.edu.uninassau.saber50.controller;

import br.edu.uninassau.saber50.dto.CommentRequest;
import br.edu.uninassau.saber50.dto.CommentResponse;
import br.edu.uninassau.saber50.dto.ActivityResponse;
import br.edu.uninassau.saber50.dto.PageResponse;
import br.edu.uninassau.saber50.dto.PublicationRequest;
import br.edu.uninassau.saber50.dto.PublicationResponse;
import br.edu.uninassau.saber50.model.AppUser;
import br.edu.uninassau.saber50.service.PublicationService;
import br.edu.uninassau.saber50.service.UserAccountService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PublicationController {
    private final PublicationService publications;
    private final UserAccountService accounts;

    public PublicationController(PublicationService publications, UserAccountService accounts) {
        this.publications = publications;
        this.accounts = accounts;
    }

    @GetMapping("/publications")
    public PageResponse<PublicationResponse> list(Authentication authentication,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return publications.list(current(authentication).getId(), search, category, city, type, page, size);
    }

    @GetMapping("/publications/{id}")
    public PublicationResponse get(@PathVariable UUID id, Authentication authentication) {
        return publications.get(id, current(authentication).getId());
    }

    @PostMapping("/publications")
    public ResponseEntity<PublicationResponse> create(@Valid @RequestBody PublicationRequest request, Authentication authentication) {
        PublicationResponse created = publications.create(request, current(authentication));
        return ResponseEntity.created(URI.create("/api/publications/" + created.id())).body(created);
    }

    @PutMapping("/publications/{id}")
    public PublicationResponse update(@PathVariable UUID id, @Valid @RequestBody PublicationRequest request, Authentication authentication) {
        return publications.update(id, request, current(authentication));
    }

    @DeleteMapping("/publications/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication authentication) {
        publications.delete(id, current(authentication));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/publications/{id}/likes")
    public PublicationResponse toggleLike(@PathVariable UUID id, Authentication authentication) {
        return publications.toggleLike(id, current(authentication));
    }

    @GetMapping("/publications/{id}/comments")
    public List<CommentResponse> comments(@PathVariable UUID id, Authentication authentication) {
        return publications.listComments(id, current(authentication).getId());
    }

    @PostMapping("/publications/{id}/comments")
    public CommentResponse comment(@PathVariable UUID id, @Valid @RequestBody CommentRequest request, Authentication authentication) {
        return publications.addComment(id, current(authentication), request.text());
    }

    @DeleteMapping("/publications/{id}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable UUID id, @PathVariable UUID commentId, Authentication authentication) {
        publications.deleteComment(id, commentId, current(authentication));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/publications/{id}/enrollments")
    public PublicationResponse enroll(@PathVariable UUID id, Authentication authentication) {
        return publications.setParticipation(id, current(authentication), true, true);
    }

    @DeleteMapping("/publications/{id}/enrollments/me")
    public PublicationResponse cancelEnrollment(@PathVariable UUID id, Authentication authentication) {
        return publications.setParticipation(id, current(authentication), true, false);
    }

    @PostMapping("/publications/{id}/interests")
    public PublicationResponse interest(@PathVariable UUID id, Authentication authentication) {
        return publications.setParticipation(id, current(authentication), false, true);
    }

    @DeleteMapping("/publications/{id}/interests/me")
    public PublicationResponse removeInterest(@PathVariable UUID id, Authentication authentication) {
        return publications.setParticipation(id, current(authentication), false, false);
    }

    @GetMapping("/enrollments/me")
    public List<PublicationResponse> participations(Authentication authentication) {
        return publications.listParticipations(current(authentication));
    }

    @GetMapping("/activities/me")
    public List<ActivityResponse> activities(Authentication authentication) {
        return publications.listActivities(current(authentication));
    }

    private AppUser current(Authentication authentication) {
        return accounts.requireByEmail(authentication.getName());
    }
}
