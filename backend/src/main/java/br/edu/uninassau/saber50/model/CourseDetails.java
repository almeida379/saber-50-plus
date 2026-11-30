package br.edu.uninassau.saber50.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "course_details")
public class CourseDetails {
    @Id
    private UUID id = UUID.randomUUID();
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "publication_id", nullable = false, unique = true)
    private Publication publication;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private Modality modality;
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CourseLesson> lessons = new ArrayList<>();

    protected CourseDetails() { }
    public CourseDetails(Modality modality) { this.modality = modality; }
    void setPublication(Publication publication) { this.publication = publication; }
    public Modality getModality() { return modality; }
    public List<CourseLesson> getLessons() { return lessons; }
    public void update(Modality modality, List<LessonInput> inputs) {
        this.modality = modality;
        lessons.clear();
        for (int i = 0; i < inputs.size(); i++) {
            LessonInput input = inputs.get(i);
            lessons.add(new CourseLesson(this, i, input.title(), input.description(), input.link()));
        }
    }
}
