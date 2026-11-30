package br.edu.uninassau.saber50.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "cities")
public class City {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(name = "normalized_name", nullable = false, unique = true, length = 120)
    private String normalizedName;

    protected City() { }
    public City(String name, String normalizedName) {
        this.name = name;
        this.normalizedName = normalizedName;
    }
    public UUID getId() { return id; }
    public String getName() { return name; }
}
