package br.edu.uninassau.saber50.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "publications")
public class Publication {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private AppUser author;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "city_id")
    private City city;
    @Enumerated(EnumType.STRING) @Column(name = "publication_type", nullable = false, length = 12)
    private PublicationType type;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private PublicationStatus status;
    @Column(nullable = false, length = 90)
    private String title;
    @Column(length = 1200)
    private String description;
    @Column(length = 1200)
    private String objectives;
    @Column(name = "cover_url", length = 2048)
    private String coverUrl;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
    @OneToOne(mappedBy = "publication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private CourseDetails courseDetails;
    @OneToOne(mappedBy = "publication", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private ProjectDetails projectDetails;

    protected Publication() { }
    public Publication(AppUser author, Category category, City city, PublicationType type, PublicationStatus status,
                       String title, String description, String objectives, String coverUrl) {
        this.author = author;
        this.category = category;
        this.city = city;
        this.type = type;
        this.status = status;
        this.title = title;
        this.description = description;
        this.objectives = objectives;
        this.coverUrl = coverUrl;
    }
    @PreUpdate void preUpdate() { updatedAt = Instant.now(); }
    public UUID getId() { return id; }
    public AppUser getAuthor() { return author; }
    public Category getCategory() { return category; }
    public City getCity() { return city; }
    public PublicationType getType() { return type; }
    public PublicationStatus getStatus() { return status; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getObjectives() { return objectives; }
    public String getCoverUrl() { return coverUrl; }
    public Instant getCreatedAt() { return createdAt; }
    public CourseDetails getCourseDetails() { return courseDetails; }
    public ProjectDetails getProjectDetails() { return projectDetails; }
    public void update(Category category, City city, PublicationStatus status, String title, String description,
                       String objectives, String coverUrl) {
        this.category = category;
        this.city = city;
        this.status = status;
        this.title = title;
        this.description = description;
        this.objectives = objectives;
        this.coverUrl = coverUrl;
    }
    public void setCourseDetails(CourseDetails details) {
        this.courseDetails = details;
        if (details != null) details.setPublication(this);
        this.projectDetails = null;
    }
    public void setProjectDetails(ProjectDetails details) {
        this.projectDetails = details;
        if (details != null) details.setPublication(this);
        this.courseDetails = null;
    }
}
