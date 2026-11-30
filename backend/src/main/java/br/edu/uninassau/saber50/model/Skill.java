package br.edu.uninassau.saber50.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "skills")
public class Skill {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(nullable = false, unique = true, length = 80)
    private String name;
    @Column(name = "normalized_name", nullable = false, unique = true, length = 80)
    private String normalizedName;

    protected Skill() { }
    public Skill(String name, String normalizedName) {
        this.name = name;
        this.normalizedName = normalizedName;
    }
    public UUID getId() { return id; }
    public String getName() { return name; }
}
