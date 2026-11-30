package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.Enrollment;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, UUID> {
    long countByPublication_Id(UUID publicationId);
    boolean existsByPublication_IdAndUser_Id(UUID publicationId, UUID userId);
    void deleteByPublication_IdAndUser_Id(UUID publicationId, UUID userId);
    List<Enrollment> findTop100ByUser_IdOrderByCreatedAtDesc(UUID userId);
    List<Enrollment> findTop20ByPublication_Author_IdOrderByCreatedAtDesc(UUID authorId);
}
