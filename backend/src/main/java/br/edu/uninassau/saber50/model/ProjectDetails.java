package br.edu.uninassau.saber50.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "project_details")
public class ProjectDetails {
    @Id
    private UUID id = UUID.randomUUID();
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "publication_id", nullable = false, unique = true)
    private Publication publication;
    @Column(length = 1200)
    private String offer;

    protected ProjectDetails() { }
    public ProjectDetails(String offer) { this.offer = offer; }
    void setPublication(Publication publication) { this.publication = publication; }
    public String getOffer() { return offer; }
    public void updateOffer(String offer) { this.offer = offer; }
}
