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
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(name = "course_lessons", uniqueConstraints = @UniqueConstraint(name = "uq_lesson_position", columnNames = {"course_id", "position"}))
public class CourseLesson {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private CourseDetails course;
    @Column(nullable = false)
    private int position;
    @Column(nullable = false, length = 120)
    private String title;
    @Column(length = 600)
    private String description;
    @Column(name = "material_url", length = 2048)
    private String materialUrl;

    protected CourseLesson() { }
    public CourseLesson(CourseDetails course, int position, String title, String description, String materialUrl) {
        this.course = course;
        this.position = position;
        this.title = title;
        this.description = description;
        this.materialUrl = materialUrl;
    }
    public UUID getId() { return id; }
    public int getPosition() { return position; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getMaterialUrl() { return materialUrl; }
}
