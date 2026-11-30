package br.edu.uninassau.saber50.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "project_interests", uniqueConstraints = @UniqueConstraint(name = "uq_project_interest_publication_user", columnNames = {"publication_id", "user_id"}))
public class ProjectInterest {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "publication_id", nullable = false)
    private Publication publication;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;
    private Instant createdAt = Instant.now();
    protected ProjectInterest() { }
    public ProjectInterest(Publication publication, AppUser user) { this.publication = publication; this.user = user; }
    public Publication getPublication() { return publication; }
    public AppUser getUser() { return user; }
    public Instant getCreatedAt() { return createdAt; }
}
