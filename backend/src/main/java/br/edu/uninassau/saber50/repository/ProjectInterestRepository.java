package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.ProjectInterest;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectInterestRepository extends JpaRepository<ProjectInterest, UUID> {
    long countByPublication_Id(UUID publicationId);
    boolean existsByPublication_IdAndUser_Id(UUID publicationId, UUID userId);
    void deleteByPublication_IdAndUser_Id(UUID publicationId, UUID userId);
    List<ProjectInterest> findTop100ByUser_IdOrderByCreatedAtDesc(UUID userId);
    List<ProjectInterest> findTop20ByPublication_Author_IdOrderByCreatedAtDesc(UUID authorId);
}
