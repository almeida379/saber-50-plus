package br.edu.uninassau.saber50.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "comments")
public class Comment {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "publication_id", nullable = false)
    private Publication publication;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "author_id", nullable = false)
    private AppUser author;
    @Column(name = "body", nullable = false, length = 600)
    private String body;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
    protected Comment() { }
    public Comment(Publication publication, AppUser author, String body) {
        this.publication = publication;
        this.author = author;
        this.body = body;
    }
    public UUID getId() { return id; }
    public AppUser getAuthor() { return author; }
    public Publication getPublication() { return publication; }
    public String getBody() { return body; }
    public Instant getCreatedAt() { return createdAt; }
}
