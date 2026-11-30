package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.PublicationLike;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PublicationLikeRepository extends JpaRepository<PublicationLike, UUID> {
    long countByPublication_Id(UUID publicationId);
    boolean existsByPublication_IdAndUser_Id(UUID publicationId, UUID userId);
    List<PublicationLike> findTop100ByUser_IdOrderByCreatedAtDesc(UUID userId);
    List<PublicationLike> findTop20ByPublication_Author_IdOrderByCreatedAtDesc(UUID authorId);
    void deleteByPublication_IdAndUser_Id(UUID publicationId, UUID userId);
}
