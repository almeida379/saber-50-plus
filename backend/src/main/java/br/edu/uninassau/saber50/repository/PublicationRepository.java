package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.Publication;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PublicationRepository extends JpaRepository<Publication, UUID>, JpaSpecificationExecutor<Publication> {
    Optional<Publication> findByIdAndAuthor_Id(UUID id, UUID authorId);
}
